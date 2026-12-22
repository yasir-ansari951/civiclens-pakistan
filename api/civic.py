"""Stateless hosted endpoint. The client keeps its conversations in IndexedDB."""
import csv,json,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from http.server import BaseHTTPRequestHandler
from server import AI,CSV,extract,route,RETRIEVER,Retriever,answer,localize
from urllib.parse import urlsplit,unquote
from config import ROOT

class handler(BaseHTTPRequestHandler):
    def emit(self,value,status=200):
        body=json.dumps(value).encode()
        self.send_response(status)
        self.send_header('Content-Type','application/json')
        self.send_header('Cache-Control','no-store')
        self.end_headers()
        self.wfile.write(body)
    def do_GET(self):
        if 'evaluation' in self.path:
            with CSV.open(encoding='utf-8-sig') as f:return self.emit(list(csv.DictReader(f)))
        self.emit(dict(ai=AI,dense_index=bool(AI and RETRIEVER.vectors),documents=RETRIEVER.N))
    def do_POST(self):
        try:
            size=int(self.headers.get('Content-Length',0))
            if not 0<size<=4000000:raise ValueError('Please use a file below 4 MB.')
            raw=self.rfile.read(size)
            if self.headers.get('Filename'):
                docs=extract(unquote(self.headers['Filename'])[:100],raw)
                if len(json.dumps(docs))>3500000: raise ValueError('Please split the document.')
                return self.emit(docs)
            b=json.loads(raw)
            if urlsplit(getattr(self,"path","")).query == 'op=compare':
                return self.emit(route('/api/compare',b))
            q=b['query'].strip()
            if not 0<len(q)<=2000: raise ValueError('Enter a shorter question.')
            previous=b.get('previous','')[:2000]
            lang=b.get('lang','en')
            docs=b.get('docs')
            if docs:
                docs=[dict(id='D'+str(i+1),citation=d['citation'][:160],text=d['text'][:5000],printed_page=str(d['printed_page'])[:8],source_url='') for i,d in enumerate(docs[:1500])]
            engine=Retriever(docs) if docs else RETRIEVER
            method='bm25' if docs else b.get('method','bm25')
            hits,trace=engine.measured(q, previous, method, 5)
            results=localize(hits,lang)
            msg=notice=None
            if AI and b.get('generate') and results:
                msg,notice=answer(q,results,previous,lang)
            self.emit(dict(query=q,method=method,lang=lang,results=results,answer=msg,notice=notice,file=b.get('file',''),follow=bool(previous),previous=previous,trace=trace,generate=bool(b.get("generate"))))
        except ValueError as e:self.emit(dict(error=str(e)),400)
        except Exception:self.emit(dict(error='Request failed. Try BM25 or check the model configuration.'),500)
