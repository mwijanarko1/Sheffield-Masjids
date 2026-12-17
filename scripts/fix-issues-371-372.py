#!/usr/bin/env python3
"""Fix audited prayer mismatches from issues #371 and #372 (2026-12-17).

Sources verified before write:
  - Wybourn homepage prayer cards (live Dec 17)
  - Fatima Community Centre site MasjidBox widget embed
    https://fatimacentre.org.uk → https://masjidbox.com/w/HPdVHtEGzR4rSCOX7ywiO
    (SSR timetable for Dec 17-25; sticky Fajr/Dhuhr/Asr iqamah also used to
    repair the Dec 12-16 and 26-31 bad import called out in #372)
  - Sheffield Grand Mosque site MasjidBox widget embed
    https://sheffieldgrandmosque.co.uk → https://masjidbox.com/w/l1g5FF8RiE8IN5A584a8m
  - Hanfia Dec 17 iqamah from mosque Facebook December timetable row
    (issue #371 live audit; MasjidBox landing API is 410 Gone)
  - Baitul Mukarram Firestore prayertimes/times (live Dec 17)

No astronomical calculation. Do not invent unobserved Maghrib/Isha beyond
the Fatima sticky Fajr/Dhuhr/Asr repair justified by Dec 1-11 + live 17-25.
"""
from __future__ import annotations

import json
import re
import urllib.request
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
UA = {"User-Agent": "sheffield-masjids/1.0"}
MONTH = "december"


def load_month(city: str, mosque_id: str, month: str) -> tuple[Path, dict]:
    path = ROOT / "public/data/mosques/gb" / city / mosque_id / f"{month}.json"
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


def fetch(url: str, headers: dict | None = None) -> bytes:
    req = urllib.request.Request(url, headers=headers or UA)
    return urllib.request.urlopen(req, timeout=45).read()


def to_24h(token: str) -> str:
    return datetime.strptime(token.strip(), "%I:%M %p").strftime("%H:%M")


def fetch_wybourn_homepage() -> dict[str, tuple[str, str]]:
    html = fetch("https://wybournislamiccentre.org/").decode("utf-8", "replace")
    return {
        name: (to_24h(begins), to_24h(iqamah))
        for name, begins, iqamah in re.findall(
            r'<h4 class="mb-0">([^<]+)</h4>\s*'
            r'<p class="mb-0">Begins:\s*([^<]+)</p>\s*'
            r'<p class="mb-0">Iqamah:\s*([^<]+)</p>',
            html,
        )
    }


def fetch_site_widget_timetable(widget_key: str, referer: str) -> dict[int, dict]:
    """Parse SSR timetable from the MasjidBox widget iframe used on mosque sites."""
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
        r'.{0,400}?'
        r'iqamah:\$R\[\d+\]=\{'
        r'fajr:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'dhuhr:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'asr:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'maghrib:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'isha:"(2026-12-\d{2}T\d{2}:\d{2}):00Z"',
        re.S,
    )

    def hhmm(token: str) -> str:
        return token.split("T", 1)[1]

    for m in pattern.finditer(html):
        day = int(m.group(2).split("-")[2])
        days[day] = {
            "fajr": hhmm(m.group(1)),
            "shurooq": hhmm(m.group(3)),
            "dhuhr": hhmm(m.group(4)),
            "asr": hhmm(m.group(5)),
            "maghrib": hhmm(m.group(6)),
            "isha": hhmm(m.group(7)),
            "iq_fajr": hhmm(m.group(8)),
            "iq_dhuhr": hhmm(m.group(9)),
            "iq_asr": hhmm(m.group(10)),
            "iq_maghrib": hhmm(m.group(11)),
            "iq_isha": hhmm(m.group(12)),
        }
    if not days:
        raise RuntimeError(f"No timetable parsed from widget {widget_key}")
    return days


