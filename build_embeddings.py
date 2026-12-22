"""Build and save the dense vector index using Gemini embeddings."""
import json, time, hashlib
from config import DATA_PATH, VECTOR_PATH, EMBED_MODEL
from embeddings import embed_text

def main():
    import sys
    from config import GEMINI_API_KEY
    if "--optional" in sys.argv and not GEMINI_API_KEY:
        return
    docs=json.loads(DATA_PATH.read_text(encoding="utf-8"))["documents"]
    saved={}
    if VECTOR_PATH.exists():
        try: saved=json.loads(VECTOR_PATH.read_text(encoding="utf-8"))
        except ValueError: saved={}
    if saved.get("model") not in (None,EMBED_MODEL):
        raise SystemExit(f"Index uses {saved.get('model')}; current model is {EMBED_MODEL}. Move/delete {VECTOR_PATH} and rebuild all vectors.")
    vectors=saved.get("vectors",{}); hashes=saved.get("sha256",{})
    # Keep only IDs present in the current corpus and invalidate changed passages.
    current_ids={d["id"] for d in docs}; vectors={k:v for k,v in vectors.items() if k in current_ids}; hashes={k:v for k,v in hashes.items() if k in current_ids}
    for i,d in enumerate(docs,1):
        source=d["citation"]+". "+d.get("topic","")+". "+d["text"]
        digest=hashlib.sha256(source.encode()).hexdigest()
        if d["id"] in vectors and hashes.get(d["id"])==digest: continue
        print(f"Embedding {i}/{len(docs)}: {d['citation']}")
        vectors[d["id"]]=embed_text(source,"RETRIEVAL_DOCUMENT"); hashes[d["id"]]=digest
        VECTOR_PATH.write_text(json.dumps({"model":EMBED_MODEL,"dimensions":len(next(iter(vectors.values()))),"vectors":vectors,"sha256":hashes},ensure_ascii=False),encoding="utf-8")
        time.sleep(0.1)
    VECTOR_PATH.write_text(json.dumps({"model":EMBED_MODEL,"dimensions":len(next(iter(vectors.values()))),"vectors":vectors,"sha256":hashes},ensure_ascii=False),encoding="utf-8")
    print(f"Saved {len(vectors)} vectors to {VECTOR_PATH}")
if __name__=="__main__": main()
