> Historical 14-article pilot. See README.md for the expanded library and bilingual evaluation. Select the 2024 pilot in Evaluation to reproduce this view.

# CivicLens Pakistan: Hybrid Legal Retrieval with Evidence Attribution

## Project proposal

**Course area:** Information Retrieval / Large Language Models  
**Project type:** Retrieval-augmented generation (RAG) with an IR evaluation study  
**Research question:** Does hybrid retrieval combining BM25 and dense embeddings rank relevant constitutional articles better than either method alone for plain-language questions?

### Abstract
CivicLens is a small, source-auditable legal information prototype. It retrieves article-level summaries from a manually curated corpus based on Pakistan Code's official Constitution PDF. The system compares BM25, dense semantic retrieval and Reciprocal Rank Fusion (RRF), then optionally gives retrieved passages to a Gemini LLM for a grounded explanation. It exposes the source citation and passage beside any answer. A separately authored query set and article-level relevance labels support a pilot evaluation. The app is not a legal adviser and the dataset is not a current-law guarantee.

### Problem
People often phrase a legal question differently from the formal title or terminology of a constitutional article. Keyword retrieval can miss a relevant article when the words differ, while an LLM without retrieval can invent or misstate legal material. The project evaluates retrieval methods and makes supporting evidence visible before a reader relies on an answer.

### Objectives
1. Curate an explicitly versioned corpus with a source URL and article citation on every record.
2. Implement BM25, dense embeddings and RRF hybrid ranking.
3. Compare methods using manually assigned query-to-article relevance labels.
4. Generate optional LLM answers from retrieved passages and show those passages alongside the answer.
5. Record retrieval misses, unsupported-answer cases and dataset limitations.

## System design

```mermaid
flowchart LR
  A[Question] --> B[BM25]
  A --> C[Gemini query embedding]
  B --> D[RRF fusion]
  C --> D
  D --> E[Top articles and source citations]
  E --> F[Gemini answer, optional]
  E --> G[Browser evidence panel]
  F --> G
```

BM25 is available locally without an API key. Dense retrieval needs a Gemini API key and a saved vector index. Hybrid fusion combines rank positions with RRF (`k=60`) to avoid directly mixing scores on different scales. Generation is a separate stage: its answer includes the retrieved context and a strict source-grounding prompt, while the UI still exposes the evidence directly.

### Data design
Each document record has a stable ID, law title, article citation, section number, topic tags, a project-written plain-language summary, official source URL, and printed page. The bundled seed data has 14 articles and is based on a 2024 Pakistan Code Constitution edition amended through the Twenty-sixth Amendment. The summaries are not quotations and are not a substitute for reading the official text. The original project referenced by the student is not used as source code or data.

The original 20-query benchmark lives in `../data/queries.json`. Each query has one or more manually assigned relevant article IDs. Add more varied questions and use a second reviewer to label relevance before making stronger claims.

## Method and evaluation

### Retrieval methods

- **BM25:** term-based ranking with `k1=1.5`, `b=0.75`.
- **Dense:** cosine similarity from `gemini-embedding-2`, 768 dimensions, with task-specific document and query embeddings.
- **Hybrid:** Reciprocal Rank Fusion of BM25 and dense ranks.

### Metrics

- **Recall@5:** share of relevant article IDs in the top five.
- **Precision@5:** share of the top five article IDs judged relevant.
- **MRR@5:** reciprocal rank of the first relevant article.
- **nDCG@5:** discounted ranking quality for the judged relevant article set.

`evaluate.py` runs every available method against the same query set and saves per-query rankings and metrics to `artifacts/evaluation_results.csv`. The current 20 queries are a pilot and overlap with the article-summary design; report this limitation. For a stronger experiment, add 50–100 questions independently written by classmates, label article relevance before running rankings, and report who judged the data. Do not fabricate scores: run the script in the final environment and paste the actual output into the report.

### Generation review
Review 10–20 generated answers by hand. Mark each as supported, partly supported, unsupported, or abstained. Separately check whether its article citation matches the evidence. Report those counts independently from retrieval metrics; fluent text is not proof of correctness.

## Novelty and contribution

