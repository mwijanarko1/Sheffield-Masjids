#!/usr/bin/env python3
"""Extract January 2027 days from MasjidBox mosque-site widget SSR (#389).

Rolling window only — write published Jan days present in the live widget.
"""
from __future__ import annotations

import json
import re
import urllib.request
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "public" / "data" / "mosques"
UA = {
    "User-Agent": "Mozilla/5.0 (compatible; sheffield-masjids/1.0)",
    "Accept": "text/html",
}
TIME_RE = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")

# (country, city, slug, widget, referer)
TARGETS = [
    ("gb", "cardiff", "dar-ul-isra", "PLUbjQBK0yDEf60gYvLpd", "https://darulisra.org.uk/"),
    ("gb", "cardiff", "madni-masjid-cardiff", "VuziCYPhz4zBbJYSzcmJY", "https://madnicardiff.co.uk/"),
    ("gb", "cardiff", "masjid-umar-cardiff", "32kxHPItT45e7xnq5TQtn", "https://masjidumarcardiff.org/"),
    ("gb", "cardiff", "masjid-uthman-cardiff", "8MuBiHc7N1rYNy1Hl3aGC", "https://uthmanmosque.co.uk/"),
    ("gb", "nottingham", "taybah-masjid", "uE9lGWaGPZaRvWfz1EkLd", "https://www.taybahmasjid.co.uk"),
    # kuraby-mosque widget key xeyleiamF62ww3ihqHs6B — no dated rows in SSR as of 2025-12-25
]


def fetch(url: str, referer: str) -> str:
    req = urllib.request.Request(url, headers={**UA, "Referer": referer})
    with urllib.request.urlopen(req, timeout=45) as resp:
        return resp.read().decode("utf-8", "replace")


def hhmm(token: str) -> str:
    return token.split("T", 1)[1]


def normalize_jummah(hhmm_s: str) -> str:
    hour, minute = map(int, hhmm_s.split(":"))
    if hour == 0:
        return f"12:{minute:02d}"
    if 1 <= hour <= 6:
        return f"{hour + 12:02d}:{minute:02d}"
    return f"{hour:02d}:{minute:02d}"


def parse_january(html: str) -> tuple[list[dict], list[dict], str]:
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
    rows: dict[int, dict] = {}
    for m in pattern.finditer(html):
        y, mo, d = map(int, m.group(2).split("-"))
        if y != 2027 or mo != 1:
            continue
        rows[d] = {
            "date": d,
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
    assert rows, "no January 2027 rows in widget"

    jummah = ""
    friday_blocks = re.findall(
        r'date:"(\d{4}-\d{2}-\d{2})T00:00:00Z".{0,800}?iqamah:\$R\[\d+\]=\{.{0,400}?'
        r"jumuah:\$R\[\d+\]=(\[[^\]]+\])",
        html,
        re.S,
    )
    for date_iso, arr_raw in friday_blocks:
        y, mo, d = map(int, date_iso.split("-"))
        if y != 2027 or mo != 1 or d not in rows:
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
        for d, row in sorted(rows.items()):
            if date(2027, 1, d).weekday() == 4:
                jummah = row["iq_dhuhr"]
                break
    if not jummah:
        jummah = next(iter(sorted(rows.items())))[1]["iq_dhuhr"]

    prayer, iqamah = [], []
    for d in sorted(rows):
        row = rows[d]
        for k in ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"):
            assert TIME_RE.match(row[k]), f"bad {k} {row[k]}"
        assert "10:00" <= row["dhuhr"] <= "15:00", f"dhuhr {row['dhuhr']}"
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
        for k, v in iqamah[-1].items():
            if k != "date_range":
                assert TIME_RE.match(v), f"bad iq {k} {v}"
    assert TIME_RE.match(jummah.split(" / ")[0]), f"bad jummah {jummah}"
    return prayer, iqamah, jummah


def extract(country: str, city: str, slug: str, widget: str, referer: str) -> Path:
    html = fetch(f"https://masjidbox.com/w/{widget}?i=0&v=0.1.2-beta.2", referer)
    prayer, iqamah, jummah = parse_january(html)
    payload = {
        "month": "JANUARY",
        "prayer_times": prayer,
        "iqamah_times": iqamah,
        "jummah_iqamah": jummah,
    }
    out_dir = DATA / country / city / slug / "2027"
    out_dir.mkdir(parents=True, exist_ok=True)
    out = out_dir / "january.json"
    out.write_text(json.dumps(payload, indent=2) + "\n")
    print(
        f"wrote {out.relative_to(ROOT)} days={len(prayer)} "
        f"range={prayer[0]['date']}-{prayer[-1]['date']} jummah={jummah!r}"
    )
    return out


def main() -> None:
    for args in TARGETS:
        extract(*args)


if __name__ == "__main__":
    main()
