#!/usr/bin/env python3
"""Extract Plymouth & Peterborough mosque prayer times (29 Dec 2026).

Sources (official, HTTP only; no computed times):
1. Piety, Plymouth (`piety-mosque`) — Mawaqit widget embedded on the official
   homepage (piety.org.uk): https://mawaqit.net/en/w/piety-plymouth-pl4-8ps-united-kingdom
   `confData.calendar` (2026 adhan, Jan-Dec) + `iqamaCalendar` (+20/+10 min
   offsets), `jumua` 13:00. Cross-checked Dec 2026 vs the mosque display
   reading (prayer-times.co.uk, 28 Dec) and Oct 2026 vs the mosque PDF.
   Mawaqit emits a spurious Feb 29 row (duplicate of Mar 1); 2026 is not a
   leap year, so days beyond the month length are dropped. June/July contain
   verbatim consecutive-identical adhan rows (Mawaqit solstice plateau; cf.
   preston-city-mosque/june.json in this repo) — kept as published.
2. Masjid Darassalaam, Peterborough (`masjid-darassalaam`) — official JSON:
   https://darassalaam.org.uk/data/latest.json -> versioned timings file
   (covers 2026-10-01..2026-12-31) + versioned site-config (Jumu'ah jamaats).
3. Masjid Khadijah, Peterborough (`masjid-khadijah`) — MasjidBox widget embed
   on ukimpeterborough.org.uk/prayer-times/ (data-masjidbox-widget
   _VrTPeBJloa2wIQ8oLAg9 -> https://masjidbox.com/w/{key}?i=0&v=0.1.2-beta.2
   with mosque Referer). Rolling ~9-day SSR window only: Dec 2026 root
   december.json (29-31) + 2027/january.json (1-6).

Writes monthly JSON under public/data/mosques/gb/{plymouth,peterborough}/{slug}/
and a registry fragment at .tmp-new-cities/plymouth-peterborough/registry.json
(public/data/mosques.json is NOT touched). Re-running refreshes the same files.
"""
from __future__ import annotations

import json
import re
import urllib.request
from datetime import date, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT_BASE = ROOT / "public/data/mosques/gb"
TMP_OUT = ROOT / ".tmp-new-cities/plymouth-peterborough"
UA = {"User-Agent": "Mozilla/5.0 (compatible; sheffield-masjids/1.0)", "Accept": "text/html"}

MONTH_FILES = ["january", "february", "march", "april", "may", "june",
               "july", "august", "september", "october", "november", "december"]
MONTH_NAMES = [m.upper() for m in MONTH_FILES]
DAYS_2026 = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

REGISTRY = [
    {
        "id": "piety-mosque",
        "name": "Piety Mosque",
        "address": "19 Greenbank Avenue, Plymouth PL4 8PS, United Kingdom",
        "lat": 50.374037,
        "lng": -4.127,
        "slug": "piety-mosque",
        "citySlug": "plymouth",
        "cityName": "Plymouth",
        "countryCode": "GB",
        "countryName": "United Kingdom",
        "timezone": "Europe/London",
        "isHidden": False,
        "website": "https://piety.org.uk/",
    },
    {
        "id": "masjid-darassalaam",
        "name": "Masjid Darassalaam",
        "address": "80-82 Alma Road, Peterborough PE1 3JB, United Kingdom",
        "lat": 52.587043,
        "lng": -0.24363,
        "slug": "masjid-darassalaam",
        "citySlug": "peterborough",
        "cityName": "Peterborough",
        "countryCode": "GB",
        "countryName": "United Kingdom",
        "timezone": "Europe/London",
        "isHidden": False,
        "website": "https://darassalaam.org.uk/",
    },
    {
        "id": "masjid-khadijah",
        "name": "Masjid Khadijah",
        "address": "311-313 Cromwell Road, Peterborough PE1 2HP, United Kingdom",
        "lat": 52.583449,
        "lng": -0.248062,
        "slug": "masjid-khadijah",
        "citySlug": "peterborough",
        "cityName": "Peterborough",
        "countryCode": "GB",
        "countryName": "United Kingdom",
        "timezone": "Europe/London",
        "isHidden": False,
        "website": "https://ukimpeterborough.org.uk/",
    },
]


def fetch(url: str, referer: str | None = None) -> str:
    headers = dict(UA)
    if referer:
        headers["Referer"] = referer
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=45) as resp:
        return resp.read().decode("utf-8", "replace")


