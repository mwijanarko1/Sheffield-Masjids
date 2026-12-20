#!/usr/bin/env python3
"""Extract Cardiff MasjidBox mosques from each mosque site's embed widget.

Uses the same iframe the mosque pages load:
  https://masjidbox.com/w/{widgetKey}?i=0&v=0.1.2-beta.2
with Referer = the mosque website (not the MasjidBox prayer-times landing page /
landing/athany API, which returns 410).

The widget SSR payload only includes a short rolling window (~9 days). Write those
days only — do not invent the rest of the year.
"""
from __future__ import annotations

import json
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT_BASE = ROOT / "public/data/mosques/gb/cardiff"
REGISTRY = ROOT / "public/data/mosques.json"
UA = {
    "User-Agent": "Mozilla/5.0 (compatible; sheffield-masjids/1.0)",
    "Accept": "text/html",
}

MOSQUES = [
    {
        "id": "madni-masjid-cardiff",
        "name": "Madni Masjid",
        "address": "1-3 Dalcross Street, Cardiff CF24 4SE, United Kingdom",
        "lat": 51.496237,
        "lng": -3.170653,
        "website": "https://madnicardiff.co.uk/",
        "widget": "VuziCYPhz4zBbJYSzcmJY",
        "referer": "https://madnicardiff.co.uk/",
    },
    {
        "id": "masjid-umar-cardiff",
        "name": "Masjid Umar",
        "address": "68-70 Connaught Road, Cardiff CF24 3PX, United Kingdom",
        "lat": 51.492501,
        "lng": -3.161817,
        "website": "https://masjidumarcardiff.org/",
        "widget": "32kxHPItT45e7xnq5TQtn",
        "referer": "https://masjidumarcardiff.org/",
    },
    {
        "id": "masjid-uthman-cardiff",
        "name": "Masjid Uthman",
        "address": "37 Plantagenet Street, Cardiff CF11 6AS, United Kingdom",
        "lat": 51.477137,
        "lng": -3.185534,
        "website": "https://uthmanmosque.co.uk/",
        "widget": "8MuBiHc7N1rYNy1Hl3aGC",
        "referer": "https://uthmanmosque.co.uk/",
    },
    {
        "id": "dar-ul-isra",
        "name": "Dar Ul Isra Mosque",
        "address": "21-23 Wyverne Road, Cathays, Cardiff CF24 4BG, United Kingdom",
        "lat": 51.4895,
        "lng": -3.1775,
        "website": "https://darulisra.org.uk/",
        "widget": "PLUbjQBK0yDEf60gYvLpd",
        "referer": "https://darulisra.org.uk/",
    },
]


def fetch(url: str, referer: str) -> str:
    req = urllib.request.Request(url, headers={**UA, "Referer": referer})
    with urllib.request.urlopen(req, timeout=45) as resp:
        return resp.read().decode("utf-8", "replace")


def hhmm(token: str) -> str:
    """Local wall clock from MasjidBox 'YYYY-MM-DDTHH:MM' token."""
    return token.split("T", 1)[1]


def normalize_jummah(hhmm_s: str) -> str:
    hour, minute = map(int, hhmm_s.split(":"))
    if hour == 0:
        return f"12:{minute:02d}"
    if 1 <= hour <= 6:
        return f"{hour + 12:02d}:{minute:02d}"
    return f"{hour:02d}:{minute:02d}"


def parse_widget(widget_key: str, referer: str) -> tuple[dict[tuple[int, int], dict], str]:
    """Return {(month, day): times} and jummah_iqamah string."""
    url = f"https://masjidbox.com/w/{widget_key}?i=0&v=0.1.2-beta.2"
    html = fetch(url, referer)
    days: dict[tuple[int, int], dict] = {}
    pattern = re.compile(
        r'fajr:"(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}):00Z",'
        r'date:"(\d{4}-\d{2}-\d{2})T00:00:00Z",'
        r'sunrise:"(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}):00Z",'
        r'dhuhr:"(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}):00Z",'
        r'asr:"(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}):00Z",'
        r'maghrib:"(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}):00Z",'
        r'isha:"(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}):00Z"'
        r".{0,500}?"
        r"iqamah:\$R\[\d+\]=\{"
        r'fajr:"(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}):00Z",'
        r'dhuhr:"(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}):00Z",'
        r'asr:"(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}):00Z",'
        r'maghrib:"(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}):00Z",'
        r'isha:"(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}):00Z"',
        re.S,
    )
    for m in pattern.finditer(html):
        y, mo, d = map(int, m.group(2).split("-"))
        if y != 2026:
            continue
        days[(mo, d)] = {
            "fajr": hhmm(m.group(1)),
            "shurooq": hhmm(m.group(3)),
            "dhuhr": hhmm(m.group(4)),
            "asr": hhmm(m.group(5)),
            "maghrib": hhmm(m.group(6)),
            "isha": hhmm(m.group(7)),
            "iq_fajr": hhmm(m.group(8)),
            "iq_dhuhr": hhmm(m.group(9)),
            "iq_asr": hhmm(m.group(10)),
            "iq_maghrib": hhmm(m.group(11)),
            "iq_isha": hhmm(m.group(12)),
        }
    if not days:
        raise RuntimeError(f"No timetable parsed from widget {widget_key}")

    jummah = ""
    friday_blocks = re.findall(
        r'date:"(\d{4}-\d{2}-\d{2})T00:00:00Z".{0,800}?iqamah:\$R\[\d+\]=\{.{0,400}?'
        r"jumuah:\$R\[\d+\]=(\[[^\]]+\])",
        html,
        re.S,
    )
    for date_iso, arr_raw in friday_blocks:
        y, mo, d = map(int, date_iso.split("-"))
        if y != 2026 or (mo, d) not in days:
            continue
        times = re.findall(r"T(\d{2}:\d{2}):00Z", arr_raw)
        normalized = []
        for t in times:
            nt = normalize_jummah(t)
            if nt not in normalized:
                normalized.append(nt)
        if normalized:
            jummah = " / ".join(normalized)
            break
    if not jummah:
        # fallback: Friday dhuhr iqamah in window
        for (mo, d), row in sorted(days.items()):
            from datetime import date

            if date(2026, mo, d).weekday() == 4:
                jummah = row["iq_dhuhr"]
                break
    if not jummah:
        jummah = next(iter(days.values()))["iq_dhuhr"]
    return days, jummah


