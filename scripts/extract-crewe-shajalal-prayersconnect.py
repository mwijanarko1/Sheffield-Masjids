#!/usr/bin/env python3
"""Extract Shajalal Mosque (Crewe) prayer times from PrayersConnect SSR (#420).

Source (user-directed):
  https://prayersconnect.com/mosques/82697887-shajalal-mosque-crewe-england-united-kingdom

Notes:
  - Start (`time`) values use PC calculation_method MuslimWorldLeague + Hanafi Asr.
  - Iqamah `type` is `record` (mosque-confirmed) or `prediction` (PC estimate).
  - Write only days present in the live dehydrated query payload (currently Dec 2026).
"""
from __future__ import annotations

import json
import re
import urllib.request
from calendar import monthrange
from collections import Counter, defaultdict
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "public" / "data" / "mosques" / "gb" / "crewe" / "shajalal-mosque-crewe"
SOURCE_URL = (
    "https://prayersconnect.com/mosques/"
    "82697887-shajalal-mosque-crewe-england-united-kingdom"
)
UA = {"User-Agent": "Mozilla/5.0 (compatible; sheffield-masjids/1.0)", "Accept": "text/html"}
TIME_RE = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")
MONTH_NAMES = [
    "",
    "JANUARY",
    "FEBRUARY",
    "MARCH",
    "APRIL",
    "MAY",
    "JUNE",
    "JULY",
    "AUGUST",
    "SEPTEMBER",
    "OCTOBER",
    "NOVEMBER",
    "DECEMBER",
]

DAY_RE = re.compile(
    r'"(20\d{2}-\d{2}-\d{2})":\$R\[\d+\]=\{'
    r'fajr:\$R\[\d+\]=\{time:"(\d{2}:\d{2})"[^}]*?iqamah:"(\d{2}:\d{2}|)"[^}]*?type:"(\w+)"\}.'
    r'sunrise:\$R\[\d+\]=\{time:"(\d{2}:\d{2})"[^}]*?\}.'
    r'dhuhr:\$R\[\d+\]=\{time:"(\d{2}:\d{2})"[^}]*?iqamah:"(\d{2}:\d{2}|)"[^}]*?type:"(\w+)"\}.'
    r'asr:\$R\[\d+\]=\{time:"(\d{2}:\d{2})"[^}]*?iqamah:"(\d{2}:\d{2}|)"[^}]*?type:"(\w+)"\}.'
    r'sunset:\$R\[\d+\]=\{[^}]+\}.'
    r'maghrib:\$R\[\d+\]=\{time:"(\d{2}:\d{2})"[^}]*?iqamah:"(\d{2}:\d{2}|)"[^}]*?type:"(\w+)"\}.'
    r'isha:\$R\[\d+\]=\{time:"(\d{2}:\d{2})"[^}]*?iqamah:"(\d{2}:\d{2}|)"[^}]*?type:"(\w+)"\}.'
    r'jummah1:\$R\[\d+\]=\{time:"(\d{2}:\d{2})"[^}]*?khutba:"(\d{2}:\d{2}|)"[^}]*?'
    r'iqamah:"(\d{2}:\d{2}|)"[^}]*?type:"(\w+)"\}.'
    r'jummah2:\$R\[\d+\]=\{time:"(\d{2}:\d{2})"[^}]*?khutba:"(\d{2}:\d{2}|)"[^}]*?'
    r'iqamah:"(\d{2}:\d{2}|)"[^}]*?type:"(\w+)"\}',
    re.S,
)


def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as resp:
        return resp.read().decode("utf-8", "replace")


