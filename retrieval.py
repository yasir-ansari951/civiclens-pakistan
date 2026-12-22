"""BM25 + optional Gemini dense retrieval + reciprocal-rank hybrid fusion."""
from __future__ import annotations
import json, math, re
from time import perf_counter
from collections import Counter
from config import DATA_PATH, VECTOR_PATH

STOP=set("a an and are as at be by can does for from has how in is it its of on or say that the this to what when where which who with under".split())
def tokenize(s): return [x.lower() for x in re.findall(r"[a-z0-9]+|[\u0600-\u06ff]+",s) if len(x)>1 and x.lower() not in STOP]
def unit(v):
    n=math.sqrt(sum(x*x for x in v)) or 1.0
    return [x/n for x in v]

class Retriever:
    def __init__(self, documents=None, *, pilot=False):
        data_path = DATA_PATH.with_name("pilot.json") if pilot else DATA_PATH
        vector_path = VECTOR_PATH.with_name("dense_index.json") if pilot else VECTOR_PATH
        self.is_upload = documents is not None
        payload=json.loads(data_path.read_text(encoding="utf-8")); self.meta={k:v for k,v in payload.items() if k!="documents"}; self.docs=payload["documents"] if documents is None else documents
        self.tokens=[tokenize(d["citation"]+" "+d.get("topic","")+" "+d["text"]) for d in self.docs]
        self.N=len(self.docs); self.avgdl=sum(map(len,self.tokens))/max(1,self.N); self.df=Counter(t for row in self.tokens for t in set(row))
        self.vectors={}; self.vector_model=None
        if documents is None and vector_path.exists():
            try:
                v=json.loads(vector_path.read_text(encoding="utf-8")); self.vector_model=v.get("model")
                from config import EMBED_MODEL
                from hashlib import sha256
                if self.vector_model == EMBED_MODEL and all(
                    len(v["vectors"][d["id"]]) == 768 and
                    v["sha256"][d["id"]] == sha256((d["citation"]+". "+d.get("topic","")+". "+d["text"]).encode()).hexdigest()
                    for d in self.docs):
                    self.vectors=v["vectors"]
            except (ValueError,KeyError): pass

    def chat_search(self, question, previous="", method="bm25", k=5, trace=None):
        """Apply chat-specific rules separately from the raw IR benchmark."""
        from language import expand
        query = f"{question} {question} {previous}" if previous else question
        if trace is not None:
            trace.update(effective=query, added=[])
        if self.is_upload:
            return self.search(query, "bm25", k)

        # A new citation takes priority over an earlier follow-up topic.
        number = r"\d+(?:[-–][a-z]|[a-z]|\s*[-–]\s*[a-z])?\b"
        pattern = rf"\b(?:articles?|art\.?|dafa)\s*({number}(?:\s*(?:,|and\b|aur\b|&)\s*{number})*)"
        for text in (question, previous):
            groups = re.findall(pattern, text, re.I)
            matches = [ref for group in groups for ref in re.findall(number, group, re.I)]
            if matches:
                if trace is not None:
                    trace.update(exact=True, effective=" ".join(matches))
                sections = dict.fromkeys(re.sub(r"[\s–-]", "", m.upper()) for m in matches)
                by_section = {d["section"]: d for d in self.docs}
                docs = [by_section[s] for s in sections if s in by_section]
                return [dict(d, rank=i+1, score=1.0, match="exact")
                        for i, d in enumerate(docs[:max(1, min(int(k), 20))])]
        expanded = expand(query).strip()
        if trace is not None:
            trace.update(effective=expanded, added=expanded[len(query):].split())
        return self.search(expanded, method, k)

    def measured(self, *args):
        trace = {}
        start = perf_counter()
        hits = self.chat_search(*args, trace=trace)
        trace["ms"] = round((perf_counter()-start)*1000, 3)
        return hits, trace

    def compare(self, question, previous, enabled):
        from language import expand
        query = f"{question} {question} {previous}" if previous else question
        expanded = expand(query).strip()
        timings, groups = {}, {}
        def run(name, fn):
            start = perf_counter()
            ranking = fn()
            timings[name] = round((perf_counter()-start)*1000, 3)
            groups[name] = self.results(ranking, name, 5)
            return ranking
        bm = run("bm25", lambda: self.bm25(expanded))
        reason = "Dense search needs Gemini and a complete index."
        if enabled and self.vectors:
            try:
                dense = run("dense", lambda: self.dense(expanded))
            except Exception:
                reason = "Embedding unavailable. Try again later."
            else:
                run("hybrid", lambda: self.fuse(bm, dense))
                reason = ""
        return dict(groups=groups, ms=timings, effective=expanded, reason=reason)


    def bm25(self,query):
        q=tokenize(query); scores=[]
        for doc,words in zip(self.docs,self.tokens):
            tf=Counter(words); score=0.0; dl=len(words)
            for term in q:
                f=tf[term]
                if not f: continue
                df=self.df[term]; idf=math.log(1+(self.N-df+0.5)/(df+0.5))
                score+=idf*f*2.5/(f+1.5*(1-0.75+0.75*dl/(self.avgdl or 1)))
            scores.append(score)
        return sorted(zip(self.docs,scores),key=lambda x:x[1],reverse=True)

    def dense(self,query):
        from embeddings import embed_text
        q=embed_text(query,"RETRIEVAL_QUERY")
        ranked=[]
        for d in self.docs:
            v=self.vectors.get(d["id"])
            if v: ranked.append((d,sum(a*b for a,b in zip(q,v))))
        return sorted(ranked,key=lambda x:x[1],reverse=True)

    def search(self,query,method="hybrid",k=5):
        method=method.lower(); k=max(1,min(int(k),20))
        bm=self.bm25(query)
        if method=="bm25": ranked=bm
        elif method in ("dense","hybrid"):
            if not self.vectors: raise RuntimeError("Dense index is not built. Run: python build_embeddings.py")
            den=self.dense(query)
            if method=="dense": ranked=den
            else:
                ranked=self.fuse(bm,den)
        else: raise ValueError("method must be bm25, dense, or hybrid")
        return self.results(ranked,method,k)

    def fuse(self,bm,den):
        # Reciprocal Rank Fusion; robust to BM25 and cosine score scale differences.
        br={d["id"]:i+1 for i,(d,_) in enumerate(bm) if _>0}; dr={d["id"]:i+1 for i,(d,_) in enumerate(den)}
        fused=[]
        for d in self.docs:
            score=(1/(60+br[d["id"]]) if d["id"] in br else 0)+(1/(60+dr[d["id"]]) if d["id"] in dr else 0)
            fused.append((d,score))
        return sorted(fused,key=lambda x:x[1],reverse=True)

    @staticmethod
    def results(ranked,method,k):
        return [{**d,"score":round(float(score),6),"rank":i+1} for i,(d,score) in enumerate(ranked[:k]) if (score>0 or method in ("dense","hybrid"))]

RETRIEVER=Retriever()
