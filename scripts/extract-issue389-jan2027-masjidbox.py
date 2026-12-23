#!/usr/bin/env python3
"""Extract January 2027 (partial) from MasjidBox custom-domain REDUX for issue #389.

Sources (masjidAzan rolling window, verified against masjidMonthlyAzan Dec overlap
and existing repo december.json):

  madina-mosque-cardiff        https://www.madinamosquecardiff.co.uk/prayer-times
  birmingham-jame-masjid       https://www.birminghamjamemasjid.org.uk/timetable

Hanfia MasjidBox weekly is intentionally skipped: Dec overlap disagrees with the
verified repo december.json (rounded/display times), so January from that feed
is not trustworthy without an independent mosque publication.

Writes only published Jan days present in the live rolling window (currently
2027-01-01 .. 2027-01-22). No astronomical calculation.
"""

from __future__ import annotations

import json
import re
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GB = ROOT / "public" / "data" / "mosques" / "gb"
UA = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 Chrome/124 Safari/537.36"
    ),
    "Accept": "*/*",
}
TIME_RE = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")

SOURCES = [
    {
        "slug": "madina-mosque-cardiff",
        "city": "cardiff",
        "url": "https://www.madinamosquecardiff.co.uk/prayer-times",
        "sample_jan1_fajr": "06:38",
        "sample_jan1_iq_fajr": "07:30",
    },
    {
        "slug": "birmingham-jame-masjid",
        "city": "birmingham",
        "url": "https://www.birminghamjamemasjid.org.uk/timetable",
        "sample_jan1_fajr": "06:11",
        "sample_jan1_iq_fajr": "07:15",
    },
]


def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.read().decode("utf-8", "replace")


def parse_redux(html: str) -> dict:
    m = re.search(r"REDUX_STATE\s*=\s*'([^']+)'", html)
    assert m, "no REDUX_STATE"
    return json.loads(urllib.parse.unquote(m.group(1)))


def hhmm(iso: str | None) -> str:
    m = re.search(r"T(\d{2}):(\d{2})", iso or "")
    return f"{m.group(1)}:{m.group(2)}" if m else ""


def iq_hhmm(value) -> str:
    if isinstance(value, list):
        return hhmm(value[0]) if value else ""
    return hhmm(value)


def check_time(value: str, ctx: str) -> str:
    assert TIME_RE.match(value or ""), f"{ctx}: bad time {value!r}"
    return value


def validate(payload: dict, slug: str) -> None:
    assert payload["month"] == "JANUARY", slug
    pt, iq = payload["prayer_times"], payload["iqamah_times"]
    assert pt, f"{slug}: empty prayer_times"
    assert [r["date"] for r in pt] == list(range(pt[0]["date"], pt[-1]["date"] + 1)), (
        f"{slug}: prayer dates not contiguous {[r['date'] for r in pt]}"
    )
    assert [r["date_range"] for r in iq] == [str(r["date"]) for r in pt], f"{slug}: iqamah dates"
    for r in pt:
        vals = [
            check_time(r[k], f"{slug} pt {r['date']} {k}")
            for k in ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha")
        ]
        assert vals == sorted(vals), f"{slug} pt {r['date']} out of order: {vals}"
        assert "10:00" <= r["dhuhr"] <= "15:00", f"{slug} pt {r['date']} dhuhr {r['dhuhr']}"
    for r in iq:
        for k, v in r.items():
            if k != "date_range":
                check_time(v, f"{slug} iq {r['date_range']} {k}")
    check_time(payload["jummah_iqamah"], f"{slug} jummah_iqamah")


