#!/usr/bin/env python3
"""Extract Swansea + Bath mosque prayer times from official published sources.

Sources (no astronomical calculation anywhere; times copied as published):
- Swansea Mosque: HTML month table https://www.swanseamosque.org/monthly?month={1-12}
  (site has no year parameter; the selected-option label carries the year, 2026 today).
- The Beacon Hub: own backend JSON API used by thebeaconhub.org/prayer-times:
  https://bis-be.onrender.com/api/SalahTimes/Month/{YYYY-MM}
  (2027 months return 404 today; written only if the API serves them).
- Sketty Mosque, Al Mutawa Mosque, Bath Mosque: Mawaqit mosque pages embedded /
  linked from the mosques' own sites. Current Mawaqit pages carry the calendar
  in an XOR+base64 <script id="screen-payload"> block (decoder mirrored from
  Mawaqit's own /build/3109.*.js); legacy pages carry `var confData = {...}`.
  Calendar year = lowest year offered on the Mawaqit calendar-choice page.
  Adhan is cross-checked against the Mawaqit CSV download (zip of 12 CSVs;
  note its year/iqama parameters are ignored server-side — adhan only).
  Bath/Sketty/Al-Mutawa payloads are therefore 2026 only today; the script
  writes {year}/ folders automatically once Mawaqit rolls to 2027.

Writes monthly JSON under public/data/mosques/gb/{swansea,bath}/{slug}/ and
.tmp-new-cities/swansea-bath/registry.json. Does NOT edit mosques.json.
Stdlib only. Idempotent: re-running rewrites the same files from source.
"""
from __future__ import annotations

import base64
import io
import json
import re
import urllib.error
import urllib.request
import zipfile
from calendar import monthrange
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT_BASE = ROOT / "public/data/mosques/gb"
REGISTRY_OUT = ROOT / ".tmp-new-cities/swansea-bath/registry.json"
MOSQUES_JSON = ROOT / "public/data/mosques.json"
UA = {"User-Agent": "Mozilla/5.0 (compatible; sheffield-masjids/1.0)", "Accept": "*/*"}

# Mawaqit screen-payload XOR key, mirrored from
# https://mawaqit.net/build/3109.2d6e10ef.js (window.confData decoder).
MAWAQIT_XOR_KEY = "k3Yq9vT2mW8xR4pL7nB1cZ6hJ0sD5fGa"

MONTH_FILES = [
    "january", "february", "march", "april", "may", "june",
    "july", "august", "september", "october", "november", "december",
]
MONTH_LABELS = [m.upper() for m in MONTH_FILES]
TIME_RE = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")

