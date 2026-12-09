# Oracle CX Sales & B2B Service REST API Workbench

A 100% local-only browser workbench and normalized Postman v2.1 collection covering **9,590 endpoints** across **16 Oracle CX Sales & B2B Service modules** (`2026.09.30`).

## Quick Start (Local Workbench)

Run the zero-dependency Python 3 loopback launcher from the repository root:

- **macOS / Linux:**
  ```bash
  python3 serve.py
  ```
- **Windows:**
  ```powershell
  python serve.py
  ```

Optional custom port (default `8080`, bound strictly to `127.0.0.1`):
```bash
python3 serve.py 9090
```

`serve.py` runs a pre-flight check for Python (`>= 3.8`), required standard library modules, workbench bundle integrity (`docs/index.html`, `docs/app.js`, `docs/styles.css`, `docs/cx-collection.json`), and loopback port availability, then starts a detached background HTTP server and opens `http://localhost:8080`.

## Postman Import

Import both files at the repository root into Postman:
- `oracle-cx.postman_collection.json`
- `oracle-cx.postman_environment.json`

Configure `base_url` (e.g., `https://your-pod.fa.ocs.oraclecloud.com`), `apiVersion` (`latest`), and your `Basic` (`username` / `password`) or `Bearer` (`token`) credentials.

## Covered Oracle CX Modules (16 Modules · 9,590 Endpoints)

| Module | Endpoints |
| :--- | ---: |
| Accounts & Parties | 807 |
| Contacts & Users | 315 |
| Leads & Campaigns | 923 |
| Opportunities & Forecasting | 800 |
| B2B Service Requests & Cases | 861 |
| Queues & Omnichannel | 429 |
| Activities & Action Plans | 304 |
| Assets, Maintenance & Field Service | 359 |
| Knowledge & SmartText | 212 |
| Subscriptions & Contracts | 2,170 |
| Incentive Compensation | 401 |
| Partners & Channels | 531 |
| Products & Pricing | 261 |
| Territories, Resources & Access | 135 |
| AI, Analytics & Orchestration | 254 |
| Setup, Metadata & Integration | 828 |

## Security & Privacy

- **100% Client-Side & Local-Only:** No telemetry, no external backend, and no cloud-hosted pages.
- **Content Security Policy:** Strict CSP (`script-src 'self'`, `object-src 'none'`, `base-uri 'self'`).
- **XSS Hardening:** All dynamic endpoint names, descriptions, parameters, headers, and response payloads are HTML-escaped via `escapeHtml()` or assigned with `textContent`.
- **Credential Storage:** Credentials stay in `sessionStorage` by default and are written to `localStorage` only when **Remember** is checked, under `cx_workbench_*` namespaced keys.
