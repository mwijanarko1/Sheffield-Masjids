#!/usr/bin/env python3
"""Fix audited prayer mismatches from issues #397 and #398 (2026-12-21).

Sources verified before write (no astronomical calculation):
  #397
  - Wybourn homepage prayer cards (live Dec 21)
  - Madni Nottingham: Asr iqamah 14:30 from issue #397 live Mawaqit calendar read
    (page HTML no longer embeds iqamaCalendar; Cloudflare-gated)
  - Baitul Mukarram Firestore prayertimes/times (live Dec 21 iqamah)

  #398
  - MasjidBox site widgets (rolling Dec 21-29 window) for Aisha, Bishopbriggs,
    Daar Al-Hadeeth, Faizan Derby, Fatima, As-Sahabah, Ibrahim, SGM, Taybah, UKIM
  - AthanPlus monthly widgets for Al-Azhar and Al-Huda Katy (full December)
  - Ashton Central homepage Isha iqamah card (19:00 on Dec 21; sticky week)
  - Goldington HTML monthly table (?year=2026&month=12)
  - Batley/Dewsbury Salaah Times feeds (Madina Batley, Taqwa, Uthman)
  - MosquePrayerApp TV JSON (Firth Park, Quba)
  - Al-Manar Dec PDF (vision): Fajr iqamah 07:15 from Dec 25; Isha iqamah
    banner fixed 19:00
  - Al Furqan Dec image (vision/audit): Maghrib jamaat = begin 15:59 on Dec 28
  - Didsbury Dec PDF Latestv2 (vision): Dhuhr prayer 13:20 (ditto) on Dec 28
  - SWIC Dec image (vision): iqamah = Athan +10 except Maghrib/Isha
    → Dhuhr 12:40, Asr 14:30
"""
from __future__ import annotations

import json
import re
import urllib.request
from datetime import datetime
from pathlib import Path

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
UA = {
    "User-Agent": "sheffield-masjids/1.0",
    "Accept": "text/html,application/json",
}
MONTH = "december"


def fetch(url: str, headers: dict | None = None) -> bytes:
    req = urllib.request.Request(url, headers=headers or UA)
    return urllib.request.urlopen(req, timeout=45).read()


def load_month(*parts: str) -> tuple[Path, dict]:
    path = ROOT.joinpath("public/data/mosques", *parts, f"{MONTH}.json")
    return path, json.loads(path.read_text())


def save_month(path: Path, data: dict) -> None:
    path.write_text(json.dumps(data, indent=2) + "\n")


def get_iqamah_row(month: dict, day: int) -> dict | None:
    for row in month.get("iqamah_times") or []:
        dr = str(row.get("date_range", ""))
        if "-" in dr:
            a, b = map(int, dr.split("-", 1))
            if a <= day <= b:
                return row
        elif dr == str(day):
            return row
    return None


def get_prayer_row(month: dict, day: int) -> dict | None:
    return next((p for p in month.get("prayer_times") or [] if p["date"] == day), None)


def set_field(row: dict, field: str, new: str, label: str, changes: list[str]) -> bool:
    old = row.get(field)
    if old == new:
        return False
    row[field] = new
    changes.append(f"{label} {field} {old} -> {new}")
    return True


def ensure_daily_iqamah(month: dict, day: int) -> dict:
    rows = month.setdefault("iqamah_times", [])
    for idx, row in enumerate(list(rows)):
        dr = str(row.get("date_range", ""))
        if dr == str(day):
            return row
        if "-" not in dr:
            continue
        a, b = map(int, dr.split("-", 1))
        if not (a <= day <= b):
            continue
        template = {k: v for k, v in row.items() if k != "date_range"}
        replacement: list[dict] = []
        if a < day:
            left = dict(template)
            left["date_range"] = str(a) if a == day - 1 else f"{a}-{day - 1}"
            replacement.append(left)
        target = dict(template)
        target["date_range"] = str(day)
        replacement.append(target)
        if day < b:
            right = dict(template)
            right["date_range"] = str(b) if day + 1 == b else f"{day + 1}-{b}"
            replacement.append(right)
        rows[idx : idx + 1] = replacement
        month["iqamah_times"] = sorted(
            rows,
            key=lambda r: int(str(r["date_range"]).split("-", 1)[0]),
        )
        return target
    target = {
        "date_range": str(day),
        "fajr": "",
        "dhuhr": "",
        "asr": "",
        "maghrib": "",
        "isha": "",
    }
    rows.append(target)
    month["iqamah_times"] = sorted(
        rows,
        key=lambda r: int(str(r["date_range"]).split("-", 1)[0]),
    )
    return target


