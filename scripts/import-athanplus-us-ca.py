#!/usr/bin/env python3
"""Import one or more US/CA mosques from AthanPlus monthly widgets into the repo."""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REGISTRY = ROOT / "public/data/mosques.json"


def load_extractor():
    import importlib.util

    path = ROOT / "scripts/extract-athanplus-monthly.py"
    spec = importlib.util.spec_from_file_location("extract_athanplus_monthly", path)
    mod = importlib.util.module_from_spec(spec)
    assert spec.loader
    spec.loader.exec_module(mod)
    return mod


TIMEZONES = {
    "houston": "America/Chicago",
    "sugar-land": "America/Chicago",
    "katy": "America/Chicago",
    "stafford": "America/Chicago",
    "dallas": "America/Chicago",
    "irving": "America/Chicago",
    "richardson": "America/Chicago",
    "plano": "America/Chicago",
    "chicago": "America/Chicago",
    "naperville": "America/Chicago",
    "bridgeview": "America/Chicago",
    "skokie": "America/Chicago",
    "austin": "America/Chicago",
    "san-antonio": "America/Chicago",
    "minneapolis": "America/Chicago",
    "orlando": "America/New_York",
    "boston": "America/New_York",
    "cambridge": "America/New_York",
    "new-york": "America/New_York",
    "brooklyn": "America/New_York",
    "queens": "America/New_York",
    "bronx": "America/New_York",
    "philadelphia": "America/New_York",
    "baltimore": "America/New_York",
    "washington-dc": "America/New_York",
    "falls-church": "America/New_York",
    "sterling": "America/New_York",
    "lanham": "America/New_York",
    "fairfax": "America/New_York",
    "detroit": "America/Detroit",
    "dearborn": "America/Detroit",
    "hamtramck": "America/Detroit",
    "columbus": "America/New_York",
    "atlanta": "America/New_York",
    "buffalo": "America/New_York",
    "indianapolis": "America/Indiana/Indianapolis",
    "louisville": "America/Kentucky/Louisville",
    "denver": "America/Denver",
    "los-angeles": "America/Los_Angeles",
    "anaheim": "America/Los_Angeles",
    "garden-grove": "America/Los_Angeles",
    "northridge": "America/Los_Angeles",
    "san-diego": "America/Los_Angeles",
    "san-francisco": "America/Los_Angeles",
    "san-jose": "America/Los_Angeles",
    "oakland": "America/Los_Angeles",
    "fremont": "America/Los_Angeles",
    "seattle": "America/Los_Angeles",
    "bellevue": "America/Los_Angeles",
    "redmond": "America/Los_Angeles",
    "sacramento": "America/Los_Angeles",
    "toronto": "America/Toronto",
    "scarborough": "America/Toronto",
    "markham": "America/Toronto",
    "mississauga": "America/Toronto",
    "brampton": "America/Toronto",
    "ottawa": "America/Toronto",
    "montreal": "America/Toronto",
    "calgary": "America/Edmonton",
    "edmonton": "America/Edmonton",
    "vancouver": "America/Vancouver",
    "richmond": "America/Vancouver",
    "surrey": "America/Vancouver",
    "burnaby": "America/Vancouver",
}


def upsert_registry(entry: dict) -> None:
    data = json.loads(REGISTRY.read_text())
    mosques = data["mosques"]
    for i, m in enumerate(mosques):
        if m["id"] == entry["id"]:
            mosques[i] = {**m, **entry}
            break
    else:
        mosques.append(entry)
    # stable-ish sort by country then city then id
    mosques.sort(key=lambda m: (m.get("countryCode", ""), m.get("citySlug", ""), m.get("id", "")))
    data["mosques"] = mosques
    REGISTRY.write_text(json.dumps(data, indent=2) + "\n")


def import_one(item: dict, year: int, extractor) -> None:
    mosque_id = item["id"]
    city_slug = item["citySlug"]
    cc = item["countryCode"].lower()
    out_dir = ROOT / "public/data/mosques" / cc / city_slug / mosque_id
    print(f"\n== {mosque_id} ({item['athanplus_id']}) -> {out_dir}")
    extractor.extract_year(item["athanplus_id"], out_dir, year=year)
    months = sorted(p.name for p in out_dir.glob("*.json"))
    if not months:
        raise RuntimeError(f"No months written for {mosque_id}")
    entry = {
        "id": mosque_id,
        "name": item["name"],
        "address": item["address"],
        "lat": item["lat"],
        "lng": item["lng"],
        "slug": mosque_id,
        "citySlug": city_slug,
        "cityName": item["cityName"],
        "countryCode": item["countryCode"],
        "countryName": "United States" if item["countryCode"] == "US" else "Canada",
        "timezone": item.get("timezone") or TIMEZONES.get(city_slug, "America/New_York"),
        "isHidden": False,
        "website": item["website"],
    }
    upsert_registry(entry)
    print(f"Registry upserted; months={len(months)}")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("manifest", type=Path, help="JSON list of mosques to import")
    parser.add_argument("--year", type=int, default=2026)
    args = parser.parse_args()
    items = json.loads(args.manifest.read_text())
    if isinstance(items, dict) and "picks" in items:
        # accept probe report; filter athanplus picks
        items = [
            {
                "id": p["suggested_slug"],
                "name": p["name"],
                "address": p["address"],
                "lat": p["lat"],
                "lng": p["lng"],
                "citySlug": p["suggested_city_slug"],
                "cityName": p["city"] or p["suggested_city_slug"].replace("-", " ").title(),
                "countryCode": p["countryCode"],
                "website": p["website"],
                "athanplus_id": p["probe"]["id"],
            }
            for p in items["picks"]
            if p.get("probe", {}).get("kind") == "athanplus" and p.get("probe", {}).get("id")
        ]
    extractor = load_extractor()
    for item in items:
        import_one(item, args.year, extractor)


if __name__ == "__main__":
    main()