def add_minutes(hhmm_s: str, delta_min: int) -> str:
    h, m = map(int, hhmm_s.split(":"))
    total = h * 60 + m + delta_min
    return f"{total // 60 % 24:02d}:{total % 60:02d}"


def apply_iqamah_token(token: str, adhan: str) -> str:
    token = token.strip()
    if token.startswith(("+", "-")):
        return add_minutes(adhan, int(token))
    return token  # absolute HH:MM published by the mosque


def write_month(city: str, slug: str, year: int, month: int,
                prayer: list[dict], iqamah: list[dict], jummah: str) -> Path:
    folder = OUT_BASE / city / slug
    if year != 2026:
        folder = folder / str(year)
    folder.mkdir(parents=True, exist_ok=True)
    doc = {"month": MONTH_NAMES[month - 1], "prayer_times": prayer,
           "iqamah_times": iqamah, "jummah_iqamah": jummah}
    path = folder / f"{MONTH_FILES[month - 1]}.json"
    path.write_text(json.dumps(doc, indent=2) + "\n")
    days = [r["date"] for r in prayer]
    print(f"  wrote {path.relative_to(ROOT)} days {days[0]}-{days[-1]} ({len(days)}) jummah={jummah}")
    return path


# --- 1. Piety (Mawaqit confData) -------------------------------------------

def extract_conf_array(html: str, key: str) -> list:
    m = re.search(rf'"{key}"\s*:\s*(\[)', html)
    if not m:
        raise RuntimeError(f"missing {key} in Mawaqit confData")
    start = m.end() - 1
    depth = 0
    for i, ch in enumerate(html[start:start + 600000]):
        if ch == "[":
            depth += 1
        elif ch == "]":
            depth -= 1
            if depth == 0:
                return json.loads(html[start:start + i + 1])
    raise RuntimeError(f"unclosed {key}")


def extract_piety() -> None:
    print("=== piety-mosque (Mawaqit widget confData, 2026) ===")
    url = ("https://mawaqit.net/en/w/piety-plymouth-pl4-8ps-united-kingdom"
           "?showOnly5PrayerTimes=0")
    html = fetch(url, referer="https://piety.org.uk/")
    calendar = extract_conf_array(html, "calendar")
    iqama_cal = extract_conf_array(html, "iqamaCalendar")
    m = re.search(r'"jumua"\s*:\s*"([^"]+)"', html)
    jumua = m.group(1) if m else ""
    m2 = re.search(r'"jumua2"\s*:\s*"([^"]+)"', html)
    if m2 and m2.group(1):
        jumua = f"{jumua} / {m2.group(1)}" if jumua else m2.group(1)
    if len(calendar) != 12:
        raise RuntimeError(f"Piety: expected 12 calendar months, got {len(calendar)}")
    for mi in range(12):
        month = calendar[mi]
        iq_month = iqama_cal[mi]
        prayer, iqamah = [], []
        for day_s in sorted(month.keys(), key=lambda x: int(x)):
            day = int(day_s)
            if day > DAYS_2026[mi]:
                print(f"  drop spurious {MONTH_FILES[mi]} day {day} (2026 has {DAYS_2026[mi]})")
                continue
            t = month[day_s]
            adhan = {"date": day, "fajr": t[0], "shurooq": t[1], "dhuhr": t[2],
                     "asr": t[3], "maghrib": t[4], "isha": t[5]}
            iq = iq_month[day_s]
            prayer.append(adhan)
            iqamah.append({"date_range": str(day),
                           "fajr": apply_iqamah_token(iq[0], adhan["fajr"]),
                           "dhuhr": apply_iqamah_token(iq[1], adhan["dhuhr"]),
                           "asr": apply_iqamah_token(iq[2], adhan["asr"]),
                           "maghrib": apply_iqamah_token(iq[3], adhan["maghrib"]),
                           "isha": apply_iqamah_token(iq[4], adhan["isha"])})
        write_month("plymouth", "piety-mosque", 2026, mi + 1, prayer, iqamah, jumua)


# --- 2. Masjid Darassalaam (official JSON via latest.json) ------------------

