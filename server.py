"""CivicLens loopback API. Only extracted text is stored for attachments."""
import csv, json, io, sqlite3, uuid, webbrowser, sys, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from config import PORT, ROOT, GEMINI_API_KEY
from retrieval import RETRIEVER, Retriever
from generation import answer
from language import localize

DB=ROOT/'workspace.sqlite3'
CSV=ROOT/'artifacts'/'evaluation_results.csv'
AI=bool(GEMINI_API_KEY and not GEMINI_API_KEY.startswith('put_your'))
ASSETS={'/articles.json':('articles.json','application/json'),'/':('index.html','text/html'),'/app.js':('app.js','application/javascript'),'/style.css':('style.css','text/css')}
ASSETS.update({"/live.json":("live.json","application/json"),"/live.csv":("live.csv","text/csv")})

for font in ('inter','playfair-display'):
    ASSETS[f'/{font}.woff2']=(font+'.woff2','font/woff2')

def extract(name,raw):
    suffix=name.lower().split('.')[-1]
    if suffix=='pdf':
        try:
            from pypdf import PdfReader
        except ImportError:
            raise ValueError('Install PDF support with python -m pip install -r requirements.txt')
        try:
            reader=PdfReader(io.BytesIO(raw))
            if len(reader.pages)>200: raise ValueError()
            pages=[p.extract_text() or '' for p in reader.pages]
        except Exception:
            raise ValueError('Choose a readable, unlocked PDF of up to 200 pages.')
    elif suffix in ('txt','md'):
        try: pages=[raw.decode('utf-8-sig')]
        except UnicodeError: raise ValueError('Save text as UTF-8 first.')
    else: raise ValueError('Use a PDF, TXT or MD document.')
    if sum(map(len,pages))>800000: raise ValueError('Please use a shorter document (800,000 characters maximum).')
    docs=[]
    for page,body in enumerate(pages,1):
        words=body.split()
        for start in range(0,len(words),150):
            num=len(docs)+1
            docs.append(dict(id=f'D{num}',citation=f'{name} · passage {num}',printed_page=str(page),
                        text=' '.join(words[start:start+180]),source_url=''))
            if start+180>=len(words): break
    if not docs: raise ValueError('No text found. Scanned PDFs need OCR before upload.')
    return docs

def route(path,b):
    if path == '/api/compare':
        q = b['query'].strip()
        if not 0 < len(q) <= 2000:
            raise ValueError("Enter a question up to 2000 characters.")
        return RETRIEVER.compare(q,b.get("previous","")[:2000],AI)
    key=str(b.get('chat',''))
    with sqlite3.connect(DB) as db:
        if path=='/api/chats':
            return [json.loads(x[0]) for x in db.execute('select body from chats order by rowid desc')]
        if path=='/api/new':
            item=dict(id=uuid.uuid4().hex,title='New chat',files=[],turns=[])
            db.execute('insert into chats values (?,?)',(item['id'],json.dumps(item)))
            return item
        if path in ('/api/search','/api/ask') and not key:
            item={'files':[],'turns':[]}
        else:
            rec=db.execute('select body from chats where id=?',(key,)).fetchone()
            if not rec: raise ValueError('Chat unavailable. Refresh this page.')
            item=json.loads(rec[0])
        if path=='/api/delete':
            db.execute('delete from files where chat=?',(key,))
            db.execute('delete from chats where id=?',(key,))
            return {}
        if path=='/api/rename':
            item['title']=str(b['title']).strip()[:80] or item['title']
        elif path=='/api/upload':
            name=b['name'][:120]
            docs=extract(name,b['raw'])
            fid=uuid.uuid4().hex
            db.execute('insert into files values (?,?,?)',(key,fid,json.dumps(docs)))
            item['files'].append(dict(id=fid,name=name,count=len(docs)))
        elif path=='/api/remove':
            db.execute('delete from files where chat=? and id=?',(key,b['file']))
            item['files']=[f for f in item['files'] if f['id']!=b['file']]
        elif path in ('/api/search','/api/ask'):
            q=str(b.get('query','')).strip()
            if not 0<len(q)<=2000: raise ValueError('Use 1 to 2,000 characters.')
            fid=b.get('file','')
            engine=RETRIEVER
            if fid:
                row=db.execute('select docs from files where chat=? and id=?',(key,fid)).fetchone()
                if not row: raise ValueError('Select an available file.')
                engine=Retriever(json.loads(row[0]))
            method='bm25' if fid else b.get('method','bm25')
            prev=next((t['query'] for t in reversed(item['turns']) if t['file']==fid),'')
            previous=prev if b.get('follow') else ''
            lang=b.get('lang','en')
            if "retry" in b:
                previous=item["turns"][int(b["retry"])].get("previous","")
            hits,trace=engine.measured(q,previous,method,b.get('k',5))
            results=localize(hits,lang)
            msg=notice=None
            if path=='/api/ask' and results and AI:
                msg,notice=answer(q,results,previous,lang)
            turn=dict(lang=lang,query=q,file=fid,method=method,results=results,answer=msg,notice=notice,
                      follow=bool(previous),trace=trace,previous=previous,generate=path=='/api/ask')
            if not key: return turn
            if not item['turns'] and item['title']=='New chat': item['title']=q[:56]
            item['turns'].append(turn)
        else: raise ValueError('Unknown action.')
        db.execute('update chats set body=? where id=?',(json.dumps(item),key))
        return item

