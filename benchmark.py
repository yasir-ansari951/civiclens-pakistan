"""Matched bilingual development questions for the expanded chat collection."""
import csv
import json
from config import ROOT
from retrieval import RETRIEVER

def rankings():
    with (ROOT / 'data/bilingual.tsv').open(encoding='utf8') as stream:
        for i, row in enumerate(csv.DictReader(stream, delimiter='\t'), 1):
            for language in ('English', 'Roman Urdu'):
                question = row[language]
                hits = RETRIEVER.chat_search(question)
                yield dict(query_id=f'B{i:02}', query=question, method=language,
                           top_ids=' | '.join(d['id'] for d in hits),
                           relevant_ids='PK-CONST-A' + row['section'])

def build():
    rows = list(rankings())
    (ROOT / 'static/live.json').write_text(json.dumps(rows, indent=2), encoding='utf8')
    with (ROOT / 'static/live.csv').open('w', newline='', encoding='utf8') as stream:
        writer = csv.DictWriter(stream, fieldnames=list(rows[0]), lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)

if __name__ == '__main__':
    build()