def extract_darassalaam() -> None:
    print("=== masjid-darassalaam (darassalaam.org.uk JSON) ===")
    base = "https://darassalaam.org.uk"
    latest = json.loads(fetch(f"{base}/data/latest.json", referer=f"{base}/prayer-times"))
    timings = json.loads(fetch(base + latest["timingsUrl"], referer=f"{base}/prayer-times"))
    config = json.loads(fetch(base + latest["configUrl"], referer=f"{base}/prayer-times"))
    jt = config["keyTimes"]["jummah"]
    jummah = jt["jamaat1"]
    if jt.get("jamaat2"):
        jummah = f"{jt['jamaat1']} / {jt['jamaat2']}"
    print(f"  manifest covers {latest.get('coversFrom')}..{latest.get('coversTo')} jummah={jummah}")
    for block in timings["months"]:
        year, month = map(int, block["month"].split("-"))
        prayer, iqamah = [], []
        for row in sorted(block["days"], key=lambda r: r["date"]):
            day = int(row["date"].split("-")[2])
            prayer.append({"date": day, "fajr": row["fajr"]["begins"],
                           "shurooq": row["sunrise"], "dhuhr": row["zuhr"]["begins"],
                           "asr": row["asr"]["begins"], "maghrib": row["maghrib"]["begins"],
                           "isha": row["isha"]["begins"]})
            iqamah.append({"date_range": str(day), "fajr": row["fajr"]["jamaat"],
                           "dhuhr": row["zuhr"]["jamaat"], "asr": row["asr"]["jamaat"],
                           "maghrib": row["maghrib"]["jamaat"], "isha": row["isha"]["jamaat"]})
        write_month("peterborough", "masjid-darassalaam", year, month, prayer, iqamah, jummah)


# --- 3. Masjid Khadijah (MasjidBox widget) ----------------------------------

def normalize_jummah(hhmm_s: str) -> str:
    hour, minute = map(int, hhmm_s.split(":"))
    if hour == 0:
        return f"12:{minute:02d}"
    if 1 <= hour <= 6:
        return f"{hour + 12:02d}:{minute:02d}"
    return f"{hour:02d}:{minute:02d}"


def extract_khadijah() -> None:
    print("=== masjid-khadijah (MasjidBox widget rolling window) ===")
    url = "https://masjidbox.com/w/_VrTPeBJloa2wIQ8oLAg9?i=0&v=0.1.2-beta.2"
    html = fetch(url, referer="https://ukimpeterborough.org.uk/prayer-times/")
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
    days: dict[tuple[int, int, int], dict] = {}
    for m in pattern.finditer(html):
        y, mo, d = map(int, m.group(2).split("-"))
        days[(y, mo, d)] = {
            "fajr": m.group(1).split("T")[1], "shurooq": m.group(3).split("T")[1],
            "dhuhr": m.group(4).split("T")[1], "asr": m.group(5).split("T")[1],
            "maghrib": m.group(6).split("T")[1], "isha": m.group(7).split("T")[1],
            "iq_fajr": m.group(8).split("T")[1], "iq_dhuhr": m.group(9).split("T")[1],
            "iq_asr": m.group(10).split("T")[1], "iq_maghrib": m.group(11).split("T")[1],
            "iq_isha": m.group(12).split("T")[1],
        }
    if not days:
        raise RuntimeError("Khadijah: no timetable parsed from MasjidBox widget")
    jummah = ""
    for date_iso, arr_raw in re.findall(
        r'date:"(\d{4}-\d{2}-\d{2})T00:00:00Z".{0,800}?iqamah:\$R\[\d+\]=\{.{0,400}?'
        r"jumuah:\$R\[\d+\]=(\[[^\]]+\])", html, re.S):
        y, mo, d = map(int, date_iso.split("-"))
        if (y, mo, d) not in days:
            continue
        normalized = []
        for t in re.findall(r"T(\d{2}:\d{2}):00Z", arr_raw):
            nt = normalize_jummah(t)
            if nt not in normalized:
                normalized.append(nt)
        if normalized:
            jummah = " / ".join(normalized)
            break
    if not jummah:
        for (y, mo, d), row in sorted(days.items()):
            if date(y, mo, d).weekday() == 4:
                jummah = row["iq_dhuhr"]
                break
    if not jummah:
        jummah = next(iter(days.values()))["iq_dhuhr"]
    by_ym: dict[tuple[int, int], list[tuple[int, dict]]] = {}
    for (y, mo, d), row in days.items():
        by_ym.setdefault((y, mo), []).append((d, row))
    for (y, mo), rows in sorted(by_ym.items()):
        rows = sorted(rows)
        prayer = [{"date": d, "fajr": r["fajr"], "shurooq": r["shurooq"], "dhuhr": r["dhuhr"],
                   "asr": r["asr"], "maghrib": r["maghrib"], "isha": r["isha"]} for d, r in rows]
        iqamah = [{"date_range": str(d), "fajr": r["iq_fajr"], "dhuhr": r["iq_dhuhr"],
                   "asr": r["iq_asr"], "maghrib": r["iq_maghrib"], "isha": r["iq_isha"]}
                  for d, r in rows]
        write_month("peterborough", "masjid-khadijah", y, mo, prayer, iqamah, jummah)


