#!/usr/bin/env python3
"""Extract Hull mosque prayer times (2026-12-29). No computed times.

Sources:
- Al-Salam Mosque & Islamic Centre + Hull Jame Masjid: the mosques' own
  MyMasjid timing-screen API (screens linked/registered to the mosques):
    https://time.my-masjid.com/api/TimingsInfoScreen/GetMasjidMultipleTimings?GuidId=<guid>
  The API returns a 366-day template; the Feb-29 row is dropped for 2026 and
  the Dec-29 row is asserted against the jamaat published for today
  (waqt.uk Hull listing, cross-checked during extraction). Written as
  Jan-Dec 2026 root month files, following the Rose Lane Masjid (Norwich)
  precedent in scripts/extract-colchester-norwich.py.
  NOTE: a web search attributed guid 5611de68-... to Hull Mosque; the API
  itself names that masjid "Portsmouth Jami Mosque and Islamic Centre", so
  it is NOT used here.
- Hull Mosque & Islamic Centre (UKIM): own-site HTML table at
  https://hullmosque.com/prayer-times/ (January only, no year on the page).
  Attributed to January 2027: the homepage "today" block fetched live on
  2026-12-29 (Fajr 06:39/07:00, Sunrise 08:14, Zuhr 12:13, Asr 01:34 pm,
  Maghrib 03:53 pm, Isha 05:08 pm) continues smoothly into the table's
  Jan-01 row three days later (same Fajr/Sunrise plateau; Zuhr/Asr/Maghrib/
  Isha +2/+3/+3/+3 min), i.e. the page already carries the upcoming month.
  Written as 2027/january.json. "Sehri Ends" duplicates Fajr in every row
  (asserted) and is not a separate field. Maghrib Jamaat equals adhan in
  every row, as published.

Registry entries are NOT written here; see .tmp-new-cities/hull/registry.json.
"""
import calendar
import json
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT_BASE = ROOT / "public/data/mosques/gb/hull"
UA = {"User-Agent": "Mozilla/5.0 (compatible; sheffield-masjids/1.0)"}
TIME24 = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")

MYMASJID = [
    {
        "slug": "al-salam-mosque-hull",
        "guid": "4e8e37c2-b929-412d-b535-d9a689de1087",
        "expect_name": "Al-Salam Mosque and Islamic Centre",
        "expect_zip": "HU3 3EJ",
        # Waqt.uk Hull listing for 2026-12-29: Fajr jamaat 07:00, Zuhr 12:30
        "expect_dec29_iq": {"fajr": "07:00", "dhuhr": "12:30"},
    },
    {
        "slug": "hull-jame-masjid",
        "guid": "e2ff723b-c41b-47bb-a579-682851288b97",
        "expect_name": "Jame Masjid",
        "expect_zip": "HU5 2TD",
        # Waqt.uk Hull listing for 2026-12-29: Fajr jamaat 07:15, Zuhr 13:00
        "expect_dec29_iq": {"fajr": "07:15", "dhuhr": "13:00"},
    },
]
MONTH_NAMES = ["", "january", "february", "march", "april", "may", "june",
               "july", "august", "september", "october", "november", "december"]


def fetch(url: str, referer: str = "") -> str:
    headers = dict(UA)
    if referer:
        headers["Referer"] = referer
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=45) as resp:
        return resp.read().decode("utf-8", "replace")


def t24(value: str) -> str:
    assert TIME24.match(value), f"not 24h HH:MM: {value!r}"
    return value


def to24(value: str) -> str:
    m = re.match(r"^(\d{1,2}):(\d{2})\s*(am|pm)$", value.strip().lower())
    assert m, f"bad 12h time {value!r}"
    hour = int(m.group(1))
    if m.group(3) == "pm" and hour != 12:
        hour += 12
    if m.group(3) == "am" and hour == 12:
        hour = 0
    return f"{hour:02d}:{m.group(2)}"


