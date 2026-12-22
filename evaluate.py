"""Reproducible retrieval benchmark with manually authored article-level qrels."""
import csv,json,math
from pathlib import Path
from config import QUERY_PATH,ROOT,GEMINI_API_KEY
from retrieval import Retriever
RETRIEVER = Retriever(pilot=True)

def score(ranked,relevant,k=5):
    ids=[x["id"] for x in ranked[:k]]; hits=[int(x in relevant) for x in ids]
    recall=len(set(ids)&set(relevant))/max(1,len(relevant))
    precision=sum(hits)/k
    rr=next((1/(i+1) for i,h in enumerate(hits) if h),0.0)
    dcg=sum(h/math.log2(i+2) for i,h in enumerate(hits)); ideal=sum(1/math.log2(i+2) for i in range(min(k,len(relevant))))
    return recall,precision,rr,dcg/(ideal or 1)

def main():
    from functools import lru_cache
    import embeddings
    embeddings.embed_text=lru_cache(maxsize=128)(embeddings.embed_text)
    qs=json.loads(QUERY_PATH.read_text(encoding="utf-8")); methods=["bm25"]+( ["dense","hybrid"] if RETRIEVER.vectors and GEMINI_API_KEY else [] )
    summary={m:[0.,0.,0.,0.] for m in methods}; rows=[]
    for q in qs:
        for m in methods:
            hits=RETRIEVER.search(q["query"],m,5); vals=score(hits,set(q["relevant_ids"]))
            summary[m]=[x+y for x,y in zip(summary[m],vals)]
            rows.append({"query_id":q["id"],"query":q["query"],"method":m,"top_ids":" | ".join(x["id"] for x in hits),"relevant_ids":" | ".join(q["relevant_ids"]),"recall@5":vals[0],"precision@5":vals[1],"mrr@5":vals[2],"ndcg@5":vals[3]})
    n=len(qs);print(f"Queries: {n}; judged relevant article IDs: {sum(len(q['relevant_ids']) for q in qs)}")
    print("method,Recall@5,Precision@5,MRR@5,nDCG@5")
    for m,v in summary.items():print(m+","+",".join(f"{x/n:.4f}" for x in v))
    path=ROOT/"artifacts"/("evaluation_results.csv" if len(methods)>1 else "bm25_only.csv");path.parent.mkdir(exist_ok=True)
    with path.open("w",newline="",encoding="utf-8") as f:
        w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
    print("Per-query results:",path)
if __name__=="__main__":main()
