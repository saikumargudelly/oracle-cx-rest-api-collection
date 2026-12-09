#!/usr/bin/env python3
"""Normalize Oracle CX Sales & B2B Service Postman collection into workbench JSON and clean Postman v2.1 exports."""

import argparse
import datetime
import json
import os
import re
import uuid

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_COLLECTION = os.path.join(
    ROOT_DIR, "Oracle_CX_Sales_B2B_Service_REST_API_2026.postman_collection.json"
)
OUT_WORKBENCH_JSON = os.path.join(ROOT_DIR, "docs", "cx-collection.json")
OUT_POSTMAN_COL = os.path.join(ROOT_DIR, "oracle-cx.postman_collection.json")
OUT_POSTMAN_ENV = os.path.join(ROOT_DIR, "oracle-cx.postman_environment.json")

MODULE_RULES = [
    (
        "Accounts & Parties",
        [
            "Accounts",
            "Households",
            "Hub Organizations",
            "Hub Persons",
            "Bill-to Accounts",
            "Bill-to Sites",
            "Ship-to Accounts",
            "Ship-to Parties",
            "Ship-to Party Sites",
            "Primary Parties",
            "Party Roles",
            "Competitors",
            "Competitors Accounts",
            "Customer Account with Technician Preferences",
        ],
        [],
    ),
    (
        "Contacts & Users",
        [
            "Contacts",
            "Bill-to Contacts",
            "External Contacts",
            "Contact Content Associations",
            "Customer Self-Service Users",
            "Users",
            "Resource Users",
            "Social Users",
            "Email Verifications",
            "Phone Verifications",
            "My Self-Service Roles",
        ],
        ["Self-Service"],
    ),
    (
        "Leads & Campaigns",
        [
            "Sales Leads",
            "Campaigns",
            "Campaign Members",
            "Deal Registrations",
            "MDF Requests",
            "Budgets",
            "Claims",
            "Contests",
            "Web Activities",
            "Web Activity Rules",
        ],
        ["Lightbox"],
    ),
    (
        "Opportunities & Forecasting",
        [
            "Opportunities",
            "Forecasts",
            "Goals",
            "Goal Metric",
            "Objectives",
            "Sales Credit Types",
            "Sales Insights",
            "Sales Suggestions",
            "Sales Orders",
            "Quote and Order Lines",
            "Business Plans",
            "Sales Promotions",
        ],
        ["Sales Forecast"],
    ),
    (
        "B2B Service Requests & Cases",
        [
            "Service Requests",
            "HR Helpdesk Service Requests",
            "Internal Service Requests",
            "Cases",
            "Service Profiles",
            "Service Providers",
            "Service Activities",
            "Service Details",
            "Escalations",
            "Escalation Levels",
            "Milestones",
            "Milestone Templates",
            "Resolution Links",
            "Resolution Requests",
            "Standard Coverages",
            "Wrap Ups",
        ],
        [
            "Service Request",
            "Service Business Units",
            "Service Lookup",
            "Entitlement",
            "Coverage Charge",
            "Covered ",
        ],
    ),
    (
        "Queues & Omnichannel",
        [
            "Queues",
            "Conversations",
            "Conversation Messages",
            "Consumer Chat Details",
            "Interactions",
            "Inbound Messages",
            "Inbound Message Filters",
            "Outbound Messages",
            "Phone Calls",
            "Phone Transcript Messages",
            "Universal Work Objects",
            "Social Posts",
        ],
        ["Omnichannel", "Chat ", "Multi Channel", "Multi-Channel", "Collaboration"],
    ),
    (
        "Activities & Action Plans",
        [
            "Activities",
            "Activity Templates",
            "Actions",
            "Action Plans",
            "Action Templates",
            "Action Events",
            "Action Status Conditions",
            "Recent Items",
            "User Favorites",
            "User Relevant Items",
            "Notification Followers",
            "Signatures",
            "Tags",
        ],
        ["Action Bar"],
    ),
    (
        "Assets, Maintenance & Field Service",
        [
            "Assets",
            "Assets Operation Access",
            "Consolidated Assets",
            "Serialized Assets",
            "Maintenance",
            "Preventive Maintenance Programs",
            "Work Skill Conditions Configuration Keys",
            "Work Zone Configuration Keys",
        ],
        ["Work Order", "Field Service", "Technician"],
    ),
    (
        "Knowledge & SmartText",
        [
            "SmartTexts",
            "Categories",
            "Document Subtypes",
            "Email Templates",
            "Email Footer Templates",
            "Link Templates",
            "Link Types",
            "Links",
            "Object Link Types",
            "Object Links",
            "Library Clauses",
            "Key Terms (Spectra)",
        ],
        ["SmartText", "Dynamic Link", "Survey"],
    ),
    (
        "Subscriptions & Contracts",
        [
            "Subscriptions",
            "Preview Subscriptions",
            "Contracts",
            "Billing Adjustments",
            "Bill Line Transaction Types",
            "Close Credit Methods",
            "Credit Categories",
            "Accounting Rules",
            "Invoice Rules",
            "Pay Groups",
            "Paysheets",
            "Terms Template LOV",
            "Matrix Names",
        ],
        ["Subscription ", "Contract ", "Payment ", "Tax Exempt", "Tier "],
    ),
    (
        "Incentive Compensation",
        [
            "Participants",
            "Performance Measures",
            "Plan Components",
            "Rate Dimensions",
            "Rate Tables",
            "Rollups",
        ],
        ["Incentive Compensation", "Compensation ", "Participant ", "Formula "],
    ),
    (
        "Partners & Channels",
        [
            "Partners",
            "Partner Contacts",
            "Partner Programs",
            "Partner Tiers",
            "Channels",
            "Program Benefits",
            "Program Enrollments",
        ],
        [],
    ),
    (
        "Products & Pricing",
        [
            "Products",
            "Items",
            "Related Items",
            "SCM Common",
            "Warehouses",
            "Unit of Measures",
        ],
        [
            "Product ",
            "Catalog Product",
            "Price ",
            "Pricing ",
            "Time Unit",
        ],
    ),
    (
        "Territories, Resources & Access",
        [
            "Sales Territories",
            "Sales Territory Proposals",
            "Territories for Sales",
            "Sales Representatives",
            "Resources",
            "Roles",
            "Access Groups",
            "Business Units",
            "Legal Entities",
            "Definition Organizations",
            "Geography Zones",
        ],
        ["Access Group", "Resource "],
    ),
    (
        "AI, Analytics & Orchestration",
        [
            "Application Usage Insights",
            "Attribute Predictions",
            "Machine Learning Use Cases",
            "Sales Machine Learning Models",
            "Scoring Models",
            "Similarity Configurations",
            "DaaS Smart Data",
            "Orchestrations",
            "Orchestration Supported Objects",
            "Service AI Agent Metrics (Spectra)",
            "KPI",
            "Metric Types",
        ],
        ["Intelligence "],
    ),
]

