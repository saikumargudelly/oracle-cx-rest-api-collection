# Oracle CX Sales & B2B Service REST API Collection

[![Release](https://img.shields.io/badge/Release-26D-0A85EA?style=flat-square)](https://github.com/saikumargudelly/oracle-cx-rest-api-collection/releases/tag/26D)
[![API Coverage](https://img.shields.io/badge/Coverage-100%25%20(9%2C590%20Endpoints)-brightgreen?style=flat-square)](https://docs.oracle.com/en/cloud/saas/sales/faaps/index.html)
[![Postman Schema](https://img.shields.io/badge/Postman-v2.1.0-FF6C37?style=flat-square&logo=postman&logoColor=white)](https://schema.getpostman.com/json/collection/v2.1.0/collection.json)
[![License](https://img.shields.io/badge/License-MIT-gray?style=flat-square)](LICENSE)

Production-aligned Postman collection and local workbench providing 100% complete coverage (9,590 endpoints across 16 Oracle CX modules) for Oracle CX Sales & B2B Service Update **26D** (API Spec `2026.09.30`).

---

## Quick Start (Local Workbench)

Run the zero-backend Oracle CX API Workbench locally on `http://localhost:8080`:

```bash
git clone https://github.com/saikumargudelly/oracle-cx-rest-api-collection.git
cd oracle-cx-rest-api-collection
python3 serve.py   # macOS / Linux
python serve.py    # Windows
```

- **100% Local & Client-Side:** Your Base URL, credentials, custom endpoints, and request history stay in your browser (`sessionStorage` by default, or optional `localStorage` when **Remember** is checked under `cx_workbench_*` keys).
- **Direct vs. Local Proxy Mode:** Calls your CX Cloud pod directly via `fetch()`. If your browser blocks CORS, click **Set Proxy to http://localhost:8010/proxy & Retry** in the inline banner after running `npx local-cors-proxy --proxyUrl <YOUR_BASE_URL> --port 8010`.

---

## Downloads

[![Download Collection](https://img.shields.io/badge/Download-Postman_Collection-FF6C37?style=for-the-badge&logo=postman&logoColor=white)](https://github.com/saikumargudelly/oracle-cx-rest-api-collection/releases/latest/download/oracle-cx.postman_collection.json)
[![Download Environment](https://img.shields.io/badge/Download-Environment_Template-007ACC?style=for-the-badge&logo=postman&logoColor=white)](https://github.com/saikumargudelly/oracle-cx-rest-api-collection/releases/latest/download/oracle-cx.postman_environment.json)

---

## Quick Start

1. **Import:** Download [`oracle-cx.postman_collection.json`](https://github.com/saikumargudelly/oracle-cx-rest-api-collection/releases/latest/download/oracle-cx.postman_collection.json) and [`oracle-cx.postman_environment.json`](https://github.com/saikumargudelly/oracle-cx-rest-api-collection/releases/latest/download/oracle-cx.postman_environment.json), then import both into Postman.
2. **Select Environment:** Choose `Oracle CX Sales & B2B Service (Local)`.
3. **Configure Credentials:**

| Variable | Description | Example |
| :--- | :--- | :--- |
| `base_url` | CX Cloud root host URL | `https://your-pod.fa.ocs.oraclecloud.com` |
| `apiVersion` | REST API version path segment (default: `latest`) | `latest` |
| `username` | API user login | `cx_api_user` |
| `password` | API password / key | `••••••••••••` |
| `token` | OAuth 2.0 / JWT token *(optional)* | `eyJhbGciOi...` |
| `restFrameworkVersion` | ADF REST Framework version header (default: `4`) | `4` |

*Supports both HTTP Basic Authentication (configured at collection root) and OAuth 2.0 / JWT Bearer token header.*

---

## API Coverage

| Module | Endpoints | Key Capabilities |
| :--- | ---: | :--- |
| **Accounts & Parties** | 807 | Accounts, households, hub organizations/persons, bill-to/ship-to parties, competitors. |
| **Contacts & Users** | 315 | Contacts, external contacts, self-service users/roles, email & phone verifications. |
| **Leads & Campaigns** | 923 | Sales leads, campaigns, campaign members, deal registrations, MDF, budgets, claims. |
| **Opportunities & Forecasting** | 800 | Opportunities, sales forecasts, goals, objectives, sales orders, business plans. |
| **B2B Service Requests & Cases** | 861 | Service requests, HR/internal SRs, cases, entitlements, milestones, escalations. |
| **Queues & Omnichannel** | 429 | Queues, omnichannel presence, chat, conversations, interactions, phone calls. |
| **Activities & Action Plans** | 304 | Activities, activity templates, actions, action plans, favorites, tags. |
| **Assets, Maintenance & Field Service** | 359 | Assets, maintenance, work orders, field service connections/schedulers, technicians. |
| **Knowledge & SmartText** | 212 | SmartTexts, categories, email templates, dynamic links, key terms, surveys. |
| **Subscriptions & Contracts** | 2,170 | Subscriptions, contracts, billing adjustments, payment plans/sets, tax exemptions. |
| **Incentive Compensation** | 401 | Compensation plans, participants, performance measures, formulas, rate tables. |
| **Partners & Channels** | 531 | Partners, partner contacts, partner programs/tiers, channels, enrollments. |
| **Products & Pricing** | 261 | Products, catalog product groups, items, price books, pricing components. |
| **Territories, Resources & Access** | 135 | Sales territories, resources, roles, access groups, business units, geography zones. |
| **AI, Analytics & Orchestration** | 254 | ML use cases, attribute predictions, scoring models, orchestrations, KPIs. |
| **Setup, Metadata & Integration** | 828 | List of values, setup assistants, object/process metadata, import/export, currencies. |

---

## Release Monitoring & Cutting a Release

- **Weekly Release Monitor ([`.github/workflows/release-watch.yml`](.github/workflows/release-watch.yml)):** Runs every Monday at `06:00 UTC` (and via `workflow_dispatch`) to check Oracle's public CX REST API documentation against `collectionVersion` in `docs/cx-collection.json`, opening a `release-alert` issue mentioning `@saikumargudelly` when a new release is detected.
- **In-App Update Check:** Click **Check Updates** in the workbench header to query GitHub Releases on demand.
- **Cut a Quarterly Release Tag:**
  ```bash
  python3 scripts/build_cx_collection.py
  git add docs/cx-collection.json oracle-cx.postman_collection.json oracle-cx.postman_environment.json
  git commit -m "chore: update CX collection to 26D"
  git tag 26D && git push origin 26D
  ```

---

## License & Disclaimer

This project is licensed under the MIT License. Oracle and Oracle CX Sales & B2B Service are registered trademarks of Oracle Corporation. This repository is an independent community resource and is not affiliated with or endorsed by Oracle.