def ensure_prayer_row(month: dict, day: int) -> dict:
    existing = get_prayer_row(month, day)
    if existing is not None:
        return existing
    row = {
        "date": day,
        "fajr": "",
        "shurooq": "",
        "dhuhr": "",
        "asr": "",
        "maghrib": "",
        "isha": "",
    }
    month.setdefault("prayer_times", []).append(row)
    month["prayer_times"] = sorted(month["prayer_times"], key=lambda r: r["date"])
    return row


def hhmm(value: str | None) -> str:
    if not value:
        return ""
    m = re.match(r"(\d{1,2}):(\d{2})", str(value).strip())
    if not m:
        return ""
    return f"{int(m.group(1)):02d}:{m.group(2)}"


def normalize_time(value: str, prayer: str) -> str:
    value = value.replace("\n", " ").strip().upper()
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
    elif prayer in {"asr", "maghrib", "isha"} and hour < 12:
        hour += 12
    elif prayer == "dhuhr" and hour < 10:
        hour += 12
    elif prayer == "fajr" and hour == 12:
        hour = 0
    return f"{hour:02d}:{minute}"


def parse_athanplus_combined(html: str) -> dict[int, dict[str, str]]:
    soup = BeautifulSoup(html, "html.parser")
    out: dict[int, dict[str, str]] = {}
    for tr in soup.find_all("tr"):
        cells = [td.get_text(" ", strip=True) for td in tr.find_all("td")]
        if len(cells) < 8:
            continue
        m = re.match(r"(\d{1,2}),\s*[A-Z]{3}", cells[0])
        if not m:
            continue
        day = int(m.group(1))

        def split_pair(val: str, prayer: str) -> tuple[str, str]:
            parts = [p.strip() for p in re.split(r"\|\s*", val) if p.strip()]
            if not parts:
                return "", ""
            begin = normalize_time(parts[0], prayer)
            iqamah = normalize_time(parts[1], prayer) if len(parts) > 1 else ""
            return begin, iqamah

        fajr, fajr_iq = split_pair(cells[2], "fajr")
        shurooq, _ = split_pair(cells[3], "shurooq")
        dhuhr, dhuhr_iq = split_pair(cells[4], "dhuhr")
        asr, asr_iq = split_pair(cells[5], "asr")
        maghrib, maghrib_iq = split_pair(cells[6], "maghrib")
        isha, isha_iq = split_pair(cells[7], "isha")
        out[day] = {
            "fajr": fajr,
            "shurooq": shurooq,
            "dhuhr": dhuhr,
            "asr": asr,
            "maghrib": maghrib,
            "isha": isha,
            "fajr_iq": fajr_iq,
            "dhuhr_iq": dhuhr_iq,
            "asr_iq": asr_iq,
            "maghrib_iq": maghrib_iq,
            "isha_iq": isha_iq,
        }
    return out


def fetch_site_widget_timetable(widget_key: str, referer: str) -> dict[int, dict]:
    url = f"https://masjidbox.com/w/{widget_key}?i=0&v=0.1.2-beta.2"
    html = fetch(url, headers={**UA, "Referer": referer, "Accept": "text/html"}).decode(
        "utf-8", "replace"
    )
    days: dict[int, dict] = {}
    pattern = re.compile(
        r'fajr:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'date:"(2026-12-\d{2})T00:00:00Z",'
        r'sunrise:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'dhuhr:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'asr:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'maghrib:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'isha:"(2026-12-\d{2}T\d{2}:\d{2}):00Z"'
        r".{0,500}?"
        r"iqamah:\$R\[\d+\]=\{"
        r'fajr:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'dhuhr:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'asr:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'maghrib:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'isha:"(2026-12-\d{2}T\d{2}:\d{2}):00Z"',
        re.S,
    )

    def wall(token: str) -> str:
        return token.split("T", 1)[1]

    for m in pattern.finditer(html):
        day = int(m.group(2).split("-")[2])
        days[day] = {
            "fajr": wall(m.group(1)),
            "shurooq": wall(m.group(3)),
            "dhuhr": wall(m.group(4)),
            "asr": wall(m.group(5)),
            "maghrib": wall(m.group(6)),
            "isha": wall(m.group(7)),
            "iq_fajr": wall(m.group(8)),
            "iq_dhuhr": wall(m.group(9)),
            "iq_asr": wall(m.group(10)),
            "iq_maghrib": wall(m.group(11)),
            "iq_isha": wall(m.group(12)),
        }
    if not days:
        raise RuntimeError(f"No timetable parsed from widget {widget_key}")
    return days


