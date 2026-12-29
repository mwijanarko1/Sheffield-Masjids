#!/usr/bin/env python3
"""Extract Dublin (IE) mosque prayer times from official mosque sources.

Sources (all official mosque sites; no astronomical calculation by this script,
no MasjidBox landing pages, no pdftotext/OCR):

1. Dublin Mosque (Islamic Foundation of Ireland), islamicfoundation.ie
   Flutter timetable app backed by JSON APIs:
     GET https://islamicfoundation.ie/api/timetable/  {month: {day: [[h,m] x6]}}
     GET https://islamicfoundation.ie/api/settings/   (jamaah methods/offsets,
                                                       jummuah time)
   The API adhan data is a generic annual month/day template (Feb has a
   duplicated 29th row identical to the 28th; DST steps on 1 Apr / 1 Nov),
   but the settings jamaah rules are a seasonal winter snapshot (settings
   "updated" 2026-12-26: fajr fixed 06:45, isha fixed 19:20 — both only
   sane in winter). Only December 2026 is written, with iqamah built from
   the mosque's own settings rules (fixed / afterthis offsets), exactly as
   the app displays it this month. Full-year adhan with these winter
   iqamah settings would fabricate summer iqamah times.

2. Tallaght Mosque (Muslim Association of Ireland), mai.ie
   Official CSV download linked from https://mai.ie/prayers/timetable :
     GET https://mai.ie/api/prayers/timetable/MAI-timetable-{YYYY-MM}.csv
   Explicit adhan + iqama columns per day; Friday dhuhr_iqama is blank and
   notes carries "Jumuaa 12:15 / 13:15" (first sitting used; seasonal).
   Serves future months through 2027-12 -> written to 2027/{month}.json.
   Exception: in May-Jul 2027 the CSV leaves isha/isha_iqama blank on most
   days (notes: "Isha with Maghrib" — twilight angle not reached). Those
   months are skipped rather than inventing an isha time.

3. Shaheed Bilal Masjid (Shuhada Foundation), shuhadafoundation.com
   Official monthly HTML timetable (SSR table at /timetable/):
     GET https://shuhadafoundation.com/timetable/
   Adhan/iqamah pairs per day ("Generated from Aladhan" per the mosque
   page; iqamah offsets confirmed by the mosque). December 2026 only.
   jummah_iqamah parsed from the page config (1st Jummah iqamah 12:55).

4. Islamic Cultural Centre of Ireland (Clonskeagh), islamireland.ie
   The homepage SvelteKit bundle embeds an IACAD adhan table keyed by date
   for 2026 plus the mosque's iqamah rules (winter GMT vs summer IST,
   offsets/fixed times, Friday Jumu'ah sessions). Adhan values are taken
   verbatim from the embedded table (overrides applied as in the bundle);
   iqamah follows the bundle's own rules. Written as root 2026 months.

5. Islamic Cultural Centre Swords, iccs.ie
   Homepage SSR shows today's adhan+iqamah table only; the Jummuah news
   article gives winter/summer Jummuah start times. Writes the single
   returned day only (29 Dec 2026 at extraction).

Registry entries are NOT written to mosques.json (parent merges them);
they are written to .tmp-new-cities/dublin/registry.json.

Re-run: python3 scripts/extract-dublin-ie.py
"""
from __future__ import annotations

import calendar
import csv
import io
import json
import re
import urllib.request
from datetime import date
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
OUT_BASE = ROOT / "public/data/mosques/ie/dublin"
TMP_REGISTRY = ROOT / ".tmp-new-cities/dublin/registry.json"
UA = {"User-Agent": "Mozilla/5.0 (compatible; sheffield-masjids/1.0)",
      "Accept": "text/html,application/json,text/csv"}

MONTH_NAMES = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
               "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"]
MONTH_FILES = ["january", "february", "march", "april", "may", "june",
               "july", "august", "september", "october", "november", "december"]


def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=45) as resp:
        return resp.read().decode("utf-8", "replace")


def hhmm(h: int, m: int) -> str:
    return f"{h:02d}:{m:02d}"


def add_minutes(t: str, minutes: int) -> str:
    h, m = map(int, t.split(":"))
    total = (h * 60 + m + minutes) % (24 * 60)
    return f"{total // 60:02d}:{total % 60:02d}"


