#!/usr/bin/env python3
"""Fix live Dec 23 prayer mismatches + extend Essalam Jan 2027 (#389).

Sources verified before write (no astronomical calculation):
  - Wybourn homepage prayer cards (live 2026-12-23)
  - Baitul Mukarram Firestore prayertimes/times (live Dec 23 iqamah)
  - Essalam gebedstijden HTML rolling table (Jan 19-21 begins; iqamah=begins
    matching existing 2027/january.json convention)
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
DAY = 23


def fetch(url: str, headers: dict | None = None) -> bytes:
    req = urllib.request.Request(url, headers=headers or UA)
    return urllib.request.urlopen(req, timeout=45).read()


def hhmm(token: str) -> str:
    token = token.strip()
    if re.fullmatch(r"\d{1,2}:\d{2}", token):
        h, m = token.split(":")
        return f"{int(h):02d}:{m}"
    return datetime.strptime(token, "%I:%M %p").strftime("%H:%M")


def load_month(*parts: str, month: str = "december") -> tuple[Path, dict]:
    path = ROOT.joinpath("public/data/mosques", *parts, f"{month}.json")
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
    assert dhuhr_adhan == "12:05", live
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
    if "jummah" not in iq and month.get("jummah_iqamah"):
        iq["jummah"] = month["jummah_iqamah"]
    if changes:
        source = path.parent / "SOURCE.md"
        note = (
            f"| 23 December | {dhuhr_adhan} | {dhuhr_iqamah} | "
            f"{maghrib_iqamah} | {isha_iqamah} |\n"
        )
        text = source.read_text()
        if "23 December" not in text:
            for marker in ("| 22 December |", "| 21 December |", "| 17 December |"):
                if marker in text:
                    idx = text.index(marker)
                    end = text.index("\n", idx) + 1
                    text = text[:end] + note + text[end:]
                    break
            else:
                text += "\n" + note
            source.write_text(text)
            changes.append("wybourn SOURCE.md noted 23 December homepage correction")
        save_month(path, month)
    return changes


def patch_baitul() -> list[str]:
    raw = fetch(
        "https://firestore.googleapis.com/v1/projects/jellylabsprojects/"
        "databases/baitulmukarram/documents/prayertimes/times"
    )
    fields = {k: v.get("stringValue", "") for k, v in json.loads(raw)["fields"].items()}
    assert fields["fajr_Iqamah"] == "06:53", fields
    assert fields["maghrib_Iqamah"] == "15:59", fields
    assert fields["isha_Iqamah"] == "18:45", fields
    assert fields["fajr"] == "06:38", fields

    path, month = load_month("gb", "sheffield", "baitul-mukarram-sheffield")
    changes: list[str] = []
    prayer = get_prayer_row(month, DAY)
    assert prayer is not None
    label = f"baitul-mukarram-sheffield 2026-12-{DAY:02d} adhan (Firestore)"
    set_field(prayer, "fajr", hhmm(fields["fajr"]), label, changes)
    set_field(prayer, "dhuhr", hhmm(fields["dhuhr"]), label, changes)
    set_field(prayer, "asr", hhmm(fields["asr"]), label, changes)
    set_field(prayer, "maghrib", hhmm(fields["maghrib"]), label, changes)
    set_field(prayer, "isha", hhmm(fields["isha"]), label, changes)

    iq = ensure_daily_iqamah(month, DAY)
    label = f"baitul-mukarram-sheffield 2026-12-{DAY:02d} iqamah (Firestore)"
    set_field(iq, "fajr", hhmm(fields["fajr_Iqamah"]), label, changes)
    set_field(iq, "dhuhr", hhmm(fields["dhuhr_Iqamah"]), label, changes)
    set_field(iq, "asr", hhmm(fields["asr_Iqamah"]), label, changes)
    set_field(iq, "maghrib", hhmm(fields["maghrib_Iqamah"]), label, changes)
    set_field(iq, "isha", hhmm(fields["isha_Iqamah"]), label, changes)
    jummah = f"{hhmm(fields['jumma1'])} / {hhmm(fields['jumma2'])}"
    old = month.get("jummah_iqamah")
    if old != jummah:
        month["jummah_iqamah"] = jummah
        changes.append(f"baitul-mukarram-sheffield jummah {old} -> {jummah}")
    if changes:
        save_month(path, month)
    return changes


def extend_essalam_january() -> list[str]:
    html = fetch("https://www.essalamrotterdam.nl/gebedstijden/").decode(
        "utf-8", "replace"
    )
    soup = BeautifulSoup(html, "html.parser")
    rows = soup.find_all("table")[1].find_all("tr")[1:]
    live_jan: dict[int, dict[str, str]] = {}
    seen_jan = False
    for row in rows:
        cells = [c.get_text(" ", strip=True) for c in row.find_all(["td", "th"])]
        if len(cells) < 8:
            continue
        dayraw = cells[1]
        if dayraw.upper() == "JAN" or dayraw == "01" or seen_jan:
            seen_jan = True
            day = 1 if dayraw.upper() == "JAN" else int(dayraw)
            live_jan[day] = {
                "fajr": cells[7],
                "shurooq": cells[6],
                "dhuhr": cells[5],
                "asr": cells[4],
                "maghrib": cells[3],
                "isha": cells[2],
            }
    assert 19 in live_jan and 21 in live_jan, sorted(live_jan)
    assert live_jan[19]["fajr"] == "06:39", live_jan[19]
    assert live_jan[21]["maghrib"] == "17:16", live_jan[21]

    path = ROOT / "public/data/mosques/nl/rotterdam/essalam-mosque/2027/january.json"
    month = json.loads(path.read_text())
    changes: list[str] = []
    existing = {r["date"] for r in month["prayer_times"]}
    for day in sorted(live_jan):
        row = live_jan[day]
        if day in existing:
            prayer = get_prayer_row(month, day)
            assert prayer is not None
            for k, v in row.items():
                assert prayer[k] == v, f"essalam day {day} {k} repo {prayer[k]} != live {v}"
            continue
        month["prayer_times"].append({"date": day, **row})
        # Match existing January convention: iqamah = begins (delays not published
        # for January in the repo file).
        month["iqamah_times"].append(
            {
                "date_range": str(day),
                "fajr": row["fajr"],
                "dhuhr": row["dhuhr"],
                "asr": row["asr"],
                "maghrib": row["maghrib"],
                "isha": row["isha"],
            }
        )
        changes.append(
            f"essalam-mosque 2027-01-{day:02d} added begins "
            f"fajr {row['fajr']} maghrib {row['maghrib']}"
        )
    month["prayer_times"].sort(key=lambda r: r["date"])
    month["iqamah_times"].sort(
        key=lambda r: int(str(r["date_range"]).split("-", 1)[0])
    )
    if changes:
        save_month(path, month)
        source = path.parent.parent / "SOURCE.md"
        note = (
            f"\n## January 2027 rolling refresh (2026-12-23)\n\n"
            f"Extended `2027/january.json` through day {max(live_jan)} from the "
            f"official gebedstijden table. Iqamah remains begins-only (same as "
            f"days 1–18); Hissa sticky delays not applied to January rows.\n"
        )
        text = source.read_text()
        if "January 2027 rolling refresh (2026-12-23)" not in text:
            source.write_text(text.rstrip() + "\n" + note)
            changes.append("essalam SOURCE.md noted Jan 19-21 extension")
    return changes


def main() -> None:
    for name, fn in [
        ("wybourn-islamic-centre", patch_wybourn),
        ("baitul-mukarram-sheffield", patch_baitul),
        ("essalam-mosque", extend_essalam_january),
    ]:
        changes = fn()
        print(f"== {name}: {len(changes)} change(s)")
        for c in changes:
            print(f"  - {c}")


if __name__ == "__main__":
    main()