def write_months(slug: str, days: dict[tuple[int, int], dict], jummah: str) -> None:
    folder = OUT_BASE / slug
    folder.mkdir(parents=True, exist_ok=True)
    by_month: dict[int, list[tuple[int, dict]]] = {}
    for (mo, d), row in days.items():
        by_month.setdefault(mo, []).append((d, row))
    month_names = [
        "",
        "january",
        "february",
        "march",
        "april",
        "may",
        "june",
        "july",
        "august",
        "september",
        "october",
        "november",
        "december",
    ]
    for mo, rows in sorted(by_month.items()):
        rows = sorted(rows, key=lambda x: x[0])
        prayer, iqamah = [], []
        for d, row in rows:
            prayer.append(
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
            iqamah.append(
                {
                    "date_range": str(d),
                    "fajr": row["iq_fajr"],
                    "dhuhr": row["iq_dhuhr"],
                    "asr": row["iq_asr"],
                    "maghrib": row["iq_maghrib"],
                    "isha": row["iq_isha"],
                }
            )
        doc = {
            "month": month_names[mo].upper(),
            "prayer_times": prayer,
            "iqamah_times": iqamah,
            "jummah_iqamah": jummah,
        }
        path = folder / f"{month_names[mo]}.json"
        path.write_text(json.dumps(doc, indent=2) + "\n")
        print(f"  wrote {slug}/{month_names[mo]}.json days={[d for d,_ in rows]} jummah={jummah}")


def upsert_registry(entry: dict) -> None:
    data = json.loads(REGISTRY.read_text())
    mosques = data["mosques"]
    for i, m in enumerate(mosques):
        if m["id"] == entry["id"]:
            mosques[i] = {**m, **entry}
            break
    else:
        insert_at = None
        for i, m in enumerate(mosques):
            if m.get("citySlug") == "cardiff":
                insert_at = i + 1
        if insert_at is None:
            mosques.append(entry)
        else:
            mosques.insert(insert_at, entry)
    data["mosques"] = mosques
    REGISTRY.write_text(json.dumps(data, indent=2) + "\n")
    print(f"  registry upsert {entry['id']}")


def main() -> None:
    for meta in MOSQUES:
        print(f"=== {meta['id']} widget={meta['widget']} ===")
        days, jummah = parse_widget(meta["widget"], meta["referer"])
        write_months(meta["id"], days, jummah)
        upsert_registry(
            {
                "id": meta["id"],
                "name": meta["name"],
                "address": meta["address"],
                "lat": meta["lat"],
                "lng": meta["lng"],
                "slug": meta["id"],
                "citySlug": "cardiff",
                "cityName": "Cardiff",
                "countryCode": "GB",
                "countryName": "United Kingdom",
                "isHidden": False,
                "website": meta["website"],
            }
        )

    source = OUT_BASE / "SOURCE.md"
    extra = """
## MasjidBox embeds (mosque site components)

Pulled from each mosque's MasjidBox **widget iframe** (`data-masjidbox-widget` on the
mosque website → `https://masjidbox.com/w/{key}` with mosque Referer). Not from the
MasjidBox landing page / `landing/athany` API (returns HTTP 410).

| Mosque | Slug | Widget key | Coverage |
|--------|------|------------|----------|
| Madni Masjid | `madni-masjid-cardiff` | `VuziCYPhz4zBbJYSzcmJY` | Rolling ~9 days from widget SSR |
| Masjid Umar | `masjid-umar-cardiff` | `32kxHPItT45e7xnq5TQtn` | Rolling ~9 days |
| Masjid Uthman | `masjid-uthman-cardiff` | `8MuBiHc7N1rYNy1Hl3aGC` | Rolling ~9 days |
| Dar Ul Isra | `dar-ul-isra` | `PLUbjQBK0yDEf60gYvLpd` | Rolling ~9 days |

Re-run `scripts/extract-cardiff-masjidbox-widgets.py` to refresh the window.
"""
    text = source.read_text() if source.exists() else "# Cardiff mosques\n"
    # refresh deferred note for these four
    for name in [
        "Madni Masjid",
        "Masjid Umar",
        "Masjid Uthman",
        "Dar Ul Isra",
    ]:
        text = re.sub(rf"\| {re.escape(name)} \|[^\n]+\n", "", text)
    if "## MasjidBox embeds" not in text:
        text = text.rstrip() + "\n" + extra
    source.write_text(text)
    print("  updated SOURCE.md")


if __name__ == "__main__":
    main()
