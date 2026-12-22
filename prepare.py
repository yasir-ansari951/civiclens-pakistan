from pathlib import Path
import shutil,json
from language import NOTES
raw=json.loads(Path('data/legal_chunks.json').read_text(encoding='utf8'))
for d in raw['documents']: d['ru']=NOTES[d['section']][1]
Path('static/articles.json').write_text(json.dumps(raw['documents']),encoding='utf8')
for p in Path('static').iterdir():shutil.copy(p,'public')
p=Path('public/index.html')
p.write_text(p.read_text(encoding='utf8').replace('<script defer','<script defer src="/browser.js"></script><script defer').replace('Saved on this computer','Saved in this browser').replace('Local workspace','Personal workspace').replace('Attach PDF, TXT or Markdown','Upload to server for extraction · PDF, TXT or Markdown · 4 MB'),encoding='utf8')
p=Path('public/app.js')
p.write_text(p.read_text(encoding='utf8').replace('Local search','Source search').replace('Searching this file locally with BM25.','Document sent to the server for BM25 search.').replace('10485760','4000000').replace('10 MB','4 MB'),encoding='utf8')
shutil.copy('artifacts/evaluation_results.csv','public/results.csv')
