# Specification: Oracle CX Sales & B2B Service REST API Workbench

## 1. Overview
Build a local-only **Oracle CX Sales & B2B Service REST API Workbench** in `/Users/saikumargudelly/Projects/oracle-cx-rest-api-collection` matching the exact UI architecture, design tokens, layout containment, security hardening, and `serve.py` launcher of `oracle-fusion-rest-api-collection` and `ofsc-postman-collection`.

## 2. Data Ingestion & Normalization (`scripts/build_cx_collection.py`)
- **Input:**
  - `Oracle_CX_Sales_B2B_Service_REST_API_2026.postman_collection.json` (9,590 requests across 383 top-level folders)
  - `Oracle_CX_Sales_B2B_Service_Environment.postman_environment.json`
- **Outputs:**
  1. `docs/cx-collection.json`: Compact normalized JSON consumed by `docs/app.js` with:
     - Top-level `info` (`name`, `version`, `totalModules`, `totalEndpoints`)
     - `variables` (`base_url`: `https://your-pod.fa.ocs.oraclecloud.com`, `apiVersion`: `latest`, `username`, `password`, `token`, `restFrameworkVersion`: `4`)
     - `modules`: ~15 logical Oracle CX modules (e.g., `Accounts`, `Contacts`, `Leads`, `Opportunities`, `B2B Service Requests`, `Queues`, `Activities`, `Assets`, `Knowledge`, `Campaigns & Marketing`, `Territory & Assignment`, `Partners & Channels`, `Contracts & Subscriptions`, `Analytics & Predictions`, `Setup & Administration`) preserving sub-resource folder paths, unique endpoint `id`s (collision-suffixed `-2`, `-3`), exact HTTP methods (`GET`, `POST`, `PATCH`, `PUT`, `DELETE`), full normalized paths (`{{base_url}}/crmRestApi/resources/{{apiVersion}}/...`, `{{base_url}}/fscmRestApi/resources/{{apiVersion}}/...`, `{{base_url}}/api/boss/data/...`, etc. so all 9,590 endpoints resolve accurately), summaries/descriptions, path parameters, standard Fusion CX query parameters (`q`, `fields`, `expand`, `onlyData`, `limit`, `offset` on `GET` endpoints where applicable), default headers (`REST-Framework-Version: 4`, preserving `Content-Type: application/json` on `/api/boss/data` and `application/vnd.oracle.adf.resourceitem+json` on ADF write methods), and sample request bodies. Stripped of Postman boilerplate (`protocolProfileBehavior`, disabled empty headers, redundant `url.host`/`url.path`) and serialized compactly.
  2. `oracle-cx.postman_collection.json`: Clean normalized Postman v2.1 export file at repo root with `{{base_url}}` variables and clean module grouping.
  3. `oracle-cx.postman_environment.json`: Clean Postman environment export with `base_url`, `username`, `password`, `token`, `restFrameworkVersion`.

## 3. Workbench UI (`docs/index.html`, `docs/styles.css`, `docs/app.js`)
- **Branding & Layout:**
  - Rebranded for **Oracle CX Sales & B2B Service REST API Workbench** (`Oracle CX API Workbench` in header, `2026` / `v4` badge).
  - Exact design tokens and layout containment from `oracle-fusion-rest-api-collection/docs/styles.css`.
  - Sidebar footer retains layout containment and pinned attribution link: `Saikumar Gudelly` -> `https://saikumargudelly.is-a.dev/`.
  - Connection drawer includes `Base URL`, `Basic`/`Bearer` auth toggle, `Username`, `Password`, `Token`, `Advanced` (`FW` = `4`), `Test`, `Remember` checkbox (persisting to `localStorage` when checked, `sessionStorage` when unchecked), and `Clear`.
  - **Lazy Sidebar Tree Rendering & Debounced Search:** With 9,590 endpoints, render module headers first and lazily populate endpoint DOM nodes on module expand, `selectEndpoint()`, or debounced search (~120ms, capping auto-expanded results at 200 items with a "Show more" control).
  - **CX Connection Test:** `testConnection()` targets `/crmRestApi/resources/${version}/accounts?limit=1`.
  - **Local-Only Fetch:** Remove any `raw.githubusercontent.com` fallback; load `./cx-collection.json` locally.
  - **CORS Guidance Banner:** Document `python3 serve.py` (macOS/Linux) and `python serve.py` (Windows) alongside `window.location.origin`.

## 4. Security Hardening
- CSP `<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; connect-src *; img-src 'self' data:; object-src 'none'; base-uri 'self';">` in `docs/index.html`.
- Remove all inline event handlers (including `onsubmit="return false"` in `docs/index.html`) and attach `preventDefault()` in `docs/app.js`.
- `escapeHtml()` escapes `&`, `<`, `>`, `"`, `'`. Every `.innerHTML` assignment in `docs/app.js` (including `ep.method`, `h.method`, `h.status`, `h.latency`, parameters, headers, URLs) uses `escapeHtml(...)` or `textContent`.
- No `.github/workflows/` files and zero `github.io` URLs anywhere.
- Zero real company pod slugs or credentials.

## 5. Cross-Platform Launcher (`serve.py`) & Docs (`README.md`)
- `serve.py` using only Python 3 stdlib (`os`, `socket`, `subprocess`, `sys`, `time`, `webbrowser`, `importlib`), bound strictly to `127.0.0.1` (default port `8080`, optional CLI port arg).
- Pre-flight prints `[OK]` or `[MISSING]` for Python Runtime (`>= 3.8`), Required Stdlib Modules (`http.server`, `socket`, `subprocess`, `webbrowser`, `json`), Workbench Bundle Integrity (`docs/index.html`, `docs/app.js`, `docs/styles.css`, `docs/cx-collection.json`), and Loopback Port (`127.0.0.1:8080`).
- Spawns detached background server (`DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP` on Windows, `start_new_session=True` on macOS/Linux) and opens `http://localhost:8080`.
- `README.md` documents `python3 serve.py` (macOS/Linux), `python serve.py` (Windows), module summary, and local-only setup.