def patch_widget_days(
    *parts: str,
    widget: str,
    referer: str,
    days: list[int] | None = None,
    fields: str = "both",
) -> list[str]:
    live = fetch_site_widget_timetable(widget, referer)
    path, month = load_month(*parts)
    changes: list[str] = []
    slug = parts[-1]
    target_days = days or sorted(live)
    for day in target_days:
        if day not in live:
            continue
        row = live[day]
        if fields in {"both", "adhan"}:
            prayer = ensure_prayer_row(month, day)
            label = f"{slug} 2026-12-{day:02d} adhan (MasjidBox widget)"
            for field in ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"):
                set_field(prayer, field, row[field], label, changes)
        if fields in {"both", "iqamah"}:
            iq = ensure_daily_iqamah(month, day)
            label = f"{slug} 2026-12-{day:02d} iqamah (MasjidBox widget)"
            set_field(iq, "fajr", row["iq_fajr"], label, changes)
            set_field(iq, "dhuhr", row["iq_dhuhr"], label, changes)
            set_field(iq, "asr", row["iq_asr"], label, changes)
            set_field(iq, "maghrib", row["iq_maghrib"], label, changes)
            set_field(iq, "isha", row["iq_isha"], label, changes)
    if changes:
        save_month(path, month)
    return changes


def patch_athanplus(*parts: str, masjid_id: str) -> list[str]:
    html = fetch(
        "https://timing.athanplus.com/masjid/widgets/monthly"
        f"?masjid_id={masjid_id}&date=2026-12-01"
    ).decode("utf-8", errors="replace")
    live = parse_athanplus_combined(html)
    assert 21 in live and 28 in live, sorted(live)
    path, month = load_month(*parts)
    changes: list[str] = []
    slug = parts[-1]
    for day, row in sorted(live.items()):
        prayer = ensure_prayer_row(month, day)
        label = f"{slug} 2026-12-{day:02d} adhan (AthanPlus)"
        for field in ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"):
            if row[field]:
                set_field(prayer, field, row[field], label, changes)
        iq = ensure_daily_iqamah(month, day)
        label_iq = f"{slug} 2026-12-{day:02d} iqamah (AthanPlus)"
        set_field(iq, "fajr", row["fajr_iq"] or row["fajr"], label_iq, changes)
        set_field(iq, "dhuhr", row["dhuhr_iq"] or row["dhuhr"], label_iq, changes)
        set_field(iq, "asr", row["asr_iq"] or row["asr"], label_iq, changes)
        set_field(iq, "maghrib", row["maghrib_iq"] or row["maghrib"], label_iq, changes)
        set_field(iq, "isha", row["isha_iq"] or row["isha"], label_iq, changes)
    if changes:
        save_month(path, month)
    return changes


def patch_wybourn() -> list[str]:
    html = fetch("https://wybournislamiccentre.org/").decode("utf-8", "replace")
    live = {
        name: (
            datetime.strptime(begins.strip(), "%I:%M %p").strftime("%H:%M"),
            datetime.strptime(iqamah.strip(), "%I:%M %p").strftime("%H:%M"),
        )
        for name, begins, iqamah in re.findall(
            r'<h4 class="mb-0">([^<]+)</h4>\s*'
            r'<p class="mb-0">Begins:\s*([^<]+)</p>\s*'
            r'<p class="mb-0">Iqamah:\s*([^<]+)</p>',
            html,
        )
    }
    fajr_adhan, fajr_iqamah = live["Fajr"]
    dhuhr_adhan, dhuhr_iqamah = live["Zuhr"]
    asr_adhan, asr_iqamah = live["Asr"]
    maghrib_adhan, maghrib_iqamah = live["Magrib"]
    isha_adhan, isha_iqamah = live["Isha"]
    assert dhuhr_adhan == "12:04", live
    assert dhuhr_iqamah == "12:45", live
    assert maghrib_iqamah == "15:57", live
    assert isha_iqamah == "18:45", live

    path, month = load_month("gb", "sheffield", "wybourn-islamic-centre")
    changes: list[str] = []
    day = 21
    prayer = get_prayer_row(month, day)
    assert prayer is not None
    label = "wybourn-islamic-centre 2026-12-21 adhan (homepage)"
    set_field(prayer, "fajr", fajr_adhan, label, changes)
    set_field(prayer, "dhuhr", dhuhr_adhan, label, changes)
    set_field(prayer, "asr", asr_adhan, label, changes)
    set_field(prayer, "maghrib", maghrib_adhan, label, changes)
    set_field(prayer, "isha", isha_adhan, label, changes)
    iq = ensure_daily_iqamah(month, day)
    label = "wybourn-islamic-centre 2026-12-21 iqamah (homepage)"
    set_field(iq, "fajr", fajr_iqamah, label, changes)
    set_field(iq, "dhuhr", dhuhr_iqamah, label, changes)
    set_field(iq, "asr", asr_iqamah, label, changes)
    set_field(iq, "maghrib", maghrib_iqamah, label, changes)
    set_field(iq, "isha", isha_iqamah, label, changes)
    if changes:
        save_month(path, month)
    return changes


