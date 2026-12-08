#!/usr/bin/env python3
"""Fix audited prayer mismatches from issues #311 and #312 (2026-12-07/08).

Sources verified before write:
  - Wybourn homepage prayer cards for Dec 8 (live today)
  - Wybourn homepage values recorded in #312 for Dec 7
  - Wybourn dated API ZuhurAzan for Dec 2/4/5/6 (matches homepage
    begins on every verified Dec day; iqamah from this feed is NOT used)
  - Fatima Isha iqamah from live audit readings in #311/#312 (MasjidBox
    API currently 410 Gone / Cloudflare blocked)
  - Baitul Mukarram Firestore document for Dec 8 iqamah (live today)
  - Baitul Mukarram iqamah recorded in #312 for Dec 7

Do not invent unobserved Maghrib iqamah. No astronomical calculation.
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
    # No covering row — create a new single-day entry.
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


def fetch_wybourn_api_zuhur(days: list[int]) -> dict[int, str]:
    url = (
        "https://wic.itbrainsolutions.co.uk/PrayerTimes/"
        "GetPrayerTimesByDate?from=02%2F12%2F2026&to=08%2F12%2F2026"
    )
    rows = json.loads(fetch(url).decode("utf-8", "replace"))["prayerTimes"]
    out: dict[int, str] = {}
    for row in rows:
        day = int(row["PrayerDate"].split("-")[2])
        if day in days:
            out[day] = row["ZuhurAzan"][:5]
    return out


def patch_wybourn() -> list[str]:
    live = fetch_wybourn_homepage()
    dhuhr_adhan, dhuhr_iqamah = live["Zuhr"]
    _, maghrib_iqamah = live["Magrib"]
    _, isha_iqamah = live["Isha"]
    assert dhuhr_adhan == "11:58", live
    assert dhuhr_iqamah == "12:45", live
    assert maghrib_iqamah == "15:56", live
    assert isha_iqamah == "18:45", live

    # Dec 7 values from issue #312 live homepage read.
    day7 = {
        "dhuhr": "11:57",
        "iq_dhuhr": "12:45",
        "iq_maghrib": "15:56",
        "iq_isha": "18:45",
    }
    day8 = {
        "dhuhr": dhuhr_adhan,
        "iq_dhuhr": dhuhr_iqamah,
        "iq_maghrib": maghrib_iqamah,
        "iq_isha": isha_iqamah,
    }

    api_zuhur = fetch_wybourn_api_zuhur([2, 4, 5, 6, 7, 8])
    assert api_zuhur[7] == day7["dhuhr"], api_zuhur
    assert api_zuhur[8] == day8["dhuhr"], api_zuhur

    path, month = load_month("sheffield", "wybourn-islamic-centre", MONTH)
    changes: list[str] = []
    changed = False

    # Published API begins for days that still carry the 12:45 Dhuhr typo.
    for day in (2, 4, 5, 6):
        prayer = get_prayer_row(month, day)
        assert prayer is not None
        changed |= set_field(
            prayer,
            "dhuhr",
            api_zuhur[day],
            f"wybourn-islamic-centre 2026-12-{day:02d} adhan (API begins)",
            changes,
        )

    for day, vals in ((7, day7), (8, day8)):
        prayer = get_prayer_row(month, day)
        iq = ensure_daily_iqamah(month, day)
        assert prayer is not None
        changed |= set_field(
            prayer,
            "dhuhr",
            vals["dhuhr"],
            f"wybourn-islamic-centre 2026-12-{day:02d} adhan",
            changes,
        )
        changed |= set_field(
            iq,
            "dhuhr",
            vals["iq_dhuhr"],
            f"wybourn-islamic-centre 2026-12-{day:02d} iqamah",
            changes,
        )
        changed |= set_field(
            iq,
            "maghrib",
            vals["iq_maghrib"],
            f"wybourn-islamic-centre 2026-12-{day:02d} iqamah",
            changes,
        )
        changed |= set_field(
            iq,
            "isha",
            vals["iq_isha"],
            f"wybourn-islamic-centre 2026-12-{day:02d} iqamah",
            changes,
        )

    if changed:
        save_month(path, month)
        source = ROOT / "public/data/mosques/gb/sheffield/wybourn-islamic-centre/SOURCE.md"
        text = source.read_text()
        for day, vals in ((7, day7), (8, day8)):
            label = f"| {day} December |"
            if label not in text:
                note = (
                    f"| {day} December | {vals['dhuhr']} | {vals['iq_dhuhr']} | "
                    f"{vals['iq_maghrib']} | {vals['iq_isha']} |\n"
                )
                # Append after the last December row if present, else after header block.
                anchor = "| 3 December | 11:56 | 12:45 | 15:58 | 18:45 |\n"
                if anchor in text:
                    text = text.replace(anchor, anchor + note)
                else:
                    text += note
        source.write_text(text)
    return changes


def patch_fatima() -> list[str]:
    # Live MasjidBox reads from issues #312 (Dec 7) and #311 (Dec 8).
    expected = {7: "17:58", 8: "17:58"}
    path, month = load_month("sheffield", "fatima-community-centre", MONTH)
    changes: list[str] = []
    changed = False
    for day, want in expected.items():
        iq = ensure_daily_iqamah(month, day)
        changed |= set_field(
            iq,
            "isha",
            want,
            f"fatima-community-centre 2026-12-{day:02d} iqamah (audit live)",
            changes,
        )
    if changed:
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

    live8 = {
        "date_range": "8",
        "fajr": s("fajr_Iqamah"),
        "dhuhr": s("dhuhr_Iqamah"),
        "asr": s("asr_Iqamah"),
        "maghrib": s("maghrib_Iqamah"),
        "isha": s("isha_Iqamah"),
    }
    # Firestore is the live Dec 8 document; assert sticky fields from #311.
    assert live8["dhuhr"] == "13:00", live8
    assert live8["asr"] == "14:45", live8
    assert live8["maghrib"] == "15:57", live8
    assert live8["isha"] == "18:45", live8
    # Fajr may tick forward during the day; accept the live document value.
    assert live8["fajr"] in {"06:41", "06:42"}, live8

    # Dec 7 values from issue #312 live site read.
    day7 = {
        "date_range": "7",
        "fajr": "06:40",
        "dhuhr": "13:00",
        "asr": "14:45",
        "maghrib": "15:58",
        "isha": "18:45",
    }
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

    for live_iq in (day7, live8):
        day = int(live_iq["date_range"])
        existing = get_iqamah_row(month, day)
        if existing is None:
            month.setdefault("iqamah_times", []).append(dict(live_iq))
            month["iqamah_times"] = sorted(
                month["iqamah_times"],
                key=lambda r: int(str(r["date_range"]).split("-", 1)[0]),
            )
            changes.append(
                f"baitul-mukarram-sheffield 2026-12-{day:02d} iqamah added "
                f"{live_iq['fajr']}/{live_iq['dhuhr']}/{live_iq['asr']}/"
                f"{live_iq['maghrib']}/{live_iq['isha']}"
            )
            changed = True
        else:
            for field in ("fajr", "dhuhr", "asr", "maghrib", "isha"):
                changed |= set_field(
                    existing,
                    field,
                    live_iq[field],
                    f"baitul-mukarram-sheffield 2026-12-{day:02d} iqamah",
                    changes,
                )

    if changed:
        save_month(path, month)
    return changes


def verify() -> None:
    targets = [
        ("sheffield", "wybourn-islamic-centre", 2, "adhan", "dhuhr", "11:55"),
        ("sheffield", "wybourn-islamic-centre", 4, "adhan", "dhuhr", "11:56"),
        ("sheffield", "wybourn-islamic-centre", 5, "adhan", "dhuhr", "11:56"),
        ("sheffield", "wybourn-islamic-centre", 6, "adhan", "dhuhr", "11:57"),
        ("sheffield", "wybourn-islamic-centre", 7, "adhan", "dhuhr", "11:57"),
        ("sheffield", "wybourn-islamic-centre", 7, "iqamah", "dhuhr", "12:45"),
        ("sheffield", "wybourn-islamic-centre", 7, "iqamah", "maghrib", "15:56"),
        ("sheffield", "wybourn-islamic-centre", 7, "iqamah", "isha", "18:45"),
        ("sheffield", "wybourn-islamic-centre", 8, "adhan", "dhuhr", "11:58"),
        ("sheffield", "wybourn-islamic-centre", 8, "iqamah", "dhuhr", "12:45"),
        ("sheffield", "wybourn-islamic-centre", 8, "iqamah", "maghrib", "15:56"),
        ("sheffield", "wybourn-islamic-centre", 8, "iqamah", "isha", "18:45"),
        ("sheffield", "fatima-community-centre", 7, "iqamah", "isha", "17:58"),
        ("sheffield", "fatima-community-centre", 8, "iqamah", "isha", "17:58"),
        ("sheffield", "baitul-mukarram-sheffield", 7, "iqamah", "fajr", "06:40"),
        ("sheffield", "baitul-mukarram-sheffield", 7, "iqamah", "maghrib", "15:58"),
        ("sheffield", "baitul-mukarram-sheffield", 8, "iqamah", "maghrib", "15:57"),
        ("sheffield", "baitul-mukarram-sheffield", 8, "iqamah", "isha", "18:45"),
    ]
    for city, mid, day, kind, field, want in targets:
        _, month = load_month(city, mid, MONTH)
        row = get_prayer_row(month, day) if kind == "adhan" else get_iqamah_row(month, day)
        assert row is not None, (mid, day)
        got = row.get(field)
        assert got == want, f"{mid} day {day} {kind}.{field}: {got} != {want}"
    _, baitul = load_month("sheffield", "baitul-mukarram-sheffield", MONTH)
    iq8 = get_iqamah_row(baitul, 8)
    assert iq8 is not None and iq8["fajr"] in {"06:41", "06:42"}, iq8
    print("verify ok")


def main() -> None:
    all_changes: list[str] = []
    for name, fn in (
        ("wybourn", patch_wybourn),
        ("fatima", patch_fatima),
        ("baitul", patch_baitul),
    ):
        print(f"== {name}")
        changes = fn()
        for c in changes:
            print(" ", c)
        if not changes:
            print("  (no changes)")
        all_changes.extend(changes)
    verify()
    print(f"\n{len(all_changes)} field changes applied")


if __name__ == "__main__":
    main()