STANDARD_CX_QUERY_PARAMS = [
    ("q", "", "Filter criteria expression (e.g. PartyName LIKE 'Acme%')"),
    ("fields", "", "Comma-separated list of attributes to return"),
    ("expand", "", "Child resources to expand in the response"),
    ("onlyData", "true", "Return only resource data without links"),
    ("limit", "25", "Maximum number of items per page"),
    ("offset", "0", "Zero-based index of first item to return"),
]

NOISY_DISABLED_HEADERS = {
    "Metadata-Context",
    "Upsert-Mode",
    "Effective-Of",
    "REST-Framework-Version",
}


def map_folder_to_module(folder_name: str) -> str:
    for mod_name, exact_names, prefixes in MODULE_RULES:
        if folder_name in exact_names:
            return mod_name
        for pref in prefixes:
            if folder_name.startswith(pref):
                return mod_name
    return "Setup, Metadata & Integration"


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def normalize_url(raw_url: str) -> str:
    if not raw_url:
        return "{{base_url}}"
    url = raw_url.replace("{{baseUrl}}", "{{base_url}}")
    if not url.startswith("{{base_url}}") and url.startswith("/"):
        url = "{{base_url}}" + url
    return url


def normalize_headers(method: str, raw_url: str, raw_headers: list) -> list:
    is_boss = "/api/boss/data/" in raw_url
    kept = []
    seen = set()
    for h in raw_headers or []:
        key = (h.get("key") or "").strip()
        val = (h.get("value") or "").strip()
        disabled = bool(h.get("disabled", False))
        if not key:
            continue
        if disabled and key in NOISY_DISABLED_HEADERS:
            continue
        if key.lower() == "rest-framework-version":
            continue
        if key.lower() == "content-type" and method in ("POST", "PATCH", "PUT") and not is_boss:
            continue
        seen.add(key.lower())
        entry = {"key": key, "value": val}
        if disabled:
            entry["disabled"] = True
        kept.append(entry)

    kept.insert(0, {"key": "REST-Framework-Version", "value": "4"})
    if method in ("POST", "PATCH", "PUT") and not is_boss:
        kept.insert(
            1,
            {
                "key": "Content-Type",
                "value": "application/vnd.oracle.adf.resourceitem+json",
            },
        )
    elif method in ("POST", "PATCH", "PUT") and is_boss and "content-type" not in seen:
        kept.insert(1, {"key": "Content-Type", "value": "application/json"})
    return kept


