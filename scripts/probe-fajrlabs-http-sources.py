#!/usr/bin/env python3
"""Fast parallel probe of Fajr Labs metro candidates for AthanPlus/MasjidBox/Sheets."""
from __future__ import annotations

import concurrent.futures
import json
import math
import re
import ssl
import urllib.error
import urllib.request
from collections import defaultdict
from pathlib import Path
from urllib.parse import urljoin, urlparse

ROOT = Path(__file__).resolve().parents[1]
REGISTRY = ROOT / "public/data/mosques.json"
OUT = ROOT / "scripts/tmp-fajrlabs-http-sources.json"
UA = {"User-Agent": "Mozilla/5.0 (compatible; Sheffield-Masjids/1.0)"}
CTX = ssl.create_default_context()

METROS = {
    "atlanta": ("US", ["atlanta"]),
    "austin": ("US", ["austin"]),
    "baltimore": ("US", ["baltimore"]),
    "bay-area": ("US", ["san-francisco", "san-jose", "oakland", "fremont", "sunnyvale", "milpitas", "hayward", "berkeley"]),
    "boston": ("US", ["boston", "cambridge"]),
    "brampton": ("CA", ["brampton"]),
    "buffalo": ("US", ["buffalo"]),
    "calgary": ("CA", ["calgary"]),
    "chicago": ("US", ["chicago", "naperville", "skokie", "bridgeview", "des-plaines"]),
    "columbus": ("US", ["columbus"]),
    "dallas": ("US", ["dallas", "irving", "richardson", "plano", "garland", "carrollton", "frisco"]),
    "denver": ("US", ["denver", "aurora"]),
    "detroit": ("US", ["detroit", "dearborn", "hamtramck", "warren"]),
    "edmonton": ("CA", ["edmonton"]),
    "houston": ("US", ["houston", "sugar-land", "katy", "stafford", "pearland"]),
    "indianapolis": ("US", ["indianapolis"]),
    "los-angeles": ("US", ["los-angeles", "anaheim", "garden-grove", "torrance", "northridge", "hollywood"]),
    "louisville": ("US", ["louisville"]),
    "minneapolis": ("US", ["minneapolis", "st-paul"]),
    "mississauga": ("CA", ["mississauga"]),
    "montreal": ("CA", ["montreal", "laval"]),
    "new-jersey": ("US", ["paterson", "jersey-city", "newark", "edison", "parsippany", "piscataway"]),
    "new-york": ("US", ["new-york", "brooklyn", "queens", "bronx", "staten-island", "manhattan"]),
    "orlando": ("US", ["orlando"]),
    "ottawa": ("CA", ["ottawa"]),
    "philadelphia": ("US", ["philadelphia"]),
    "sacramento": ("US", ["sacramento"]),
    "san-diego": ("US", ["san-diego"]),
    "seattle": ("US", ["seattle", "bellevue", "redmond"]),
    "toronto": ("CA", ["toronto", "scarborough", "markham", "north-york", "etobicoke", "vaughan"]),
    "vancouver": ("CA", ["vancouver", "richmond", "surrey", "burnaby", "coquitlam"]),
    "washington-dc": ("US", ["washington-dc", "falls-church", "sterling", "lanham", "fairfax", "alexandria", "ashburn", "herndon"]),
}
TARGET = 5


def fetch(url: str, timeout: int = 12) -> tuple[int, str, str]:
    req = urllib.request.Request(url, headers=UA)
    try:
        with urllib.request.urlopen(req, timeout=timeout, context=CTX) as resp:
            return resp.status, resp.geturl(), resp.read().decode("utf-8", errors="replace")
    except urllib.error.HTTPError as e:
        # manual redirect for stubborn 308/301
        if e.code in {301, 302, 303, 307, 308} and e.headers.get("Location"):
            loc = urljoin(url, e.headers["Location"])
            return fetch(loc, timeout)
        body = e.read().decode("utf-8", errors="replace") if e.fp else ""
        return e.code, url, body
    except Exception as e:
        return 0, url, str(e)


