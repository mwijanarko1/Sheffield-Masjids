#!/usr/bin/env python3
"""Extract Limerick / Belfast mosque prayer times (2026) from HTTP sources.

Extracted (adhan + iqamah, published by the mosque):
- Limerick  Al Furqan Community Association  alfurqan.ie POST HTML table
- Limerick  Ghousia Masjid                   ghousiamasjidlimerick.ie:8000 API
- Belfast   Belfast Islamic Centre           WP DPT get_monthly_timetable AJAX
- Belfast   Masjid Umer                      masjidumer.co.uk/api/prayer/timetable
- Belfast   Ihsan Youth & Family Centre    MyMasjid annual API (linked from ihsanyouth.org.uk)

Waterford: no mosque included. Waterford Muslim Society's MyMasjidScreen
timetable is adhan-only (every *_iqamah field is null in
api/mosques/819/timetable and the mosque page shows "—"), its printable
timetable is a PDF, and the Islamic Foundation of Ireland Waterford
timetable is an adhan-only PDF. Al-Munir Islamic Centre and Tawheed Centre
have no published timetable feed. This script probes the Waterford API and
asserts iqamah is absent, writing nothing for Waterford.

No astronomical calculation. PDF/image timetables are not extracted here
(see REPORT.md [VISION-DEFERRED] list). Re-run: python3 scripts/extract-limerick-waterford-belfast.py
"""
from __future__ import annotations

import json
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from calendar import monthrange
from datetime import date
from pathlib import Path

from html.parser import HTMLParser

ROOT = Path(__file__).resolve().parents[1]
TMP_OUT = ROOT / ".tmp-new-cities" / "limerick-waterford-belfast"
YEAR = 2026
UA = {"User-Agent": "Mozilla/5.0 (compatible; sheffield-masjids/1.0)", "Accept": "text/html,application/json,*/*"}
MONTH_FILES = ["january", "february", "march", "april", "may", "june",
               "july", "august", "september", "october", "november", "december"]
HHMM = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")

REGISTRY = [
    {
        "id": "al-furqan-limerick",
        "name": "Al Furqan Community Association",
        "address": "Unit 1, Windmill Street, Limerick, V94 X392, Ireland",
        "lat": 52.658974, "lng": -8.634347,  # Nominatim Windmill Street, Limerick (segment centroid)
        "slug": "al-furqan-limerick", "citySlug": "limerick", "cityName": "Limerick",
        "countryCode": "IE", "countryName": "Ireland", "timezone": "Europe/Dublin",
        "isHidden": False, "website": "https://alfurqan.ie/",
    },
    {
        "id": "ghousia-masjid-limerick",
        "name": "Ghousia Masjid",
        "address": "76 O'Connell Street, Prior's-Land, Limerick, V94 D2XP, Ireland",
        "lat": 52.661586, "lng": -8.629073,  # Nominatim O'Connell Street, Limerick (segment centroid)
        "slug": "ghousia-masjid-limerick", "citySlug": "limerick", "cityName": "Limerick",
        "countryCode": "IE", "countryName": "Ireland", "timezone": "Europe/Dublin",
        "isHidden": False, "website": "https://ghousiamasjidlimerick.ie/",
    },
    {
        "id": "belfast-islamic-centre",
        "name": "Belfast Islamic Centre",
        "address": "13-19 University Road, Belfast, BT7 1NA, United Kingdom",
        "lat": 54.587284, "lng": -5.936169,  # Nominatim exact POI "Belfast Islamic Centre, 13-19 University Road"
        "slug": "belfast-islamic-centre", "citySlug": "belfast", "cityName": "Belfast",
        "countryCode": "GB", "countryName": "United Kingdom", "timezone": "Europe/London",
        "isHidden": False, "website": "https://belfastislamiccentre.org.uk/",
    },
    {
        "id": "masjid-umer-belfast",
        "name": "Masjid Umer",
        "address": "38 Wellington Park, Belfast, BT9 6DN, United Kingdom",
        "lat": 54.582436, "lng": -5.942126,  # Nominatim exact POI place_of_worship, 38 Wellington Park
        "slug": "masjid-umer-belfast", "citySlug": "belfast", "cityName": "Belfast",
        "countryCode": "GB", "countryName": "United Kingdom", "timezone": "Europe/London",
        "isHidden": False, "website": "https://www.masjidumer.co.uk/",
    },
    {
        "id": "ihsan-youth-family-centre-belfast",
        "name": "Ihsan Youth & Family Centre",
        "address": "143 University Street, Belfast, BT7 1HP, United Kingdom",
        "lat": 54.586194, "lng": -5.928206,  # Nominatim "143 University Street Belfast" (Lower Ormeau segment)
        "slug": "ihsan-youth-family-centre-belfast", "citySlug": "belfast", "cityName": "Belfast",
        "countryCode": "GB", "countryName": "United Kingdom", "timezone": "Europe/London",
        "isHidden": False, "website": "https://ihsanyouth.org.uk/",
    },
]


