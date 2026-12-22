"""Chat vocabulary from the live collection. The pilot uses raw queries."""
import json
import re
from config import DATA_PATH

NOTES = {d['section']: (d['aliases'], d['ru'])
         for d in json.loads(DATA_PATH.read_text(encoding='utf8'))['documents']}

def expand(q):
    words = set(re.findall('[a-z0-9]+', q.lower()))
    terms = [v.split()[0] for v, _ in NOTES.values() if words.intersection(v.split()[1:])]
    return ' '.join([q, *terms])

def localize(rows, lang):
    for row in rows:
        if lang == 'ru' and 'ru' in row:
            row['text'] = row['ru']
    return rows