def extract(src: dict) -> Path:
    slug, city, url = src["slug"], src["city"], src["url"]
    redux = parse_redux(fetch(url))
    monthly = redux["azan"]["masjidMonthlyAzan"]["item"]["timetable"]
    weekly = redux["azan"]["masjidAzan"]["item"]["timetable"]

    by_month = {d["date"][:10]: d for d in monthly}
    for d in weekly:
        key = d["date"][:10]
        if key in by_month:
            assert by_month[key] == d, f"{slug}: monthly/weekly mismatch on {key}"

    # Cross-check Dec overlap against verified repo december.json
    repo_dec = json.loads((GB / city / slug / "december.json").read_text())
    repo_pt = {r["date"]: r for r in repo_dec["prayer_times"]}
    repo_iq = {int(r["date_range"]): r for r in repo_dec["iqamah_times"]}
    for d in weekly:
        if not d["date"].startswith("2026-12"):
            continue
        day = int(d["date"][8:10])
        pt = repo_pt[day]
        iq = repo_iq[day]
        assert pt["fajr"] == hhmm(d["fajr"]), f"{slug} Dec{day} fajr repo!=feed"
        assert pt["shurooq"] == hhmm(d["sunrise"]), f"{slug} Dec{day} sunrise repo!=feed"
        assert pt["dhuhr"] == hhmm(d["dhuhr"]), f"{slug} Dec{day} dhuhr repo!=feed"
        assert pt["asr"] == hhmm(d["asr"]), f"{slug} Dec{day} asr repo!=feed"
        assert pt["maghrib"] == hhmm(d["maghrib"]), f"{slug} Dec{day} maghrib repo!=feed"
        assert pt["isha"] == hhmm(d["isha"]), f"{slug} Dec{day} isha repo!=feed"
        si = d.get("iqamah") or {}
        assert iq["fajr"] == iq_hhmm(si.get("fajr")), f"{slug} Dec{day} iq fajr repo!=feed"
        assert iq["dhuhr"] == iq_hhmm(si.get("dhuhr")), f"{slug} Dec{day} iq dhuhr repo!=feed"
        assert iq["asr"] == iq_hhmm(si.get("asr")), f"{slug} Dec{day} iq asr repo!=feed"
        assert iq["maghrib"] == iq_hhmm(si.get("maghrib")), f"{slug} Dec{day} iq maghrib repo!=feed"
        assert iq["isha"] == iq_hhmm(si.get("isha")), f"{slug} Dec{day} iq isha repo!=feed"

    jan_rows = [d for d in weekly if d["date"].startswith("2027-01")]
    assert jan_rows, f"{slug}: no January 2027 days in masjidAzan window"
    assert jan_rows[0]["date"].startswith("2027-01-01"), (
        f"{slug}: window does not start at Jan 1 ({jan_rows[0]['date']})"
    )

    prayer_times = []
    iqamah_times = []
    jummah = ""
    for d in sorted(jan_rows, key=lambda x: x["date"]):
        day = int(d["date"][8:10])
        iq = d.get("iqamah") or {}
        if iq.get("jumuah") and not jummah:
            jummah = iq_hhmm(iq.get("jumuah"))
        prayer_times.append(
            {
                "date": day,
                "fajr": hhmm(d["fajr"]),
                "shurooq": hhmm(d["sunrise"]),
                "dhuhr": hhmm(d["dhuhr"]),
                "asr": hhmm(d["asr"]),
                "maghrib": hhmm(d["maghrib"]),
                "isha": hhmm(d["isha"]),
            }
        )
        iqamah_times.append(
            {
                "date_range": str(day),
                "fajr": iq_hhmm(iq.get("fajr")),
                "dhuhr": iq_hhmm(iq.get("dhuhr")),
                "asr": iq_hhmm(iq.get("asr")),
                "maghrib": iq_hhmm(iq.get("maghrib")),
                "isha": iq_hhmm(iq.get("isha")),
            }
        )

    payload = {
        "month": "JANUARY",
        "prayer_times": prayer_times,
        "iqamah_times": iqamah_times,
        "jummah_iqamah": jummah,
    }
    assert payload["prayer_times"][0]["fajr"] == src["sample_jan1_fajr"], (
        f"{slug} Jan1 fajr {payload['prayer_times'][0]['fajr']} != {src['sample_jan1_fajr']}"
    )
    assert payload["iqamah_times"][0]["fajr"] == src["sample_jan1_iq_fajr"], (
        f"{slug} Jan1 iq fajr {payload['iqamah_times'][0]['fajr']} != {src['sample_jan1_iq_fajr']}"
    )
    validate(payload, slug)

    out_dir = GB / city / slug / "2027"
    out_dir.mkdir(parents=True, exist_ok=True)
    out = out_dir / "january.json"
    out.write_text(json.dumps(payload, indent=2) + "\n")
    d1, i1 = payload["prayer_times"][0], payload["iqamah_times"][0]
    print(
        f"wrote {out.relative_to(ROOT)} days={len(prayer_times)} "
        f"Jan1 fajr {d1['fajr']} iq {i1['fajr']} jummah={payload['jummah_iqamah']!r}"
    )
    return out


def main() -> None:
    for src in SOURCES:
        extract(src)


if __name__ == "__main__":
    main()