This is not a copy of the referenced app. It has a different name and interface, does not include that project's code or QA dataset, and uses a new source manifest and question/qrels set. Its course contribution is a reproducible comparison of BM25, dense and RRF hybrid retrieval with per-passage source attribution and a documented 2024 source snapshot. The novelty claim is intentionally modest: the prototype applies these methods to this curated pilot corpus; it does not claim a new retrieval algorithm.

## Work plan and team roles

| Phase | Work | Output |
|---|---|---|
| 1. Audit | Verify source edition, record source metadata, review summaries | Versioned corpus and provenance notes |
| 2. IR build | Create BM25 and dense indices; implement RRF | Three ranked retrieval methods |
| 3. RAG build | Connect top passages to LLM; show evidence | Grounded answer demo |
| 4. Evaluation | Add queries/qrels; calculate metrics; inspect errors | Metrics CSV and error analysis |
| 5. Presentation | Demonstrate cases, explain limits and findings | Report and class presentation |

| Suggested member role | Responsibility |
|---|---|
| Dataset and source reviewer | Check articles, source URLs, edition/date and summary accuracy |
| IR researcher | Query design, relevance labels, rankers, metrics and error analysis |
| LLM/backend developer | Embeddings, retrieval fusion, prompt and API handling |
| UI/report lead | Demo, evidence display, report and presentation |

Adjust these roles to match your actual group and members.

## Risks and limitations

- The bundled source is a 2024 Constitution edition; legal text and amendments can change.
- Pakistan Code itself says its material can be under review and directs readers to Gazette notifications when in doubt.
- Plain-language summaries omit detail and are not exact statutory text.
- The corpus is small, English in the original pilot and restricted to selected constitutional articles.
- Twenty queries are too few for broad performance claims; article-level relevance labels do not evaluate answer completeness.
- LLM output may still overstate or misread retrieved material. API availability and quota limits can affect the demo.

## Conclusion

CivicLens provides a complete small RAG pipeline for a course demonstration: source-aware data, ingestion support, BM25, dense and hybrid retrieval, optional grounded generation, a web interface and IR evaluation. The strongest defensible result is a measured comparison on the project's labeled pilot queries, accompanied by explicit limitations and human-reviewed examples.

## Retrieval results

[Live application](https://civiclens-pakistan.vercel.app/) · [Per-question rankings](../artifacts/evaluation_results.csv)

| Method | Recall@5 | Precision@5 | MRR@5 | nDCG@5 |
|---|---:|---:|---:|---:|
| BM25 | 0.5500 | 0.1200 | 0.4667 | 0.4881 |
| Gemini dense | 1.0000 | 0.2100 | 1.0000 | 1.0000 |
| Hybrid RRF | 0.9500 | 0.2000 | 0.7500 | 0.8012 |

The December 22, 2026 run used 20 English pilot questions, 21 relevance labels and 14 article summaries. The questions were authored alongside the summaries. These rankings cannot establish general accuracy or the correctness of AI answers. With only 21 relevant labels across 100 result slots, the highest possible average Precision@5 is 0.21.

Q08 asks about choosing a career or running a shop. Dense retrieval ranked Article 18 first. Fusion dropped it outside the top five. Inspect the saved ranks in Evaluation to see how combining results can reduce recall.

The included index holds 768-dimensional Gemini Embedding 2 vectors for public constitutional summaries. Select Dense or Hybrid in the composer. The Gemini checkbox separately controls answer generation. Uploaded files use BM25. Query embeddings require a server-side Gemini key. Vercel reuses matching document vectors by content hash. To refresh the benchmark, run python evaluate.py with the key configured, then python prepare.py. Without a key the evaluator writes a separate BM25-only CSV.

## Interactive research workspace

The local Python server stores chats, source selections per turn and extracted file passages in SQLite. The browser uses a collapsible sidebar and separate conversation and evaluation views. Users can inspect scores, ranked sources and the original PDF link for constitutional summaries. The document workflow searches one selected upload at a time. This keeps course notes separate from the fixed benchmark. A follow-up option adds the previous question for that source to the current query.

The evaluation view recalculates four metrics from stored article rankings at cutoffs one through five. Selecting a query reveals the relevant and returned IDs. For Q03 the saved BM25 run returned no results. The question uses “force” and “work”, while the summary uses “forced labour”. Exact token matching misses this wording. This example motivates a semantic comparison when vectors are available.
