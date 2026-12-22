# CivicLens Pakistan

A bilingual Information Retrieval course project that helps students trace plain-language questions to constitutional articles. Select English or Roman Urdu, ask a question and open a numbered citation to inspect the evidence.

## Research question

When a student uses everyday phrasing, how often does the intended article appear in the top five results? The downloadable evaluator compares lexical search, semantic search and reciprocal rank fusion. The chat interface adds a curated Roman Urdu dictionary for terms such as taleem and raazdari. The original English baseline runs without expansion so it remains comparable with the archived rankings.

## Run locally

Use Python 3.10 or newer. Windows users can launch run_windows.bat. For other systems run the following in the project directory.

    python -m pip install -r requirements.txt
    python server.py --open

Choose Roman Urdu and try “Muft taleem kis umar tak milti hai?” Select S1, open the Pakistan Code link and compare the summary with Article 25A. Attach sample_notes.txt to try document search. The desktop server saves extracted passages and chats in workspace.sqlite3.

## Models and evaluation

BM25 can retrieve and display study notes without an account. For AI answers, copy .env.example to .env locally and set GEMINI_API_KEY. Choose model identifiers available to your Google project. Enable Gemini in the composer. The answer generator checks source numbers against the returned passages. This check cannot establish that every claim is supported.

## Retrieval results

[Live application](https://civiclens-pakistan.vercel.app/) · [Per-question rankings](artifacts/evaluation_results.csv)

| Method | Recall@5 | Precision@5 | MRR@5 | nDCG@5 |
|---|---:|---:|---:|---:|
| BM25 | 0.5500 | 0.1200 | 0.4667 | 0.4881 |
| Gemini dense | 1.0000 | 0.2100 | 1.0000 | 1.0000 |
| Hybrid RRF | 0.9500 | 0.2000 | 0.7500 | 0.8012 |

The December 22, 2026 run used 20 English pilot questions, 21 relevance labels and 14 article summaries. The questions were authored alongside the summaries. These rankings cannot establish general accuracy or the correctness of AI answers. With only 21 relevant labels across 100 result slots, the highest possible average Precision@5 is 0.21.

Q08 asks about choosing a career or running a shop. Dense retrieval ranked Article 18 first. Fusion dropped it outside the top five. Inspect the saved ranks in Evaluation to see how combining results can reduce recall.

The included index holds 768-dimensional Gemini Embedding 2 vectors for public constitutional summaries. Select Dense or Hybrid in the composer. The Gemini checkbox separately controls answer generation. Uploaded files use BM25. Query embeddings require a server-side Gemini key. Vercel reuses matching document vectors by content hash. To refresh the benchmark, run python evaluate.py with the key configured, then python prepare.py. Without a key the evaluator writes a separate BM25-only CSV.

## Deploy

See DEPLOY.md for GitHub and Vercel. Local and hosted histories are independent. Browser data can be cleared by the browser. The hosted endpoint receives uploaded files to extract text and receives their passages again for search. Gemini receives selected context only when AI generation is selected. Dense search sends the query to Google.

## Scope and credits

The 14 paired study notes cover selected articles in the [October 2024 Constitution](https://pakistancode.gov.pk/pdffiles/administrator9d8e2ecc414c6d3371ac41114b61a2c4.pdf). They are simplified educational summaries. Later amendments can change the law. Verify the applicable edition before relying on it. No comprehensive coverage of tenancy, employment or family statutes is claimed.

[QaanoonSathiAPP](https://github.com/TajHussain7/QaanoonSathiAPP) inspired the legal research workflow. [AskQanoon](https://askqanoon.vercel.app/) inspired language selection and numbered evidence links. The course implementation uses separate code, summaries and pilot questions. AI assistance was used in implementation, study notes and documentation.
