> Historical 14-article pilot. See README.md for the expanded library and bilingual evaluation. Select the 2024 pilot in Evaluation to reproduce this view.

# Demo checklist

- [ ] Extract the project ZIP into a folder.
- [ ] Open PowerShell or a terminal in that folder.
- [ ] Run `python server.py` and open `http://127.0.0.1:8000`.
- [ ] Show BM25 first; no key required.
- [ ] For dense/hybrid retrieval and generated answers, set a private Gemini key and use the supplied index.
- [ ] Restart the server, confirm `/api/health` reports a dense index, and compare the same question in all methods.
- [ ] Click each official source link and explain that bundled content is a 2024 summary snapshot.
- [ ] Run `python evaluate.py` before presenting results; use actual output only.
- [ ] Keep the API key out of screen recordings, submitted source files and screenshots.
- [ ] Say clearly that this is an academic retrieval demo, not legal advice.


## Chat interface demonstration

1. Choose New chat and ask about education. Expand Sources and open the PDF.
2. Select Follow-up and ask which ages are covered. Explain the previous-question context.
3. Attach sample_notes.txt with + and ask “Where is the workshop?” Show the passage rank and switch back to Constitution.
4. Rename the chat, reload the page and find it by searching history. Switch between light and dark mode.
5. Open Evaluation. Select Recall at top five, inspect Q03 and compare its empty ranking with the labeled article. Change to top one and explain the effect of the cutoff.