REGISTRY = [
    {
        "id": "swansea-mosque",
        "name": "Swansea Mosque",
        "address": "159a St Helens Road, Swansea SA1 4DG, United Kingdom",
        # Nominatim postcode SA1 4DG centroid (51.61839,-3.95303), 2026-12-29.
        "lat": 51.61839,
        "lng": -3.95303,
        "slug": "swansea-mosque",
        "citySlug": "swansea",
        "cityName": "Swansea",
        "countryCode": "GB",
        "countryName": "United Kingdom",
        "timezone": "Europe/London",
        "isHidden": False,
        "website": "https://www.swanseamosque.org/",
    },
    {
        "id": "sketty-mosque",
        "name": "Sketty Mosque & Community Centre",
        "address": "Sketty Park Road, Sketty, Swansea SA2 9AS, United Kingdom",
        # Nominatim "Sketty Park Road, Sketty, Swansea SA2 9AS", 2026-12-29.
        "lat": 51.616274,
        "lng": -3.990146,
        "slug": "sketty-mosque",
        "citySlug": "swansea",
        "cityName": "Swansea",
        "countryCode": "GB",
        "countryName": "United Kingdom",
        "timezone": "Europe/London",
        "isHidden": False,
        "website": "https://skettymosque.org/",
    },
    {
        "id": "al-mutawa-mosque",
        "name": "Abdulla Al Mutawa Mosque",
        "address": "407 Llangyfelach Road, Brynhyfryd, Swansea SA5 9LH, United Kingdom",
        # Nominatim postcode SA5 9LH centroid, 2026-12-29 (road-segment hits are SA5 9LR).
        "lat": 51.642681,
        "lng": -3.94403,
        "slug": "al-mutawa-mosque",
        "citySlug": "swansea",
        "cityName": "Swansea",
        "countryCode": "GB",
        "countryName": "United Kingdom",
        "timezone": "Europe/London",
        "isHidden": False,
        # almutawamosque.com does not resolve (checked 2026-12-29); mosque's
        # live Mawaqit timetable used as website (Cardiff AbuBakr precedent).
        "website": "https://mawaqit.net/en/al-mutawa-mosque-swansea-sa5-9lh-united-kingdom",
    },
    {
        "id": "the-beacon-hub",
        "name": "The Beacon Hub",
        "address": "20 Orchard Street, Swansea SA1 5AG, United Kingdom",
        # Nominatim "20 Orchard Street, Swansea SA1 5AG" (street segment), 2026-12-29.
        "lat": 51.621816,
        "lng": -3.94353,
        "slug": "the-beacon-hub",
        "citySlug": "swansea",
        "cityName": "Swansea",
        "countryCode": "GB",
        "countryName": "United Kingdom",
        "timezone": "Europe/London",
        "isHidden": False,
        "website": "https://thebeaconhub.org/",
    },
    {
        "id": "bath-mosque",
        "name": "Bath Mosque",
        "address": "8 Pierrepont Street, Bath BA1 1LA, United Kingdom",
        # Nominatim POI "Bath Islamic Centre and Mosque, 8 Pierrepont Street", 2026-12-29.
        "lat": 51.380001,
        "lng": -2.357332,
        "slug": "bath-mosque",
        "citySlug": "bath",
        "cityName": "Bath",
        "countryCode": "GB",
        "countryName": "United Kingdom",
        "timezone": "Europe/London",
        "isHidden": False,
        "website": "https://bathmosque.org.uk/",
    },
]


def fetch(url: str, referer: str | None = None) -> str:
    headers = dict(UA)
    if referer:
        headers["Referer"] = referer
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=60) as resp:
        return resp.read().decode("utf-8", "replace")


def fetch_bytes(url: str, referer: str | None = None) -> bytes:
    headers = dict(UA)
    if referer:
        headers["Referer"] = referer
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=60) as resp:
        return resp.read()


def slug_check() -> None:
    existing = {m["id"] for m in json.loads(MOSQUES_JSON.read_text())["mosques"]}
    for entry in REGISTRY:
        if entry["id"] in existing:
            raise RuntimeError(f"slug collision: {entry['id']} already in mosques.json")


def year_folder(year: int) -> list[str]:
    """Root files for 2026 (current published year), {year}/ for other years."""
    return [] if year == 2026 else [str(year)]


def write_month(city: str, slug: str, year: int, month: int,
                prayer: list[dict], iqamah: list[dict], jummah: str) -> None:
    validate_month(slug, year, month, prayer, iqamah, jummah)
    folder = OUT_BASE / city / slug
    for part in year_folder(year):
        folder = folder / part
    folder.mkdir(parents=True, exist_ok=True)
    doc = {
        "month": MONTH_LABELS[month - 1],
        "prayer_times": prayer,
        "iqamah_times": iqamah,
        "jummah_iqamah": jummah,
    }
    path = folder / f"{MONTH_FILES[month - 1]}.json"
    path.write_text(json.dumps(doc, indent=2) + "\n")
    days = [r["date"] for r in prayer]
    print(f"  wrote {path.relative_to(ROOT)} days {days[0]}-{days[-1]} "
          f"({len(days)}) jummah={jummah}")