def patch_madni_nottingham() -> list[str]:
    """Asr iqamah only — Mawaqit calendar HTML is currently Cloudflare-gated."""
    path, month = load_month("gb", "nottingham", "madni-masjid")
    changes: list[str] = []
    iq = ensure_daily_iqamah(month, 21)
    set_field(
        iq,
        "asr",
        "14:30",
        "madni-masjid 2026-12-21 iqamah (issue #397 live Mawaqit)",
        changes,
    )
    if changes:
        save_month(path, month)
    return changes


def patch_baitul() -> list[str]:
    raw = fetch(
        "https://firestore.googleapis.com/v1/projects/jellylabsprojects/"
        "databases/baitulmukarram/documents/prayertimes/times"
    )
    doc = json.loads(raw)
    fields = {k: v.get("stringValue", "") for k, v in doc["fields"].items()}
    assert fields["dhuhr"] == "12:09", fields
    assert fields["isha_Iqamah"] == "18:45", fields
    path, month = load_month("gb", "sheffield", "baitul-mukarram-sheffield")
    changes: list[str] = []
    day = 21
    iq = ensure_daily_iqamah(month, day)
    label = "baitul-mukarram-sheffield 2026-12-21 iqamah (Firestore)"
    set_field(iq, "fajr", hhmm(fields["fajr_Iqamah"]), label, changes)
    set_field(iq, "dhuhr", hhmm(fields["dhuhr_Iqamah"]), label, changes)
    set_field(iq, "asr", hhmm(fields["asr_Iqamah"]), label, changes)
    set_field(iq, "maghrib", hhmm(fields["maghrib_Iqamah"]), label, changes)
    set_field(iq, "isha", hhmm(fields["isha_Iqamah"]), label, changes)
    if month.get("jummah_iqamah") != "12:45 / 13:30":
        old = month.get("jummah_iqamah")
        month["jummah_iqamah"] = "12:45 / 13:30"
        changes.append(f"baitul-mukarram-sheffield jummah {old} -> 12:45 / 13:30")
    if changes:
        save_month(path, month)
    return changes


def patch_ashton() -> list[str]:
    html = fetch(
        "https://www.ashtoncentralmosque.com/prayer-times?month=12&year=2026"
    ).decode("utf-8", errors="replace")
    m = re.search(
        r"ISHA IQAMAH</div>\s*<div class=\"pb-tt-time\">(\d{1,2}:\d{2})</div>",
        html,
        re.I,
    )
    assert m, "Ashton Isha iqamah card missing"
    live_isha = hhmm(m.group(1))
    assert live_isha == "19:00", live_isha
    path, month = load_month("gb", "ashton-under-lyne", "ashton-central-mosque")
    changes: list[str] = []
    iq = ensure_daily_iqamah(month, 28)
    set_field(
        iq,
        "isha",
        live_isha,
        "ashton-central-mosque 2026-12-28 iqamah (homepage card)",
        changes,
    )
    if changes:
        save_month(path, month)
    return changes


