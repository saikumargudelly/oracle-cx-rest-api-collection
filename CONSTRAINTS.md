# Project Constraints

## 1. Architecture & Parity
- Match the UI architecture, design tokens, layout containment, and `serve.py` launcher pattern of `oracle-fusion-rest-api-collection` and `ofsc-api-collection`.
- Keep the repository strictly local-only for hosting: no GitHub Pages deployment workflows and no `github.io` URLs anywhere in the codebase. Only `.github/workflows/release-watch.yml` is permitted for release monitoring and GitHub Release/Issue alerts.

## 2. Security & Privacy
- Keep credentials in memory/`sessionStorage` by default, and persist to `localStorage` only when the user explicitly checks the "Remember" checkbox (matching `oracle-fusion-rest-api-collection`).
- Enforce strict Content Security Policy in `docs/index.html`:
  `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; connect-src *; img-src 'self' data:; object-src 'none'; base-uri 'self';`
- Escape all dynamic values in `.innerHTML` assignments via `escapeHtml(...)` (escaping `&`, `<`, `>`, `"`, `'`) or use `textContent`.
- Zero real company pod slugs, credentials, or `github.io` references in workspace or git history.

## 3. Launcher (`serve.py`)
- Python 3 standard library only (`os`, `socket`, `subprocess`, `sys`, `time`, `webbrowser`, `importlib`); zero external packages.
- Bind strictly to `127.0.0.1` (default port `8080`, optional CLI port argument).
- Run visible pre-flight checks (`[OK]` / `[MISSING]`) before spawning detached background server and opening `http://localhost:8080`.

## 4. Verification Bar
- `python3 -m py_compile serve.py` passes with exit code 0.
- `node --check docs/app.js` passes with exit code 0.
- `python3 serve.py` pre-flight passes and serves the workbench on `http://127.0.0.1:8080`.
- Zero missing DOM IDs referenced in `docs/app.js`.
- Zero unescaped dynamic `.innerHTML` sinks, zero unconditional/default `localStorage` credential writes (only when `Remember` is checked), zero `github.io` or real pod references.
