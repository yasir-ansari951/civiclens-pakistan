"""Google Gemini embedding REST client with document/query task separation."""
import json, urllib.request
from config import GEMINI_API_KEY, EMBED_MODEL

def embed_text(text,task_type):
    if not GEMINI_API_KEY: raise RuntimeError("GEMINI_API_KEY is not configured")
    payload={"content":{"parts":[{"text":text}]},"task_type":task_type,"output_dimensionality":768}
    if EMBED_MODEL=="gemini-embedding-2":
        payload.pop("task_type")
        payload["content"]["parts"][0]["text"]=("task: search result | query: " if task_type=="RETRIEVAL_QUERY" else "title: Constitution | text: ")+text
    req=urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{EMBED_MODEL}:embedContent",data=json.dumps(payload).encode(),headers={"Content-Type":"application/json","x-goog-api-key":GEMINI_API_KEY},method="POST")
    with urllib.request.urlopen(req,timeout=60) as r: data=json.loads(r.read())
    vector=data.get("embedding",{}).get("values")
    if not vector or len(vector)!=768: raise RuntimeError("Embedding API returned no vector")
    norm=sum(x*x for x in vector)**0.5 or 1
    return [x/norm for x in vector]