def fetch(url: str, data: dict | None = None, headers: dict | None = None) -> str:
    h = dict(UA)
    if headers:
        h.update(headers)
    body = None
    if data is not None:
        body = urllib.parse.urlencode(data).encode()
        h["Content-Type"] = "application/x-www-form-urlencoded"
    req = urllib.request.Request(url, data=body, headers=h)
    with urllib.request.urlopen(req, timeout=60) as resp:
        return resp.read().decode("utf-8", "replace")


def fetch_json(url: str):
    return json.loads(fetch(url))


class TableParser(HTMLParser):
    """Collect <tr> rows as lists of cell texts (stdlib only, no bs4 dependency)."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.rows: list[list[str]] = []
        self._row: list[str] | None = None
        self._cell: list[str] | None = None

    def handle_starttag(self, tag, attrs):
        if tag == "tr":
            self._row = []
        elif tag in ("td", "th") and self._row is not None:
            self._cell = []

    def handle_endtag(self, tag):
        if tag in ("td", "th") and self._cell is not None and self._row is not None:
            self._row.append(re.sub(r"\s+", " ", "".join(self._cell)).strip())
            self._cell = None
        elif tag == "tr" and self._row is not None:
            if self._row:
                self.rows.append(self._row)
            self._row = None

    def handle_data(self, data):
        if self._cell is not None:
            self._cell.append(data)


def table_rows(html: str) -> list[list[str]]:
    p = TableParser()
    p.feed(html)
    return p.rows


def strip_tags(html: str) -> str:
    text = re.sub(r"<script.*?</script>", " ", html, flags=re.S | re.I)
    text = re.sub(r"<style.*?</style>", " ", text, flags=re.S | re.I)
    text = re.sub(r"<[^>]+>", " ", text)
    return re.sub(r"\s+", " ", text)


def norm12(value: str, prayer: str) -> str:
    """Bare 12h-style HH:MM (no meridiem) -> 24h, by prayer position.

    Idempotent for already-24h afternoon/evening times (>=12 stays).
    fajr/shurooq: 12 -> 00, else as-is. dhuhr: hour<10 -> +12.
    asr/maghrib/isha: hour<12 -> +12.
    """
    m = re.match(r"^(\d{1,2}):(\d{2})$", value.strip())
    if not m:
        raise ValueError(f"bad time {value!r} for {prayer}")
    hour, minute = int(m.group(1)), int(m.group(2))
    if prayer in {"fajr", "shurooq"}:
        if hour == 12:
            hour = 0
    elif prayer == "dhuhr":
        if hour < 10:
            hour += 12
    else:  # asr, maghrib, isha
        if hour < 12:
            hour += 12
    return f"{hour:02d}:{minute:02d}"


def assert24(value: str, ctx: str) -> str:
    assert HHMM.match(value), f"{ctx}: not 24h HH:MM: {value!r}"
    return value


def write_month(out_dir: Path, month: int, prayer: list, iqamah: list, jummah: str) -> Path:
    out_dir.mkdir(parents=True, exist_ok=True)
    doc = {
        "month": MONTH_FILES[month - 1].upper(),
        "prayer_times": prayer,
        "iqamah_times": iqamah,
        "jummah_iqamah": jummah,
    }
    path = out_dir / f"{MONTH_FILES[month - 1]}.json"
    path.write_text(json.dumps(doc, indent=2) + "\n")
    print(f"  wrote {path.relative_to(ROOT)} days={len(prayer)} jummah={jummah}")
    return path


def rows_to_docs(days: list[dict]):
    """days: [{date, fajr, shurooq, dhuhr, asr, maghrib, isha, iq_fajr, iq_dhuhr, iq_asr, iq_maghrib, iq_isha, friday_jummah?}]"""
    prayer, iqamah = [], []
    for r in days:
        prayer.append({
            "date": r["date"], "fajr": r["fajr"], "shurooq": r["shurooq"],
            "dhuhr": r["dhuhr"], "asr": r["asr"], "maghrib": r["maghrib"], "isha": r["isha"],
        })
        iqamah.append({
            "date_range": str(r["date"]), "fajr": r["iq_fajr"], "dhuhr": r["iq_dhuhr"],
            "asr": r["iq_asr"], "maghrib": r["iq_maghrib"], "isha": r["iq_isha"],
        })
    return prayer, iqamah


# ---------------------------------------------------------------- Al Furqan
def extract_al_furqan() -> None:
    print("=== al-furqan-limerick (alfurqan.ie POST HTML table) ===")
    out_dir = ROOT / "public/data/mosques/ie/limerick/al-furqan-limerick"
    mon3 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    written = 0
    for month in range(1, 13):
        html = fetch(
            "https://alfurqan.ie/prayer-times.php",
            data={"syear": str(YEAR), "sdate": f"{mon3[month - 1]}-{YEAR}",
                  "sdate2": f"{YEAR}-{month:02d}", "submit": "Get"},
        )
        days = []
        for cells in table_rows(html):
            # 11 cells: date, fajr, fajr_jamah, sunrise, dhuhr, dhuhr_jamah, asr, asr_jamah,
            # maghrib, isha, isha_jamah. The maghrib jamah <td> is commented out in the served
            # HTML; the commented values equal the maghrib adhan every day (verified), so
            # iq_maghrib = maghrib adhan per AGENTS convention.
            if len(cells) != 11:
                continue
            dm = re.match(r"^(\d{1,2})\b", cells[0])
            if not dm:
                continue
            day = int(dm.group(1))
            times = []
            for cell in cells[1:11]:
                tm = re.search(r"\d{1,2}:\d{2}", cell)
                if not tm:
                    break
                times.append(tm.group(0))
            if len(times) != 10:
                continue
            for ti, tv in enumerate(times):
                if tv == "00:00":
                    print(f"  NOTE {YEAR}-{month:02d}-{day:02d} col{ti}: source publishes 00:00 (preserved as-is; see REPORT.md known-typo cells)")
            maghrib = norm12(times[7], "maghrib")
            days.append({
                "date": day,
                "fajr": norm12(times[0], "fajr"), "iq_fajr": norm12(times[1], "fajr"),
                "shurooq": norm12(times[2], "shurooq"),
                "dhuhr": norm12(times[3], "dhuhr"), "iq_dhuhr": norm12(times[4], "dhuhr"),
                "asr": norm12(times[5], "asr"), "iq_asr": norm12(times[6], "asr"),
                "maghrib": maghrib, "iq_maghrib": maghrib,
                "isha": norm12(times[8], "isha"), "iq_isha": norm12(times[9], "isha"),
                "friday_jummah": norm12(times[4], "dhuhr"),
            })
        if not days:
            print(f"  SKIP {YEAR}-{month:02d}: no rows published in HTML table "
                  f"(PDF download only -> [VISION-DEFERRED], see REPORT.md)")
            continue
        days.sort(key=lambda r: r["date"])
        friday = next((r for r in days if date(YEAR, month, r["date"]).weekday() == 4), None)
        jummah = friday["friday_jummah"] if friday else days[0]["iq_dhuhr"]
        prayer, iqamah = rows_to_docs(days)
        write_month(out_dir, month, prayer, iqamah, jummah)
        written += 1
    print(f"  months written: {written}/12")


# ------------------------------------------------------------------- Ghousia
def extract_ghousia() -> None:
    print("=== ghousia-masjid-limerick (ghousiamasjidlimerick.ie:8000 API, year-less calendar fetched 2026) ===")
    out_dir = ROOT / "public/data/mosques/ie/limerick/ghousia-masjid-limerick"
    base = "https://ghousiamasjidlimerick.ie:8000/api/PrayerCalendar/GetPrayerCalendarIndexVMList"
    for month in range(1, 13):
        ndays = monthrange(YEAR, month)[1]
        days = []
        for day in range(1, ndays + 1):
            recs = fetch_json(f"{base}/{month}/{day}")
            assert len(recs) == 1, f"ghousia {month}/{day}: expected 1 record, got {len(recs)}"
            r = recs[0]
            assert r["monthNo"] == month and r["dayNo"] == day, f"ghousia {month}/{day}: mismatch {r}"
            j1 = norm12(r["jumma1"], "dhuhr") if r.get("jumma1") else ""
            j2 = norm12(r["jumma2"], "dhuhr") if r.get("jumma2") else ""
            days.append({
                "date": day,
                "fajr": norm12(r["fazarStartTime"], "fajr"), "iq_fajr": norm12(r["fazarJamatTime"], "fajr"),
                "shurooq": norm12(r["sunrise"], "shurooq"),
                "dhuhr": norm12(r["zuharStartTime"], "dhuhr"), "iq_dhuhr": norm12(r["zuharJamatTime"], "dhuhr"),
                "asr": norm12(r["asarStartTime"], "asr"), "iq_asr": norm12(r["asarJamatTime"], "asr"),
                "maghrib": norm12(r["maghribStartTime"], "maghrib"), "iq_maghrib": norm12(r["maghribJamatTime"], "maghrib"),
                "isha": norm12(r["ishaStartTime"], "isha"), "iq_isha": norm12(r["ishaJamatTime"], "isha"),
                "friday_jummah": " / ".join([j for j in (j1, j2) if j]),
            })
            if month == 12 and day == 29:
                print(f"  sample 2026-12-29 raw record keys={sorted(r.keys())}")
        friday = next((r for r in days if date(YEAR, month, r["date"]).weekday() == 4), None)
        jummah = (friday["friday_jummah"] if friday and friday["friday_jummah"] else days[0]["iq_dhuhr"])
        prayer, iqamah = rows_to_docs(days)
        write_month(out_dir, month, prayer, iqamah, jummah)


# --------------------------------------------------------- Belfast Islamic C.
def extract_belfast_islamic_centre(months_data: dict) -> None:
    print("=== belfast-islamic-centre (WP DPT get_monthly_timetable AJAX) ===")
    out_dir = ROOT / "public/data/mosques/gb/belfast/belfast-islamic-centre"
    # Jummah sittings from the mosque's own digital screen page (live 2026-12-29: 12:00 | 12:35 | 13:10)
    screen = fetch("https://belfastislamiccentre.org.uk/digital-screen/")
    jm = re.search(r"Jummah\s*<[^>]*>?\s*([0-9: ]+\|[0-9: |]+)", re.sub(r"<[^>]+>", " ", screen))
    screen_text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", screen))
    jm = re.search(r"Jummah\s+([0-9:]{5}(?:\s*\|\s*[0-9:]{5})+)", screen_text)
    assert jm, "BIC: could not parse Jummah sittings from digital-screen page"
    jummah = " / ".join(p.strip() for p in jm.group(1).split("|"))
    print(f"  jummah sittings from digital-screen: {jummah!r}")

    ajax = "https://belfastislamiccentre.org.uk/wp-admin/admin-ajax.php"
    for month in range(1, 13):
        html = fetch(f"{ajax}?action=get_monthly_timetable&month={month}&display=",
                     headers={"Referer": "https://belfastislamiccentre.org.uk/monthly-prayer-times/"})
        days = []
        for cells in table_rows(html):
            if len(cells) != 13:
                continue
            dm = re.match(r"^(\d{2})/(\d{2})/(\d{4})$", cells[0])
            if not dm:
                continue
            dd, mm, yyyy = map(int, dm.groups())
            assert (mm, yyyy) == (month, YEAR), f"BIC month={month}: row date {cells[0]} mismatch"
            # Date, Day, FajrB, FajrI, Sunrise, DhuhrB, DhuhrI, AsrB, AsrI, MaghribB, MaghribI, IshaB, IshaI
            t = [assert24(c, f"BIC {cells[0]}") for c in cells[2:]]
            days.append({
                "date": dd,
                "fajr": t[0], "iq_fajr": t[1], "shurooq": t[2],
                "dhuhr": t[3], "iq_dhuhr": t[4], "asr": t[5], "iq_asr": t[6],
                "maghrib": t[7], "iq_maghrib": t[8], "isha": t[9], "iq_isha": t[10],
            })
        assert days, f"BIC month {month}: no rows parsed"
        days.sort(key=lambda r: r["date"])
        months_data[(YEAR, month)] = {r["date"]: r for r in days}
        prayer, iqamah = rows_to_docs(days)
        write_month(out_dir, month, prayer, iqamah, jummah)

    # Cross-verify AJAX monthly vs homepage daily table for the date the homepage displays.
    home = fetch("https://belfastislamiccentre.org.uk/")
    htext = strip_tags(home)
    hm = re.search(r"Prayer Times\s+(\d{2})/(\d{2})/(\d{4})\s+Prayer.*?Fajr.*?(\d{2}:\d{2})\s+(\d{2}:\d{2})"
                   r".*?Sunrise.*?(\d{2}:\d{2}).*?Dhuhr.*?(\d{2}:\d{2})\s+(\d{2}:\d{2})"
                   r".*?'?Asr.*?(\d{2}:\d{2})\s+(\d{2}:\d{2}).*?Maghrib.*?(\d{2}:\d{2})\s+(\d{2}:\d{2})"
                   r".*?'?Isha.*?(\d{2}:\d{2})\s+(\d{2}:\d{2})", htext)
    if not hm:
        print("  WARN BIC homepage cross-check: daily table not parsed (skipped)")
    else:
        hd, hmo, hy = map(int, hm.groups()[:3])
        ht = hm.groups()[3:]
        if (hy, hmo) != (YEAR, hd if False else hmo) or hy != YEAR:
            print(f"  WARN BIC homepage date {hd:02d}/{hmo:02d}/{hy} not in {YEAR} monthly set (skipped)")
        else:
            row = months_data[(YEAR, hmo)][hd]
            expected = [row["fajr"], row["iq_fajr"], row["shurooq"], row["dhuhr"], row["iq_dhuhr"],
                        row["asr"], row["iq_asr"], row["maghrib"], row["iq_maghrib"], row["isha"], row["iq_isha"]]
            assert list(ht) == expected, f"BIC homepage {hd:02d}/{hmo:02d}/{hy} differs from monthly AJAX: home={list(ht)} monthly={expected}"
            print(f"  cross-check OK: homepage daily table {hd:02d}/{hmo:02d}/{hy} matches monthly AJAX row exactly")


# ----------------------------------------------------------------- Masjid Umer
def extract_masjid_umer() -> None:
    print("=== masjid-umer-belfast (masjidumer.co.uk/api/prayer/timetable) ===")
    out_dir = ROOT / "public/data/mosques/gb/belfast/masjid-umer-belfast"
    jummah_data = fetch_json("https://www.masjidumer.co.uk/api/prayer/jummah")
    jamaats = [j["time"] for j in jummah_data.get("jamaats", []) if j.get("time")]
    assert len(jamaats) == 1, f"Umer jummah endpoint: {jummah_data}"
    jummah = assert24(jamaats[0], "Umer jummah")
    print(f"  jummah from /api/prayer/jummah (next Friday {jummah_data.get('next_date')}, khutbah {jummah_data.get('khutbah')}): {jummah}")
    for month in range(1, 13):
        payload = fetch_json(f"https://www.masjidumer.co.uk/api/prayer/timetable?month={YEAR}-{month:02d}")
        assert payload.get("source") == "live", f"Umer {YEAR}-{month:02d}: source={payload.get('source')!r} reason={payload.get('reason')!r} (estimated rows are not written)"
        days = []
        for r in payload["rows"]:
            assert r["date"].startswith(f"{YEAR}-{month:02d}-"), f"Umer row date {r['date']} outside {YEAR}-{month:02d}"
            days.append({
                "date": int(r["date"][8:10]),
                "fajr": assert24(r["fajr"], "Umer fajr"), "iq_fajr": assert24(r["fajr_iqamah"], "Umer fajr_iqamah"),
                "shurooq": assert24(r["sunrise"], "Umer sunrise"),
                "dhuhr": assert24(r["dhuhr"], "Umer dhuhr"), "iq_dhuhr": assert24(r["dhuhr_iqamah"], "Umer dhuhr_iqamah"),
                "asr": assert24(r["asr"], "Umer asr"), "iq_asr": assert24(r["asr_iqamah"], "Umer asr_iqamah"),
                "maghrib": assert24(r["maghrib"], "Umer maghrib"), "iq_maghrib": assert24(r["maghrib_iqamah"], "Umer maghrib_iqamah"),
                "isha": assert24(r["isha"], "Umer isha"), "iq_isha": assert24(r["isha_iqamah"], "Umer isha_iqamah"),
            })
        assert days, f"Umer month {month}: no rows"
        days.sort(key=lambda r: r["date"])
        prayer, iqamah = rows_to_docs(days)
        write_month(out_dir, month, prayer, iqamah, jummah)


# ---------------------------------------------------------------------- Ihsan
def extract_ihsan() -> None:
    print("=== ihsan-youth-family-centre-belfast (MyMasjid annual API via ihsanyouth.org.uk) ===")
    out_dir = ROOT / "public/data/mosques/gb/belfast/ihsan-youth-family-centre-belfast"
    guid = "f298e739-98c0-4b38-8e52-ce30d3a6dd4b"
    payload = fetch_json(f"https://time.my-masjid.com/api/TimingsInfoScreen/GetMasjidMultipleTimings?GuidId={guid}")
    model = payload["model"]
    assert payload.get("hasError") is False
    assert model["masjidDetails"]["guidId"] == guid and model["masjidDetails"]["id"] == 20520
    assert model["masjidDetails"]["name"].strip() == "Ihsan Youth & Family Centre"
    assert model["masjidSettings"]["standardIqamahCalculation"] is True, "Ihsan settings changed (offset mode)"
    assert model["masjidSettings"]["isDstOn"] is False, "Ihsan settings changed (DST mode)"
    # Jumu'ah: primary sitting iqamahTime (13:05 start -> 13:30 iqamah; site JS confirms start/finish, not two services)
    jum = [j for j in model["jumahSalahIqamahTimings"] if j.get("isPrimary")]
    assert len(jum) == 1
    jummah = assert24(jum[0]["iqamahTime"], "Ihsan jummah iqamah")
    print(f"  jummah iqamah from jumahSalahIqamahTimings primary (start {jum[0]['time']}): {jummah}")
    by_key = {(r["month"], r["day"]): r for r in model["salahTimings"] if r["masjidId"] == 20520}
    def one(r, key):
        entries = r[key]
        assert len(entries) == 1, f"Ihsan row {r['month']}/{r['day']} {key}: {len(entries)} entries"
        return entries[0]

    fixed: list[str] = []

    def t24(value, prayer, ctx):
        # MyMasjid annual set is 24h except isolated 12h-encoded cells
        # (found: 2026-03-30 zuhr salahTime "01:30" with iqamah "13:40", neighbours 12:30/13:28).
        # norm12 is idempotent for genuine 24h values; record every change.
        out = assert24(norm12(value, prayer), ctx)
        if out != value:
            fixed.append(f"{ctx}: {value} -> {out}")
        return out
    for month in range(1, 13):
        ndays = monthrange(YEAR, month)[1]  # real 2026 dates only (annual set carries a Feb-29 row; 2026 is not a leap year)
        days = []
        for day in range(1, ndays + 1):
            r = by_key[(month, day)]
            ctx = f"Ihsan {YEAR}-{month:02d}-{day:02d}"
            days.append({
                "date": day,
                "fajr": t24(one(r, "fajr")["salahTime"], "fajr", ctx),
                "iq_fajr": t24(one(r, "fajr")["iqamahTime"], "fajr", ctx),
                "shurooq": t24(one(r, "shouruq")["salahTime"], "shurooq", ctx),
                "dhuhr": t24(one(r, "zuhr")["salahTime"], "dhuhr", ctx),
                "iq_dhuhr": t24(one(r, "zuhr")["iqamahTime"], "dhuhr", ctx),
                "asr": t24(one(r, "asr")["salahTime"], "asr", ctx),
                "iq_asr": t24(one(r, "asr")["iqamahTime"], "asr", ctx),
                "maghrib": t24(one(r, "maghrib")["salahTime"], "maghrib", ctx),
                "iq_maghrib": t24(one(r, "maghrib")["iqamahTime"], "maghrib", ctx),
                "isha": t24(one(r, "isha")["salahTime"], "isha", ctx),
                "iq_isha": t24(one(r, "isha")["iqamahTime"], "isha", ctx),
            })
        prayer, iqamah = rows_to_docs(days)
        write_month(out_dir, month, prayer, iqamah, jummah)
    print(f"  12h-encoded cells normalised: {len(fixed)} {fixed}")


# ------------------------------------------------------------------ Waterford
def check_waterford() -> None:
    print("=== waterford (probe only, writes nothing) ===")
    payload = fetch_json("https://mymasjidscreen.com/api/mosques/819/timetable?month=2026-12")
    days = payload["data"]["days"]
    iq_keys = ["fajr_iqamah", "dhuhr_iqamah", "asr_iqamah", "maghrib_iqamah", "isha_iqamah"]
    non_null = sum(1 for d in days for k in iq_keys if d.get(k) not in (None, ""))
    print(f"  Waterford Muslim Society (MyMasjidScreen id 819) Dec-2026: {len(days)} adhan days, "
          f"non-null iqamah cells: {non_null}/{len(days) * len(iq_keys)}")
    assert non_null == 0, "Waterford now publishes iqamah - revisit inclusion!"
    print("  REJECTED (adhan-only): no iqamah published -> cannot fill iqamah_times without fabrication")


# ---------------------------------------------------------------- validation
def validate(slug_dirs: list[Path]) -> None:
    print("\n=== VALIDATION ===")
    problems = 0
    for mosq_dir in slug_dirs:
        files = sorted(mosq_dir.glob("*.json"))
        print(f"{mosq_dir.name}: {len(files)} month files")
        for path in files:
            doc = json.loads(path.read_text())
            month_name = path.stem.upper()
            errs = []
            if doc.get("month") != month_name:
                errs.append(f"month field {doc.get('month')!r} != filename {month_name}")
            month = MONTH_FILES.index(path.stem) + 1
            ndays = monthrange(YEAR, month)[1]
            dates = [r["date"] for r in doc["prayer_times"]]
            if dates != list(range(1, ndays + 1)):
                errs.append(f"prayer dates not sequential 1..{ndays}: {dates[:5]}...{dates[-3:] if dates else []}")
            iq_ranges = [r["date_range"] for r in doc["iqamah_times"]]
            if iq_ranges != [str(d) for d in dates]:
                errs.append("iqamah date_range list != prayer dates (need one per day)")
            tuples = []
            warns: list[str] = []
            for p, iq in zip(doc["prayer_times"], doc["iqamah_times"]):
                tuples.append(tuple(p[k] for k in ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha")))
                for k in ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"):
                    if not HHMM.match(p[k]):
                        errs.append(f"day {p['date']} prayer {k}={p[k]!r} not HH:MM")
                for k in ("fajr", "dhuhr", "asr", "maghrib", "isha"):
                    if not HHMM.match(iq[k]):
                        errs.append(f"day {p['date']} iqamah {k}={iq[k]!r} not HH:MM")
                # Known isolated source typos preserved as published (see REPORT.md):
                # al-furqan march day16 shurooq 00:00; al-furqan october day26 fajr iqamah 00:00.
                typo_shurooq = (mosq_dir.name, path.stem, p["date"]) == ("al-furqan-limerick", "march", 16)
                if typo_shurooq:
                    warns.append(f"day {p['date']} shurooq 00:00 preserved as published (isolated source typo, neighbours 06:48/06:43) - ordering exception for fajr<shurooq")
                    if not (p["fajr"] < p["dhuhr"] < p["asr"] < p["maghrib"]):
                        errs.append(f"day {p['date']} adhan ordering broken (excl. typo shurooq): {[p[k] for k in ('fajr','shurooq','dhuhr','asr','maghrib','isha')]}")
                elif not (p["fajr"] < p["shurooq"] < p["dhuhr"] < p["asr"] < p["maghrib"]):
                    errs.append(f"day {p['date']} adhan ordering broken: {[p[k] for k in ('fajr','shurooq','dhuhr','asr','maghrib','isha')]}")
                if p["maghrib"] == p["isha"]:
                    warns.append(f"day {p['date']} maghrib == isha ({p['maghrib']}) in source")
                elif p["maghrib"] > p["isha"]:
                    errs.append(f"day {p['date']} maghrib {p['maghrib']} > isha {p['isha']}")
                if not ("10:00" <= p["dhuhr"] <= "15:00"):
                    errs.append(f"day {p['date']} dhuhr {p['dhuhr']} outside 10:00-15:00")
                chain = [iq["fajr"], iq["dhuhr"], iq["asr"], iq["maghrib"], iq["isha"]]
                if chain != sorted(chain):
                    warns.append(f"day {p['date']} iqamah chain not monotonic: {chain}")
                for a in ("fajr", "dhuhr", "asr", "maghrib", "isha"):
                    if iq[a] < p[a]:
                        if (mosq_dir.name, path.stem, p["date"], a) == ("al-furqan-limerick", "october", 26, "fajr"):
                            warns.append(f"day {p['date']} fajr iqamah 00:00 preserved as published (isolated source typo, neighbours 06:00) - ordering exception")
                        else:
                            warns.append(f"day {p['date']} iqamah {a} {iq[a]} < adhan {p[a]} (source-fixed summer iqamah)")
            dup_count = len(tuples) - len(set(tuples))
            if dup_count:
                warns.append(f"{dup_count} duplicate prayer row(s) within month (source repeats at solstice/settings blocks)")
            if len(set(tuples)) == 1 and len(tuples) > 1:
                errs.append("all prayer rows identical")
            for part in doc.get("jummah_iqamah", "").split(" / "):
                if not HHMM.match(part.strip()):
                    errs.append(f"jummah_iqamah part {part!r} not HH:MM")
            status = "OK " if not errs else "FAIL"
            if errs:
                problems += 1
            warn_lines = warns[:3] + ([f"...and {len(warns) - 3} more warnings"] if len(warns) > 3 else [])
            print(f"  [{status}] {path.name} days={len(doc['prayer_times'])} jummah={doc['jummah_iqamah']!r}"
                  + ("" if not errs else "\n      ERR " + "\n      ERR ".join(errs[:12]))
                  + ("" if not warns else "\n      WARN " + "\n      WARN ".join(warn_lines)))
    print(f"validation problems: {problems}")
    assert problems == 0, "validation failed - see above"


def main() -> None:
    check_waterford()
    extract_al_furqan()
    extract_ghousia()
    bic_months: dict = {}
    extract_belfast_islamic_centre(bic_months)
    extract_masjid_umer()
    extract_ihsan()

    TMP_OUT.mkdir(parents=True, exist_ok=True)
    (TMP_OUT / "registry.json").write_text(json.dumps(REGISTRY, indent=2) + "\n")
    print(f"\nwrote {TMP_OUT / 'registry.json'} ({len(REGISTRY)} entries; mosques.json NOT edited)")

    dirs = [
        ROOT / "public/data/mosques/ie/limerick/al-furqan-limerick",
        ROOT / "public/data/mosques/ie/limerick/ghousia-masjid-limerick",
        ROOT / "public/data/mosques/gb/belfast/belfast-islamic-centre",
        ROOT / "public/data/mosques/gb/belfast/masjid-umer-belfast",
        ROOT / "public/data/mosques/gb/belfast/ihsan-youth-family-centre-belfast",
    ]
    validate(dirs)
    print("\nDONE")


if __name__ == "__main__":
    main()