def patch_wybourn() -> list[str]:
    live = fetch_wybourn_homepage()
    fajr_adhan, fajr_iqamah = live["Fajr"]
    dhuhr_adhan, dhuhr_iqamah = live["Zuhr"]
    asr_adhan, asr_iqamah = live["Asr"]
    maghrib_adhan, maghrib_iqamah = live["Magrib"]
    isha_adhan, isha_iqamah = live["Isha"]

    assert dhuhr_adhan == "12:02", live
    assert dhuhr_iqamah == "12:45", live
    assert maghrib_iqamah == "15:56", live
    assert isha_iqamah == "18:45", live

    path, month = load_month("sheffield", "wybourn-islamic-centre", MONTH)
    changes: list[str] = []
    day = 17
    prayer = get_prayer_row(month, day)
    assert prayer is not None
    set_field(prayer, "fajr", fajr_adhan, "wybourn 2026-12-17 adhan", changes)
    set_field(prayer, "dhuhr", dhuhr_adhan, "wybourn 2026-12-17 adhan", changes)
    set_field(prayer, "asr", asr_adhan, "wybourn 2026-12-17 adhan", changes)
    set_field(prayer, "maghrib", maghrib_adhan, "wybourn 2026-12-17 adhan", changes)
    set_field(prayer, "isha", isha_adhan, "wybourn 2026-12-17 adhan", changes)

    iq = ensure_daily_iqamah(month, day)
    set_field(iq, "fajr", fajr_iqamah, "wybourn 2026-12-17 iqamah", changes)
    set_field(iq, "dhuhr", dhuhr_iqamah, "wybourn 2026-12-17 iqamah", changes)
    set_field(iq, "asr", asr_iqamah, "wybourn 2026-12-17 iqamah", changes)
    set_field(iq, "maghrib", maghrib_iqamah, "wybourn 2026-12-17 iqamah", changes)
    set_field(iq, "isha", isha_iqamah, "wybourn 2026-12-17 iqamah", changes)

    if changes:
        source = ROOT / "public/data/mosques/gb/sheffield/wybourn-islamic-centre/SOURCE.md"
        note = (
            "| 17 December | 12:02 | 12:45 | 15:56 | 18:45 |\n"
        )
        text = source.read_text()
        if "17 December" not in text:
            # Insert after the 16 December row if present.
            marker = "| 16 December |"
            if marker in text:
                idx = text.index(marker)
                end = text.index("\n", idx) + 1
                text = text[:end] + note + text[end:]
            else:
                text += "\n" + note
            source.write_text(text)
        save_month(path, month)
    return changes


def patch_fatima() -> list[str]:
    live = fetch_site_widget_timetable(
        "HPdVHtEGzR4rSCOX7ywiO", "https://fatimacentre.org.uk/"
    )
    assert 17 in live, live.keys()
    assert live[17]["iq_fajr"] == "06:45", live[17]
    assert live[17]["iq_dhuhr"] == "12:30", live[17]
    assert live[17]["iq_asr"] == "14:15", live[17]
    assert live[17]["iq_isha"] == "17:59", live[17]

    path, month = load_month("sheffield", "fatima-community-centre", MONTH)
    changes: list[str] = []

    # Live widget window Dec 17-25: write full iqamah from source.
    for day, row in sorted(live.items()):
        iq = ensure_daily_iqamah(month, day)
        label = f"fatima-community-centre 2026-12-{day:02d} iqamah (site widget)"
        set_field(iq, "fajr", row["iq_fajr"], label, changes)
        set_field(iq, "dhuhr", row["iq_dhuhr"], label, changes)
        set_field(iq, "asr", row["iq_asr"], label, changes)
        set_field(iq, "maghrib", row["iq_maghrib"], label, changes)
        set_field(iq, "isha", row["iq_isha"], label, changes)

    # Dec 12-16 and 26-31: repair bad import sticky Fajr/Dhuhr/Asr only.
    # Maghrib already tracks adhan+5; leave Isha as published daily values.
    sticky = {"fajr": "06:45", "dhuhr": "12:30", "asr": "14:15"}
    for day in list(range(12, 17)) + list(range(26, 32)):
        iq = ensure_daily_iqamah(month, day)
        label = f"fatima-community-centre 2026-12-{day:02d} iqamah (sticky repair #372)"
        for field, value in sticky.items():
            set_field(iq, field, value, label, changes)

    if changes:
        save_month(path, month)
    return changes