def parse_days(html: str) -> list[dict]:
    rows: list[dict] = []
    types: Counter[str] = Counter()
    for m in DAY_RE.finditer(html):
        (
            iso,
            fajr,
            fajr_iq,
            fajr_t,
            sunrise,
            dhuhr,
            dhuhr_iq,
            dhuhr_t,
            asr,
            asr_iq,
            asr_t,
            maghrib,
            maghrib_iq,
            maghrib_t,
            isha,
            isha_iq,
            isha_t,
            _j1_time,
            j1_khutba,
            _j1_iq,
            j1_t,
            _j2_time,
            j2_khutba,
            _j2_iq,
            j2_t,
        ) = m.groups()
        for t in (fajr_t, dhuhr_t, asr_t, maghrib_t, isha_t, j1_t, j2_t):
            types[t] += 1
        # Require iqamah for the five prayers we store (sunrise has none).
        missing = [
            name
            for name, val in (
                ("fajr", fajr_iq),
                ("dhuhr", dhuhr_iq),
                ("asr", asr_iq),
                ("maghrib", maghrib_iq),
                ("isha", isha_iq),
            )
            if not val
        ]
        if missing:
            print(f"SKIP {iso}: missing iqamah {missing}")
            continue
        row = {
            "iso": iso,
            "fajr": fajr,
            "shurooq": sunrise,
            "dhuhr": dhuhr,
            "asr": asr,
            "maghrib": maghrib,
            "isha": isha,
            "iq_fajr": fajr_iq,
            "iq_dhuhr": dhuhr_iq,
            "iq_asr": asr_iq,
            "iq_maghrib": maghrib_iq,
            "iq_isha": isha_iq,
            "j1_khutba": j1_khutba,
            "j2_khutba": j2_khutba,
            "types": {
                "fajr": fajr_t,
                "dhuhr": dhuhr_t,
                "asr": asr_t,
                "maghrib": maghrib_t,
                "isha": isha_t,
            },
        }
        for k, v in row.items():
            if k in ("iso", "types", "j1_khutba", "j2_khutba"):
                continue
            assert TIME_RE.match(v), f"bad {k}={v} on {iso}"
        assert "10:00" <= row["dhuhr"] <= "15:00", f"dhuhr {row['dhuhr']} on {iso}"
        rows.append(row)
    print("iqamah type counts:", dict(types))
    print(f"usable days: {len(rows)}")
    if not rows:
        raise SystemExit("no usable days parsed from PrayersConnect SSR")
    return rows


def jummah_iqamah(rows: list[dict]) -> str:
    """Use Friday khutba times (dual sittings) from the first Friday in the set."""
    for row in rows:
        y, m, d = map(int, row["iso"].split("-"))
        if date(y, m, d).weekday() != 4:
            continue
        parts = []
        for key in ("j1_khutba", "j2_khutba"):
            t = row.get(key) or ""
            if t and TIME_RE.match(t) and t not in parts:
                parts.append(t)
        if parts:
            return " / ".join(parts)
    # Fallback: weekday dhuhr iqamah
    return rows[0]["iq_dhuhr"]


def write_months(rows: list[dict]) -> list[Path]:
    by_month: dict[tuple[int, int], list[dict]] = defaultdict(list)
    for row in rows:
        y, m, _ = map(int, row["iso"].split("-"))
        by_month[(y, m)].append(row)

    jummah = jummah_iqamah(rows)
    assert TIME_RE.match(jummah.split(" / ")[0]), jummah
    written: list[Path] = []
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    for (year, month), month_rows in sorted(by_month.items()):
        month_rows.sort(key=lambda r: r["iso"])
        prayer, iqamah = [], []
        for row in month_rows:
            day = int(row["iso"].split("-")[2])
            prayer.append(
                {
                    "date": day,
                    "fajr": row["fajr"],
                    "shurooq": row["shurooq"],
                    "dhuhr": row["dhuhr"],
                    "asr": row["asr"],
                    "maghrib": row["maghrib"],
                    "isha": row["isha"],
                }
            )
            iqamah.append(
                {
                    "date_range": str(day),
                    "fajr": row["iq_fajr"],
                    "dhuhr": row["iq_dhuhr"],
                    "asr": row["iq_asr"],
                    "maghrib": row["iq_maghrib"],
                    "isha": row["iq_isha"],
                }
            )
        payload = {
            "month": MONTH_NAMES[month],
            "prayer_times": prayer,
            "iqamah_times": iqamah,
            "jummah_iqamah": jummah,
        }
        # Year folders for non-2026; yearless for 2026 per project convention.
        if year == 2026:
            out = OUT_DIR / f"{MONTH_NAMES[month].lower()}.json"
        else:
            out_dir = OUT_DIR / str(year)
            out_dir.mkdir(parents=True, exist_ok=True)
            out = out_dir / f"{MONTH_NAMES[month].lower()}.json"
        out.write_text(json.dumps(payload, indent=2) + "\n")
        _, dim = monthrange(year, month)
        print(
            f"wrote {out.relative_to(ROOT)} days={len(prayer)}/{dim} "
            f"range={prayer[0]['date']}-{prayer[-1]['date']} jummah={jummah!r}"
        )
        written.append(out)
    return written