def validate_month(slug: str, year: int, month: int, prayer: list[dict],
                   iqamah: list[dict], jummah: str) -> None:
    label = f"{slug} {year}-{month:02d}"
    max_day = monthrange(year, month)[1]
    days = [r["date"] for r in prayer]
    if days != list(range(1, max_day + 1)):
        raise RuntimeError(f"{label}: days not sequential 1..{max_day}: {days[:5]}...{days[-3:]}")
    if len(iqamah) != len(prayer):
        raise RuntimeError(f"{label}: iqamah count {len(iqamah)} != prayer count {len(prayer)}")
    iq_days = [r["date_range"] for r in iqamah]
    if iq_days != [str(d) for d in days]:
        raise RuntimeError(f"{label}: iqamah date_range mismatch {iq_days[:5]}")
    for row in prayer:
        vals = [row["fajr"], row["shurooq"], row["dhuhr"], row["asr"], row["maghrib"], row["isha"]]
        for v in vals:
            if not TIME_RE.match(v):
                raise RuntimeError(f"{label} day {row['date']}: bad time {v!r}")
        if vals != sorted(vals) or len(set(vals)) != len(vals):
            raise RuntimeError(f"{label} day {row['date']}: adhan not strictly increasing {vals}")
        if not ("10:00" <= row["dhuhr"] <= "15:00"):
            raise RuntimeError(f"{label} day {row['date']}: dhuhr out of range {row['dhuhr']}")
        if "asr_mithl2" in row and not TIME_RE.match(row["asr_mithl2"]):
            raise RuntimeError(f"{label} day {row['date']}: bad asr_mithl2 {row['asr_mithl2']!r}")
    for row in iqamah:
        for k in ("fajr", "dhuhr", "asr", "maghrib", "isha"):
            if not TIME_RE.match(row[k]):
                raise RuntimeError(f"{label} iq {row['date_range']}: bad {k}={row[k]!r}")
    for part in jummah.split(" / "):
        if not TIME_RE.match(part):
            raise RuntimeError(f"{label}: bad jummah {jummah!r}")


def mode_first(values: list[str]) -> str:
    counts = Counter(values)
    best = max(counts.values())
    for v in values:  # earliest occurrence wins ties
        if counts[v] == best:
            return v
    raise RuntimeError("mode of empty list")


def hhmm(token: str) -> str:
    """'HH:MM:SS'/'H:MM' -> zero-padded 'HH:MM'."""
    m = re.match(r"^(\d{1,2}):(\d{2})", token.strip())
    if not m:
        raise ValueError(f"bad time token {token!r}")
    return f"{int(m.group(1)):02d}:{m.group(2)}"


# ---------------------------------------------------------------------------
# Swansea Mosque — HTML month tables
# ---------------------------------------------------------------------------

class TableParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.rows: list[list[str]] = []
        self._row: list[str] | None = None
        self._cell: list[str] | None = None

    def handle_starttag(self, tag, attrs):
        if tag == "tr":
            self._row = []
        elif tag in ("td", "th") and self._row is not None:
            self._cell = []

    def handle_data(self, data):
        if self._cell is not None:
            self._cell.append(data)

    def handle_endtag(self, tag):
        if tag in ("td", "th") and self._cell is not None and self._row is not None:
            self._row.append(re.sub(r"\s+", " ", " ".join(self._cell)).strip())
            self._cell = None
        elif tag == "tr" and self._row is not None:
            self.rows.append(self._row)
            self._row = None


