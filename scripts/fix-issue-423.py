#!/usr/bin/env python3
"""Fix audited prayer mismatches from issue #423 (Dec 25–Jan 1, 2026/27).

Sources verified before write (no astronomical calculation):
  - MasjidBox site widgets (rolling window) for Aisha, Bishopbriggs, Fatima,
    Ilford, As-Sahabah, Ibrahim, UKIM Newbold → 2027/january.json overlay
  - MosquePrayerApp TV JSON for Al-Rahman (Jan 1 maghrib iqamah)
  - Batley Salaah Times feed (Dawatal Fajr jamaat Dec 25; Markazul Jan Fridays)
  - Dewsbury Salaah Times feed (Madrasah Islamiyah Jan 1 Friday carry)
  - AirMyPrayer API id=5 (Faizan-e-Siddeeq-e-Akbar Dec 25–26)
  - Newcastle Central Mosque Laravel POST /api/prayer-time (full Jan 2027)
  - Abdullah Quilliam / Croydon ICT: audited vision values (PDF/JPEG 403 from
    this environment; issue #423 already vision-read published cells)

Held (not applied):
  - daar-hadeeth-masjid — audit warns suspicious MasjidBox settings; not an
    automatic replacement.
"""
from __future__ import annotations

import copy
import json
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
UA = {
    "User-Agent": "sheffield-masjids/1.0",
    "Accept": "text/html,application/json",
}


def fetch(url: str, headers: dict | None = None, data: bytes | None = None) -> bytes:
    req = urllib.request.Request(url, data=data, headers=headers or UA)
    return urllib.request.urlopen(req, timeout=45).read()


def load_json(path: Path) -> dict:
    return json.loads(path.read_text())


def save_json(path: Path, data: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2) + "\n")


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


def normalize_jummah(hhmm_s: str) -> str:
    hour, minute = map(int, hhmm_s.split(":"))
    if hour == 0:
        return f"12:{minute:02d}"
    if 1 <= hour <= 6:
        return f"{hour + 12:02d}:{minute:02d}"
    return f"{hour:02d}:{minute:02d}"


def mosque_dir(*parts: str) -> Path:
    return ROOT.joinpath("public/data/mosques", *parts)


def yearless_january(*parts: str) -> Path:
    return mosque_dir(*parts) / "january.json"


def jan2027_path(*parts: str) -> Path:
    return mosque_dir(*parts) / "2027" / "january.json"


def copy_yearless_to_2027(*parts: str) -> dict:
    src = yearless_january(*parts)
    data = copy.deepcopy(load_json(src))
    data["month"] = "JANUARY"
    return data


