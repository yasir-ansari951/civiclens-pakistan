## Retrieval results

[Live application](https://civiclens-pakistan.vercel.app/) · [Per-question rankings](evaluation_results.csv)

| Method | Recall@5 | Precision@5 | MRR@5 | nDCG@5 |
|---|---:|---:|---:|---:|
| BM25 | 0.5500 | 0.1200 | 0.4667 | 0.4881 |
| Gemini dense | 1.0000 | 0.2100 | 1.0000 | 1.0000 |
| Hybrid RRF | 0.9500 | 0.2000 | 0.7500 | 0.8012 |

The December 22, 2026 run used 20 English pilot questions, 21 relevance labels and 14 article summaries. The questions were authored alongside the summaries. These rankings cannot establish general accuracy or the correctness of AI answers. With only 21 relevant labels across 100 result slots, the highest possible average Precision@5 is 0.21.

Q08 asks about choosing a career or running a shop. Dense retrieval ranked Article 18 first. Fusion dropped it outside the top five. Inspect the saved ranks in Evaluation to see how combining results can reduce recall.

The included index holds 768-dimensional Gemini Embedding 2 vectors for public constitutional summaries. Select Dense or Hybrid in the composer. The Gemini checkbox separately controls answer generation. Uploaded files use BM25. Query embeddings require a server-side Gemini key. Vercel reuses matching document vectors by content hash. To refresh the benchmark, run python evaluate.py with the key configured, then python prepare.py. Without a key the evaluator writes a separate BM25-only CSV.
