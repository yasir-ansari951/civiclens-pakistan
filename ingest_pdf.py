"""Extract a user-supplied official Pakistan Code PDF into article records.
Review output before retrieval; automatic parsing is only a draft."""
import argparse,json,re
from pathlib import Path
try: from pypdf import PdfReader
except ImportError: PdfReader=None

def main():
    p=argparse.ArgumentParser();p.add_argument("pdf",help="locally downloaded official PDF");p.add_argument("--law",required=True);p.add_argument("--url",required=True);p.add_argument("--out",default="data/extra_law_draft.json");a=p.parse_args()
    if PdfReader is None: raise SystemExit("Install optional parser first: pip install pypdf")
    if not a.url.startswith("https://pakistancode.gov.pk/"): raise SystemExit("For this project, supply a Pakistan Code official source URL")
    reader=PdfReader(a.pdf); pages=[]
    for n,page in enumerate(reader.pages,1): pages.append((n,page.extract_text() or ""))
    # Article/section matching is deliberately conservative; inspect generated records.
    pattern=re.compile(r"(?m)^\s*(\d+[A-Z]?)\.\s+(.+?)(?=^\s*\d+[A-Z]?\.\s+|\Z)",re.S)
    alltext="\n".join(f"\n[PDF page {n}]\n{t}" for n,t in pages); docs=[]
    for m in pattern.finditer(alltext):
        section,title=m.group(1),m.group(2).strip(); text=re.sub(r"\s+"," ",title).strip()
        if len(text)<60: continue
        docs.append({"id":f"USER-{re.sub('[^A-Za-z0-9]','',section)}","law":a.law,"citation":f"{a.law}, Article/section {section}","section":section,"text":text,"source_url":a.url,"printed_page":"verify","topic":""})
    if not docs: raise SystemExit("No article-like records found; PDF may need OCR or another parser. No output was written.")
    Path(a.out).parent.mkdir(parents=True,exist_ok=True);Path(a.out).write_text(json.dumps({"law":a.law,"source_url":a.url,"draft_needs_review":True,"documents":docs},ensure_ascii=False,indent=2),encoding="utf-8")
    print(f"Wrote {len(docs)} draft records to {a.out}. Check every boundary, citation and page before using them.")
if __name__=="__main__":main()
