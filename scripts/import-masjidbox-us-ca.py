#!/usr/bin/env python3
"""Import US/CA mosques from MasjidBox landing API (7-day windows across the year)."""
from __future__ import annotations

import argparse
import json
import os
import urllib.request
from calendar import monthrange
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REGISTRY = ROOT / "public/data/mosques.json"
APIKEY = os.environ.get("MASJIDBOX_APIKEY", "JejYcMS7hsOsZTPDk2ZhKOAlW9IyQ6Px")
UA = {"User-Agent": "Mozilla/5.0 (compatible; Sheffield-Masjids/1.0)", "apikey": APIKEY}

MONTH_NAMES = [
    "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
    "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER",
]
MONTH_FILES = [
    "january", "february", "march", "april", "may", "june",
    "july", "august", "september", "october", "november", "december",
]


def to_hhmm(iso: str | None) -> str:
    if not iso:
        return ""
    # 2026-01-01T05:30:00.000Z or with offset — MasjidBox returns local wall in ISO-ish
    # Prefer the clock fields already localized in API when present as HH:MM
    if len(iso) >= 16 and iso[10] == "T":
        return iso[11:16]
    if len(iso) == 5 and iso[2] == ":":
        return iso
    return ""


def fetch_chunk(slug: str, begin: date) -> list[dict]:
    url = (
        f"https://api.masjidbox.com/1.0/masjidbox/landing/athany/{slug}"
        f"?get=at&days=7&begin={begin.isoformat()}"
    )
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = json.loads(resp.read().decode())
    # API shape varies; normalize
    if isinstance(data, list):
        return data
    for key in ("timetable", "days", "data"):
        if isinstance(data.get(key), list):
            return data[key]
    # sometimes nested
    athany = data.get("masjidboxAthany") or data.get("athany") or {}
    if isinstance(athany.get("timetable"), list):
        return athany["timetable"]
    raise RuntimeError(f"Unexpected MasjidBox payload keys: {list(data)[:20]}")


def extract_year(slug: str, out_dir: Path, year: int = 2026) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    by_day: dict[tuple[int, int], dict] = {}
    cur = date(year, 1, 1)
    end = date(year, 12, 31)
    while cur <= end:
        rows = fetch_chunk(slug, cur)
        for row in rows:
            raw_date = row.get("date") or row.get("day") or ""
            if isinstance(raw_date, str) and len(raw_date) >= 10:
                y, m, d = map(int, raw_date[:10].split("-"))
            else:
                continue
            if y != year:
                continue
            iq = row.get("iqamah") or {}
            by_day[(m, d)] = {
                "fajr": to_hhmm(row.get("fajr")),
                "shurooq": to_hhmm(row.get("sunrise") or row.get("shurooq")),
                "dhuhr": to_hhmm(row.get("dhuhr")),
                "asr": to_hhmm(row.get("asr")),
                "maghrib": to_hhmm(row.get("maghrib")),
                "isha": to_hhmm(row.get("isha")),
                "iq_fajr": to_hhmm(iq.get("fajr")),
                "iq_dhuhr": to_hhmm(iq.get("dhuhr")),
                "iq_asr": to_hhmm(iq.get("asr")),
                "iq_maghrib": to_hhmm(iq.get("maghrib")),
                "iq_isha": to_hhmm(iq.get("isha")),
                "jummah": to_hhmm((row.get("jumuah") or row.get("jumua") or iq.get("jumuah"))),
            }
        cur += timedelta(days=7)

    for month_num in range(1, 13):
        days_in_month = monthrange(year, month_num)[1]
        prayer_times = []
        iqamah_times = []
        jummah = ""
        for d in range(1, days_in_month + 1):
            row = by_day.get((month_num, d))
            if not row or not row["fajr"]:
                continue
            prayer_times.append(
                {
                    "date": d,
                    "fajr": row["fajr"],
                    "shurooq": row["shurooq"],
                    "dhuhr": row["dhuhr"],
                    "asr": row["asr"],
                    "maghrib": row["maghrib"],
                    "isha": row["isha"],
                }
            )
            iqamah_times.append(
                {
                    "date_range": str(d),
                    "fajr": row["iq_fajr"] or row["fajr"],
                    "dhuhr": row["iq_dhuhr"] or row["dhuhr"],
                    "asr": row["iq_asr"] or row["asr"],
                    "maghrib": row["iq_maghrib"] or row["maghrib"],
                    "isha": row["iq_isha"] or row["isha"],
                }
            )
            if not jummah and row.get("jummah"):
                jummah = row["jummah"]
        if not prayer_times:
            print(f"SKIP {MONTH_NAMES[month_num-1]}: no days")
            continue
        if not jummah:
            jummah = iqamah_times[0]["dhuhr"]
        out = {
            "month": MONTH_NAMES[month_num - 1],
            "prayer_times": prayer_times,
            "iqamah_times": iqamah_times,
            "jummah_iqamah": jummah,
        }
        path = out_dir / f"{MONTH_FILES[month_num - 1]}.json"
        path.write_text(json.dumps(out, indent=2) + "\n")
        print(f"Wrote {path} ({len(prayer_times)} days)")


def upsert_registry(entry: dict) -> None:
    data = json.loads(REGISTRY.read_text())
    mosques = data["mosques"]
    for i, m in enumerate(mosques):
        if m["id"] == entry["id"]:
            mosques[i] = {**m, **entry}
            break
    else:
        mosques.append(entry)
    mosques.sort(key=lambda m: (m.get("countryCode", ""), m.get("citySlug", ""), m.get("id", "")))
    data["mosques"] = mosques
    REGISTRY.write_text(json.dumps(data, indent=2) + "\n")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("manifest", type=Path)
    parser.add_argument("--year", type=int, default=2026)
    args = parser.parse_args()
    items = json.loads(args.manifest.read_text())
    for item in items:
        out_dir = ROOT / "public/data/mosques" / item["countryCode"].lower() / item["citySlug"] / item["id"]
        print(f"\n== {item['id']} masjidbox={item['masjidbox_slug']}")
        extract_year(item["masjidbox_slug"], out_dir, year=args.year)
        upsert_registry(
            {
                "id": item["id"],
                "name": item["name"],
                "address": item["address"],
                "lat": item["lat"],
                "lng": item["lng"],
                "slug": item["id"],
                "citySlug": item["citySlug"],
                "cityName": item["cityName"],
                "countryCode": item["countryCode"],
                "countryName": "United States" if item["countryCode"] == "US" else "Canada",
                "timezone": item.get("timezone", "America/New_York"),
                "isHidden": False,
                "website": item["website"],
            }
        )


if __name__ == "__main__":
    main()