def patch_goldington() -> list[str]:
    html = fetch("https://goldingtonislamiccentre.org/prayer-times").decode(
        "utf-8", "replace"
    )
    soup = BeautifulSoup(html, "html.parser")
    table = soup.select_one("table.gic-prayer-table") or soup.find("table")
    assert table is not None
    live: dict[int, dict[str, str]] = {}
    for tr in table.find_all("tr")[1:]:
        cells = [c.get_text(" ", strip=True) for c in tr.find_all(["td", "th"])]
        if len(cells) < 6:
            continue
        m = re.match(r"(\d{1,2})\s+Dec\s+2026", cells[0])
        if not m:
            continue
        day = int(m.group(1))

        def pair(cell: str, prayer: str) -> tuple[str, str]:
            parts = cell.split()
            assert len(parts) >= 2, (day, cell)
            return normalize_time(parts[0], prayer), normalize_time(parts[1], prayer)

        fajr, fajr_iq = pair(cells[1], "fajr")
        dhuhr, dhuhr_iq = pair(cells[2], "dhuhr")
        asr, asr_iq = pair(cells[3], "asr")
        maghrib, maghrib_iq = pair(cells[4], "maghrib")
        isha, isha_iq = pair(cells[5], "isha")
        live[day] = {
            "fajr": fajr,
            "dhuhr": dhuhr,
            "asr": asr,
            "maghrib": maghrib,
            "isha": isha,
            "fajr_iq": fajr_iq,
            "dhuhr_iq": dhuhr_iq,
            "asr_iq": asr_iq,
            "maghrib_iq": maghrib_iq,
            "isha_iq": isha_iq,
        }
    assert live[21]["isha"] == "17:10", live[21]
    assert live[21]["fajr_iq"] == "07:00", live[21]
    path, month = load_month("gb", "bedford", "goldington-islamic-centre")
    changes: list[str] = []
    for day in range(21, 29):
        row = live[day]
        prayer = ensure_prayer_row(month, day)
        label = f"goldington-islamic-centre 2026-12-{day:02d} adhan (site table)"
        for field in ("fajr", "dhuhr", "asr", "maghrib", "isha"):
            set_field(prayer, field, row[field], label, changes)
        iq = ensure_daily_iqamah(month, day)
        label = f"goldington-islamic-centre 2026-12-{day:02d} iqamah (site table)"
        set_field(iq, "fajr", row["fajr_iq"], label, changes)
        set_field(iq, "dhuhr", row["dhuhr_iq"], label, changes)
        set_field(iq, "asr", row["asr_iq"], label, changes)
        set_field(iq, "maghrib", row["maghrib_iq"], label, changes)
        set_field(iq, "isha", row["isha_iq"], label, changes)
    if changes:
        save_month(path, month)
    return changes


def patch_batley_feed(
    *parts: str, mosque_id: int, patches: list[tuple[int, str, str]]
) -> list[str]:
    data = json.loads(
        fetch(
            "https://batleysalaahtimes.com/api/monthly-timetable.php"
            f"?mosque_id={mosque_id}&month=2026-12"
        ).decode()
    )
    sched = data["monthly_schedule"]
    path, month = load_month(*parts)
    changes: list[str] = []
    slug = parts[-1]
    for day, prayer_name, field in patches:
        key = f"2026-12-{day:02d}"
        row = next(p for p in sched[key] if p["prayer_name"] == prayer_name)
        want = hhmm(row["jamaat_time"])
        iq = ensure_daily_iqamah(month, day)
        set_field(
            iq,
            field,
            want,
            f"{slug} 2026-12-{day:02d} iqamah (Batley feed)",
            changes,
        )
    if changes:
        save_month(path, month)
    return changes


def patch_uthman() -> list[str]:
    data = json.loads(
        fetch(
            "https://dewsburysalaahtimes.com/management/api/v1/prayers/"
            "monthly-timetable.php?mosque_id=100017&month=2026-12"
        ).decode()
    )
    sched = data["monthly_schedule"]
    path, month = load_month("gb", "dewsbury", "masjid-uthman")
    changes: list[str] = []
    for day in range(21, 29):
        key = f"2026-12-{day:02d}"
        isha = next(p for p in sched[key] if p["prayer_name"] == "Isha")
        want = hhmm(isha["start_time"])
        prayer = ensure_prayer_row(month, day)
        set_field(
            prayer,
            "isha",
            want,
            f"masjid-uthman 2026-12-{day:02d} adhan (Dewsbury feed)",
            changes,
        )
    if changes:
        save_month(path, month)
    return changes


