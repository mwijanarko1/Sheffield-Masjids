#!/usr/bin/env python3
"""Extract Cardiff mosque prayer times from official HTTP sources (2026).

Sources:
- Al-Falah: MyMasjid GetMasjidMultipleTimings
- Jalalia: jalaliamosque.org.uk/data/timetable.json (times_utc start times)
- Al-Ikhlas, Masjid AbuBakr, Rabbaniah: Mawaqit confData calendar + iqamaCalendar

No astronomical calculation. Partial years OK. MasjidBox-only / image / PDF
mosques are deferred (see SOURCE.md).
"""
from __future__ import annotations

import json
import re
import urllib.request
from calendar import monthrange
from datetime import date, datetime, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
OUT_BASE = ROOT / "public/data/mosques/gb/cardiff"
REGISTRY = ROOT / "public/data/mosques.json"
UA = {"User-Agent": "sheffield-masjids/1.0 (cardiff extract)"}
TZ = ZoneInfo("Europe/London")
YEAR = 2026

MONTH_FILES = [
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
MONTH_LABELS = [m.upper() for m in MONTH_FILES]


def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as resp:
        return resp.read().decode("utf-8", "replace")


def fetch_json(url: str):
    return json.loads(fetch(url))


def write_month(slug: str, month_idx: int, prayer: list, iqamah: list, jummah: str) -> None:
    folder = OUT_BASE / slug
    folder.mkdir(parents=True, exist_ok=True)
    doc = {
        "month": MONTH_LABELS[month_idx - 1],
        "prayer_times": prayer,
        "iqamah_times": iqamah,
        "jummah_iqamah": jummah,
    }
    path = folder / f"{MONTH_FILES[month_idx - 1]}.json"
    path.write_text(json.dumps(doc, indent=2) + "\n")
    print(f"  wrote {slug}/{MONTH_FILES[month_idx - 1]}.json days={len(prayer)} jummah={jummah}")


def upsert_registry(entry: dict) -> None:
    data = json.loads(REGISTRY.read_text())
    mosques = data["mosques"]
    for i, m in enumerate(mosques):
        if m["id"] == entry["id"]:
            mosques[i] = {**m, **entry}
            break
    else:
        # Keep existing order; insert after the last Cardiff entry when possible.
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


def extract_array(html: str, marker: str):
    i = html.find(marker)
    if i < 0:
        raise RuntimeError(f"missing {marker}")
    i = i + len(marker)
    while i < len(html) and html[i].isspace():
        i += 1
    if html[i] != "[":
        raise RuntimeError(f"expected array after {marker}")
    depth = 0
    for j in range(i, len(html)):
        if html[j] == "[":
            depth += 1
        elif html[j] == "]":
            depth -= 1
            if depth == 0:
                return json.loads(html[i : j + 1])
    raise RuntimeError(f"unclosed array after {marker}")


def resolve_iqamah(adhan: str, token: str) -> str:
    token = (token or "").strip()
    if token.startswith("+"):
        h, m = map(int, adhan.split(":"))
        total = h * 60 + m + int(token[1:])
        return f"{total // 60:02d}:{total % 60:02d}"
    if re.fullmatch(r"\d{1,2}:\d{2}", token):
        hh, mm = token.split(":")
        return f"{int(hh):02d}:{mm}"
    raise RuntimeError(f"unsupported iqamah token {token!r}")


def conf_string(html: str, key: str) -> str | None:
    m = re.search(rf'"{key}"\s*:\s*"([^"]*)"', html)
    return m.group(1) if m else None


def conf_float(html: str, key: str) -> float | None:
    m = re.search(rf'"{key}"\s*:\s*(-?[0-9.]+)', html)
    return float(m.group(1)) if m else None


# --- MyMasjid (Al-Falah) -----------------------------------------------------


def t_salah(arr, key="salahTime"):
    return arr[0][key] if arr and arr[0].get(key) else None


def extract_alfalah() -> None:
    print("=== al-falah-masjid (MyMasjid) ===")
    guid = "f596d346-4d4a-4fe8-9fd0-3ce85e763a67"
    url = (
        "https://time.my-masjid.com/api/TimingsInfoScreen/"
        f"GetMasjidMultipleTimings?GuidId={guid}"
    )
    model = fetch_json(url)["model"]
    by_m: dict[int, list] = {}
    for row in model["salahTimings"]:
        by_m.setdefault(row["month"], []).append(row)
    jumah = model.get("jumahSalahIqamahTimings") or []
    jummah = jumah[0].get("iqamahTime") or jumah[0].get("time") if jumah else "12:40"
    for month in range(1, 13):
        rows = sorted(by_m.get(month, []), key=lambda r: r["day"])
        if not rows:
            print(f"  skip month {month}: empty")
            continue
        max_day = monthrange(YEAR, month)[1]
        prayer, iqamah = [], []
        for row in rows:
            day = int(row["day"])
            if day < 1 or day > max_day:
                continue
            fajr = t_salah(row["fajr"])
            if not fajr:
                continue
            prayer.append(
                {
                    "date": day,
                    "fajr": fajr,
                    "shurooq": t_salah(row["shouruq"]),
                    "dhuhr": t_salah(row["zuhr"]),
                    "asr": t_salah(row["asr"]),
                    "maghrib": t_salah(row["maghrib"]),
                    "isha": t_salah(row["isha"]),
                }
            )
            iqamah.append(
                {
                    "date_range": str(day),
                    "fajr": t_salah(row["fajr"], "iqamahTime"),
                    "dhuhr": t_salah(row["zuhr"], "iqamahTime"),
                    "asr": t_salah(row["asr"], "iqamahTime"),
                    "maghrib": t_salah(row["maghrib"], "iqamahTime"),
                    "isha": t_salah(row["isha"], "iqamahTime"),
                }
            )
        write_month("al-falah-masjid", month, prayer, iqamah, jummah)
    upsert_registry(
        {
            "id": "al-falah-masjid",
            "name": "Al-Falah Masjid",
            "address": "58 Caerau Lane, Ely, Cardiff CF5 5HQ, United Kingdom",
            "lat": 51.4683,
            "lng": -3.2585,
            "slug": "al-falah-masjid",
            "citySlug": "cardiff",
            "cityName": "Cardiff",
            "countryCode": "GB",
            "countryName": "United Kingdom",
            "isHidden": False,
            "website": "https://www.alfalahcentre.uk/",
        }
    )


# --- Jalalia timetable.json --------------------------------------------------


def london_offset_minutes(iso: str) -> int:
    """Minutes ahead of UTC on that civil date at noon UTC (0 winter, 60 summer)."""
    y, m, d = map(int, iso.split("-"))
    noon_utc = datetime(y, m, d, 12, 0, tzinfo=timezone.utc)
    local = noon_utc.astimezone(TZ)
    return int(local.utcoffset().total_seconds() // 60)


def to_min(t: str | None) -> int | None:
    if not t:
        return None
    m = re.fullmatch(r"(\d{1,2}):(\d{2})", t.strip())
    if not m:
        return None
    return int(m.group(1)) * 60 + int(m.group(2))


def from_min(total: int) -> str:
    total = total % 1440
    return f"{total // 60:02d}:{total % 60:02d}"


def jalalia_day(repeating: dict, iso: str, times_utc: bool) -> dict | None:
    """Mirror jalaliamosque.org.uk/assets/prayer.js getDay()."""
    src = repeating.get(iso[5:])
    if not src:
        return None
    off = london_offset_minutes(iso) if times_utc else 0
    jsrc = src
    if times_utc:
        month = int(iso[5:7])
        conv = 60 if 4 <= month <= 10 else 0
        if off != conv:
            ref = repeating.get("04-01" if off == 60 else "11-01")
            if ref:
                jsrc = ref
    out: dict = {}
    for key in ("fajr", "sunrise", "zuhr", "asr", "maghrib", "isha"):
        v = src.get(key)
        mm = to_min(v)
        out[key] = from_min(mm + off) if mm is not None else v
        jam = jsrc.get(f"{key}_jamaat")
        if jam:
            out[f"{key}_jamaat"] = out[key] if jam == "start" else jam
    if jsrc.get("jumuah"):
        out["jumuah"] = jsrc["jumuah"]
    return out


def extract_jalalia() -> None:
    print("=== jalalia-masjid (timetable.json) ===")
    data = fetch_json("https://jalaliamosque.org.uk/data/timetable.json")
    times_utc = data.get("times_utc") is True
    repeating = {}
    for row in data.get("days") or []:
        d = row.get("date")
        if isinstance(d, str) and re.fullmatch(r"\d{2}-\d{2}", d):
            repeating[d] = row
    for month in range(1, 13):
        days_n = monthrange(YEAR, month)[1]
        prayer, iqamah = [], []
        jummah_votes: dict[str, int] = {}
        for day in range(1, days_n + 1):
            iso = f"{YEAR}-{month:02d}-{day:02d}"
            row = jalalia_day(repeating, iso, times_utc)
            if not row or not row.get("fajr"):
                continue
            prayer.append(
                {
                    "date": day,
                    "fajr": row["fajr"],
                    "shurooq": row["sunrise"],
                    "dhuhr": row["zuhr"],
                    "asr": row["asr"],
                    "maghrib": row["maghrib"],
                    "isha": row["isha"],
                }
            )
            iqamah.append(
                {
                    "date_range": str(day),
                    "fajr": row.get("fajr_jamaat") or row["fajr"],
                    "dhuhr": row.get("zuhr_jamaat") or row["zuhr"],
                    "asr": row.get("asr_jamaat") or row["asr"],
                    "maghrib": row.get("maghrib_jamaat") or row["maghrib"],
                    "isha": row.get("isha_jamaat") or row["isha"],
                }
            )
            if date(YEAR, month, day).weekday() == 4 and row.get("jumuah"):
                jummah_votes[row["jumuah"]] = jummah_votes.get(row["jumuah"], 0) + 1
        jummah = (
            max(jummah_votes, key=jummah_votes.get)
            if jummah_votes
            else (iqamah[0]["dhuhr"] if iqamah else "13:00")
        )
        write_month("jalalia-masjid", month, prayer, iqamah, jummah)
    upsert_registry(
        {
            "id": "jalalia-masjid",
            "name": "Jalalia Masjid",
            "address": "Machen Place, Cardiff CF11 6ER, United Kingdom",
            "lat": 51.4785,
            "lng": -3.1911,
            "slug": "jalalia-masjid",
            "citySlug": "cardiff",
            "cityName": "Cardiff",
            "countryCode": "GB",
            "countryName": "United Kingdom",
            "isHidden": False,
            "website": "https://jalaliamosque.org.uk/",
        }
    )


# --- Mawaqit -----------------------------------------------------------------


def extract_mawaqit(slug: str, mawaqit_path: str, meta: dict) -> None:
    print(f"=== {slug} (Mawaqit) ===")
    html = fetch(f"https://mawaqit.net/en/{mawaqit_path}")
    calendar = extract_array(html, '"calendar":')
    iqama = extract_array(html, '"iqamaCalendar":')
    jumua = conf_string(html, "jumua") or "13:00"
    lat = conf_float(html, "latitude")
    lng = conf_float(html, "longitude")
    if lat is not None:
        meta["lat"] = round(lat, 6)
    if lng is not None:
        meta["lng"] = round(lng, 6)
    if len(calendar) < 12 or len(iqama) < 12:
        raise RuntimeError(f"{slug}: expected 12 months, got cal={len(calendar)} iq={len(iqama)}")
    for month in range(1, 13):
        cal_m = calendar[month - 1]
        iq_m = iqama[month - 1]
        max_day = monthrange(YEAR, month)[1]
        days = sorted(int(k) for k in cal_m.keys() if 1 <= int(k) <= max_day)
        prayer, iqamah = [], []
        for day in days:
            adhan = cal_m[str(day)]
            iq_raw = iq_m[str(day)]
            if len(adhan) < 6 or len(iq_raw) < 5:
                raise RuntimeError(f"{slug} {month}/{day} incomplete")
            fajr, shurooq, dhuhr, asr, maghrib, isha = adhan[:6]
            prayer.append(
                {
                    "date": day,
                    "fajr": fajr,
                    "shurooq": shurooq,
                    "dhuhr": dhuhr,
                    "asr": asr,
                    "maghrib": maghrib,
                    "isha": isha,
                }
            )
            iqamah.append(
                {
                    "date_range": str(day),
                    "fajr": resolve_iqamah(fajr, iq_raw[0]),
                    "dhuhr": resolve_iqamah(dhuhr, iq_raw[1]),
                    "asr": resolve_iqamah(asr, iq_raw[2]),
                    "maghrib": resolve_iqamah(maghrib, iq_raw[3]),
                    "isha": resolve_iqamah(isha, iq_raw[4]),
                }
            )
        write_month(slug, month, prayer, iqamah, jumua)
    upsert_registry(meta)


def write_source_md() -> None:
    text = """# Cardiff mosques — sources (2026-12-20)

## Extracted (HTTP)

| Mosque | Slug | Source |
|--------|------|--------|
| Al-Falah Masjid | `al-falah-masjid` | MyMasjid `GetMasjidMultipleTimings` guid `f596d346-4d4a-4fe8-9fd0-3ce85e763a67` (embedded on alfalahcentre.uk) |
| Jalalia Masjid | `jalalia-masjid` | `https://jalaliamosque.org.uk/data/timetable.json` (`times_utc` start times → Europe/London; jamaat as published) |
| Al-Ikhlas Centre | `al-ikhlas-centre` | Mawaqit `m/al-ikhlas-centre-cardiff-cf24-1nh-united-kingdom` |
| Masjid AbuBakr | `masjid-abubakr-cardiff` | Mawaqit `m/masjid-abubakr-cardiff-cf11-7af-united-kingdom` |
| Rabbaniah Islamic Cultural Centre | `rabbaniah-islamic-cultural-centre` | Mawaqit `m/rabbaniah-islamic-cultural-centre-cardiff-cf11-6qp-united-kingdom` |

## Deferred

| Mosque | Reason |
|--------|--------|
| South Wales Islamic Centre | Monthly JPG timetables only → vision |
| Al-Manar Centre | Monthly PDF timetables only → vision |
| Madni Masjid | MasjidBox API 410; DPT `get_monthly_timetable` stuck on **2022** |
| Masjid Umar | MasjidBox widget only (API 410/403) |
| Masjid Uthman | MasjidBox widget only (API 410/403) |
| Dar Ul Isra | MasjidBox widget only (API 410/403) |
| Danescourt Masjid / Fairwater Canolfan IQRA | No live website (`wcic.org.uk` 404) |
| Jamia Masjid Bilal | No official website found |
| Masjid Noor El Islam | Site has no timetable feed |
| Shah Jalal Mosque | Cited site did not resolve |

Already in registry: `madina-mosque-cardiff`, `masjid-at-tawheed`.
"""
    (OUT_BASE / "SOURCE.md").write_text(text)
    print("  wrote cardiff/SOURCE.md")


def main() -> None:
    extract_alfalah()
    extract_jalalia()
    extract_mawaqit(
        "al-ikhlas-centre",
        "m/al-ikhlas-centre-cardiff-cf24-1nh-united-kingdom",
        {
            "id": "al-ikhlas-centre",
            "name": "Al-Ikhlas Centre",
            "address": "88-92 Broadway, Cardiff CF24 1NH, United Kingdom",
            "lat": 51.4882,
            "lng": -3.1549,
            "slug": "al-ikhlas-centre",
            "citySlug": "cardiff",
            "cityName": "Cardiff",
            "countryCode": "GB",
            "countryName": "United Kingdom",
            "isHidden": False,
            "website": "https://alikhlas.org.uk/",
        },
    )
    extract_mawaqit(
        "masjid-abubakr-cardiff",
        "m/masjid-abubakr-cardiff-cf11-7af-united-kingdom",
        {
            "id": "masjid-abubakr-cardiff",
            "name": "Masjid AbuBakr",
            "address": "2a Clydach Street, Cardiff CF11 7AF, United Kingdom",
            "lat": 51.4686,
            "lng": -3.1819,
            "slug": "masjid-abubakr-cardiff",
            "citySlug": "cardiff",
            "cityName": "Cardiff",
            "countryCode": "GB",
            "countryName": "United Kingdom",
            "isHidden": False,
            "website": "https://mawaqit.net/en/m/masjid-abubakr-cardiff-cf11-7af-united-kingdom",
        },
    )
    extract_mawaqit(
        "rabbaniah-islamic-cultural-centre",
        "m/rabbaniah-islamic-cultural-centre-cardiff-cf11-6qp-united-kingdom",
        {
            "id": "rabbaniah-islamic-cultural-centre",
            "name": "Rabbaniah Islamic Cultural Centre",
            "address": "27-31 Clare Road, Cardiff CF11 6QP, United Kingdom",
            "lat": 51.4747,
            "lng": -3.1872,
            "slug": "rabbaniah-islamic-cultural-centre",
            "citySlug": "cardiff",
            "cityName": "Cardiff",
            "countryCode": "GB",
            "countryName": "United Kingdom",
            "isHidden": False,
            "website": "https://ricc-cardiff.org.uk/",
        },
    )
    write_source_md()
    print("\nDone.")


if __name__ == "__main__":
    main()
