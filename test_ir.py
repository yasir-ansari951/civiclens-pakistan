import csv
import io
import json
import unittest
from unittest.mock import patch

import server
from api.civic import handler
from evaluate import score, RETRIEVER as PILOT
from retrieval import RETRIEVER, Retriever


class RetrievalTests(unittest.TestCase):
    def test_article_lookup(self):
        for doc in RETRIEVER.docs:
            section = doc["section"]
            with self.subTest(section=section):
                rows = RETRIEVER.chat_search("Article " + section)
                self.assertEqual([r["id"] for r in rows], [doc["id"]])
        self.assertEqual(RETRIEVER.chat_search("Article 999"), [])
        rows = RETRIEVER.chat_search("Compare Articles 19 and 19-A")
        self.assertEqual([r["section"] for r in rows], ["19", "19A"])

    def test_followup(self):
        search = RETRIEVER.chat_search
        self.assertEqual(search("Art. 19-A", "Article 25")[0]["section"], "19A")
        self.assertEqual(search("Which ages?", "Dafa 25A")[0]["section"], "25A")

    def test_chat_endpoints(self):
        for question, section in [("Article 19", "19"), ("Article 25", "25"),
                                  ("Muft taleem kis umar tak milti hai?", "25A")]:
            body = dict(query=question, lang="ru")
            with patch.object(server, "DB", ":memory:"):
                local = server.route("/api/search", body)
            request = object.__new__(handler)
            raw = json.dumps(body).encode()
            request.headers = {"Content-Length": str(len(raw))}
            request.rfile = io.BytesIO(raw)
            with patch.object(request, "emit") as emit:
                request.do_POST()
            self.assertEqual(local["results"][0]["section"], section)
            self.assertEqual(emit.call_args.args[0]["results"], local["results"])

    def test_upload_isolation(self):
        engine = Retriever([dict(id="note", citation="Notes", text="Article 19")])
        self.assertEqual(engine.chat_search("Article 19")[0]["id"], "note")

    def test_saved_rankings(self):
        with server.CSV.open(encoding="utf-8-sig") as f:
            rows = list(csv.DictReader(f))
        self.assertEqual(len(rows), 60)
        for row in rows:
            ids = row["top_ids"].split(" | ") if row["top_ids"] else []
            if row["method"] == "bm25":
                self.assertEqual(ids, [r["id"] for r in PILOT.search(row["query"], "bm25")])
            values = score([dict(id=x) for x in ids], set(row["relevant_ids"].split(" | ")))
            for key, value in zip(("recall", "precision", "mrr", "ndcg"), values):
                self.assertAlmostEqual(value, float(row[key+"@5"]))

    def test_live_collection(self):
        self.assertEqual(len(RETRIEVER.docs), 49)
        self.assertEqual(len(PILOT.docs), 14)
        for d in RETRIEVER.docs:
            self.assertTrue(d['ru'] and d['text'])
            self.assertTrue(d['source_url'].endswith('#page=' + d['printed_page']))
        self.assertIn('omitted', RETRIEVER.chat_search('Article 184')[0]['text'])
        self.assertEqual(RETRIEVER.chat_search('Article 175E')[0]['section'], '175E')

    def test_bilingual_rankings(self):
        from benchmark import rankings
        from config import ROOT
        rows = list(rankings())
        self.assertEqual(len(rows), 40)
        ids = {doc['id'] for doc in RETRIEVER.docs}
        self.assertTrue(all(r['relevant_ids'] in ids for r in rows))
        for directory in ('static', 'public'):
            path = ROOT / directory / 'live.json'
            self.assertEqual(rows, json.loads(path.read_text(encoding='utf8')))

    def test_compare_shared_embedding(self):
        dense = [(d, 1/(i+1)) for i,d in enumerate(RETRIEVER.docs)]
        with patch.object(RETRIEVER, 'vectors', {'mock': [1]}), patch.object(
                RETRIEVER, 'dense', return_value=dense) as model:
            report = RETRIEVER.compare('taleem', '', True)
            model.assert_called_once_with('taleem education')
            self.assertEqual(set(report['ms']), {'bm25','dense','hybrid'})
            for name, rows in report['groups'].items():
                self.assertEqual(rows, RETRIEVER.search(report['effective'],name))

    def test_trace_and_offline_comparison(self):
        hits, trace = RETRIEVER.measured('taleem','','bm25')
        self.assertEqual(trace['added'], ['education'])
        self.assertGreaterEqual(trace['ms'], 0)
        comparison = RETRIEVER.compare('taleem','',False)
        self.assertEqual(comparison['groups'], {'bm25': hits})
        self.assertTrue(RETRIEVER.measured('Article 25A')[1]['exact'])