def write_month(slug: str, year_folder: int | None, month: int,
                prayer: list[dict], iqamah: list[dict], jummah: str) -> None:
    folder = OUT_BASE / slug
    if year_folder is not None:
        folder = folder / str(year_folder)
    folder.mkdir(parents=True, exist_ok=True)
    doc = {"month": MONTH_NAMES[month - 1],
           "prayer_times": prayer,
           "iqamah_times": iqamah,
           "jummah_iqamah": jummah}
    path = folder / f"{MONTH_FILES[month - 1]}.json"
    path.write_text(json.dumps(doc, indent=2) + "\n")
    days = [p["date"] for p in prayer]
    print(f"  wrote {path.relative_to(ROOT)} days={days[0]}..{days[-1]} "
          f"n={len(days)} jummah={jummah}")


# ---------------------------------------------------------------- IFI
def extract_ifi() -> None:
    print("=== dublin-mosque (Islamic Foundation of Ireland) ===")
    settings = json.loads(fetch("https://islamicfoundation.ie/api/settings/"))
    timetable = json.loads(fetch("https://islamicfoundation.ie/api/timetable/"))
    methods = settings["jamaahmethods"]      # fajr, shurooq, dhuhr, asr, maghrib, isha
    offsets = settings["jamaahoffsets"]
    jummah = hhmm(*settings["jummuahtime"])
    keys = ["fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"]
    iq_keys = ["fajr", "dhuhr", "asr", "maghrib", "isha"]

    def iqamah_for(idx: int, field: str, adhan: str, is_friday: bool) -> str:
        if field == "dhuhr" and is_friday:
            return jummah
        method = methods[idx]
        off = offsets[idx] if idx < len(offsets) else []
        if method == "fixed" and len(off) == 2:
            return hhmm(off[0], off[1])
        if method == "afterthis" and len(off) == 2:
            return add_minutes(adhan, off[0] * 60 + off[1])
        return adhan

    year = 2026  # current year at extraction; API is a generic annual template
    # Only December: jamaah settings are a winter snapshot (see docstring).
    for month in [12]:
        if str(month) not in timetable:
            print(f"  SKIP month {month}: absent from API")
            continue
        ndays = calendar.monthrange(year, month)[1]
        prayer, iqamah = [], []
        for day in range(1, ndays + 1):
            row = timetable[str(month)].get(str(day))
            if not row:
                continue
            times = {k: hhmm(v[0], v[1]) for k, v in zip(keys, row)}
            prayer.append({"date": day, **times})
            is_friday = date(year, month, day).weekday() == 4
            iq = {"date_range": str(day)}
            for k in iq_keys:
                iq[k] = iqamah_for(keys.index(k), k, times[k], is_friday)
            iqamah.append(iq)
        if prayer:
            write_month("dublin-mosque", None, month, prayer, iqamah, jummah)


# ---------------------------------------------------------------- MAI Tallaght
def extract_mai() -> None:
    print("=== tallaght-mosque (Muslim Association of Ireland) ===")
    for month in range(1, 13):
        jummah_first = None  # per-month: Jumuaa times are seasonal in the CSV
        url = (f"https://mai.ie/api/prayers/timetable/"
               f"MAI-timetable-2027-{month:02d}.csv")
        try:
            raw = fetch(url)
        except Exception as e:
            print(f"  SKIP 2027-{month:02d}: {e}")
            continue
        rows = list(csv.DictReader(io.StringIO(raw.lstrip("\ufeff"))))
        if not rows:
            print(f"  SKIP 2027-{month:02d}: empty CSV")
            continue
        # Skip months where the source publishes no isha (May-Jul 2027:
        # blank isha/isha_iqama, notes "Isha with Maghrib"). Friday
        # dhuhr_iqama blanks are handled via the Jumuaa note below.
        required = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha",
                    "fajr_iqama", "asr_iqama", "maghrib_iqama", "isha_iqama"]
        blank_days = [r["gregorian_date"] for r in rows
                      if any(not r[c].strip() for c in required)]
        if blank_days:
            print(f"  SKIP 2027-{month:02d}: source blank isha on "
                  f"{len(blank_days)} days (first {blank_days[0]}), not inventing")
            continue
        prayer, iqamah = [], []
        for r in rows:
            d = date.fromisoformat(r["gregorian_date"])
            assert d.year == 2027 and d.month == month, r["gregorian_date"]
            prayer.append({"date": d.day, "fajr": r["fajr"], "shurooq": r["sunrise"],
                           "dhuhr": r["dhuhr"], "asr": r["asr"],
                           "maghrib": r["maghrib"], "isha": r["isha"]})
            dhuhr_iq = r["dhuhr_iqama"].strip()
            if not dhuhr_iq:  # Friday: notes carries "Jumuaa 12:15 / 13:15"
                m = re.search(r"Jumuaa\s+(\d{2}:\d{2})", r.get("notes", ""))
                if not m:
                    raise RuntimeError(f"MAI Friday without Jumuaa note: {r}")
                dhuhr_iq = m.group(1)
                jummah_first = jummah_first or dhuhr_iq
            iqamah.append({"date_range": str(d.day), "fajr": r["fajr_iqama"],
                           "dhuhr": dhuhr_iq, "asr": r["asr_iqama"],
                           "maghrib": r["maghrib_iqama"], "isha": r["isha_iqama"]})
        write_month("tallaght-mosque", 2027, month, prayer, iqamah,
                    jummah_first or "12:15")