def haversine_km(a_lat, a_lng, b_lat, b_lng) -> float:
    r = 6371.0
    p1, p2 = math.radians(a_lat), math.radians(b_lat)
    dphi = math.radians(b_lat - a_lat)
    dlmb = math.radians(b_lng - a_lng)
    h = math.sin(dphi / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dlmb / 2) ** 2
    return 2 * r * math.asin(math.sqrt(h))


def normalize_website(raw: str | None) -> str:
    if not raw:
        return ""
    url = raw.strip()
    if not re.match(r"^https?://", url, re.I):
        url = "https://" + url
    host = urlparse(url).netloc.lower()
    if any(x in host for x in ("facebook.com", "fb.com", "instagram.com", "twitter.com", "x.com", "youtube.com")):
        return ""
    return url.rstrip("/")


def slugify(name: str) -> str:
    s = re.sub(r"\(.*?\)", "", name.lower())
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")[:80]


def city_slug(city: str, address: str) -> str:
    base = (city or "").strip().lower().replace(".", "")
    if not base:
        m = re.search(r",\s*([^,]+),\s*[A-Z]{2}\b", address or "")
        base = (m.group(1) if m else "unknown").strip().lower()
    return re.sub(r"[^a-z0-9]+", "-", base).strip("-") or "unknown"


def classify(html: str) -> dict:
    ap = re.findall(r"masjid_id=([A-Za-z0-9_-]+)", html)
    if "athanplus" in html.lower() and ap:
        return {"kind": "athanplus", "id": ap[0]}
    mb = re.findall(r"masjidbox\.com/prayer-times/([A-Za-z0-9_-]+)", html, re.I)
    if mb:
        return {"kind": "masjidbox", "id": mb[0]}
    sheets = re.findall(r"docs\.google\.com/spreadsheets/d/(?:e/)?([A-Za-z0-9_-]+)", html)
    if sheets:
        return {"kind": "sheets", "id": sheets[0]}
    if re.search(r"get_monthly_timetable|admin-ajax\.php[^\"']*action=", html, re.I):
        return {"kind": "wordpress_dpt", "id": None}
    if re.search(r"<table[^>]*>.*?(Fajr|Dhuhr|Asr|Maghrib|Isha)", html, re.I | re.S):
        return {"kind": "html_table", "id": None}
    return {"kind": "none", "id": None}


def probe_site(website: str) -> dict:
    status, final, html = fetch(website)
    if status != 200:
        return {"ok": False, "status": status, "kind": "none", "final": final}
    hit = classify(html)
    if hit["kind"] != "none":
        return {"ok": True, "status": status, "final": final, **hit}
    # follow a few prayer links
    links = []
    for href in re.findall(r'href=["\']([^"\']+)["\']', html, re.I):
        if re.search(r"prayer|salah|salaah|iqamah|timetable|namaz", href, re.I):
            links.append(urljoin(final, href))
    for link in list(dict.fromkeys(links))[:3]:
        st2, final2, html2 = fetch(link)
        if st2 != 200:
            continue
        hit = classify(html2)
        if hit["kind"] != "none":
            return {"ok": True, "status": st2, "final": final2, "via": link, **hit}
    return {"ok": True, "status": status, "final": final, "kind": "none", "id": None}


def already_have(row, ours):
    for m in ours:
        dist = haversine_km(row["latitude"], row["longitude"], m["lat"], m["lng"])
        if dist <= 0.35:
            return m
        cname = re.sub(r"[^a-z0-9]", "", row["name"].lower())
        oname = re.sub(r"[^a-z0-9]", "", m["name"].lower())
        if cname and oname and (cname in oname or oname in cname) and dist <= 3:
            return m
    return None


def fajr_metro(slug: str):
    status, _final, html = fetch(f"https://www.fajrlabs.com/masjid-map/{slug}", timeout=30)
    if status != 200:
        raise RuntimeError(f"{slug} HTTP {status}")
    m = re.search(r'<script id="__NEXT_DATA__" type="application/json">(.*?)</script>', html)
    return json.loads(m.group(1))["props"]["pageProps"]["mosques"]


