#!/usr/bin/env python3
"""Discover Fajr Labs US/CA metro gaps and probe websites for HTTP-extractable sources.

Fajr Labs is discovery only. Extraction must come from each mosque's own site.
"""
from __future__ import annotations

import argparse
import json
import math
import re
import time
import urllib.error
import urllib.request
from collections import defaultdict
from dataclasses import asdict, dataclass, field
from pathlib import Path
from urllib.parse import urljoin, urlparse

ROOT = Path(__file__).resolve().parents[1]
REGISTRY = ROOT / "public/data/mosques.json"
UA = {"User-Agent": "Mozilla/5.0 (compatible; Sheffield-Masjids/1.0)"}

METROS = {
    # slug: (countryCode, label, our citySlugs that count toward the 5)
    "atlanta": ("US", "Atlanta", ["atlanta", "lilburn", "lawrenceville", "suwanee", "marietta", "norcross", "duluth"]),
    "austin": ("US", "Austin", ["austin", "manor", "round-rock", "pflugerville"]),
    "baltimore": ("US", "Baltimore", ["baltimore", "ellicott-city", "owings-mills", "windsor-mill", "nottingham", "catonsville"]),
    "bay-area": ("US", "Bay Area", ["san-francisco", "san-jose", "oakland", "santa-clara", "fremont", "sunnyvale", "milpitas", "hayward", "berkeley", "alameda", "newark", "livermore"]),
    "boston": ("US", "Boston", ["boston", "cambridge", "billerica", "burlington", "somerville", "malden"]),
    "brampton": ("CA", "Brampton", ["brampton"]),
    "buffalo": ("US", "Buffalo", ["buffalo", "clarence", "amherst", "cheektowaga"]),
    "calgary": ("CA", "Calgary", ["calgary"]),
    "chicago": ("US", "Chicago", ["chicago", "naperville", "skokie", "bridgeview", "des-plaines", "schaumburg", "worth", "barrington-hills"]),
    "columbus": ("US", "Columbus", ["columbus", "dublin", "westerville"]),
    "dallas": ("US", "Dallas", ["dallas", "irving", "richardson", "plano", "garland", "carrollton", "frisco", "mckinney", "little-elm", "allen", "arlington"]),
    "denver": ("US", "Denver", ["denver", "aurora", "lakewood", "centennial", "englewood", "northglenn"]),
    "detroit": ("US", "Detroit", ["detroit", "dearborn", "hamtramck", "warren", "troy", "canton", "rochester-hills", "lincoln-park"]),
    "edmonton": ("CA", "Edmonton", ["edmonton"]),
    "houston": ("US", "Houston", ["houston", "sugar-land", "katy", "stafford", "pearland"]),
    "indianapolis": ("US", "Indianapolis", ["indianapolis"]),
    "los-angeles": ("US", "Los Angeles", ["los-angeles", "anaheim", "garden-grove", "orange", "torrance", "northridge", "lomita", "inglewood", "irvine", "glendale", "hawthorne", "reseda"]),
    "louisville": ("US", "Louisville", ["louisville"]),
    "minneapolis": ("US", "Minneapolis", ["minneapolis", "st-paul", "bloomington", "brooklyn-park", "rosemount"]),
    "mississauga": ("CA", "Mississauga", ["mississauga"]),
    "montreal": ("CA", "Montreal", ["montreal", "laval"]),
    "new-jersey": ("US", "New Jersey", ["paterson", "jersey-city", "newark", "edison", "parsippany", "south-brunswick", "piscataway", "boonton", "carteret", "south-river"]),
    "new-york": ("US", "New York", ["new-york", "brooklyn", "queens", "bronx", "staten-island", "manhattan", "astoria", "richmond-hill", "jamaica", "flushing"]),
    "orlando": ("US", "Orlando", ["orlando", "ocoee", "kissimmee"]),
    "ottawa": ("CA", "Ottawa", ["ottawa", "gatineau", "kanata", "nepean", "aylmer"]),
    "philadelphia": ("US", "Philadelphia", ["philadelphia", "norristown"]),
    "sacramento": ("US", "Sacramento", ["sacramento", "folsom", "roseville", "elk-grove", "rancho-cordova"]),
    "san-diego": ("US", "San Diego", ["san-diego", "chula-vista", "el-cajon"]),
    "seattle": ("US", "Seattle", ["seattle", "bellevue", "redmond", "tukwila", "seatac", "kent", "kirkland", "renton"]),
    "toronto": ("CA", "Toronto", ["toronto", "scarborough", "markham", "north-york", "etobicoke", "vaughan"]),
    "vancouver": ("CA", "Vancouver", ["vancouver", "richmond", "surrey", "burnaby", "coquitlam"]),
    "washington-dc": ("US", "Washington DC", ["washington-dc", "falls-church", "sterling", "lanham", "fairfax", "alexandria", "ashburn", "herndon", "fort-washington", "silver-spring"]),
}

