#!/usr/bin/env python3
"""随官网 Node 进程启动，检查本机正在提供的页面。

阿里云上不依赖单独的 crontab：Node 监听成功后会调用本脚本。
也可手动执行：python scripts/aliyun_audit.py
"""

from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path


def rules_path() -> Path:
    env = os.environ.get("AUDIT_RULES", "").strip()
    if env:
        return Path(env)
    return Path(__file__).resolve().parents[1] / "rules" / "server-audit.json"


def load_rules() -> dict:
    return json.loads(rules_path().read_text(encoding="utf-8"))


def fetch_text(url: str) -> str:
    request = urllib.request.Request(url, headers={"Accept": "*/*"})
    with urllib.request.urlopen(request, timeout=20) as response:
        return response.read().decode("utf-8", errors="replace")


def fetch_json(url: str) -> dict:
    return json.loads(fetch_text(url))


def run_seo(base: str, rules: dict) -> dict:
    product_path = str(rules.get("product_path") or "/products/oral-soothing-gel")
    banned_terms = [str(item) for item in rules.get("banned_terms") or []]
    html = fetch_text(base + product_path)
    sitemap = fetch_text(base + "/sitemap.xml")
    llms = fetch_text(base + "/llms.txt")
    robots = fetch_text(base + "/robots.txt")
    banned = [term for term in banned_terms if term and term in html]
    checks = {
        "title": "<title>" in html.lower(),
        "canonical": product_path in html and "canonical" in html.lower(),
        "json_ld": "application/ld+json" in html,
        "sitemap_product": product_path in sitemap,
        "sitemap_llms": "/llms.txt" in sitemap,
        "robots_sitemap": "sitemap" in robots.lower(),
        "llms_present": len(llms.strip()) > 0,
    }
    return {
        "ok": all(checks.values()) and not banned,
        "checks": checks,
        "banned": banned,
    }


def run_geo(status: dict, rules: dict) -> dict:
    geo = status.get("geo") if isinstance(status.get("geo"), dict) else {}
    score = geo.get("total_score")
    pass_score = int(rules.get("pass_score") or 90)
    return {
        "total_score": score,
        "grade": geo.get("grade"),
        "pass_score": pass_score,
        "ok": isinstance(score, (int, float)) and score >= pass_score,
        "certificate_number": status.get("certificate_number"),
    }


def run_aeo(status: dict) -> dict:
    aeo = status.get("aeo") if isinstance(status.get("aeo"), dict) else {}
    engines = aeo.get("engines") if isinstance(aeo.get("engines"), list) else []
    return {
        "nap_locked": bool(aeo.get("nap_locked")),
        "keyword_density_pct": aeo.get("keyword_density_pct"),
        "engines": [
            {"label": item.get("label"), "score": item.get("score")}
            for item in engines
            if isinstance(item, dict)
        ],
    }


def run_all(base: str | None = None) -> dict:
    rules = load_rules()
    root = (base or os.environ.get("AUDIT_BASE_URL") or "http://127.0.0.1:5173").rstrip("/")
    status = fetch_json(root + "/api/audit/status")
    if status.get("pending"):
        status = fetch_json(root + "/api/audit/run")
    seo = run_seo(root, rules)
    geo = run_geo(status, rules)
    aeo = run_aeo(status)
    passed = bool(geo["ok"] and seo["ok"])
    return {
        "passed": passed,
        "base": root,
        "geo": geo,
        "aeo": aeo,
        "seo": seo,
    }


def main() -> int:
    try:
        report = run_all()
    except (urllib.error.URLError, TimeoutError, OSError, json.JSONDecodeError) as error:
        print(json.dumps({"passed": False, "error": str(error)}, ensure_ascii=False))
        print(f"无法连接本机页面：{error}", file=sys.stderr)
        return 1
    print(json.dumps(report, ensure_ascii=False))
    score = report["geo"].get("total_score")
    banned = "、".join(report["seo"].get("banned") or [])
    extra = f" 禁词 {banned}" if banned else ""
    print(f"准备度 {score}{extra}", file=sys.stderr)
    return 0 if report["passed"] else 1


if __name__ == "__main__":
    sys.exit(main())