def patch_mosqueprayerapp(
    *parts: str, api_slug: str, day: int, iqamah_fields: list[str]
) -> list[str]:
    data = json.loads(fetch(f"https://mosqueprayerapp.com/api/tv/{api_slug}").decode())
    row = next(d for d in data["days"] if d.get("date") == f"2026-12-{day:02d}")
    path, month = load_month(*parts)
    changes: list[str] = []
    slug = parts[-1]
    iq = ensure_daily_iqamah(month, day)
    mapping = {
        "fajr": "fajr_iqamah",
        "dhuhr": "dhuhur_iqamah",
        "asr": "asr_iqamah",
        "maghrib": "maghrib_iqamah",
        "isha": "isha_iqamah",
    }
    for field in iqamah_fields:
        want = hhmm(row[mapping[field]])
        set_field(
            iq,
            field,
            want,
            f"{slug} 2026-12-{day:02d} iqamah (MosquePrayerApp)",
            changes,
        )
    if changes:
        save_month(path, month)
    return changes


def patch_al_manar() -> list[str]:
    path, month = load_month("gb", "cardiff", "al-manar-centre")
    changes: list[str] = []
    for day in range(25, 29):
        iq = ensure_daily_iqamah(month, day)
        label = f"al-manar-centre 2026-12-{day:02d} iqamah (Dec PDF vision)"
        set_field(iq, "fajr", "07:15", label, changes)
        set_field(iq, "isha", "19:00", label, changes)
    if changes:
        save_month(path, month)
    return changes


def patch_alfurqan() -> list[str]:
    path, month = load_month("gb", "manchester", "alfurqan-islamic-centre")
    changes: list[str] = []
    iq = ensure_daily_iqamah(month, 28)
    set_field(
        iq,
        "maghrib",
        "15:59",
        "alfurqan-islamic-centre 2026-12-28 iqamah (Dec image M/RIB)",
        changes,
    )
    if changes:
        save_month(path, month)
    return changes


def patch_didsbury() -> list[str]:
    path, month = load_month("gb", "manchester", "didsbury-mosque")
    changes: list[str] = []
    iq = ensure_daily_iqamah(month, 28)
    set_field(
        iq,
        "dhuhr",
        "13:20",
        "didsbury-mosque 2026-12-28 iqamah (PDF Latestv2)",
        changes,
    )
    if changes:
        save_month(path, month)
    return changes


def patch_swic() -> list[str]:
    path, month = load_month("gb", "cardiff", "south-wales-islamic-centre")
    changes: list[str] = []
    for day in range(21, 29):
        iq = ensure_daily_iqamah(month, day)
        label = f"south-wales-islamic-centre 2026-12-{day:02d} iqamah (Dec image +10)"
        # Friday Dhuhr uses Jummah; audit omitted Dec 25 dhuhr.
        if day != 25:
            set_field(iq, "dhuhr", "12:40", label, changes)
        set_field(iq, "asr", "14:30", label, changes)
    if changes:
        save_month(path, month)
    return changes