TARGET = 5


@dataclass
class Candidate:
    metro: str
    fajr_id: str
    name: str
    address: str
    city: str
    country: str
    lat: float
    lng: float
    website: str
    has_times: bool
    probe: dict = field(default_factory=dict)


def fetch(url: str, timeout: int = 25) -> tuple[int, str]:
    req = urllib.request.Request(url, headers=UA)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.status, resp.read().decode("utf-8", errors="replace")
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace") if e.fp else ""
        return e.code, body
    except Exception as e:
        return 0, str(e)


def haversine_km(a_lat: float, a_lng: float, b_lat: float, b_lng: float) -> float:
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
    if not url:
        return ""
    if not re.match(r"^https?://", url, re.I):
        url = "https://" + url
    parsed = urlparse(url)
    host = (parsed.netloc or "").lower()
    if "facebook.com" in host or "fb.com" in host or "instagram.com" in host:
        return ""  # not HTTP-extractable timetable hosts for our pipeline
    return url.rstrip("/")


def slugify(name: str) -> str:
    s = name.lower()
    s = re.sub(r"\(.*?\)", "", s)
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s[:80]


def city_slug_from_address(city: str, address: str) -> str:
    base = (city or "").strip().lower()
    if not base:
        # try address city-ish token before state
        m = re.search(r",\s*([^,]+),\s*[A-Z]{2}\b", address or "")
        base = (m.group(1) if m else "unknown").strip().lower()
    base = base.replace(".", "")
    return re.sub(r"[^a-z0-9]+", "-", base).strip("-") or "unknown"


def load_registry() -> list[dict]:
    return json.loads(REGISTRY.read_text())["mosques"]


def our_by_metro(mosques: list[dict]) -> dict[str, list[dict]]:
    out: dict[str, list[dict]] = defaultdict(list)
    slug_to_metros: dict[str, list[str]] = defaultdict(list)
    for metro, (_cc, _label, slugs) in METROS.items():
        for s in slugs:
            slug_to_metros[s].append(metro)
    for m in mosques:
        if m.get("countryCode") not in {"US", "CA"}:
            continue
        for metro in slug_to_metros.get(m.get("citySlug", ""), []):
            out[metro].append(m)
    return out


def fetch_fajr_metro(slug: str) -> list[dict]:
    code, html = fetch(f"https://www.fajrlabs.com/masjid-map/{slug}")
    if code != 200:
        raise RuntimeError(f"Fajr Labs {slug}: HTTP {code}")
    m = re.search(r'<script id="__NEXT_DATA__" type="application/json">(.*?)</script>', html)
    if not m:
        raise RuntimeError(f"Fajr Labs {slug}: no __NEXT_DATA__")
    data = json.loads(m.group(1))
    return data["props"]["pageProps"]["mosques"]


def already_have(candidate: dict, ours: list[dict]) -> dict | None:
    for m in ours:
        dist = haversine_km(candidate["latitude"], candidate["longitude"], m["lat"], m["lng"])
        if dist <= 0.35:
            return m
        cname = re.sub(r"[^a-z0-9]", "", candidate["name"].lower())
        oname = re.sub(r"[^a-z0-9]", "", m["name"].lower())
        if cname and oname and (cname in oname or oname in cname) and dist <= 3.0:
            return m
    return None