def main():
    registry = json.loads(REGISTRY.read_text())["mosques"]
    slug_to_metros = defaultdict(list)
    for metro, (_cc, slugs) in METROS.items():
        for s in slugs:
            slug_to_metros[s].append(metro)
    ours = defaultdict(list)
    for m in registry:
        if m.get("countryCode") in {"US", "CA"}:
            for metro in slug_to_metros.get(m.get("citySlug", ""), []):
                ours[metro].append(m)

    report = {"metros": {}, "picks": []}
    work = []  # (metro, candidate)

    for metro, (cc, _slugs) in METROS.items():
        have = ours[metro]
        need = max(0, TARGET - len(have))
        print(f"LOAD {metro} have={len(have)} need={need}", flush=True)
        rows = fajr_metro(metro)
        cands = []
        for row in rows:
            website = normalize_website(row.get("website"))
            if not website or not row.get("current_times"):
                continue
            if already_have(row, have):
                continue
            cands.append(
                {
                    "metro": metro,
                    "countryCode": cc,
                    "fajr_id": row["id"],
                    "name": row["name"],
                    "address": row.get("address") or "",
                    "city": row.get("city") or "",
                    "lat": row["latitude"],
                    "lng": row["longitude"],
                    "website": website,
                    "suggested_slug": slugify(row["name"]),
                    "suggested_city_slug": city_slug(row.get("city") or "", row.get("address") or ""),
                }
            )
        # Probe more than need to allow skips
        for c in cands[: max(need * 4, 8 if need else 0)]:
            work.append(c)
        report["metros"][metro] = {
            "countryCode": cc,
            "have_count": len(have),
            "need": need,
            "have_ids": [m["id"] for m in have],
            "candidate_count": len(cands),
        }

    print(f"Probing {len(work)} websites...", flush=True)
    results = []

    def job(c):
        probe = probe_site(c["website"])
        return {**c, "probe": probe}

    with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex:
        futs = [ex.submit(job, c) for c in work]
        for i, fut in enumerate(concurrent.futures.as_completed(futs), 1):
            row = fut.result()
            results.append(row)
            kind = row["probe"].get("kind")
            if kind and kind != "none":
                print(
                    f"[{i}/{len(work)}] HIT {row['metro']} {kind} {row['probe'].get('id')} :: {row['name']}",
                    flush=True,
                )
            elif i % 20 == 0:
                print(f"[{i}/{len(work)}] ...", flush=True)

    by_metro = defaultdict(list)
    for row in results:
        kind = row["probe"].get("kind")
        if kind in {"athanplus", "masjidbox", "sheets", "wordpress_dpt", "html_table"}:
            by_metro[row["metro"]].append(row)

    # Prefer athanplus > masjidbox > sheets > wordpress > html
    rank = {"athanplus": 0, "masjidbox": 1, "sheets": 2, "wordpress_dpt": 3, "html_table": 4}
    picks = []
    for metro, info in report["metros"].items():
        need = info["need"]
        ranked = sorted(by_metro.get(metro, []), key=lambda r: (rank.get(r["probe"]["kind"], 9), r["name"]))
        chosen = ranked[:need]
        info["extractable_found"] = len(ranked)
        info["chosen"] = [
            {
                "name": c["name"],
                "slug": c["suggested_slug"],
                "citySlug": c["suggested_city_slug"],
                "kind": c["probe"]["kind"],
                "source_id": c["probe"].get("id"),
                "website": c["website"],
            }
            for c in chosen
        ]
        picks.extend(chosen)

    report["picks"] = picks
    report["all_hits"] = [
        r for r in results if r["probe"].get("kind") in {"athanplus", "masjidbox", "sheets", "wordpress_dpt", "html_table"}
    ]
    OUT.write_text(json.dumps(report, indent=2) + "\n")
    print(f"Wrote {OUT}", flush=True)
    print(f"Chosen picks: {len(picks)}", flush=True)
    for metro, info in sorted(report["metros"].items()):
        if info["need"]:
            print(
                f"  {metro}: need {info['need']} chosen {len(info['chosen'])} "
                f"(found {info['extractable_found']})",
                flush=True,
            )


if __name__ == "__main__":
    main()