def order_check(prayer: dict, iqamah: dict, label: str) -> None:
    a = [prayer[k] for k in ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha")]
    assert a == sorted(a), f"{label}: adhan out of order {a}"
    assert "10:00" <= prayer["dhuhr"] <= "15:00", f"{label}: dhuhr {prayer['dhuhr']}"


def write_month(slug: str, year: int, month: int, prayer, iqamah, jummah) -> Path:
    folder = OUT_BASE / slug / (str(year) if year != 2026 else "")
    folder.mkdir(parents=True, exist_ok=True)
    doc = {"month": MONTH_NAMES[month].upper(), "prayer_times": prayer,
           "iqamah_times": iqamah, "jummah_iqamah": jummah}
    path = folder / f"{MONTH_NAMES[month]}.json"
    path.write_text(json.dumps(doc, indent=2) + "\n")
    return path


def extract_mymasjid(meta: dict) -> None:
    slug = meta["slug"]
    print(f"=== {slug} (MyMasjid {meta['guid']}) ===")
    url = ("https://time.my-masjid.com/api/TimingsInfoScreen/GetMasjidMultipleTimings"
           f"?GuidId={meta['guid']}")
    data = json.loads(fetch(url, referer="https://time.my-masjid.com/"))
    model = data["model"]
    details = model["masjidDetails"]
    assert details["name"] == meta["expect_name"], details["name"]
    assert details["zipCode"] == meta["expect_zip"], details["zipCode"]
    assert details.get("city") == "Hull", details.get("city")
    jummah = " / ".join(sorted({t24(j["iqamahTime"]) for j in model["jumahSalahIqamahTimings"] if j.get("iqamahTime")}))
    assert jummah, "no jummah times"
    by_month: dict[int, list] = {}
    for t in model["salahTimings"]:
        by_month.setdefault(int(t["month"]), []).append(t)
    for month in range(1, 13):
        max_day = calendar.monthrange(2026, month)[1]
        prayer, iqamah = [], []
        for t in sorted(by_month.get(month, []), key=lambda x: int(x["day"])):
            day = int(t["day"])
            if day < 1 or day > max_day:
                continue  # template Feb-29 row
            f, z, a, mg, ish, sh = (t["fajr"][0], t["zuhr"][0], t["asr"][0],
                                    t["maghrib"][0], t["isha"][0], t["shouruq"][0])
            p = {"date": day, "fajr": t24(f["salahTime"]), "shurooq": t24(sh["salahTime"]),
                 "dhuhr": t24(z["salahTime"]), "asr": t24(a["salahTime"]),
                 "maghrib": t24(mg["salahTime"]), "isha": t24(ish["salahTime"])}
            iq = {"date_range": str(day), "fajr": t24(f["iqamahTime"]), "dhuhr": t24(z["iqamahTime"]),
                  "asr": t24(a["iqamahTime"]), "maghrib": t24(mg["iqamahTime"]),
                  "isha": t24(ish["iqamahTime"])}
            order_check(p, iq, f"{slug} m{month} d{day}")
            prayer.append(p)
            iqamah.append(iq)
        assert len(prayer) == max_day, f"{slug} m{month}: {len(prayer)} days"
        if month == 12:
            d29 = iqamah[28]
            for k, v in meta["expect_dec29_iq"].items():
                assert d29[k] == v, f"{slug} Dec29 {k} iqamah {d29[k]} != today-published {v}"
        path = write_month(slug, 2026, month, prayer, iqamah, jummah)
        print(f"  wrote {path.relative_to(ROOT)} ({len(prayer)}d, jummah {jummah})")


def extract_hull_mosque() -> None:
    slug = "hull-mosque"
    print(f"=== {slug} (hullmosque.com HTML table) ===")
    html = fetch("https://hullmosque.com/prayer-times/")
    table = re.findall(r"<table.*?</table>", html, re.S | re.I)
    assert len(table) == 1, f"expected 1 table, got {len(table)}"
    rows = re.findall(r"<tr.*?</tr>", table[0], re.S | re.I)

    def cells(r):
        return [re.sub(r"<[^>]+>", "", c).strip()
                for c in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", r, re.S | re.I)]

    header = cells(rows[0])
    assert header[:3] == ["Date", "Sehri Ends", "Fajr"], header
    prayer, iqamah = [], []
    friday_dhuhr_iq = set()
    for r in rows[1:]:
        c = cells(r)
        assert len(c) == 13, c
        day = int(c[0].split("-")[0])
        sehri, fajr_b, fajr_j, sunrise, zuhr_b, zuhr_j = c[1], c[2], c[3], c[4], c[5], c[6]
        asr_b, asr_j, mag_b, mag_j, isha_b, isha_j = c[7], c[8], c[9], c[10], c[11], c[12]
        assert sehri == fajr_b, f"day {day}: Sehri Ends {sehri} != Fajr {fajr_b}"
        assert mag_j == mag_b, f"day {day}: Maghrib Jamaat {mag_j} != adhan {mag_b}"
        p = {"date": day, "fajr": to24(fajr_b), "shurooq": to24(sunrise),
             "dhuhr": to24(zuhr_b), "asr": to24(asr_b), "maghrib": to24(mag_b),
             "isha": to24(isha_b)}
        iq = {"date_range": str(day), "fajr": to24(fajr_j), "dhuhr": to24(zuhr_j),
              "asr": to24(asr_j), "maghrib": to24(mag_j), "isha": to24(isha_j)}
        order_check(p, iq, f"{slug} Jan d{day}")
        prayer.append(p)
        iqamah.append(iq)
        import datetime
        if datetime.date(2027, 1, day).weekday() == 4:  # Friday
            friday_dhuhr_iq.add(iq["dhuhr"])
    assert [p["date"] for p in prayer] == list(range(1, 32)), "expected Jan 1-31"
    assert prayer[0]["fajr"] == "06:39" and prayer[0]["shurooq"] == "08:14", prayer[0]
    assert friday_dhuhr_iq == {"13:00"}, friday_dhuhr_iq
    path = write_month(slug, 2027, 1, prayer, iqamah, "13:00")
    print(f"  wrote {path.relative_to(ROOT)} (31d, jummah 13:00)")


def main() -> None:
    for meta in MYMASJID:
        extract_mymasjid(meta)
    extract_hull_mosque()
    print("\nDone. (Registry NOT touched — see .tmp-new-cities/hull/registry.json)")


if __name__ == "__main__":
    main()