def fetch_site_widget(
    widget_key: str, referer: str, year_month: str = "2027-01"
) -> tuple[dict[int, dict], str]:
    url = f"https://masjidbox.com/w/{widget_key}?i=0&v=0.1.2-beta.2"
    html = fetch(url, headers={**UA, "Referer": referer, "Accept": "text/html"}).decode(
        "utf-8", "replace"
    )
    days: dict[int, dict] = {}
    pattern = re.compile(
        rf'fajr:"({year_month}-\d{{2}}T\d{{2}}:\d{{2}}):00Z",'
        rf'date:"({year_month}-\d{{2}})T00:00:00Z",'
        rf'sunrise:"({year_month}-\d{{2}}T\d{{2}}:\d{{2}}):00Z",'
        rf'dhuhr:"({year_month}-\d{{2}}T\d{{2}}:\d{{2}}):00Z",'
        rf'asr:"({year_month}-\d{{2}}T\d{{2}}:\d{{2}}):00Z",'
        rf'maghrib:"({year_month}-\d{{2}}T\d{{2}}:\d{{2}}):00Z",'
        rf'isha:"({year_month}-\d{{2}}T\d{{2}}:\d{{2}}):00Z"'
        r".{0,500}?"
        r"iqamah:\$R\[\d+\]=\{"
        rf'fajr:"({year_month}-\d{{2}}T\d{{2}}:\d{{2}}):00Z",'
        rf'dhuhr:"({year_month}-\d{{2}}T\d{{2}}:\d{{2}}):00Z",'
        rf'asr:"({year_month}-\d{{2}}T\d{{2}}:\d{{2}}):00Z",'
        rf'maghrib:"({year_month}-\d{{2}}T\d{{2}}:\d{{2}}):00Z",'
        rf'isha:"({year_month}-\d{{2}}T\d{{2}}:\d{{2}}):00Z"',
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

    jummah = ""
    friday_blocks = re.findall(
        rf'date:"({year_month}-\d{{2}})T00:00:00Z".{{0,800}}?iqamah:\$R\[\d+\]=\{{.{{0,400}}?'
        r"jumuah:\$R\[\d+\]=(\[[^\]]+\])",
        html,
        re.S,
    )
    by_date: dict[str, list[str]] = {}
    for date_iso, arr_raw in friday_blocks:
        times = re.findall(r"T(\d{2}:\d{2}):00Z", arr_raw)
        normalized: list[str] = []
        for t in times:
            nt = normalize_jummah(t)
            if nt not in normalized:
                normalized.append(nt)
        if normalized:
            by_date[date_iso] = normalized
    if by_date:
        jummah = " / ".join(by_date[sorted(by_date)[-1]])
    elif not jummah:
        for arr_raw in re.findall(r"jumuah:\$R\[\d+\]=(\[[^\]]+\])", html):
            times = re.findall(r"T(\d{2}:\d{2}):00Z", arr_raw)
            if not times:
                continue
            normalized = []
            for t in times:
                nt = normalize_jummah(t)
                if nt not in normalized:
                    normalized.append(nt)
            jummah = " / ".join(normalized)
            break
    return days, jummah


def overlay_widget_on_2027(
    *parts: str,
    widget: str,
    referer: str,
    update_jummah: bool = True,
) -> list[str]:
    live, jummah = fetch_site_widget(widget, referer)
    month = copy_yearless_to_2027(*parts)
    changes: list[str] = []
    slug = parts[-1]
    for day, row in sorted(live.items()):
        prayer = ensure_prayer_row(month, day)
        label = f"{slug} 2027-01-{day:02d} adhan (MasjidBox widget)"
        for field in ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"):
            set_field(prayer, field, row[field], label, changes)
        iq = ensure_daily_iqamah(month, day)
        label = f"{slug} 2027-01-{day:02d} iqamah (MasjidBox widget)"
        set_field(iq, "fajr", row["iq_fajr"], label, changes)
        set_field(iq, "dhuhr", row["iq_dhuhr"], label, changes)
        set_field(iq, "asr", row["iq_asr"], label, changes)
        set_field(iq, "maghrib", row["iq_maghrib"], label, changes)
        set_field(iq, "isha", row["iq_isha"], label, changes)
    if update_jummah and jummah and month.get("jummah_iqamah") != jummah:
        old = month.get("jummah_iqamah")
        month["jummah_iqamah"] = jummah
        changes.append(f"{slug} 2027 jummah {old} -> {jummah}")
    if changes:
        save_json(jan2027_path(*parts), month)
    return changes


def patch_quilliam() -> list[str]:
    """Asr iqamah 13:48 on Jan 1 from audited Jan 2027 PDF (issue #423)."""
    month = copy_yearless_to_2027("gb", "liverpool", "abdullah-quilliam-mosque")
    changes: list[str] = []
    iq = ensure_daily_iqamah(month, 1)
    set_field(
        iq,
        "asr",
        "13:48",
        "abdullah-quilliam-mosque 2027-01-01 iqamah (audit PDF #423)",
        changes,
    )
    if changes:
        save_json(jan2027_path("gb", "liverpool", "abdullah-quilliam-mosque"), month)
    return changes


def patch_al_rahman() -> list[str]:
    data = json.loads(fetch("https://mosqueprayerapp.com/api/tv/alrahman"))
    day_row = next(d for d in data["days"] if d.get("date") == "2027-01-01")
    month = copy_yearless_to_2027("gb", "sheffield", "al-rahman-mosque")
    changes: list[str] = []
    prayer = ensure_prayer_row(month, 1)
    label = "al-rahman-mosque 2027-01-01 adhan (MPA TV)"
    set_field(prayer, "fajr", hhmm(day_row["fajr"]), label, changes)
    set_field(prayer, "shurooq", hhmm(day_row["sunrise"]), label, changes)
    set_field(prayer, "dhuhr", hhmm(day_row["dhuhur"]), label, changes)
    set_field(prayer, "asr", hhmm(day_row["asr"]), label, changes)
    set_field(prayer, "maghrib", hhmm(day_row["maghrib"]), label, changes)
    set_field(prayer, "isha", hhmm(day_row["isha"]), label, changes)
    iq = ensure_daily_iqamah(month, 1)
    label = "al-rahman-mosque 2027-01-01 iqamah (MPA TV)"
    set_field(iq, "fajr", hhmm(day_row["fajr_iqamah"]), label, changes)
    set_field(iq, "dhuhr", hhmm(day_row["dhuhur_iqamah"]), label, changes)
    set_field(iq, "asr", hhmm(day_row["asr_iqamah"]), label, changes)
    set_field(iq, "maghrib", hhmm(day_row["maghrib_iqamah"]), label, changes)
    set_field(iq, "isha", hhmm(day_row["isha_iqamah"]), label, changes)
    jumah = hhmm(day_row.get("jumah_prayer"))
    if jumah and month.get("jummah_iqamah") != jumah:
        old = month.get("jummah_iqamah")
        month["jummah_iqamah"] = jumah
        changes.append(f"al-rahman-mosque 2027 jummah {old} -> {jumah}")
    if changes:
        save_json(jan2027_path("gb", "sheffield", "al-rahman-mosque"), month)
    return changes


def patch_croydon() -> list[str]:
    """Dec 25 + Jan 1 iqamah from audited Croydon ICT JPEG (#423)."""
    changes: list[str] = []
    dec_path = mosque_dir("gb", "london", "croydon-ict") / "december.json"
    dec = load_json(dec_path)
    iq25 = ensure_daily_iqamah(dec, 25)
    set_field(
        iq25,
        "isha",
        "19:00",
        "croydon-ict 2026-12-25 iqamah (audit JPEG #423)",
        changes,
    )
    if any("2026-12-25" in c for c in changes):
        save_json(dec_path, dec)

    month = copy_yearless_to_2027("gb", "london", "croydon-ict")
    iq1 = ensure_daily_iqamah(month, 1)
    label = "croydon-ict 2027-01-01 iqamah (audit JPEG #423)"
    before = len(changes)
    set_field(iq1, "asr", "14:15", label, changes)
    set_field(iq1, "isha", "19:00", label, changes)
    if len(changes) > before:
        save_json(jan2027_path("gb", "london", "croydon-ict"), month)
    return changes


def patch_dawatal() -> list[str]:
    data = json.loads(
        fetch(
            "https://batleysalaahtimes.com/api/monthly-timetable.php"
            "?mosque_id=22&month=2026-12"
        )
    )
    rows = data["monthly_schedule"]["2026-12-25"]
    fajr_jamaat = hhmm(
        next(r["jamaat_time"] for r in rows if r["prayer_name"] == "Fajr")
    )
    assert fajr_jamaat == "07:55", fajr_jamaat
    path = mosque_dir("gb", "batley", "dawatal-islam-mosque") / "december.json"
    month = load_json(path)
    changes: list[str] = []
    iq = ensure_daily_iqamah(month, 25)
    set_field(
        iq,
        "fajr",
        fajr_jamaat,
        "dawatal-islam-mosque 2026-12-25 iqamah (Batley feed)",
        changes,
    )
    if changes:
        save_json(path, month)
    return changes


def patch_faizan() -> list[str]:
    data = json.loads(fetch("https://www.airmyprayer.co.uk/api/prayertimes?id=5"))
    path = mosque_dir("gb", "aylesbury", "faizan-e-siddeeq-e-akbar") / "december.json"
    month = load_json(path)
    changes: list[str] = []

    def apply_day(day: int, block: dict, update_jummah: bool) -> None:
        jamaat = block["jamaat"]
        iq = ensure_daily_iqamah(month, day)
        label = f"faizan-e-siddeeq-e-akbar 2026-12-{day:02d} iqamah (AirMyPrayer)"
        set_field(iq, "fajr", hhmm(jamaat["fajr"]), label, changes)
        set_field(iq, "dhuhr", hhmm(jamaat["dhuhr"]), label, changes)
        set_field(iq, "asr", hhmm(jamaat["asr"]), label, changes)
        set_field(iq, "maghrib", hhmm(jamaat["maghrib"]), label, changes)
        set_field(iq, "isha", hhmm(jamaat["isha"]), label, changes)
        if update_jummah:
            jummah = " / ".join(
                hhmm(jamaat[k]) for k in ("jummah1", "jummah2") if jamaat.get(k)
            )
            if jummah and month.get("jummah_iqamah") != jummah:
                old = month.get("jummah_iqamah")
                month["jummah_iqamah"] = jummah
                changes.append(
                    f"faizan-e-siddeeq-e-akbar jummah {old} -> {jummah}"
                )

    assert data["today"]["date"] == "2026-12-25", data["today"]["date"]
    assert data["tomorrow"]["date"] == "2026-12-26", data["tomorrow"]["date"]
    apply_day(25, data["today"], update_jummah=True)
    apply_day(26, data["tomorrow"], update_jummah=False)
    if changes:
        save_json(path, month)
    return changes


def patch_madrasah_day1() -> list[str]:
    """Jan 1 Friday omits Dhuhr in feed; carry Dec 31 Dhuhr / set jummah."""
    data = json.loads(
        fetch(
            "https://dewsburysalaahtimes.com/management/api/v1/prayers/"
            "monthly-timetable.php?mosque_id=6&month=2027-01"
        )
    )
    day1 = data["monthly_schedule"]["2027-01-01"]
    by_name = {r["prayer_name"]: r for r in day1}
    dec = load_json(
        mosque_dir("gb", "dewsbury", "madrasah-islamiyah-dewsbury") / "december.json"
    )
    dhuhr_adhan = get_prayer_row(dec, 31)["dhuhr"]
    dhuhr_iq = ensure_daily_iqamah(dec, 31)["dhuhr"]
    path = jan2027_path("gb", "dewsbury", "madrasah-islamiyah-dewsbury")
    month = load_json(path)
    changes: list[str] = []
    prayer = ensure_prayer_row(month, 1)
    label = "madrasah-islamiyah-dewsbury 2027-01-01 adhan (Dewsbury feed)"
    set_field(prayer, "fajr", hhmm(by_name["Fajr"]["start_time"]), label, changes)
    set_field(prayer, "shurooq", hhmm(by_name["Sunrise"]["start_time"]), label, changes)
    set_field(prayer, "dhuhr", dhuhr_adhan, label + " (carry Dec 31)", changes)
    set_field(prayer, "asr", hhmm(by_name["Asr"]["start_time"]), label, changes)
    set_field(prayer, "maghrib", hhmm(by_name["Maghrib"]["start_time"]), label, changes)
    set_field(prayer, "isha", hhmm(by_name["Isha"]["start_time"]), label, changes)
    iq = ensure_daily_iqamah(month, 1)
    label = "madrasah-islamiyah-dewsbury 2027-01-01 iqamah (Dewsbury feed)"
    set_field(iq, "fajr", hhmm(by_name["Fajr"]["jamaat_time"]), label, changes)
    set_field(iq, "dhuhr", dhuhr_iq, label + " (carry Dec 31)", changes)
    set_field(iq, "asr", hhmm(by_name["Asr"]["jamaat_time"]), label, changes)
    set_field(iq, "maghrib", hhmm(by_name["Maghrib"]["jamaat_time"]), label, changes)
    set_field(iq, "isha", hhmm(by_name["Isha"]["jamaat_time"]), label, changes)
    if month.get("jummah_iqamah") != dhuhr_iq:
        old = month.get("jummah_iqamah")
        month["jummah_iqamah"] = dhuhr_iq
        changes.append(
            f"madrasah-islamiyah-dewsbury 2027 jummah {old} -> {dhuhr_iq}"
        )
    if changes:
        save_json(path, month)
    return changes


def patch_markazul() -> list[str]:
    data = json.loads(
        fetch(
            "https://batleysalaahtimes.com/api/monthly-timetable.php"
            "?mosque_id=48&month=2027-01"
        )
    )
    schedule = data["monthly_schedule"]
    prayer_times = []
    iqamah_times = []
    jummah = ""
    for date_iso, rows in sorted(schedule.items()):
        day = int(date_iso.split("-")[2])
        by_name = {r["prayer_name"]: r for r in rows}
        dhuhr = by_name.get("Dhuhr")
        if not dhuhr:
            continue
        start = hhmm(dhuhr["start_time"])
        jamaat = hhmm(dhuhr["jamaat_time"])
        prayer_times.append(
            {
                "date": day,
                "fajr": "-",
                "shurooq": "-",
                "dhuhr": start,
                "asr": "-",
                "maghrib": "-",
                "isha": "-",
            }
        )
        iqamah_times.append(
            {
                "date_range": str(day),
                "fajr": "-",
                "dhuhr": jamaat,
                "asr": "-",
                "maghrib": "-",
                "isha": "-",
                "jummah": jamaat,
            }
        )
        if not jummah:
            jummah = jamaat
    month = {
        "month": "JANUARY",
        "prayer_times": prayer_times,
        "iqamah_times": iqamah_times,
        "jummah_iqamah": jummah or "12:25",
    }
    path = jan2027_path("gb", "dewsbury", "markazul-ilmi")
    save_json(path, month)
    return [
        f"markazul-ilmi 2027/january.json wrote {len(prayer_times)} Friday Dhuhr rows"
    ]


def patch_newcastle() -> list[str]:
    page = fetch("https://www.newcastlecentralmosque.com/prayer-times").decode(
        "utf-8", "replace"
    )
    tok = re.search(r'id="tok" value="([^"]+)"', page)
    assert tok, "newcastle tok missing"
    body = json.dumps({"month": 1, "year": 2027}).encode()
    raw = fetch(
        "https://www.newcastlecentralmosque.com/api/prayer-time",
        headers={
            **UA,
            "Content-Type": "application/json",
            "Authorization": f"Bearer {tok.group(1)}",
        },
        data=body,
    )
    rows = json.loads(raw)["data"]["web"]
    prayer_times = []
    iqamah_times = []
    jummah = ""
    for d in rows:
        day = int(d["date"])
        prayer_times.append(
            {
                "date": day,
                "fajr": hhmm(d["fajr"]["begin"]),
                "shurooq": hhmm(d["fajr"]["sunrise"]),
                "dhuhr": hhmm(d["zuhr"]["begin"]),
                "asr": hhmm(d["asr"]["begin"]),
                "maghrib": hhmm(d["maghrib"]["begin"]),
                "isha": hhmm(d["isha"]["begin"]),
            }
        )
        iqamah_times.append(
            {
                "date_range": str(day),
                "fajr": hhmm(d["fajr"]["jamah"]),
                "dhuhr": hhmm(d["zuhr"]["jamah"]),
                "asr": hhmm(d["asr"]["jamah"]),
                "maghrib": hhmm(d["maghrib"]["jamah"]),
                "isha": hhmm(d["isha"]["jamah"]),
            }
        )
        if not jummah and d.get("zuhr", {}).get("jamah"):
            jummah = hhmm(d["zuhr"]["jamah"])
    assert len(prayer_times) == 31, len(prayer_times)
    assert prayer_times[0]["fajr"] == "06:49", prayer_times[0]
    month = {
        "month": "JANUARY",
        "prayer_times": prayer_times,
        "iqamah_times": iqamah_times,
        "jummah_iqamah": jummah or "12:30",
    }
    path = jan2027_path(
        "gb", "newcastle-upon-tyne", "newcastle-central-mosque"
    )
    save_json(path, month)
    return [
        "newcastle-central-mosque 2027/january.json wrote 31 days from mosque API"
    ]


def main() -> None:
    all_changes: list[str] = []

    all_changes += patch_quilliam()
    all_changes += overlay_widget_on_2027(
        "gb",
        "walsall",
        "aisha-mosque-and-islamic-centre",
        widget="dWCUvPqdYySi7Xe7bkszV",
        referer="https://www.aishamosque.org/",
    )
    all_changes += patch_al_rahman()
    all_changes += overlay_widget_on_2027(
        "gb",
        "glasgow",
        "bishopbriggs-islamic-community-centre",
        widget="CDIGoE28-UNnJ6rrpj09f",
        referer="https://www.bishopbriggsicc.org/",
    )
    all_changes += patch_croydon()
    all_changes += patch_dawatal()
    all_changes += patch_faizan()
    all_changes += overlay_widget_on_2027(
        "gb",
        "sheffield",
        "fatima-community-centre",
        widget="HPdVHtEGzR4rSCOX7ywiO",
        referer="https://fatimacommunitycentre.com/",
    )
    all_changes += overlay_widget_on_2027(
        "gb",
        "ilford",
        "ilford-islamic-centre",
        widget="OTfvesdT93J6kLKaJ_DyK",
        referer="https://ilfordmosque.com/",
    )
    all_changes += patch_madrasah_day1()
    all_changes += patch_markazul()
    all_changes += overlay_widget_on_2027(
        "gb",
        "london",
        "masjid-as-sahabah",
        widget="qr5YbXShClECg8qrrg9sa",
        referer="https://www.masjidsahabah.com/",
    )
    all_changes += overlay_widget_on_2027(
        "gb",
        "slough",
        "masjid-ibrahim",
        widget="Lfb5XVKR0Zddo8f8v6FyK",
        referer="https://www.sloughummahtrust.org/",
    )
    all_changes += patch_newcastle()
    all_changes += overlay_widget_on_2027(
        "gb",
        "rochdale",
        "ukim-madina-masjid-newbold",
        widget="PWBLrueLA4SvrYgZZ_B5q",
        referer="https://www.ukim.org/",
    )

    print(f"Applied {len(all_changes)} field changes / writes:")
    for line in all_changes:
        print(f"  {line}")
    print(
        "\nHeld: daar-hadeeth-masjid (suspicious source settings per #423)."
    )


if __name__ == "__main__":
    main()