def normalize_query_params(method: str, raw_url: str, url_obj: dict) -> list:
    params = []
    seen = set()
    for q in (url_obj.get("query") or []) if isinstance(url_obj, dict) else []:
        key = (q.get("key") or "").strip()
        if not key:
            continue
        seen.add(key)
        entry = {
            "key": key,
            "value": q.get("value") or "",
            "enabled": not bool(q.get("disabled", False)),
        }
        if q.get("description"):
            entry["desc"] = q["description"]
        params.append(entry)

    if method == "GET" and "/api/boss/data/" not in raw_url:
        for key, default_val, desc in STANDARD_CX_QUERY_PARAMS:
            if key not in seen:
                params.append(
                    {
                        "key": key,
                        "value": default_val,
                        "enabled": False,
                        "desc": desc,
                    }
                )
    return params


def normalize_path_params(url_obj: dict) -> dict:
    out = {}
    if isinstance(url_obj, dict):
        for v in url_obj.get("variable") or []:
            key = (v.get("key") or "").strip()
            if key:
                out[key] = v.get("description") or ""
    return out


def extract_body(req: dict) -> str:
    body = req.get("body")
    if isinstance(body, dict) and body.get("mode") == "raw":
        return body.get("raw") or ""
    return ""


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Normalize Oracle CX Sales & B2B Service API spec into workbench JSON and nested Postman v2.1 exports."
    )
    parser.add_argument(
        "--input",
        default=SRC_COLLECTION,
        help="Path to source Postman v2.1 or OpenAPI 3.0 JSON file.",
    )
    parser.add_argument(
        "--release",
        default="26D",
        help="Oracle CX quarterly release code (e.g., 26D, 27A).",
    )
    args = parser.parse_args()

    with open(args.input, "r", encoding="utf-8") as f:
        src = json.load(f)

    modules_map: dict[str, list] = {}
    seen_ids: dict[str, int] = {}

    def walk(node: dict, module_name: str, sub_path: list[str]) -> None:
        if "item" in node:
            next_path = sub_path + [node.get("name", "General")]
            for child in node["item"]:
                walk(child, module_name, next_path)
            return

        if "request" not in node:
            return

        req = node["request"]
        method = (req.get("method") or "GET").upper()
        url_obj = req.get("url")
        raw_url = url_obj if isinstance(url_obj, str) else (url_obj or {}).get("raw", "")
        norm_url = normalize_url(raw_url.split("?")[0])
        category = " / ".join(sub_path) if sub_path else module_name
        name = node.get("name") or f"{method} {norm_url}"

        base_id = slugify(f"{module_name}-{category}-{method}-{name}")[:120] or "ep"
        count = seen_ids.get(base_id, 0) + 1
        seen_ids[base_id] = count
        ep_id = base_id if count == 1 else f"{base_id}-{count}"

        ep = {
            "id": ep_id,
            "name": name,
            "category": category,
            "method": method,
            "url": norm_url,
            "desc": (req.get("description") or "").strip(),
            "pathParams": normalize_path_params(url_obj),
            "queryParams": normalize_query_params(method, norm_url, url_obj),
            "headers": normalize_headers(method, norm_url, req.get("header")),
        }
        body_str = extract_body(req)
        if body_str:
            ep["body"] = body_str

        modules_map.setdefault(module_name, []).append(ep)

    if "openapi" in src or "paths" in src:
        # Support OpenAPI 3.0 JSON directly for future quarterly scrapes
        for path_str, path_item in (src.get("paths") or {}).items():
            if not isinstance(path_item, dict):
                continue
            for http_method in ("get", "post", "patch", "put", "delete"):
                op = path_item.get(http_method)
                if not isinstance(op, dict):
                    continue
                tags = op.get("tags") or ["General"]
                top_name = tags[0]
                mod_name = map_folder_to_module(top_name)
                sub_parts = [t.strip() for t in tags if t.strip()]
                pseudo_node = {
                    "name": op.get("summary") or op.get("operationId") or f"{http_method.upper()} {path_str}",
                    "request": {
                        "method": http_method.upper(),
                        "header": [],
                        "url": {"raw": f"{{{{base_url}}}}{path_str}", "query": [], "variable": []},
                        "description": op.get("description") or op.get("summary") or "",
                    },
                }
                walk(pseudo_node, mod_name, sub_parts)
    else:
        for top_item in src.get("item", []):
            top_name = top_item.get("name") or "General"
            mod_name = map_folder_to_module(top_name)
            walk(top_item, mod_name, [])

    ordered_module_names = [r[0] for r in MODULE_RULES] + ["Setup, Metadata & Integration"]
    modules = []
    total_endpoints = 0
    for mod_name in ordered_module_names:
        eps = modules_map.get(mod_name, [])
        if not eps:
            continue
        total_endpoints += len(eps)
        modules.append({"name": mod_name, "count": len(eps), "endpoints": eps})

    workbench_payload = {
        "info": {
            "name": "Oracle CX Sales & B2B Service REST API",
            "version": (src.get("info") or {}).get("version") or "2026.09.30",
            "collectionVersion": args.release,
            "generatedAt": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            "totalModules": len(modules),
            "totalEndpoints": total_endpoints,
        },
        "variables": {
            "base_url": "https://your-pod.fa.ocs.oraclecloud.com",
            "apiVersion": "latest",
            "username": "",
            "password": "",
            "token": "",
            "restFrameworkVersion": "4",
        },
        "modules": modules,
    }

    os.makedirs(os.path.dirname(OUT_WORKBENCH_JSON), exist_ok=True)
    with open(OUT_WORKBENCH_JSON, "w", encoding="utf-8") as f:
        json.dump(workbench_payload, f, separators=(",", ":"), ensure_ascii=False)

    # Generate clean Postman v2.1 collection grouped by the normalized modules with nested subfolders
    def insert_nested(root_node: dict, parts: list[str], item_obj: dict) -> None:
        cur = root_node
        for part in parts:
            children = cur.setdefault("_folders", {})
            if part not in children:
                children[part] = {"name": part, "_folders": {}, "_requests": []}
            cur = children[part]
        cur["_requests"].append(item_obj)

    def serialize_node(node: dict) -> list:
        out = []
        for sub in node.get("_folders", {}).values():
            out.append({"name": sub["name"], "item": serialize_node(sub)})
        out.extend(node.get("_requests", []))
        return out

    postman_items = []
    for mod in modules:
        mod_root = {"_folders": {}, "_requests": []}
        for ep in mod["endpoints"]:
            pm_url_raw = ep["url"]
            enabled_q = [q for q in ep["queryParams"] if q.get("enabled")]
            if enabled_q:
                qs = "&".join(f"{q['key']}={q['value']}" for q in enabled_q)
                pm_url_raw = f"{pm_url_raw}?{qs}"

            pm_req = {
                "method": ep["method"],
                "header": [
                    {
                        "key": h["key"],
                        "value": h["value"],
                        **({"disabled": True} if h.get("disabled") else {}),
                    }
                    for h in ep["headers"]
                ],
                "url": {
                    "raw": pm_url_raw,
                    "host": ["{{base_url}}"],
                    "path": [
                        p
                        for p in ep["url"].replace("{{base_url}}", "").strip("/").split("/")
                        if p
                    ],
                    "query": [
                        {
                            "key": q["key"],
                            "value": q["value"],
                            **({"disabled": True} if not q.get("enabled") else {}),
                            **({"description": q["desc"]} if q.get("desc") else {}),
                        }
                        for q in ep["queryParams"]
                    ],
                    "variable": [
                        {"key": k, "value": f"<{k}>", "description": v}
                        for k, v in ep["pathParams"].items()
                    ],
                },
                "description": ep["desc"],
            }
            if ep.get("body"):
                pm_req["body"] = {"mode": "raw", "raw": ep["body"], "options": {"raw": {"language": "json"}}}

            parts = [p.strip() for p in ep["category"].split(" / ") if p.strip()]
            insert_nested(mod_root, parts, {"name": ep["name"], "request": pm_req, "response": []})

        postman_items.append({"name": mod["name"], "item": serialize_node(mod_root)})

    postman_col = {
        "info": {
            "_postman_id": str(uuid.uuid4()),
            "name": "Oracle CX Sales & B2B Service REST API (2026)",
            "description": "Normalized Oracle CX Sales & B2B Service REST API v2.1 collection.",
            "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
        },
        "auth": {
            "type": "basic",
            "basic": [
                {"key": "username", "value": "{{username}}", "type": "string"},
                {"key": "password", "value": "{{password}}", "type": "string"},
            ],
        },
        "variable": [
            {"key": "base_url", "value": "https://your-pod.fa.ocs.oraclecloud.com", "type": "string"},
            {"key": "apiVersion", "value": "latest", "type": "string"},
            {"key": "username", "value": "", "type": "string"},
            {"key": "password", "value": "", "type": "string"},
            {"key": "token", "value": "", "type": "string"},
            {"key": "restFrameworkVersion", "value": "4", "type": "string"},
        ],
        "item": postman_items,
    }
    with open(OUT_POSTMAN_COL, "w", encoding="utf-8") as f:
        json.dump(postman_col, f, separators=(",", ":"), ensure_ascii=False)

    postman_env = {
        "id": str(uuid.uuid4()),
        "name": "Oracle CX Sales & B2B Service (Local)",
        "values": [
            {"key": "base_url", "value": "https://your-pod.fa.ocs.oraclecloud.com", "type": "default", "enabled": True},
            {"key": "apiVersion", "value": "latest", "type": "default", "enabled": True},
            {"key": "username", "value": "", "type": "default", "enabled": True},
            {"key": "password", "value": "", "type": "secret", "enabled": True},
            {"key": "token", "value": "", "type": "secret", "enabled": True},
            {"key": "restFrameworkVersion", "value": "4", "type": "default", "enabled": True},
        ],
        "_postman_variable_scope": "environment",
    }
    with open(OUT_POSTMAN_ENV, "w", encoding="utf-8") as f:
        json.dump(postman_env, f, indent=2, ensure_ascii=False)

    print(f"Generated {OUT_WORKBENCH_JSON} ({os.path.getsize(OUT_WORKBENCH_JSON):,} bytes)")
    print(f"Generated {OUT_POSTMAN_COL} ({os.path.getsize(OUT_POSTMAN_COL):,} bytes)")
    print(f"Generated {OUT_POSTMAN_ENV} ({os.path.getsize(OUT_POSTMAN_ENV):,} bytes)")
    print(f"Total Modules: {len(modules)}, Total Endpoints: {total_endpoints}")
    for m in modules:
        print(f"  - {m['name']}: {m['count']}")


if __name__ == "__main__":
    main()