def patch_sheffield_grand() -> list[str]:
    live = fetch_site_widget_timetable(
        "l1g5FF8RiE8IN5A584a8m", "https://sheffieldgrandmosque.co.uk/"
    )
    assert live[17]["iq_asr"] == "14:15", live[17]

    path, month = load_month("sheffield", "sheffield-grand-mosque", MONTH)
    changes: list[str] = []
    for day, row in sorted(live.items()):
        iq = ensure_daily_iqamah(month, day)
        label = f"sheffield-grand-mosque 2026-12-{day:02d} iqamah (site widget)"
        set_field(iq, "fajr", row["iq_fajr"], label, changes)
        set_field(iq, "dhuhr", row["iq_dhuhr"], label, changes)
        set_field(iq, "asr", row["iq_asr"], label, changes)
        set_field(iq, "maghrib", row["iq_maghrib"], label, changes)
        set_field(iq, "isha", row["iq_isha"], label, changes)

    if changes:
        save_month(path, month)
    return changes


def patch_hanfia() -> list[str]:
    # Issue #371 Dec 17 Facebook timetable change-row values.
    want = {"fajr": "07:00", "isha": "18:30"}
    path, month = load_month(
        "sheffield", "hanfia-masjid-and-islamic-cultural-centre", MONTH
    )
    changes: list[str] = []
    iq = ensure_daily_iqamah(month, 17)
    label = "hanfia 2026-12-17 iqamah (Facebook Dec timetable #371)"
    for field, value in want.items():
        set_field(iq, field, value, label, changes)
    if changes:
        save_month(path, month)
    return changes


def patch_baitul() -> list[str]:
    url = (
        "https://firestore.googleapis.com/v1/projects/jellylabsprojects/"
        "databases/baitulmukarram/documents/prayertimes/times"
    )
    fields = json.loads(fetch(url).decode("utf-8", "replace"))["fields"]

    def s(key: str) -> str:
        return fields[key]["stringValue"]

    live17 = {
        "date_range": "17",
        "fajr": s("fajr_Iqamah"),
        "dhuhr": s("dhuhr_Iqamah"),
        "asr": s("asr_Iqamah"),
        "maghrib": s("maghrib_Iqamah"),
        "isha": s("isha_Iqamah"),
    }
    assert live17["fajr"] == "06:50", live17
    assert live17["dhuhr"] == "13:00", live17
    assert live17["asr"] == "14:45", live17
    assert live17["maghrib"] == "15:56", live17
    assert live17["isha"] == "18:45", live17

    jummah = f"{s('jumma1')} / {s('jumma2')}"
    path, month = load_month("sheffield", "baitul-mukarram-sheffield", MONTH)
    changes: list[str] = []
    changed = False

    if month.get("jummah_iqamah") != jummah:
        changes.append(
            f"baitul-mukarram-sheffield december jummah "
            f"{month.get('jummah_iqamah')} -> {jummah}"
        )
        month["jummah_iqamah"] = jummah
        changed = True

    day = 17
    existing = get_iqamah_row(month, day)
    if existing is None:
        month.setdefault("iqamah_times", []).append(dict(live17))
        month["iqamah_times"] = sorted(
            month["iqamah_times"],
            key=lambda r: int(str(r["date_range"]).split("-", 1)[0]),
        )
        changes.append(
            "baitul-mukarram-sheffield 2026-12-17 iqamah added "
            f"{live17['fajr']}/{live17['dhuhr']}/{live17['asr']}/"
            f"{live17['maghrib']}/{live17['isha']}"
        )
        changed = True
    else:
        for field in ("fajr", "dhuhr", "asr", "maghrib", "isha"):
            changed |= set_field(
                existing,
                field,
                live17[field],
                "baitul-mukarram-sheffield 2026-12-17 iqamah",
                changes,
            )

    if changed:
        save_month(path, month)
    return changes


def main() -> None:
    all_changes: list[str] = []
    for name, fn in [
        ("wybourn", patch_wybourn),
        ("fatima", patch_fatima),
        ("sheffield-grand", patch_sheffield_grand),
        ("hanfia", patch_hanfia),
        ("baitul", patch_baitul),
    ]:
        print(f"== {name}")
        changes = fn()
        if not changes:
            print("  (no changes)")
        for c in changes:
            print(f"  {c}")
        all_changes.extend(changes)
    print(f"TOTAL {len(all_changes)} changes")


if __name__ == "__main__":
    main()