def extract_swansea_mosque() -> None:
    print("=== swansea-mosque (swanseamosque.org/monthly HTML) ===")
    for month in range(1, 13):
        url = f"https://www.swanseamosque.org/monthly?month={month}"
        html = fetch(url, referer="https://www.swanseamosque.org/salah_times")
        sel = re.search(rf'<option value="{month}" selected>(.*?)</option>', html, re.S)
        if not sel:
            raise RuntimeError(f"swansea-mosque month {month}: no selected option")
        label = re.sub(r"\s+", " ", sel.group(1)).strip()  # e.g. "December 2026"
        lm = re.fullmatch(r"([A-Za-z]+) (\d{4})", label)
        if not lm or lm.group(1).lower() != MONTH_FILES[month - 1]:
            raise RuntimeError(f"swansea-mosque month {month}: unexpected label {label!r}")
        year = int(lm.group(2))
        parser = TableParser()
        parser.feed(html)
        rows = [r for r in parser.rows if r and r[0].isdigit()]
        prayer, iqamah, friday_jamah = [], [], []
        for r in rows:
            if len(r) != 13:
                raise RuntimeError(f"swansea-mosque {label}: row has {len(r)} cells: {r}")
            day = int(r[0])
            prayer.append({
                "date": day,
                "fajr": hhmm(r[2]), "shurooq": hhmm(r[4]), "dhuhr": hhmm(r[5]),
                "asr": hhmm(r[7]), "maghrib": hhmm(r[9]), "isha": hhmm(r[11]),
            })
            iqamah.append({
                "date_range": str(day),
                "fajr": hhmm(r[3]), "dhuhr": hhmm(r[6]), "asr": hhmm(r[8]),
                "maghrib": hhmm(r[10]), "isha": hhmm(r[12]),
            })
            if r[1] == "Fri":
                friday_jamah.append(hhmm(r[6]))
        if not friday_jamah:
            raise RuntimeError(f"swansea-mosque {label}: no Friday rows")
        # Per-month Jumu'ah: mode of Friday Dhuhr jama'ah (Oct 2026 switches
        # 13:30 -> 13:00 after clocks go back; daily Friday rows stay exact).
        jummah = mode_first(friday_jamah)
        write_month("swansea", "swansea-mosque", year, month, prayer, iqamah, jummah)


# ---------------------------------------------------------------------------
# The Beacon Hub — own SalahTimes JSON API
# ---------------------------------------------------------------------------

def extract_beacon_hub() -> None:
    print("=== the-beacon-hub (bis-be.onrender.com SalahTimes API) ===")
    for year in (2026, 2027):
        for month in range(1, 13):
            url = f"https://bis-be.onrender.com/api/SalahTimes/Month/{year}-{month:02d}"
            try:
                data = json.loads(fetch(url, referer="https://thebeaconhub.org/prayer-times"))
            except urllib.error.HTTPError as e:
                if e.code == 404:
                    print(f"  skip {year}-{month:02d}: API 404 (not published)")
                    continue
                raise
            if not isinstance(data, list) or not data:
                print(f"  skip {year}-{month:02d}: empty response")
                continue
            prayer, iqamah, friday_jamah = [], [], []
            for row in sorted(data, key=lambda x: x["d_date"]):
                prefix = f"{year}-{month:02d}-"
                if not row["d_date"].startswith(prefix):
                    raise RuntimeError(f"beacon {row['d_date']} outside {prefix}")
                day = int(row["d_date"][8:10])
                prow = {
                    "date": day,
                    "fajr": hhmm(row["fajr_begins"]), "shurooq": hhmm(row["sunrise"]),
                    "dhuhr": hhmm(row["zuhr_begins"]), "asr": hhmm(row["asr_mithl_1"]),
                    "maghrib": hhmm(row["maghrib_begins"]), "isha": hhmm(row["isha_begins"]),
                }
                if row.get("asr_mithl_2"):
                    prow["asr_mithl2"] = hhmm(row["asr_mithl_2"])
                prayer.append(prow)
                iqamah.append({
                    "date_range": str(day),
                    "fajr": hhmm(row["fajr_jamah"]), "dhuhr": hhmm(row["zuhr_jamah"]),
                    "asr": hhmm(row["asr_jamah"]), "maghrib": hhmm(row["maghrib_jamah"]),
                    "isha": hhmm(row["isha_jamah"]),
                })
                # 2026-12-04 is a Friday; weekday derived from the date itself.
                from datetime import date as _date
                if _date(year, month, day).weekday() == 4:
                    friday_jamah.append(hhmm(row["zuhr_jamah"]))
            if not friday_jamah:
                raise RuntimeError(f"beacon {year}-{month:02d}: no Friday rows")
            write_month("swansea", "the-beacon-hub", year, month, prayer, iqamah,
                        mode_first(friday_jamah))


