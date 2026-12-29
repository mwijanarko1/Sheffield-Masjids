#!/usr/bin/env python3
"""Extract Cork + Galway (IE) mosque prayer times from verified official sources.

Cork — Cork Islamic Cultural Centre (CICC), 60 Tramore Road, Cork T12 XV27:
  cicc.ie embeds TheMasjidApp (https://themasjidapp.net/129210/prayers ->
  themasjidapp.org/cicc, masjid id 129210, claimed by the mosque).
  The SSR __NEXT_DATA__ payload on https://themasjidapp.org/cicc carries
    masjid.azanParams.imported  {dayOfYear: {fajr,sunrise,zuhr,asr,maghrib,isha}}
    masjid.iqamas                {dayOfYear: {fajr,dhuhr,asr,maghrib,isha}}
  covering a 365-day year. The year is identified as 2026 by the DST jumps
  in the data (spring forward between day 87->88 = Mar 28->29 2026, fall back
  between day 297->298 = Oct 24->25 2026; Ireland DST 2026) and by matching
  the live displayed times for 29 Dec 2026. Jumu'ah comes from the masjid's
  weekly events (First Khotba 12:45 pm, Second Khotba 1:30 pm).
  Source quirks: zuhr is published as "1:41 AM"/"1:40 AM" on days 89-90
  (30-31 Mar 2026), surrounded by 1:41 PM days; AM is treated as a PM typo
  for afternoon prayers (logged) so the seed guard (dhuhr 10:00-15:00) holds.
  Isha is published equal to Maghrib (high-latitude rule) from 18 May to
  24 Jul 2026 (68 days); preserved as-is and allowed by the validator.

Galway — Galway Islamic Cultural Centre (Riverside Mosque), 13 Sandyview
Drive, Galway H91 KR22:
  Official REST API used by gicc.ie itself:
    GET https://gicc.ie/wp-json/gicc/v1/public-prayer-times?date=YYYY-MM-DD
  Each row is labelled timetable_type/source_status. Only rows with
  timetable_type="monthly" and source_status="official" are written
  (Sep-Dec 2026). Jan-Aug 2026 rows are "master/ramadan provisional" and
  are rejected; 2027 dates return 404, so no 2027 files are written.
  Fields: fajr_begins->fajr, sunrise->shurooq, zuhr_begins->dhuhr,
  asr_mithl_1->asr (the field gicc.ie itself displays as "Asr";
  asr_mithl_2 is also published by the API but the required format has a
  single asr field), maghrib_begins->maghrib, isha_begins->isha;
  *_jamah -> iqamah. Jumu'ah ("13:30", Westside Community Centre) comes
  from https://gicc.ie/wp-json/gicc/v1/homepage-settings (jumuah_time).

No times are calculated anywhere: every value is copied from the sources
above. Registry output goes to .tmp-new-cities/cork-galway/registry.json
only (public/data/mosques.json is NOT edited by this script).
Coordinates are geocoded with Nominatim exact-address queries at runtime.
"""
from __future__ import annotations

import json
import re
import time
import urllib.parse
import urllib.request
import urllib.error
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT_BASE = ROOT / "public/data/mosques/ie"
TMP_OUT = ROOT / ".tmp-new-cities/cork-galway"
UA = {"User-Agent": "Mozilla/5.0 (compatible; sheffield-masjids/1.0)"}

MONTH_FILES = ["january", "february", "march", "april", "may", "june",
               "july", "august", "september", "october", "november", "december"]
AFTERNOON = {"dhuhr", "zuhr", "asr", "maghrib", "isha"}
ANOMALIES: list[str] = []


def fetch(url: str, accept: str = "application/json,text/html,*/*") -> str:
    req = urllib.request.Request(url, headers={**UA, "Accept": accept})
    with urllib.request.urlopen(req, timeout=45) as resp:
        return resp.read().decode("utf-8", "replace")