def probe_website(url: str) -> dict:
    result = {
        "ok": False,
        "status": 0,
        "kind": "none",
        "athanplus_id": None,
        "masjidbox_slug": None,
        "sheets": [],
        "notes": [],
    }
    status, html = fetch(url)
    result["status"] = status
    if status != 200 or not html:
        result["notes"].append(f"fetch_failed:{status}")
        return result
    result["ok"] = True

    # AthanPlus
    ap = re.findall(r"timing\.athanplus\.com[^\"'\s<>]*masjid_id=([A-Za-z0-9_-]+)", html, re.I)
    ap += re.findall(r"athanplus\.com[^\"'\s<>]*masjid_id=([A-Za-z0-9_-]+)", html, re.I)
    if ap:
        result["kind"] = "athanplus"
        result["athanplus_id"] = ap[0]
        return result

    # Mawaqit
    mq = re.findall(r"mawaqit\.net/(?:[a-z]{2}/)?(?:w/|m/)?([A-Za-z0-9_-]+)", html, re.I)
    mq = [s for s in mq if s.lower() not in {"w", "m", "en", "fr", "de", "nl", "www", "assets"}]
    if mq:
        result["kind"] = "mawaqit"
        result["masjidbox_slug"] = mq[0]  # reuse field for downstream scripts
        result["notes"].append(f"mawaqit:{mq[0]}")
        return result

    # MasjidBox
    mb = re.findall(r"masjidbox\.com/prayer-times/([A-Za-z0-9_-]+)", html, re.I)
    mb += re.findall(r"api\.masjidbox\.com/[^\"'\s<>]*/([A-Za-z0-9_-]+)", html, re.I)
    if mb:
        result["kind"] = "masjidbox"
        result["masjidbox_slug"] = mb[0]
        return result

    # Google Sheets
    sheets = re.findall(r"docs\.google\.com/spreadsheets/d/(?:e/)?([A-Za-z0-9_-]+)", html)
    if sheets:
        result["kind"] = "sheets"
        result["sheets"] = sorted(set(sheets))[:5]
        return result

    # Common WP / DPT / timetable markers
    if re.search(r"admin-ajax\.php|get_monthly_timetable|dpt_|^[^\n]{0,200}prayer.?times", html, re.I):
        if "get_monthly_timetable" in html or "admin-ajax.php" in html:
            result["kind"] = "wordpress_dpt"
            return result

    # iframe embeds that might still be useful
    iframes = re.findall(r'<iframe[^>]+src=["\']([^"\']+)["\']', html, re.I)
    for src in iframes:
        full = urljoin(url, src)
        if "athanplus" in full:
            m = re.search(r"masjid_id=([A-Za-z0-9_-]+)", full)
            if m:
                result["kind"] = "athanplus"
                result["athanplus_id"] = m.group(1)
                return result
        if "masjidbox.com" in full:
            m = re.search(r"prayer-times/([A-Za-z0-9_-]+)", full)
            if m:
                result["kind"] = "masjidbox"
                result["masjidbox_slug"] = m.group(1)
                return result

    # Prayer-times subpage heuristic: look for obvious links
    links = re.findall(r'href=["\']([^"\']+)["\']', html, re.I)
    prayer_links = []
    for href in links:
        if re.search(r"prayer|salah|salaah|iqamah|timetable|namaz", href, re.I):
            prayer_links.append(urljoin(url, href))
    prayer_links = list(dict.fromkeys(prayer_links))[:4]
    for link in prayer_links:
        st2, html2 = fetch(link)
        if st2 != 200:
            continue
        ap = re.findall(r"masjid_id=([A-Za-z0-9_-]+)", html2)
        if "athanplus" in html2 and ap:
            result["kind"] = "athanplus"
            result["athanplus_id"] = ap[0]
            result["notes"].append(f"via:{link}")
            return result
        mb = re.findall(r"masjidbox\.com/prayer-times/([A-Za-z0-9_-]+)", html2, re.I)
        if mb:
            result["kind"] = "masjidbox"
            result["masjidbox_slug"] = mb[0]
            result["notes"].append(f"via:{link}")
            return result
        sheets = re.findall(r"docs\.google\.com/spreadsheets/d/(?:e/)?([A-Za-z0-9_-]+)", html2)
        if sheets:
            result["kind"] = "sheets"
            result["sheets"] = sorted(set(sheets))[:5]
            result["notes"].append(f"via:{link}")
            return result
        if re.search(r"<table[^>]*>.*(Fajr|Dhuhr|Asr|Maghrib|Isha)", html2, re.I | re.S):
            result["kind"] = "html_table"
            result["notes"].append(f"via:{link}")
            return result

    if re.search(r"<table[^>]*>.*(Fajr|Dhuhr|Asr|Maghrib|Isha)", html, re.I | re.S):
        result["kind"] = "html_table"
        return result

    result["kind"] = "unknown"
    return result


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--metros", default="", help="Comma-separated metro slugs (default: all)")
    parser.add_argument("--probe-limit", type=int, default=12, help="Max websites to probe per metro gap")
    parser.add_argument("--out", type=Path, default=ROOT / "scripts/tmp-fajrlabs-us-ca-discovery.json")
    parser.add_argument("--sleep", type=float, default=0.15)
    args = parser.parse_args()

    wanted = [m.strip() for m in args.metros.split(",") if m.strip()] or list(METROS.keys())
    registry = load_registry()
    ours = our_by_metro(registry)

    report = {"target": TARGET, "metros": {}, "extractable": []}

    for metro in wanted:
        cc, label, _slugs = METROS[metro]
        have = ours.get(metro, [])
        need = max(0, TARGET - len(have))
        print(f"\n=== {label} ({metro}) have={len(have)} need={need} ===")
        fajr_rows = fetch_fajr_metro(metro)
        candidates: list[Candidate] = []
        for row in fajr_rows:
            website = normalize_website(row.get("website"))
            if not website:
                continue
            if not row.get("current_times"):
                continue
            if already_have(row, have):
                continue
            candidates.append(
                Candidate(
                    metro=metro,
                    fajr_id=row["id"],
                    name=row["name"],
                    address=row.get("address") or "",
                    city=row.get("city") or "",
                    country=row.get("country") or "",
                    lat=row["latitude"],
                    lng=row["longitude"],
                    website=website,
                    has_times=True,
                )
            )

        # Prefer distinct orgs; keep first N for probing
        probe_budget = max(need * 3, args.probe_limit) if need else 0
        probed = []
        for cand in candidates[:probe_budget]:
            print(f"  probe {cand.name} | {cand.website}")
            cand.probe = probe_website(cand.website)
            print(f"    -> {cand.probe.get('kind')} {cand.probe.get('athanplus_id') or cand.probe.get('masjidbox_slug') or ''}")
            probed.append(cand)
            time.sleep(args.sleep)

        extractable = [
            c
            for c in probed
            if c.probe.get("kind") in {"athanplus", "masjidbox", "mawaqit", "sheets", "wordpress_dpt", "html_table"}
        ]
        report["metros"][metro] = {
            "countryCode": cc,
            "label": label,
            "have": [
                {"id": m["id"], "name": m["name"], "citySlug": m["citySlug"], "website": m.get("website")}
                for m in have
            ],
            "have_count": len(have),
            "need": need,
            "fajr_with_website_times": len(candidates),
            "probed": [asdict(c) for c in probed],
            "extractable": [asdict(c) for c in extractable],
        }
        for c in extractable[:need]:
            report["extractable"].append(
                {
                    **asdict(c),
                    "suggested_slug": slugify(c.name),
                    "suggested_city_slug": city_slug_from_address(c.city, c.address),
                    "countryCode": cc,
                }
            )

    args.out.write_text(json.dumps(report, indent=2) + "\n")
    print(f"\nWrote {args.out}")
    print(f"Extractable picks queued: {len(report['extractable'])}")
    for metro, info in report["metros"].items():
        kinds = defaultdict(int)
        for c in info["extractable"]:
            kinds[c["probe"]["kind"]] += 1
        if info["need"]:
            print(f"  {metro}: need {info['need']} | extractable kinds {dict(kinds)}")


if __name__ == "__main__":
    main()