# ---------------------------------------------------------------- Shuhada
def extract_shuhada() -> None:
    print("=== shaheed-bilal-masjid (Shuhada Foundation) ===")
    html = fetch("https://shuhadafoundation.com/timetable/")
    m = re.search(r"M01ST|\"iqamah\":\"(\d{2}:\d{2})\"", html)
    jm = re.search(r"1st Jummah.*?\"iqamah\":\"(\d{2}:\d{2})\"", html)
    jummah = jm.group(1) if jm else "12:55"
    heading = re.search(r"(December)\s+(2026)", html)
    if not heading:
        raise RuntimeError("Shuhada: December 2026 heading not found")
    prayer, iqamah = [], []
    for trm in re.finditer(r"<tr[^>]*>(.*?)</tr>", html, re.S | re.I):
        row_html = trm.group(1)
        text = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", row_html)).strip()
        dm = re.match(r"(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s+(\d{1,2})\b", text)
        if not dm:
            continue
        times = re.findall(r"\b\d{2}:\d{2}\b", text)
        if len(times) != 11:
            continue  # header/summary row
        day = int(dm.group(1))
        prayer.append({"date": day, "fajr": times[0], "shurooq": times[2],
                       "dhuhr": times[3], "asr": times[5],
                       "maghrib": times[7], "isha": times[9]})
        iqamah.append({"date_range": str(day), "fajr": times[1],
                       "dhuhr": times[4], "asr": times[6],
                       "maghrib": times[8], "isha": times[10]})
    if not prayer:
        raise RuntimeError("Shuhada: no timetable rows parsed")
    write_month("shaheed-bilal-masjid", None, 12, prayer, iqamah, jummah)