class App(BaseHTTPRequestHandler):
    def send(self,obj,typ='application/json',status=200):
        raw=obj if isinstance(obj,bytes) else json.dumps(obj).encode()
        self.send_response(status)
        self.send_header('Content-Type',typ+'; charset=utf-8')
        self.send_header('Content-Length',str(len(raw)))
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        self.end_headers()
        self.wfile.write(raw)
    def do_GET(self):
        if self.path in ASSETS:
            name,typ=ASSETS[self.path]
            return self.send((ROOT/'static'/name).read_bytes(),typ)
        if self.path=='/api/health':
            return self.send(dict(ok=True,documents=RETRIEVER.N,dense_index=bool(RETRIEVER.vectors and AI),ai=AI))
        if self.path=='/api/evaluation':
            with CSV.open(encoding='utf-8-sig') as f: return self.send(list(csv.DictReader(f)))
        if self.path=='/results.csv': return self.send(CSV.read_bytes(),'text/csv')
        self.send_error(404)
    def do_POST(self):
        try:
            host=self.headers.get('Host')
            if host not in (f'127.0.0.1:{PORT}',f'localhost:{PORT}') or self.headers.get('Origin','http://'+host)!='http://'+host:
                raise ValueError('Open the local CivicLens address.')
            size=int(self.headers.get('Content-Length',0))
            if not 0<size<=10*1024**2: raise ValueError('Upload a nonempty file up to 10 MB.')
            raw=self.rfile.read(size)
            if self.path=='/api/upload':
                from urllib.parse import unquote
                b=dict(chat=self.headers['Chat'],name=unquote(self.headers['Filename']),raw=raw)
            else:
                if self.headers.get_content_type()!='application/json': raise ValueError('Expected JSON.')
                b=json.loads(raw)
            result=route(self.path,b)
        except (ValueError,RuntimeError) as e: return self.send(dict(error=str(e)),status=400)
        except Exception: return self.send(dict(error='Request failed. Check your model settings or retry with BM25.'),status=500)
        self.send(result)

if __name__=='__main__':
    with sqlite3.connect(DB) as db:
        db.executescript('CREATE TABLE IF NOT EXISTS chats(id TEXT PRIMARY KEY,body TEXT); CREATE TABLE IF NOT EXISTS files(chat TEXT,id TEXT PRIMARY KEY,docs TEXT);')
    server=ThreadingHTTPServer(('127.0.0.1',PORT),App)
    url=f'http://127.0.0.1:{PORT}'
    print('CivicLens',url)
    if '--open' in sys.argv: threading.Timer(.5,webbrowser.open,args=(url,)).start()
    server.serve_forever()
