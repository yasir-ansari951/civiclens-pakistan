> Historical 14-article pilot. See README.md for the expanded library and bilingual evaluation. Select the 2024 pilot in Evaluation to reproduce this view.

# CivicLens class presentation outline

1. **Title and team** — CivicLens Pakistan; course, instructor, actual team names.
2. **Problem** — everyday questions do not always use constitutional article wording; unsupported LLM answers are hard to trust.
3. **Research question and objectives** — compare BM25, dense and hybrid RRF retrieval.
4. **Dataset and provenance** — 14 selected article summaries, 20 pilot queries, official Pakistan Code PDF, 2024 version date.
5. **System workflow** — question → BM25 + embeddings → RRF → cited passages → optional Gemini answer.
6. **Models and methods** — BM25 parameters, `gemini-embedding-2` (768-D), Gemini Flash generation, RRF.
7. **Implementation demo** — run a question, change retrieval method, inspect cited article/source.
8. **Evaluation** — insert actual Recall@5, Precision@5, MRR@5 and nDCG@5 results after running `python evaluate.py`.
9. **Error analysis** — show one query where keyword and dense search differ; note if dense/hybrid were unavailable.
10. **Novelty and limitations** — independent UI/code/data/questions; small 2024 snapshot; source link and human verification required.
11. **Future work** — larger official corpus, independent qrels, Urdu queries, amendment/version tracking, human answer review.
12. **Conclusion and references** — hybrid comparison, evidence visibility, official sources.

Do not invent metric values. Use the CSV emitted by the evaluator and preserve the actual run configuration.
