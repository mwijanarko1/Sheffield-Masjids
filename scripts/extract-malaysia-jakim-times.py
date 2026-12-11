"""
Malaysia city prayer times from JAKIM e-Solat (official API).
One entry per city, using the JAKIM zone that covers it (zones are by area,
not municipality, so e.g. Kajang/Petaling Jaya/Shah Alam share SGR01).
Adhan only: JAKIM publishes no iqamah for zones.

Source: https://www.e-solat.gov.my/index.php?r=esolatApi/takwimsolat
POST period=duration&zone=<code>&datestart=<year>-01-01&dateend=<year>-12-31

Run from repo root (writes data files only; registry is updated separately):
  python3 scripts/extract-malaysia-jakim-times.py
"""

import json
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
YEAR = 2026
URL = "https://www.e-solat.gov.my/index.php"
UA = "Sheffield-Masjids/1.0 (+https://github.com/)"
MONTHS = [
    "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
    "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER",
]
MONTH_TOKEN = {
    "Jan": 1, "Feb": 2, "Mac": 3, "Mar": 3, "Apr": 4, "Mei": 5, "May": 5,
    "Jun": 6, "Jul": 7, "Ogo": 8, "Aug": 8, "Sep": 9, "Okt": 10, "Oct": 10,
    "Nov": 11, "Dis": 12, "Dec": 12,
}

# slug, cityName, zone, lat, lng  (10 largest cities with distinct JAKIM zones)
CITIES = [
    ("kuala-lumpur", "Kuala Lumpur", "WLY01", 3.139, 101.6869),
    ("kajang", "Kajang", "SGR01", 2.9936, 101.7908),
    ("klang", "Klang", "SGR03", 3.0339, 101.4453),
    ("johor-bahru", "Johor Bahru", "JHR02", 1.4927, 103.7414),
    ("george-town", "George Town", "PNG01", 5.4141, 100.3288),
    ("ipoh", "Ipoh", "PRK02", 4.5975, 101.0901),
    ("seremban", "Seremban", "NGS03", 2.7258, 101.938),
    ("kuantan", "Kuantan", "PHG02", 3.8077, 103.3263),
    ("kota-kinabalu", "Kota Kinabalu", "SBH07", 5.9804, 116.0735),
    ("kuching", "Kuching", "SWK08", 1.5533, 110.3592),
]


def fix_pm(field, hhmm):
    h, m = int(hhmm[:2]), hhmm[3:5]
    if field in ("asr", "maghrib", "isha") and h < 12:
        return f"{h + 12:02d}:{m}"
    return hhmm


def fetch_year(zone):
    qs = urllib.parse.urlencode({"r": "esolatApi/takwimsolat", "period": "duration", "zone": zone})
    body = urllib.parse.urlencode(
        {"datestart": f"{YEAR}-01-01", "dateend": f"{YEAR}-12-31"}
    ).encode()
    req = urllib.request.Request(
        f"{URL}?{qs}", data=body,
        headers={"User-Agent": UA, "Content-Type": "application/x-www-form-urlencoded"},
    )
    data = json.loads(urllib.request.urlopen(req, timeout=60).read())
    if data.get("status") != "OK!":
        raise ValueError(f"JAKIM {zone}: status={data.get('status')}")
    return data["prayerTime"]


def main():
    for slug, name, zone, _lat, _lng in CITIES:
        records = fetch_year(zone)
        by_month = {i: [] for i in range(1, 13)}
        for r in records:
            day_s, token, _year = r["date"].split("-")
            month = MONTH_TOKEN.get(token) or MONTH_TOKEN.get(token[:3])
            hhmm = lambda f: fix_pm(f, r[f][:5])
            by_month[month].append({
                "date": int(day_s),
                "fajr": hhmm("fajr"),
                "shurooq": hhmm("syuruk"),
                "dhuhr": hhmm("dhuhr"),
                "asr": hhmm("asr"),
                "maghrib": hhmm("maghrib"),
                "isha": hhmm("isha"),
            })
        out_dir = ROOT / "public" / "data" / "mosques" / "my" / slug / f"{slug}-mosques"
        out_dir.mkdir(parents=True, exist_ok=True)
        total = 0
        for month_index, month_name in enumerate(MONTHS, 1):
            rows = sorted(by_month[month_index], key=lambda x: x["date"])
            payload = {
                "month": month_name,
                "prayer_times": rows,
                "iqamah_times": [],
                "jummah_iqamah": "",
            }
            (out_dir / f"{month_name.lower()}.json").write_text(
                json.dumps(payload, indent=2) + "\n"
            )
            total += len(rows)
        if total != 365:
            raise ValueError(f"{name} ({zone}): expected 365 days, got {total}")
        print(f"{name} ({zone}): wrote 12 months ({total} days)")


if __name__ == "__main__":
    main()
