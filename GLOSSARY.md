# Glossary

- **Oracle CX Workbench**: Local-only browser REST API workbench (`docs/index.html`, `docs/styles.css`, `docs/app.js`) for exploring and executing Oracle CX Sales & B2B Service REST APIs.
- **Workbench Collection JSON**: Normalized JSON file under `docs/` consumed by `docs/app.js` containing grouped CX modules, endpoints, parameters, headers, and sample bodies.
- **Postman v2.1 Export**: Clean, normalized Postman Collection v2.1 JSON file generated from the ingested Oracle CX endpoints.
- **`{{base_url}}`**: Template variable for the Oracle CX REST API base URL (default: `https://your-pod.fa.ocs.oraclecloud.com/crmRestApi/resources/latest`).
- **Loopback Launcher (`serve.py`)**: Cross-platform Python 3 stdlib script that runs pre-flight checks, starts a detached `http.server` bound to `127.0.0.1`, and opens the workbench in the default browser.
