# GitHub and Vercel

1. Create an empty GitHub repository in your account. Publish the contents of CivicLens at the repository root. Include api, public, data, artifacts and vercel.json. The included Git bundle can also be cloned with git clone CivicLens.bundle CivicLens.
2. In https://vercel.com/new import that repository. Choose Other and the root that contains vercel.json. The static assets are prepared in public. Python functions use requirements.txt. No Node build is needed.
3. For generated replies, sign in at https://aistudio.google.com/apikey and create a dedicated key. In Vercel project settings add GEMINI_API_KEY as a sensitive environment variable. Keep it out of code and chat. Set GEMINI_GENERATION_MODEL to a supported Flash model if needed. Redeploy after changing settings. Keep deployment access restricted when using your own quota. The hosted endpoint has no built-in per-user quotas.
4. The Python function serves requests via /service. The frontend stores chat history in IndexedDB. Uploads support text PDFs, UTF-8 TXT and Markdown up to 4 MB. Server extraction and ranking are transient. Existing cited excerpts stay in history after removing a document.
5. The bundled index is for the archived pilot. Live search works with BM25 without a key. Vercel rebuilds missing or changed vectors with the configured Gemini key. Store the key in production settings only.
6. After editing static files run python prepare.py before committing. The hosted adapter public/browser.js is maintained separately. Do not commit .env, runtime databases or private files.

Desktop setup and publication use separate environments. A Git commit alone does not establish that a deployment succeeded.