def to24(value: str, prayer: str, context: str) -> str:
    """Convert '6:46 AM' style source times (or pass through '06:46') to HH:MM."""
    v = value.strip().upper().replace(".", "")
    m = re.match(r"(\d{1,2}):(\d{2})\s*(AM|PM)?$", v)
    if not m:
        raise ValueError(f"unparsable time {value!r} in {context}")
    hour, minute, meridiem = int(m.group(1)), int(m.group(2)), m.group(3)
    if meridiem == "AM" and prayer in AFTERNOON and 1 <= hour <= 11:
        # Source PM typo (e.g. CICC zuhr '1:41 AM' between 1:41 PM days).
        ANOMALIES.append(f"{context}: {value!r} published as AM for {prayer}; treated as PM")
        meridiem = "PM"
    if meridiem == "PM" and hour != 12:
        hour += 12
    elif meridiem == "AM" and hour == 12:
        hour = 0
    return f"{hour:02d}:{minute:02d}"


def validate_and_write(slug: str, city: str, year: int, month: int,
                       prayer: list[dict], iqamah: list[dict], jummah: str) -> None:
    folder = OUT_BASE / city / slug
    if year == 2026:
        folder.mkdir(parents=True, exist_ok=True)
    else:
        folder = folder / str(year)
        folder.mkdir(parents=True, exist_ok=True)
    month_name = MONTH_FILES[month - 1]
    doc = {"month": month_name.upper(), "prayer_times": prayer,
           "iqamah_times": iqamah, "jummah_iqamah": jummah}
    # ---- validation ----
    days = [r["date"] for r in prayer]
    assert days == list(range(1, len(prayer) + 1)), f"{slug} {month_name}: days not sequential from 1: {days[:5]}..."
    assert len(iqamah) == len(prayer), f"{slug} {month_name}: iqamah/day count mismatch"
    assert [r["date_range"] for r in iqamah] == [str(d) for d in days], f"{slug} {month_name}: iqamah date_range mismatch"
    pat = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")
    for r in prayer:
        for f in ["fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"]:
            assert pat.match(r[f]), f"{slug} {month_name} d{r['date']} {f}={r[f]!r} not HH:MM"
        seq = [r[f] for f in ["fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"]]
        # Strictly increasing, except source-published maghrib == isha
        # (CICC high-latitude rule, 18 May-24 Jul 2026) which is preserved.
        assert seq == sorted(seq), f"{slug} {month_name} d{r['date']} ordering fail: {seq}"
        assert len(set(seq[:5])) == 5, f"{slug} {month_name} d{r['date']} ordering fail: {seq}"
        if seq[4] == seq[5]:
            ANOMALIES.append(f"{slug} {month_name} d{r['date']}: maghrib == isha == {seq[5]} (source high-latitude rule)")
        assert "10:00" <= r["dhuhr"] <= "15:00", f"{slug} {month_name} d{r['date']} dhuhr out of 10-15: {r['dhuhr']}"
    for r in iqamah:
        for f in ["fajr", "dhuhr", "asr", "maghrib", "isha"]:
            assert pat.match(r[f]), f"{slug} {month_name} iq {r['date_range']} {f}={r[f]!r} not HH:MM"
    assert pat.match(jummah.split(" / ")[0]), f"{slug} {month_name}: bad jummah {jummah!r}"
    path = folder / f"{month_name}.json"
    path.write_text(json.dumps(doc, indent=2) + "\n")
    sample = prayer[len(prayer) // 2]
    print(f"  wrote {path.relative_to(ROOT)} days={len(prayer)} jummah={jummah} sample d{sample['date']}={sample}")


def geocode(queries: list[str]) -> tuple[float, float]:
    """Nominatim exact-address geocode, trying query variants in order."""
    for query in queries:
        url = "https://nominatim.openstreetmap.org/search?" + urllib.parse.urlencode(
            {"q": query, "format": "json", "limit": 1, "countrycodes": "ie"})
        req = urllib.request.Request(url, headers={"User-Agent": "sheffield-masjids/1.0 (registry geocode)"})
        with urllib.request.urlopen(req, timeout=30) as resp:
            hits = json.loads(resp.read().decode("utf-8", "replace"))
        if hits:
            h = hits[0]
            print(f"  geocode {query!r} -> {h['lat']},{h['lon']} ({h.get('display_name','')[:120]})")
            return round(float(h["lat"]), 6), round(float(h["lon"]), 6)
        time.sleep(1.1)
    raise RuntimeError(f"Nominatim found nothing for {queries!r}")


# ---------------------------------------------------------------- CICC (Cork)
def extract_cicc() -> dict:
    slug = "cork-islamic-cultural-centre"
    print(f"=== {slug} via TheMasjidApp (embedded on cicc.ie, id 129210) ===")
    html = fetch("https://themasjidapp.org/cicc", accept="text/html")
    m = re.search(r'<script id="__NEXT_DATA__" type="application/json">(.*?)</script>', html, re.S)
    if not m:
        raise RuntimeError("no __NEXT_DATA__ on themasjidapp.org/cicc")
    masjid = json.loads(m.group(1))["props"]["pageProps"]["masjid"]
    assert masjid["id"] == 129210 and masjid["claimed"] is True, masjid.get("id")
    imported = masjid["azanParams"]["imported"]
    iqamas = masjid["iqamas"]
    assert len(imported) == 365 and len(iqamas) == 365, (len(imported), len(iqamas))
    # Jumu'ah: weekly Friday events (First Khotba / Second Khotba)
    jummahs = []
    for ev in masjid.get("events") or []:
        if ev.get("isJuma") and ev.get("timeDesc"):
            jummahs.append(to24(ev["timeDesc"], "dhuhr", f"CICC jumuah event {ev.get('desc')}"))
    jummah = " / ".join(sorted(jummahs)) if jummahs else to24("1:00 PM", "dhuhr", "CICC jumuah fallback")
    print(f"  jumuah events -> {jummah}; hijriOffset={masjid.get('hijriOffset')}")
    by_month: dict[int, tuple[list, list]] = {}
    for doy in range(1, 366):
        d = date(2026, 1, 1) + timedelta(days=doy - 1)
        a, q = imported[str(doy)], iqamas[str(doy)]
        ctx = f"CICC {d.isoformat()}"
        by_month.setdefault(d.month, ([], []))
        by_month[d.month][0].append({
            "date": d.day,
            "fajr": to24(a["fajr"], "fajr", ctx),
            "shurooq": to24(a["sunrise"], "shurooq", ctx),
            "dhuhr": to24(a["zuhr"], "dhuhr", ctx),
            "asr": to24(a["asr"], "asr", ctx),
            "maghrib": to24(a["maghrib"], "maghrib", ctx),
            "isha": to24(a["isha"], "isha", ctx),
        })
        by_month[d.month][1].append({
            "date_range": str(d.day),
            "fajr": to24(q["fajr"], "fajr", ctx + " iqamah"),
            "dhuhr": to24(q["dhuhr"], "dhuhr", ctx + " iqamah"),
            "asr": to24(q["asr"], "asr", ctx + " iqamah"),
            "maghrib": to24(q["maghrib"], "maghrib", ctx + " iqamah"),
            "isha": to24(q["isha"], "isha", ctx + " iqamah"),
        })
    for month in range(1, 13):
        prayer, iqamah = by_month[month]
        validate_and_write(slug, "cork", 2026, month, prayer, iqamah, jummah)
    lat, lng = geocode(["60 Tramore Road, Ballyphehane, Cork, T12 XV27, Ireland",
                        "60 Tramore Road, Cork, Ireland"])
    return {
        "id": slug, "name": "Cork Islamic Cultural Centre",
        "address": "60 Tramore Road, Ballyphehane, Cork, T12 XV27, Ireland",
        "lat": lat, "lng": lng, "slug": slug, "citySlug": "cork", "cityName": "Cork",
        "countryCode": "IE", "countryName": "Ireland", "timezone": "Europe/Dublin",
        "isHidden": False, "website": "https://cicc.ie",
    }


# ---------------------------------------------------------------- GICC (Galway)
def extract_gicc() -> dict:
    slug = "galway-islamic-cultural-centre"
    print(f"=== {slug} via GICC official REST API ===")
    settings = json.loads(fetch("https://gicc.ie/wp-json/gicc/v1/homepage-settings"))
    jummah = settings["settings"]["jumuah_time"]  # "13:30", Westside Community Centre
    if not re.match(r"^\d{2}:\d{2}$", jummah):
        jummah = to24(jummah, "dhuhr", "GICC jumuah_time")
    print(f"  jumuah_time={jummah} location={settings['settings'].get('jumuah_location')}")
    by_month: dict[int, tuple[list, list]] = {}
    rejected: dict[str, int] = {}
    for doy in range(1, 366):
        d = date(2026, 1, 1) + timedelta(days=doy - 1)
        url = f"https://gicc.ie/wp-json/gicc/v1/public-prayer-times?date={d.isoformat()}"
        try:
            row = json.loads(fetch(url))
        except urllib.error.HTTPError as e:
            rejected[f"http{e.code}"] = rejected.get(f"http{e.code}", 0) + 1
            continue
        label = f"{row.get('timetable_type')}/{row.get('source_status')}"
        if not (row.get("timetable_type") == "monthly" and row.get("source_status") == "official"):
            rejected[label] = rejected.get(label, 0) + 1
            continue
        by_month.setdefault(d.month, ([], []))
        by_month[d.month][0].append({
            "date": d.day,
            "fajr": row["fajr_begins"], "shurooq": row["sunrise"],
            "dhuhr": row["zuhr_begins"], "asr": row["asr_mithl_1"],
            "maghrib": row["maghrib_begins"], "isha": row["isha_begins"],
        })
        by_month[d.month][1].append({
            "date_range": str(d.day),
            "fajr": row["fajr_jamah"], "dhuhr": row["zuhr_jamah"],
            "asr": row["asr_jamah"], "maghrib": row["maghrib_jamah"],
            "isha": row["isha_jamah"],
        })
        time.sleep(0.05)
    print(f"  rejected rows by label: {rejected}")
    for month in sorted(by_month):
        prayer, iqamah = by_month[month]
        import calendar as _cal
        ndays = _cal.monthrange(2026, month)[1]
        if len(prayer) != ndays:
            print(f"  SKIP {MONTH_FILES[month-1]}: only {len(prayer)}/{ndays} official days (partial month not written)")
            continue
        validate_and_write(slug, "galway", 2026, month, prayer, iqamah, jummah)
    # Full exact-address query (incl. Eircode) has no Nominatim hit; the
    # house-number query "13 Sandyview Drive, Galway" resolves exactly.
    lat, lng = geocode(["13 Sandyview Drive, Riverside, Galway, H91 KR22, Ireland",
                        "13 Sandyview Drive, Galway, Ireland"])
    return {
        "id": slug, "name": "Galway Islamic Cultural Centre",
        "address": "13 Sandyview Drive, Riverside, Galway, H91 KR22, Ireland",
        "lat": lat, "lng": lng, "slug": slug, "citySlug": "galway", "cityName": "Galway",
        "countryCode": "IE", "countryName": "Ireland", "timezone": "Europe/Dublin",
        "isHidden": False, "website": "https://gicc.ie",
    }


def main() -> None:
    registry = []
    registry.append(extract_cicc())
    registry.append(extract_gicc())
    TMP_OUT.mkdir(parents=True, exist_ok=True)
    (TMP_OUT / "registry.json").write_text(json.dumps(registry, indent=2) + "\n")
    print(f"wrote {TMP_OUT / 'registry.json'} ({len(registry)} mosques)")
    if ANOMALIES:
        print("source anomalies handled:")
        for a in ANOMALIES:
            print(f"  - {a}")


if __name__ == "__main__":
    main()
