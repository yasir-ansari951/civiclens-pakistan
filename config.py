"""Project settings and tiny .env loader; no third-party runtime dependency."""
from pathlib import Path
import os
ROOT = Path(__file__).resolve().parent
DATA_PATH = ROOT / "data" / "legal_chunks.json"
QUERY_PATH = ROOT / "data" / "queries.json"
VECTOR_PATH = ROOT / "data" / "dense_index.json"
STATIC_PATH = ROOT / "static" / "index.html"

def load_env():
    path = ROOT / ".env"
    if not path.exists(): return
    for line in path.read_text(encoding="utf-8").splitlines():
        line=line.strip()
        if not line or line.startswith("#") or "=" not in line: continue
        name,value=line.split("=",1); os.environ.setdefault(name.strip(),value.strip().strip('"').strip("'"))
load_env()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
EMBED_MODEL = os.getenv("GEMINI_EMBEDDING_MODEL", "gemini-embedding-2")
GEN_MODEL = os.getenv("GEMINI_GENERATION_MODEL", "gemini-2.5-flash-lite")
PORT = int(os.getenv("PORT", "8000"))
