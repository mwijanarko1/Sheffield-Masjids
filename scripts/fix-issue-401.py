#!/usr/bin/env python3
"""Fix audited prayer mismatches from issue #401 (2026-12-22).

Sources verified before write (no astronomical calculation):
  - Wybourn homepage prayer cards (live Dec 22)
  - Madni Nottingham: Asr iqamah 14:30 from issue #401 live Mawaqit calendar read
    (page HTML no longer embeds iqamaCalendar)
  - Hanfia: Fajr/Isha iqamah from Facebook Dec 2026 timetable image row 22
    (issue #401 vision audit)
  - Baitul Mukarram Firestore prayertimes/times (live Dec 22 iqamah)
"""
from __future__ import annotations

import json
import re
import urllib.request
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
UA = {
    "User-Agent": "sheffield-masjids/1.0",
    "Accept": "text/html,application/json",
}
MONTH = "december"
DAY = 22


def fetch(url: str, headers: dict | None = None) -> bytes:
    req = urllib.request.Request(url, headers=headers or UA)
    return urllib.request.urlopen(req, timeout=45).read()


def hhmm(token: str) -> str:
    token = token.strip()
    if re.fullmatch(r"\d{1,2}:\d{2}", token):
        h, m = token.split(":")
        return f"{int(h):02d}:{m}"
    return datetime.strptime(token, "%I:%M %p").strftime("%H:%M")


def load_month(*parts: str) -> tuple[Path, dict]:
    path = ROOT.joinpath("public/data/mosques", *parts, f"{MONTH}.json")
    return path, json.loads(path.read_text())


def save_month(path: Path, data: dict) -> None:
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
    assert maghrib_iqamah == "15:58", live
    assert isha_iqamah == "18:45", live

    path, month = load_month("gb", "sheffield", "wybourn-islamic-centre")
    changes: list[str] = []
    prayer = get_prayer_row(month, DAY)
    assert prayer is not None
    label = f"wybourn-islamic-centre 2026-12-{DAY:02d} adhan (homepage)"
    set_field(prayer, "fajr", fajr_adhan, label, changes)
    set_field(prayer, "dhuhr", dhuhr_adhan, label, changes)
    set_field(prayer, "asr", asr_adhan, label, changes)
    set_field(prayer, "maghrib", maghrib_adhan, label, changes)
    set_field(prayer, "isha", isha_adhan, label, changes)
    iq = ensure_daily_iqamah(month, DAY)
    label = f"wybourn-islamic-centre 2026-12-{DAY:02d} iqamah (homepage)"
    set_field(iq, "fajr", fajr_iqamah, label, changes)
    set_field(iq, "dhuhr", dhuhr_iqamah, label, changes)
    set_field(iq, "asr", asr_iqamah, label, changes)
    set_field(iq, "maghrib", maghrib_iqamah, label, changes)
    set_field(iq, "isha", isha_iqamah, label, changes)
    if changes:
        source = path.parent / "SOURCE.md"
        note = (
            f"| 22 December | {dhuhr_adhan} | {dhuhr_iqamah} | "
            f"{maghrib_iqamah} | {isha_iqamah} |\n"
        )
        text = source.read_text()
        if "22 December" not in text:
            marker = "| 17 December |"
            if marker in text:
                idx = text.index(marker)
                end = text.index("\n", idx) + 1
                text = text[:end] + note + text[end:]
            else:
                text += "\n" + note
            source.write_text(text)
            changes.append("wybourn SOURCE.md noted 22 December homepage correction")
        save_month(path, month)
    return changes


def patch_madni_nottingham() -> list[str]:
    """Asr iqamah only — Mawaqit calendar HTML no longer embeds iqamaCalendar."""
    path, month = load_month("gb", "nottingham", "madni-masjid")
    changes: list[str] = []
    iq = ensure_daily_iqamah(month, DAY)
    set_field(
        iq,
        "asr",
        "14:30",
        f"madni-masjid 2026-12-{DAY:02d} iqamah (issue #401 live Mawaqit)",
        changes,
    )
    if changes:
        save_month(path, month)
    return changes


def patch_hanfia() -> list[str]:
    # Issue #401 Dec 22 Facebook timetable change-row values.
    want = {"fajr": "07:00", "isha": "18:30"}
    path, month = load_month(
        "gb", "sheffield", "hanfia-masjid-and-islamic-cultural-centre"
    )
    changes: list[str] = []
    iq = ensure_daily_iqamah(month, DAY)
    label = f"hanfia 2026-12-{DAY:02d} iqamah (Facebook Dec timetable #401)"
    for field, value in want.items():
        set_field(iq, field, value, label, changes)
    if changes:
        save_month(path, month)
    return changes


def patch_baitul() -> list[str]:
    raw = fetch(
        "https://firestore.googleapis.com/v1/projects/jellylabsprojects/"
        "databases/baitulmukarram/documents/prayertimes/times"
    )
    fields = {k: v.get("stringValue", "") for k, v in json.loads(raw)["fields"].items()}
    assert fields["fajr_Iqamah"] == "06:52", fields
    assert fields["dhuhr_Iqamah"] == "13:00", fields
    assert fields["asr_Iqamah"] == "14:45", fields
    assert fields["maghrib_Iqamah"] == "15:58", fields
    assert fields["isha_Iqamah"] == "18:45", fields
    path, month = load_month("gb", "sheffield", "baitul-mukarram-sheffield")
    changes: list[str] = []
    iq = ensure_daily_iqamah(month, DAY)
    label = f"baitul-mukarram-sheffield 2026-12-{DAY:02d} iqamah (Firestore)"
    set_field(iq, "fajr", hhmm(fields["fajr_Iqamah"]), label, changes)
    set_field(iq, "dhuhr", hhmm(fields["dhuhr_Iqamah"]), label, changes)
    set_field(iq, "asr", hhmm(fields["asr_Iqamah"]), label, changes)
    set_field(iq, "maghrib", hhmm(fields["maghrib_Iqamah"]), label, changes)
    set_field(iq, "isha", hhmm(fields["isha_Iqamah"]), label, changes)
    jummah = f"{hhmm(fields['jumma1'])} / {hhmm(fields['jumma2'])}"
    if month.get("jummah_iqamah") != jummah:
        old = month.get("jummah_iqamah")
        month["jummah_iqamah"] = jummah
        changes.append(f"baitul-mukarram-sheffield jummah {old} -> {jummah}")
    if changes:
        save_month(path, month)
    return changes


def main() -> None:
    all_changes: list[str] = []
    for name, fn in [
        ("wybourn-islamic-centre", patch_wybourn),
        ("madni-masjid", patch_madni_nottingham),
        ("hanfia-masjid-and-islamic-cultural-centre", patch_hanfia),
        ("baitul-mukarram-sheffield", patch_baitul),
    ]:
        changes = fn()
        print(f"== {name}: {len(changes)} change(s)")
        for c in changes:
            print(f"  {c}")
        all_changes.extend(changes)
    print(f"TOTAL {len(all_changes)} change(s)")


if __name__ == "__main__":
    main()
