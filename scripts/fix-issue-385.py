#!/usr/bin/env python3
"""Fix audited prayer mismatches from issue #385 (2026-12-19).

Sources verified before write:
  - MasjidBox site widgets (landing API is 410 Gone); parse SSR timetable
  - AthanPlus monthly widgets for Abu-Bakr (xwLVXMdJ) and Adam CC (0kAklzdq)
  - Didsbury Dec PDF (Dec 26 Dhuhr/Isha Prayer columns / ditto)
  - Al Furqan December image (M/RIB under JAMAA'S TIME)
  - Batley/Dewsbury feeds already refreshed for jame-masjid, darul-ilm, ilahi-masjid

No astronomical calculation. MasjidBox days are merged into existing months
(partial Dec for Faizan Derby / Taybah is extended, not wiped).
"""
from __future__ import annotations

import json
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
UA = {"User-Agent": "sheffield-masjids/1.0", "Accept": "text/html"}
MONTH = "december"

# Reuse widget parser helpers from the prior MasjidBox fix script.
import importlib.util

_spec = importlib.util.spec_from_file_location(
    "fix376", ROOT / "scripts" / "fix-issue-376.py"
)
_fix376 = importlib.util.module_from_spec(_spec)
assert _spec.loader is not None
_spec.loader.exec_module(_fix376)

parse_widget = _fix376.parse_widget
load_month = _fix376.load_month
save_month = _fix376.save_month
ensure_daily_iqamah = _fix376.ensure_daily_iqamah
ensure_prayer_row = _fix376.ensure_prayer_row
set_field = _fix376.set_field
get_iqamah_row = _fix376.get_iqamah_row

WIDGETS: dict[str, tuple[str, str, str]] = {
    "aisha-mosque-and-islamic-centre": (
        "walsall",
        "dWCUvPqdYySi7Xe7bkszV",
        "https://www.aishamosque.org",
    ),
    "bishopbriggs-islamic-community-centre": (
        "glasgow",
        "CDIGoE28-UNnJ6rrpj09f",
        "https://bishopbriggsicc.org.uk/",
    ),
    "daar-hadeeth-masjid": (
        "london",
        "s6cOczHPCKu4Wup8JSqCG",
        "https://daarhadeeth.com",
    ),
    "faizan-e-madinah-derby": (
        "derby",
        "zkXUrXojszEfoq1FiPoz5",
        "https://faizanemadinaderby.co.uk",
    ),
    "fatima-community-centre": (
        "sheffield",
        "HPdVHtEGzR4rSCOX7ywiO",
        "https://fatimacentre.org.uk",
    ),
    "masjid-as-sahabah": (
        "london",
        "qr5YbXShClECg8qrrg9sa",
        "https://masjidsahabah.org/",
    ),
    "masjid-ibrahim": (
        "slough",
        "Lfb5XVKR0Zddo8f8v6FyK",
        "http://www.masjidibrahimslough.com",
    ),
    "sheffield-grand-mosque": (
        "sheffield",
        "l1g5FF8RiE8IN5A584a8m",
        "https://sheffieldgrandmosque.co.uk",
    ),
    "taybah-masjid": (
        "nottingham",
        "uE9lGWaGPZaRvWfz1EkLd",
        "https://www.taybahmasjid.co.uk",
    ),
    "ukim-madina-masjid-newbold": (
        "rochdale",
        "PWBLrueLA4SvrYgZZ_B5q",
        "https://www.madina-masjid.com",
    ),
}


def apply_widget_days(
    slug: str,
    city: str,
    days: dict[int, dict],
    jummah: str,
) -> list[str]:
    path, month = load_month(city, slug, MONTH)
    changes: list[str] = []

    for day, row in sorted(days.items()):
        label_adhan = f"{slug} 2026-12-{day:02d} adhan (site widget)"
        label_iq = f"{slug} 2026-12-{day:02d} iqamah (site widget)"
        prayer = ensure_prayer_row(month, day)
        for field in ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"):
            set_field(prayer, field, row[field], label_adhan, changes)
        iq = ensure_daily_iqamah(month, day)
        set_field(iq, "fajr", row["iq_fajr"], label_iq, changes)
        set_field(iq, "dhuhr", row["iq_dhuhr"], label_iq, changes)
        set_field(iq, "asr", row["iq_asr"], label_iq, changes)
        set_field(iq, "maghrib", row["iq_maghrib"], label_iq, changes)
        set_field(iq, "isha", row["iq_isha"], label_iq, changes)

    if jummah and month.get("jummah_iqamah") != jummah:
        changes.append(
            f"{slug} december jummah {month.get('jummah_iqamah')} -> {jummah}"
        )
        month["jummah_iqamah"] = jummah

    if changes:
        save_month(path, month)
    return changes