# ---------------------------------------------------------------------------
# Mawaqit mosques — screen-payload / confData calendars
# ---------------------------------------------------------------------------

def mawaqit_decode_payload(html: str) -> dict:
    m = re.search(r'id="screen-payload"[^>]*>(.*?)</', html, re.S)
    if m:
        raw = base64.b64decode(m.group(1).strip())
        out = bytearray()
        for s in range(16, len(raw)):
            o = s - 16
            out.append(raw[s] ^ raw[o % 16] ^ ord(MAWAQIT_XOR_KEY[o % 32]))
        return json.loads(bytes(out).decode("utf-8"))
    # Legacy format: var confData = {...};
    i = html.find("confData")
    if i < 0:
        raise RuntimeError("Mawaqit page: no screen-payload and no confData")
    j = html.find("{", i)
    depth = 0
    for k in range(j, len(html)):
        if html[k] == "{":
            depth += 1
        elif html[k] == "}":
            depth -= 1
            if depth == 0:
                return json.loads(html[j:k + 1])
    raise RuntimeError("Mawaqit confData: unbalanced braces")


def mawaqit_current_year(mosque_id: int) -> int:
    html = fetch(f"https://mawaqit.net/en/calendar/{mosque_id}/choice")
    years = sorted({int(y) for y in re.findall(r'name="year"[^>]*value="(\d{4})"', html)})
    if not years:
        raise RuntimeError(f"Mawaqit calendar {mosque_id}: no years offered")
    return years[0]


def resolve_iqamah(adhan: str, token: str) -> str:
    token = (token or "").strip()
    if token.startswith("+"):
        h, m = map(int, adhan.split(":"))
        total = h * 60 + m + int(token[1:])
        return f"{(total // 60) % 24:02d}:{total % 60:02d}"
    if re.fullmatch(r"\d{1,2}:\d{2}", token):
        return hhmm(token)
    if token == "":
        return adhan
    raise RuntimeError(f"unsupported iqamah token {token!r} (adhan {adhan})")


def csv_time_12h(token: str, prayer: str) -> str:
    token = token.strip()
    if re.fullmatch(r"\d{1,2}:\d{2}", token):  # some mosques' CSVs are 24h (Al Mutawa)
        return hhmm(token)
    m = re.fullmatch(r"(\d{1,2}):(\d{2})\s*([AP]M)", token)
    if not m:
        raise ValueError(f"bad CSV time {token!r}")
    hour, minute, mer = int(m.group(1)), m.group(2), m.group(3)
    if mer == "PM" and hour != 12:
        hour += 12
    if mer == "AM" and hour == 12:
        hour = 0
    return f"{hour:02d}:{minute}"


def mawaqit_csv_check(mosque_id: int, year: int, calendar: list) -> None:
    """Cross-check payload adhan against the Mawaqit CSV zip (adhan only)."""
    url = (f"https://mawaqit.net/en/calendar/{mosque_id}/download"
           f"?format=csv&year={year}&iqama=1&month=")
    try:
        blob = fetch_bytes(url, referer=f"https://mawaqit.net/en/calendar/{mosque_id}/choice")
        zf = zipfile.ZipFile(io.BytesIO(blob))
    except Exception as e:  # network/format hiccup: warn, payload still authoritative
        print(f"  WARNING: CSV cross-check unavailable for {mosque_id}: {e!r}")
        return
    for month in range(1, 13):
        name = zf.namelist()[month - 1]
        lines = zf.read(name).decode("utf-8", "replace").splitlines()
        csv_rows = {}
        for ln in lines[1:]:
            parts = ln.split(",")
            if len(parts) == 7 and parts[0].strip().isdigit():
                csv_rows[int(parts[0])] = [csv_time_12h(t, "") for t in parts[1:]]
        max_day = monthrange(year, month)[1]
        for day in range(1, max_day + 1):
            payload = [hhmm(t) for t in calendar[month - 1][str(day)][:6]]
            if csv_rows.get(day) != payload:
                raise RuntimeError(
                    f"Mawaqit {mosque_id} CSV mismatch {year}-{month:02d}-{day:02d}: "
                    f"csv={csv_rows.get(day)} payload={payload}")


