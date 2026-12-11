"""
Bosnia and Herzegovina city prayer times from Vaktija (Islamic Community in
BiH, IZ BiH). The API serves a full year per location:
  GET https://api.vaktija.ba/vaktija/v1/<locationId>/2026-01-01
returns {godina, mjesec: [{dan: [{vakat: [zora, izlazak, podne, ikindija,
aksam, jacija]} x days]} x 12]}. Adhan only: Vaktija lists no iqamah.

Source: https://api.vaktija.ba/vaktija/v1 (location ids are Vaktija's own;
77 = Sarajevo is the reference location with zero offsets).

Run from repo root (writes data files only; registry is updated separately):
  python3 scripts/extract-bosnia-vaktija-times.py
"""

import calendar
import json
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
YEAR = 2026
API = "https://api.vaktija.ba/vaktija/v1"
# The API 503s on non-browser UAs from some networks; curl with a browser UA works.
UA = "Mozilla/5.0 (X11; Linux x86_64; rv:148.0) Gecko/20100101 Firefox/148.0"
MONTHS = [
    "JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
    "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER",
]
FIELDS = ["fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"]

# locationId, slug, cityName, lat, lng (10 biggest cities)
CITIES = [
    (77, "sarajevo", "Sarajevo", 43.8563, 18.3894),
    (1, "banja-luka", "Banja Luka", 44.7722, 17.191),
    (93, "tuzla", "Tuzla", 44.5384, 18.6726),
    (102, "zenica", "Zenica", 44.2013, 17.9068),
    (3, "bijeljina", "Bijeljina", 44.7527, 19.2169),
    (61, "mostar", "Mostar", 43.3438, 17.7978),
    (71, "prijedor", "Prijedor", 44.9789, 16.7108),
    (26, "doboj", "Doboj", 44.7271, 18.0853),
    (2, "bihac", "Bihać", 44.8125, 15.87),
    (90, "travnik", "Travnik", 44.2314, 17.666),
]


def norm(value):
    h, m = value.strip().split(":")
    return f"{int(h):02d}:{int(m):02d}"


def fetch_year(location_id):
    last_error = None
    for attempt in range(5):
        try:
            req = urllib.request.Request(
                f"{API}/{location_id}/{YEAR}-01-01", headers={"User-Agent": UA}
            )
            data = json.loads(urllib.request.urlopen(req, timeout=60).read())
            break
        except Exception as exc:  # 503s are common; back off and retry
            last_error = exc
            time.sleep(3 * 2**attempt)
    else:
        raise last_error
    # The year endpoint sometimes leaves `godina` null; the 12 month
    # lengths validated in main() are the real check.
    if len(data.get("mjesec", [])) != 12:
        raise ValueError(f"Vaktija location {location_id}: unexpected payload {str(data)[:200]}")
    return data["mjesec"]


def main():
    for location_id, slug, name, _lat, _lng in CITIES:
        months = fetch_year(location_id)
        out_dir = ROOT / "public" / "data" / "mosques" / "ba" / slug / f"{slug}-mosques"
        out_dir.mkdir(parents=True, exist_ok=True)
        total = 0
        for month_index, (month_name, month_data) in enumerate(zip(MONTHS, months), 1):
            rows = [
                {"date": day_index + 1, **{f: norm(v) for f, v in zip(FIELDS, day["vakat"])}}
                for day_index, day in enumerate(month_data["dan"])
            ]
            want = calendar.monthrange(YEAR, month_index)[1]
            if len(rows) != want:
                raise ValueError(f"{name} {month_name}: expected {want}, got {len(rows)}")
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
        print(f"{name} ({location_id}): wrote 12 months ({total} days)")
        time.sleep(1)


if __name__ == "__main__":
    main()