# ---------------------------------------------------------------- ICCI Clonskeagh
def extract_icci() -> None:
    print("=== islamic-cultural-centre-of-ireland (Clonskeagh) ===")
    home = fetch("https://islamireland.ie/")
    bundle = None
    adhan_date_re = re.compile(
        r'"(\d{4}-\d{2}-\d{2})":\{"fajr":"(\d{2}:\d{2})","sunrise":"(\d{2}:\d{2})",'
        r'"dhuhr":"(\d{2}:\d{2})","asr":"(\d{2}:\d{2})","maghrib":"(\d{2}:\d{2})",'
        r'"isha":"(\d{2}:\d{2})"\}')
    for rel in re.findall(r'href="(/_app/immutable/nodes/\d+\.[^"]+\.js)"', home):
        js = fetch("https://islamireland.ie" + rel)
        if adhan_date_re.search(js):
            bundle = js
            print(f"  embedded IACAD table in {rel}")
            break
    if bundle is None:
        raise RuntimeError("ICCI: embedded adhan table not found in any node bundle")

    # constants: Ce fajr winter fixed, we fajr floor, Te/Ee/De/Oe offsets,
    # ke isha summer cap, Ae dhuhr winter fixed, je isha winter cap
    def const(name: str) -> str:
        mm = re.search(rf"\b{name}=`([^`]+)`", bundle)
        return mm.group(1)
    def offset(name: str) -> int:
        mm = re.search(rf"\b{name}=(\d+)", bundle)
        return int(mm.group(1))
    fajr_winter_fixed, fajr_floor = const("Ce"), const("we")
    isha_summer_cap, dhuhr_winter_fixed, isha_winter_cap = const("ke"), const("Ae"), const("je")
    off_fajr, off_asr, off_maghrib, off_dhuhr = offset("Te"), offset("Ee"), offset("De"), offset("Oe")

    # Friday Jumu'ah sessions: first entry {start:`12:30`,iqamah:`12:45`,...}
    jm = re.search(r"\{start:`(\d{2}:\d{2})`,iqamah:`(\d{2}:\d{2})`", bundle)
    jummah = jm.group(2) if jm else "12:45"

    # per-date adhan overrides (he map), e.g. {"2026-11-29":{maghrib:`16:15`}}
    overrides: dict[str, dict[str, str]] = {}
    hm = re.search(r"\bhe=\{(.+?)\},ge=", bundle, re.S)
    if hm:
        for d_iso, field, val in re.findall(
                r'"(\d{4}-\d{2}-\d{2})":\{(?:\w+:`[^`]+`,)?(\w+):`(\d{2}:\d{2})`\}', hm.group(1)):
            overrides.setdefault(d_iso, {})[field] = val

    tz = ZoneInfo("Europe/Dublin")
    by_month: dict[int, list[tuple[date, dict]]] = {}
    for dm in adhan_date_re.finditer(bundle):
        d_iso = dm.group(1)
        d = date.fromisoformat(d_iso)
        if d.year != 2026:
            continue
        vals = {"fajr": dm.group(2), "sunrise": dm.group(3), "dhuhr": dm.group(4),
                "asr": dm.group(5), "maghrib": dm.group(6), "isha": dm.group(7)}
        vals.update(overrides.get(d_iso, {}))
        by_month.setdefault(d.month, []).append((d, vals))

    for month in sorted(by_month):
        prayer, iqamah = [], []
        for d, v in sorted(by_month[month]):
            # bundle logic (Be): winter = GMT offset +00:00 in Europe/Dublin
            from datetime import datetime, time as dtime
            winter = datetime.combine(d, dtime(12, 0), tzinfo=tz).utcoffset().total_seconds() == 0
            isha_cap = isha_winter_cap if winter else isha_summer_cap
            # Bundle rule: adhan capped at isha_cap (adhanCapped). Its JS
            # string comparison misses post-midnight values (e.g. "00:21"
            # in Aug), which are >= cap astronomically; treat those as
            # capped too so isha stays after maghrib in HH:MM terms.
            isha_adhan = isha_cap if (v["isha"] >= isha_cap
                                      or v["isha"] <= v["maghrib"]) else v["isha"]
            if winter:
                fajr_iq = fajr_winter_fixed
                dhuhr_iq = dhuhr_winter_fixed
            else:
                fajr_iq = fajr_floor if v["fajr"] < fajr_floor else add_minutes(v["fajr"], off_fajr)
                dhuhr_iq = add_minutes(v["dhuhr"], off_dhuhr)
            if d.weekday() == 4:  # Friday: first Jumu'ah iqamah replaces dhuhr
                dhuhr_iq = jummah
            prayer.append({"date": d.day, "fajr": v["fajr"], "shurooq": v["sunrise"],
                           "dhuhr": v["dhuhr"], "asr": v["asr"],
                           "maghrib": v["maghrib"], "isha": isha_adhan})
            iqamah.append({"date_range": str(d.day), "fajr": fajr_iq,
                           "dhuhr": dhuhr_iq, "asr": add_minutes(v["asr"], off_asr),
                           "maghrib": add_minutes(v["maghrib"], off_maghrib),
                           "isha": isha_cap})
        write_month("islamic-cultural-centre-of-ireland", None, month,
                    prayer, iqamah, jummah)


# ---------------------------------------------------------------- ICCS Swords
def extract_iccs() -> None:
    print("=== islamic-cultural-centre-swords ===")
    html = fetch("https://iccs.ie/")
    dm = re.search(r"(\d{1,2})\s+(January|February|March|April|May|June|July|"
                   r"August|September|October|November|December)\s+(\d{4})", html)
    if not dm:
        raise RuntimeError("ICCS: date not found on homepage")
    day = int(dm.group(1))
    month = MONTH_NAMES.index(dm.group(2).upper()) + 1
    year = int(dm.group(3))
    times: dict[str, tuple[str, str]] = {}
    for name, adhan, iq in re.findall(
            r'<span class="text-left">([A-Z]+)</span>\s*'
            r'<span class="text-center[^"]*">(\d{2}:\d{2})</span>\s*'
            r'<span class="text-right[^"]*">(\d{2}:\d{2})?</span>', html):
        times[name] = (adhan, iq or "")
    need = {"FAJR", "SHUROOQ", "DHUHR", "ASR", "MAGHRIB", "ISHA"}
    if not need.issubset(times):
        raise RuntimeError(f"ICCS: incomplete today table {sorted(times)}")
    news = fetch("https://iccs.ie/news/jummuah-prayer")
    wm = re.search(r"Winter time Starts @\s*(\d{1,2}):(\d{2})\s*([AP]M)", news)
    if wm:
        h = int(wm.group(1))
        if wm.group(3) == "PM" and h != 12:
            h += 12
        jummah = hhmm(h, int(wm.group(2)))
    else:
        jummah = "13:15"
    prayer = [{"date": day, "fajr": times["FAJR"][0], "shurooq": times["SHUROOQ"][0],
               "dhuhr": times["DHUHR"][0], "asr": times["ASR"][0],
               "maghrib": times["MAGHRIB"][0], "isha": times["ISHA"][0]}]
    iqamah = [{"date_range": str(day), "fajr": times["FAJR"][1],
               "dhuhr": times["DHUHR"][1], "asr": times["ASR"][1],
               "maghrib": times["MAGHRIB"][1], "isha": times["ISHA"][1]}]
    year_folder = None if year == 2026 else year
    write_month("islamic-cultural-centre-swords", year_folder, month,
                prayer, iqamah, jummah)