def validate() -> int:
    """Validate every written file; return number of problems."""
    problems = 0
    time_re = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")
    checks = [("plymouth", "piety-mosque"), ("peterborough", "masjid-darassalaam"),
              ("peterborough", "masjid-khadijah")]
    for city, slug in checks:
        base = OUT_BASE / city / slug
        files = sorted(base.rglob("*.json"))
        print(f"validate {city}/{slug}: {len(files)} files")
        for path in files:
            rel = path.relative_to(ROOT)
            year = 2027 if path.parent.name == "2027" else 2026
            month = MONTH_FILES.index(path.stem) + 1
            doc = json.loads(path.read_text())
            errs = []
            if doc.get("month") != MONTH_NAMES[month - 1]:
                errs.append(f"month field {doc.get('month')} != {MONTH_NAMES[month-1]}")
            days = [r["date"] for r in doc["prayer_times"]]
            start = date(year, month, 1)
            end = date(year + (month == 12), month % 12 + 1, 1) - timedelta(days=1)
            expected = list(range(days[0], days[0] + len(days))) if days else []
            if days != expected or not days or days[0] < 1 or days[-1] > end.day:
                errs.append(f"days not sequential/in-range: {days[:3]}..{days[-3:] if days else []}")
            if len(set(days)) != len(days):
                errs.append("duplicate prayer days")
            iq_days = [int(r["date_range"]) for r in doc["iqamah_times"]]
            if iq_days != days:
                errs.append(f"iqamah days {iq_days[:3]}.. != prayer days {days[:3]}..")
            seen = {}
            prev_key = None
            for r in doc["prayer_times"]:
                vals = [r[k] for k in ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha")]
                if not all(time_re.match(v) for v in vals):
                    errs.append(f"day {r['date']}: non-HH:MM {vals}")
                elif not (vals[0] < vals[1] < vals[2] < vals[3] < vals[4] < vals[5]):
                    errs.append(f"day {r['date']}: ordering {vals}")
                if not ("10:00" <= r["dhuhr"] <= "15:00"):
                    errs.append(f"day {r['date']}: dhuhr {r['dhuhr']} outside 10:00-15:00")
                key = tuple(vals)
                if key in seen and key != prev_key:
                    errs.append(f"day {r['date']}: adhan row identical to day {seen[key]} (non-consecutive)")
                elif key == prev_key:
                    # Consecutive identical rows occur verbatim in the Mawaqit
                    # solstice plateau (capped Fajr/Isha, minute rounding).
                    # Repo precedent: preston-city-mosque/june.json (Mawaqit).
                    print(f"    WARNING {rel}: day {r['date']} adhan identical to previous day (source plateau)")
                seen.setdefault(key, r['date'])
                prev_key = key
            for r in doc["iqamah_times"]:
                vals = [r[k] for k in ("fajr", "dhuhr", "asr", "maghrib", "isha")]
                if not all(time_re.match(v) for v in vals):
                    errs.append(f"iqamah {r['date_range']}: non-HH:MM {vals}")
            if not doc.get("jummah_iqamah"):
                errs.append("missing jummah_iqamah")
            first = doc["prayer_times"][0] if doc["prayer_times"] else {}
            print(f"  {rel}: {doc.get('month')} days={len(days)} "
                  f"({days[0] if days else '-'}-{days[-1] if days else '-'}) jummah={doc.get('jummah_iqamah')!r} "
                  f"day{days[0] if days else '-'}={first}")
            for e in errs:
                print(f"    ERROR {rel}: {e}")
                problems += 1
    print(f"VALIDATION: {problems} problem(s)")
    return problems


def main() -> None:
    extract_piety()
    extract_darassalaam()
    extract_khadijah()
    TMP_OUT.mkdir(parents=True, exist_ok=True)
    reg_path = TMP_OUT / "registry.json"
    reg_path.write_text(json.dumps(REGISTRY, indent=2) + "\n")
    print(f"wrote {reg_path.relative_to(ROOT)} ({len(REGISTRY)} entries)")
    raise SystemExit(1 if validate() else 0)


if __name__ == "__main__":
    main()
