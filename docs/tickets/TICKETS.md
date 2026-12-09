# Implementation Tickets

1. **T1 — Data Ingestion & Normalization (`scripts/build_cx_collection.py`)** [depends: none]
   - Parse `Oracle_CX_Sales_B2B_Service_REST_API_2026.postman_collection.json` (9,590 endpoints).
   - Map 383 top-level folders into logical Oracle CX modules.
   - Normalize paths to `{{base_url}}/...`, add standard CX query params (`q`, `fields`, `expand`, `onlyData`, `limit`, `offset`) and default headers (`REST-Framework-Version: 4`, `Content-Type: application/vnd.oracle.adf.resourceitem+json`).
   - Output compact `docs/cx-collection.json`, `oracle-cx.postman_collection.json`, and `oracle-cx.postman_environment.json`.

2. **T2 — Workbench UI & Security Hardening (`docs/index.html`, `docs/styles.css`, `docs/app.js`)** [depends: T1]
   - Port `oracle-fusion-rest-api-collection/docs/` architecture, design tokens, layout containment, and `Saikumar Gudelly` footer link.
   - Add CSP `<meta>` tag, strict `escapeHtml` (`&`, `<`, `>`, `"`, `'`), and audit all `.innerHTML` sinks.
   - Implement lazy module tree rendering + fast search across 9,590 endpoints.
   - Keep `Remember` checkbox (`localStorage` when checked, `sessionStorage` when unchecked), local-only fetch (no `raw.githubusercontent.com`), and updated CORS guidance banner.

3. **T3 — Cross-Platform Loopback Launcher & Docs (`serve.py`, `README.md`, `.gitignore`)** [depends: T1, T2]
   - Create `serve.py` (stdlib only, `127.0.0.1:8080`, pre-flight `[OK]`/`[MISSING]` checks, detached background spawn, browser launch).
   - Create `README.md` and `.gitignore`.

4. **T4 — Verification, Security Audit, Git Init & Push to `main`** [depends: T1, T2, T3]
   - Run `python3 -m py_compile serve.py`, `node --check docs/app.js`, DOM ID cross-check, `serve.py` pre-flight & live HTTP check, and workspace/git history scan.
   - Initialize git, commit cleanly, push to `main` (if remote configured/provided), and output pass/fail audit table.