def normalize_time(value: str, prayer: str) -> str:
    value = value.strip().upper().replace("SUNSET", "").strip()
    if not value:
        return ""
    match = re.match(r"(\d{1,2}):(\d{2})\s*(AM|PM)?", value)
    if not match:
        return ""
    hour = int(match.group(1))
    minute = match.group(2)
    meridiem = match.group(3)
    if meridiem:
        if meridiem == "PM" and hour != 12:
            hour += 12
        if meridiem == "AM" and hour == 12:
            hour = 0
    elif prayer == "dhuhr" and hour < 10:
        hour += 12
    elif prayer in {"asr", "maghrib", "isha"} and hour < 12:
        hour += 12
    elif prayer == "fajr" and hour == 12:
        hour = 0
    return f"{hour:02d}:{minute}"


def fetch_athanplus(masjid_id: str, year: int, month: int) -> str:
    url = (
        "https://timing.athanplus.com/masjid/widgets/monthly"
        f"?theme=1&masjid_id={masjid_id}&date={year}-{month:02d}-01"
    )
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as resp:
        return resp.read().decode("utf-8", errors="replace")


def parse_athanplus_month(html: str) -> tuple[dict[int, dict], dict[int, dict], str]:
    from bs4 import BeautifulSoup

    soup = BeautifulSoup(html, "html.parser")
    prayer_rows: dict[int, dict] = {}
    for tr in soup.find_all("tr"):
        cells = [td.get_text(" ", strip=True) for td in tr.find_all("td")]
        if len(cells) != 9 or not cells[0].isdigit():
            continue
        day = int(cells[0])
        prayer_rows[day] = {
            "fajr": normalize_time(cells[3], "fajr"),
            "shurooq": normalize_time(cells[4], "shurooq"),
            "dhuhr": normalize_time(cells[5], "dhuhr"),
            "asr": normalize_time(cells[6], "asr"),
            "maghrib": normalize_time(cells[7], "maghrib"),
            "isha": normalize_time(cells[8], "isha"),
            "weekday": cells[2],
        }

    sparse: dict[int, dict] = {}
    in_iqamah = False
    for tr in soup.find_all("tr"):
        cells = [td.get_text(" ", strip=True) for td in tr.find_all("td")]
        if not cells:
            continue
        header = " ".join(cells)
        if "IQAMAH" in header.upper() and "TIMING" in header.upper():
            in_iqamah = True
            continue
        if not in_iqamah:
            continue
        if cells[0] in {"DATE", "FAJR", "DHUHR"}:
            continue
        if "JUMU" in cells[0].upper():
            break
        match = re.match(r"[A-Z]{3},\s*(\d{1,2})$", cells[0])
        if not match or len(cells) < 6:
            continue
        day = int(match.group(1))
        maghrib_raw = cells[4].strip()
        sparse[day] = {
            "fajr": normalize_time(cells[1], "fajr"),
            "dhuhr": normalize_time(cells[2], "dhuhr"),
            "asr": normalize_time(cells[3], "asr"),
            "maghrib_sunset": maghrib_raw.upper() == "SUNSET" or not maghrib_raw,
            "maghrib": normalize_time(maghrib_raw, "maghrib") if maghrib_raw.upper() != "SUNSET" else "",
            "isha": normalize_time(cells[5], "isha"),
        }

    days = sorted(prayer_rows)
    schedule_days = sorted(sparse)
    expanded: dict[int, dict] = {}
    cursor = 0
    for day in days:
        while cursor + 1 < len(schedule_days) and schedule_days[cursor + 1] <= day:
            cursor += 1
        if not schedule_days:
            continue
        anchor = sparse[schedule_days[cursor]]
        prayer = prayer_rows[day]
        expanded[day] = {
            "fajr": anchor["fajr"] or prayer["fajr"],
            "dhuhr": anchor["dhuhr"] or prayer["dhuhr"],
            "asr": anchor["asr"] or prayer["asr"],
            "maghrib": (
                prayer["maghrib"]
                if anchor["maghrib_sunset"]
                else (anchor["maghrib"] or prayer["maghrib"])
            ),
            "isha": anchor["isha"] or prayer["isha"],
        }

    jummah = ""
    jumuah_cell = soup.find("td", class_="jumuah")
    if jumuah_cell:
        jummah = normalize_time(jumuah_cell.get_text(" ", strip=True), "dhuhr")
    if not jummah:
        match = re.search(r"JUMU'AH\s+(\d{1,2}:\d{2}\s*[AP]M)", html, re.I)
        if match:
            jummah = normalize_time(match.group(1), "dhuhr")

    return prayer_rows, expanded, jummah