def write_source(rows: list[dict]) -> None:
    type_summary = Counter()
    for row in rows:
        for t in row["types"].values():
            type_summary[t] += 1
    text = f"""# Shajalal Mosque (Crewe)

- **Registry slug:** `shajalal-mosque-crewe`
- **Source (user-directed, #420):** {SOURCE_URL}
- **Address:** 28 Electricity Street, Crewe, CW2 7EW, UK
- **Coords:** 53.0939079, -2.4431197
- **Extracted:** {rows[0]['iso']} .. {rows[-1]['iso']} ({len(rows)} days)
- **Iqamah type mix in payload:** {dict(type_summary)}
  - `record` = mosque-confirmed on PrayersConnect
  - `prediction` = PrayersConnect estimate (often fixed offset / schedule)
- **Adhan (`time`):** PrayersConnect `MuslimWorldLeague` + Hanafi Asr (not mosque PDF)
- **Jumu'ah:** dual khutba times from `jummah1`/`jummah2` → `jummah_iqamah`
- **Re-run:** `python3 scripts/extract-crewe-shajalal-prayersconnect.py`
"""
    (OUT_DIR / "SOURCE.md").write_text(text)


def upsert_registry() -> None:
    path = ROOT / "public" / "data" / "mosques.json"
    raw = json.loads(path.read_text())
    # Support either bare list or {mosques:[...]} wrappers used historically.
    if isinstance(raw, list):
        mosques = raw
        wrapper = None
    elif isinstance(raw, dict) and isinstance(raw.get("mosques"), list):
        mosques = raw["mosques"]
        wrapper = raw
    else:
        raise SystemExit(f"unexpected mosques.json shape: {type(raw)}")

    entry = {
        "id": "shajalal-mosque-crewe",
        "name": "Shajalal Mosque",
        "address": "28 Electricity Street, Crewe, CW2 7EW, United Kingdom",
        "lat": 53.0939079,
        "lng": -2.4431197,
        "slug": "shajalal-mosque-crewe",
        "citySlug": "crewe",
        "cityName": "Crewe",
        "countryCode": "GB",
        "countryName": "United Kingdom",
        "isHidden": False,
        "website": "https://www.facebook.com/Crewe-Shajalal-Mosque-1616541218587558/",
    }
    by_id = {m["id"]: i for i, m in enumerate(mosques) if isinstance(m, dict) and "id" in m}
    if entry["id"] in by_id:
        mosques[by_id[entry["id"]]] = entry
        print(f"updated registry entry {entry['id']}")
    else:
        mosques.append(entry)
        print(f"added registry entry {entry['id']}")

    # Keep stable-ish ordering by id within city when appending is fine.
    out_obj = mosques if wrapper is None else {**wrapper, "mosques": mosques}
    path.write_text(json.dumps(out_obj, indent=2) + "\n")


def main() -> None:
    html = fetch(SOURCE_URL)
    rows = parse_days(html)
    write_months(rows)
    write_source(rows)
    upsert_registry()


if __name__ == "__main__":
    main()