def main() -> None:
    all_changes: list[tuple[str, list[str]]] = []

    runners = [
        ("wybourn-islamic-centre", patch_wybourn),
        ("madni-masjid", patch_madni_nottingham),
        ("baitul-mukarram-sheffield", patch_baitul),
        (
            "aisha-mosque-and-islamic-centre",
            lambda: patch_widget_days(
                "gb",
                "walsall",
                "aisha-mosque-and-islamic-centre",
                widget="dWCUvPqdYySi7Xe7bkszV",
                referer="https://www.aishamosque.org.uk/",
                days=[28],
                fields="adhan",
            ),
        ),
        (
            "al-azhar-islamic-foundation",
            lambda: patch_athanplus(
                "us",
                "barrington-hills",
                "al-azhar-islamic-foundation",
                masjid_id="ZyLj7jAQ",
            ),
        ),
        (
            "al-huda-islamic-center",
            lambda: patch_athanplus(
                "us", "katy", "al-huda-islamic-center", masjid_id="8KXma5LM"
            ),
        ),
        ("al-manar-centre", patch_al_manar),
        ("alfurqan-islamic-centre", patch_alfurqan),
        ("ashton-central-mosque", patch_ashton),
        (
            "bishopbriggs-islamic-community-centre",
            lambda: patch_widget_days(
                "gb",
                "glasgow",
                "bishopbriggs-islamic-community-centre",
                widget="CDIGoE28-UNnJ6rrpj09f",
                referer="https://www.bishopbriggsicc.org.uk/",
                days=[28],
                fields="iqamah",
            ),
        ),
        (
            "daar-hadeeth-masjid",
            lambda: patch_widget_days(
                "gb",
                "london",
                "daar-hadeeth-masjid",
                widget="s6cOczHPCKu4Wup8JSqCG",
                referer="https://www.daarhadeeth.org/",
                days=[28],
                fields="both",
            ),
        ),
        ("didsbury-mosque", patch_didsbury),
        (
            "faizan-e-madinah-derby",
            lambda: patch_widget_days(
                "gb",
                "derby",
                "faizan-e-madinah-derby",
                widget="zkXUrXojszEfoq1FiPoz5",
                referer="https://www.faizanemadinahderby.com/",
                days=[28],
                fields="both",
            ),
        ),
        (
            "fatima-community-centre",
            lambda: patch_widget_days(
                "gb",
                "sheffield",
                "fatima-community-centre",
                widget="HPdVHtEGzR4rSCOX7ywiO",
                referer="https://fatimacentre.org.uk/",
                days=[28],
                fields="iqamah",
            ),
        ),
        (
            "firth-park-cultural-centre",
            lambda: patch_mosqueprayerapp(
                "gb",
                "sheffield",
                "firth-park-cultural-centre",
                api_slug="fpcc",
                day=28,
                iqamah_fields=["maghrib", "isha"],
            ),
        ),
        ("goldington-islamic-centre", patch_goldington),
        (
            "madina-masjid-batley",
            lambda: patch_batley_feed(
                "gb",
                "batley",
                "madina-masjid",
                mosque_id=25,
                patches=[(28, "Fajr", "fajr")],
            ),
        ),
        (
            "masjid-as-sahabah",
            lambda: patch_widget_days(
                "gb",
                "london",
                "masjid-as-sahabah",
                widget="qr5YbXShClECg8qrrg9sa",
                referer="https://www.masjidassahabah.com/",
                days=[28],
                fields="adhan",
            ),
        ),
        (
            "masjid-ibrahim",
            lambda: patch_widget_days(
                "gb",
                "slough",
                "masjid-ibrahim",
                widget="Lfb5XVKR0Zddo8f8v6FyK",
                referer="https://www.sloughummahtrust.org/",
                days=[28],
                fields="both",
            ),
        ),
        (
            "masjid-quba-education-centre",
            lambda: patch_mosqueprayerapp(
                "gb",
                "sheffield",
                "masjid-quba-education-centre",
                api_slug="masjidquba",
                day=28,
                iqamah_fields=["isha"],
            ),
        ),
        (
            "masjid-taqwa",
            lambda: patch_batley_feed(
                "gb",
                "batley",
                "masjid-taqwa",
                mosque_id=43,
                patches=[(24, "Isha", "isha"), (25, "Fajr", "fajr")],
            ),
        ),
        ("masjid-uthman", patch_uthman),
        (
            "sheffield-grand-mosque",
            lambda: patch_widget_days(
                "gb",
                "sheffield",
                "sheffield-grand-mosque",
                widget="l1g5FF8RiE8IN5A584a8m",
                referer="https://sheffieldgrandmosque.co.uk/",
                days=[28],
                fields="iqamah",
            ),
        ),
        ("south-wales-islamic-centre", patch_swic),
        (
            "taybah-masjid",
            lambda: patch_widget_days(
                "gb",
                "nottingham",
                "taybah-masjid",
                widget="uE9lGWaGPZaRvWfz1EkLd",
                referer="https://taybahmasjid.com/",
                days=[28],
                fields="both",
            ),
        ),
        (
            "ukim-madina-masjid-newbold",
            lambda: patch_widget_days(
                "gb",
                "rochdale",
                "ukim-madina-masjid-newbold",
                widget="PWBLrueLA4SvrYgZZ_B5q",
                referer="https://ukim.org/",
                days=[28],
                fields="adhan",
            ),
        ),
    ]

    for name, fn in runners:
        changes = fn()
        all_changes.append((name, changes))
        print(f"== {name}: {len(changes)} changes")
        for line in changes[:12]:
            print(f"  {line}")
        if len(changes) > 12:
            print(f"  ... +{len(changes) - 12} more")

    total = sum(len(c) for _, c in all_changes)
    print(f"\nTOTAL field updates: {total}")


if __name__ == "__main__":
    main()