REGISTRY = [
    {"id": "dublin-mosque", "name": "Dublin Mosque",
     "address": "163 South Circular Road, Dublin 8, D08 F642, Ireland",
     "lat": 53.3308734, "lng": -6.2818851, "slug": "dublin-mosque",
     "citySlug": "dublin", "cityName": "Dublin", "countryCode": "IE",
     "countryName": "Ireland", "timezone": "Europe/Dublin", "isHidden": False,
     "website": "https://islamicfoundation.ie"},
    {"id": "tallaght-mosque", "name": "Tallaght Mosque (Muslim Association of Ireland)",
     "address": "Unit 1, Greenhills Business Centre, Greenhills Road, Tallaght, Dublin 24, D24 W985, Ireland",
     "lat": 53.2940639, "lng": -6.346988, "slug": "tallaght-mosque",
     "citySlug": "dublin", "cityName": "Dublin", "countryCode": "IE",
     "countryName": "Ireland", "timezone": "Europe/Dublin", "isHidden": False,
     "website": "https://mai.ie"},
    {"id": "shaheed-bilal-masjid", "name": "Shaheed Bilal Masjid",
     "address": "Warrenstown House, Blanchardstown, Dublin 15, D15 ET27, Ireland",
     "lat": 53.385, "lng": -6.386, "slug": "shaheed-bilal-masjid",
     "citySlug": "dublin", "cityName": "Dublin", "countryCode": "IE",
     "countryName": "Ireland", "timezone": "Europe/Dublin", "isHidden": False,
     "website": "https://shuhadafoundation.com"},
    {"id": "islamic-cultural-centre-of-ireland",
     "name": "Islamic Cultural Centre of Ireland",
     "address": "19 Roebuck Road, Clonskeagh, Dublin 14, D14 YD91, Ireland",
     "lat": 53.303967, "lng": -6.2341735, "slug": "islamic-cultural-centre-of-ireland",
     "citySlug": "dublin", "cityName": "Dublin", "countryCode": "IE",
     "countryName": "Ireland", "timezone": "Europe/Dublin", "isHidden": False,
     "website": "https://islamireland.ie"},
    {"id": "islamic-cultural-centre-swords", "name": "Islamic Cultural Centre Swords",
     "address": "The Green, Rath Beale, Swords, Co. Dublin, K67 D960, Ireland",
     "lat": 53.4597666, "lng": -6.2258766, "slug": "islamic-cultural-centre-swords",
     "citySlug": "dublin", "cityName": "Dublin", "countryCode": "IE",
     "countryName": "Ireland", "timezone": "Europe/Dublin", "isHidden": False,
     "website": "https://iccs.ie"},
]
# lat/lng provenance: Nominatim exact-address searches (Dublin Mosque POI,
# Greenhills Business Park, 19 Roebuck Road, Islamic Cultural Centre Swords
# POI). Shaheed Bilal: Nominatim has no POI for Warrenstown House (only the
# Warrenstown locality centroid ~1.8km north); the mosque site itself
# publishes 53.3850,-6.3860, used here.


def check_id_collisions() -> None:
    data = json.loads((ROOT / "public/data/mosques.json").read_text())
    mosques = data["mosques"] if isinstance(data, dict) else data
    existing = {m["id"] for m in mosques}
    for e in REGISTRY:
        assert e["id"] not in existing, f"slug collision: {e['id']}"


def main() -> None:
    check_id_collisions()
    extract_ifi()
    extract_mai()
    extract_shuhada()
    extract_icci()
    extract_iccs()
    TMP_REGISTRY.parent.mkdir(parents=True, exist_ok=True)
    TMP_REGISTRY.write_text(json.dumps(REGISTRY, indent=2) + "\n")
    print(f"wrote {TMP_REGISTRY.relative_to(ROOT)} ({len(REGISTRY)} entries)")


if __name__ == "__main__":
    main()