def extract_mawaqit(city: str, slug: str, mawaqit_slug: str, mosque_id: int,
                    referer: str) -> None:
    print(f"=== {slug} (Mawaqit {mawaqit_slug}) ===")
    url = f"https://mawaqit.net/en/{mawaqit_slug}"
    html = fetch(url, referer=referer)
    conf = mawaqit_decode_payload(html)
    calendar, iqama_cal = conf.get("calendar") or [], conf.get("iqamaCalendar") or []
    if len(calendar) != 12 or len(iqama_cal) != 12:
        raise RuntimeError(f"{slug}: expected 12 calendar months, got {len(calendar)}/{len(iqama_cal)}")
    year = mawaqit_current_year(mosque_id)
    print(f"  payload year (choice-page minimum): {year}")
    mawaqit_csv_check(mosque_id, year, calendar)
    jumua_parts = [t for t in (conf.get("jumua"), conf.get("jumua2")) if t and str(t).strip()]
    jummah = " / ".join(hhmm(str(t)) for t in jumua_parts)
    if not jummah:
        raise RuntimeError(f"{slug}: no jumua in payload")
    for month in range(1, 13):
        max_day = monthrange(year, month)[1]  # drops Mawaqit Feb-29 padding in 2026
        prayer, iqamah = [], []
        for day in range(1, max_day + 1):
            adhan = calendar[month - 1][str(day)]
            iq_raw = iqama_cal[month - 1][str(day)]
            if len(adhan) < 6 or len(iq_raw) < 5:
                raise RuntimeError(f"{slug} {year}-{month:02d}-{day:02d} incomplete: {adhan} {iq_raw}")
            fajr, shurooq, dhuhr, asr, maghrib, isha = [hhmm(t) for t in adhan[:6]]
            prayer.append({
                "date": day, "fajr": fajr, "shurooq": shurooq, "dhuhr": dhuhr,
                "asr": asr, "maghrib": maghrib, "isha": isha,
            })
            iqamah.append({
                "date_range": str(day),
                "fajr": resolve_iqamah(fajr, iq_raw[0]),
                "dhuhr": resolve_iqamah(dhuhr, iq_raw[1]),
                "asr": resolve_iqamah(asr, iq_raw[2]),
                "maghrib": resolve_iqamah(maghrib, iq_raw[3]),
                "isha": resolve_iqamah(isha, iq_raw[4]),
            })
        write_month(city, slug, year, month, prayer, iqamah, jummah)


def main() -> None:
    slug_check()
    extract_swansea_mosque()
    extract_beacon_hub()
    extract_mawaqit(
        "swansea", "sketty-mosque",
        "sketty-mosque-and-community-centre-sketty-swansea-sa2-9as-united-kingdom",
        27030, "https://skettymosque.org/prayer-timetable")
    extract_mawaqit(
        "swansea", "al-mutawa-mosque",
        "al-mutawa-mosque-swansea-sa5-9lh-united-kingdom",
        13813, "https://mawaqit.net/en/al-mutawa-mosque-swansea-sa5-9lh-united-kingdom")
    extract_mawaqit(
        "bath", "bath-mosque",
        "bath-islamic-society-mosque-bath-ba1-1la-united-kingdom",
        18945, "https://bathmosque.org.uk/prayer-times/")
    REGISTRY_OUT.parent.mkdir(parents=True, exist_ok=True)
    REGISTRY_OUT.write_text(json.dumps(REGISTRY, indent=2) + "\n")
    print(f"  wrote {REGISTRY_OUT.relative_to(ROOT)} ({len(REGISTRY)} entries)")
    print("\nDone. (mosques.json untouched — parent merges registry.json)")


if __name__ == "__main__":
    main()
