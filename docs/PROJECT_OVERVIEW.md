> Historical 14-article pilot. See README.md for the expanded library and bilingual evaluation. Select the 2024 pilot in Evaluation to reproduce this view.

# One-minute project overview

**CivicLens Pakistan** is a class project that tests whether combining traditional BM25 retrieval and dense LLM embeddings can find relevant constitutional articles from ordinary-language questions. It then optionally sends the top retrieved article summaries to a Gemini model. The interface keeps the article citation, summary, score, and official PDF link beside the answer.

**Input:** English question.  
**Output:** ranked source-linked article summaries, and optionally an LLM-generated explanation.  
**Research methods:** BM25; dense Gemini embeddings; Reciprocal Rank Fusion.  
**Evaluation:** Recall@5, Precision@5, MRR@5 and nDCG@5 over 20 hand-labeled pilot questions.  
**Original work:** independent system, own UI, own curated summaries, own questions/qrels and own evaluation framing.  
**Main limits:** only 14 summaries, only one 2024 edition, English pilot with Roman Urdu chat support, pilot labels, no personalized legal advice.