def patch_athanplus(
    country: str,
    city: str,
    slug: str,
    masjid_id: str,
    maghrib_overrides: dict[int, str] | None = None,
) -> list[str]:
    html = fetch_athanplus(masjid_id, 2026, 12)
    prayer_rows, iqamah_rows, jummah = parse_athanplus_month(html)
    path = ROOT / "public/data/mosques" / country / city / slug / f"{MONTH}.json"
    month = json.loads(path.read_text())
    changes: list[str] = []
    overrides = maghrib_overrides or {}

    for day, prayer in sorted(prayer_rows.items()):
        label = f"{slug} 2026-12-{day:02d} adhan (AthanPlus)"
        row = ensure_prayer_row(month, day)
        for field in ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"):
            set_field(row, field, prayer[field], label, changes)
        iq = ensure_daily_iqamah(month, day)
        src = iqamah_rows.get(day, {})
        label_iq = f"{slug} 2026-12-{day:02d} iqamah (AthanPlus)"
        set_field(iq, "fajr", src.get("fajr", prayer["fajr"]), label_iq, changes)
        set_field(iq, "dhuhr", src.get("dhuhr", prayer["dhuhr"]), label_iq, changes)
        set_field(iq, "asr", src.get("asr", prayer["asr"]), label_iq, changes)
        maghrib = overrides.get(day, src.get("maghrib", prayer["maghrib"]))
        set_field(iq, "maghrib", maghrib, label_iq, changes)
        set_field(iq, "isha", src.get("isha", prayer["isha"]), label_iq, changes)

    if jummah and month.get("jummah_iqamah") != jummah:
        changes.append(f"{slug} december jummah {month.get('jummah_iqamah')} -> {jummah}")
        month["jummah_iqamah"] = jummah

    if changes:
        save_month(path, month)
    return changes


def patch_didsbury() -> list[str]:
    """Dec 26: Prayer columns Dhuhr 13:20 and Isha 18:30 (Sat block like Dec 19)."""
    path, month = load_month("manchester", "didsbury-mosque", MONTH)
    changes: list[str] = []
    iq = ensure_daily_iqamah(month, 26)
    set_field(iq, "dhuhr", "13:20", "didsbury-mosque 2026-12-26 iqamah (PDF)", changes)
    set_field(iq, "isha", "18:30", "didsbury-mosque 2026-12-26 iqamah (PDF)", changes)
    if changes:
        save_month(path, month)
    return changes


def patch_alfurqan() -> list[str]:
    """Maghrib iqamah under JAMAA'S TIME from Dec image (issue #385)."""
    path, month = load_month("manchester", "alfurqan-islamic-centre", MONTH)
    changes: list[str] = []
    maghrib = {
        19: "15:53",
        20: "15:54",
        21: "15:54",
        22: "15:55",
        23: "15:56",
        24: "15:56",
        25: "15:57",
        26: "15:58",
    }
    for day, value in maghrib.items():
        iq = ensure_daily_iqamah(month, day)
        set_field(
            iq,
            "maghrib",
            value,
            f"alfurqan-islamic-centre 2026-12-{day:02d} iqamah (Dec image)",
            changes,
        )
    if changes:
        save_month(path, month)
    return changes


def main() -> None:
    all_changes: list[str] = []

    for slug, (city, key, referer) in WIDGETS.items():
        print(f"== {slug}")
        days, jummah = parse_widget(key, referer)
        assert 26 in days, (slug, sorted(days))
        print(f"  widget days={sorted(days)} jummah={jummah!r}")
        changes = apply_widget_days(slug, city, days, jummah)
        if not changes:
            print("  (no changes)")
        for c in changes:
            print(f"  {c}")
        all_changes.extend(changes)

    # AthanPlus: widget Maghrib column is "Sunset" (= adhan). Issue #385 also
    # lists distinct Maghrib iqamah clocks for Dec 19-26; apply those audited
    # values on top of the monthly widget anchors for Fajr/Isha/etc.
    print("== abu-bakr-islamic-center-of-washington")
    changes = patch_athanplus(
        "us",
        "tukwila",
        "abu-bakr-islamic-center-of-washington",
        "xwLVXMdJ",
        maghrib_overrides={
            19: "16:25",
            20: "16:30",
            21: "16:30",
            22: "16:30",
            23: "16:30",
            24: "16:30",
            25: "16:30",
            26: "16:30",
        },
    )
    for c in changes:
        print(f"  {c}")
    all_changes.extend(changes)

    print("== adam-community-center")
    changes = patch_athanplus(
        "us",
        "troy",
        "adam-community-center",
        "0kAklzdq",
        maghrib_overrides={
            19: "17:11",
            20: "17:12",
            21: "17:12",
            22: "17:13",
            23: "17:13",
            24: "17:14",
            25: "17:15",
            26: "17:15",
        },
    )
    for c in changes:
        print(f"  {c}")
    all_changes.extend(changes)

    print("== didsbury-mosque")
    changes = patch_didsbury()
    for c in changes or ["(no changes)"]:
        print(f"  {c}")
    all_changes.extend(changes)

    print("== alfurqan-islamic-centre")
    changes = patch_alfurqan()
    for c in changes or ["(no changes)"]:
        print(f"  {c}")
    all_changes.extend(changes)

    print(f"TOTAL {len(all_changes)} field changes")


if __name__ == "__main__":
    main()
