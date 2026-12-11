#!/usr/bin/env python3
"""Fix audited prayer mismatches from issues #253, #254, and #255.

#253 Whitehaven: congregation settings for 2026-11-28 only (do not extrapolate).
#254 Wybourn homepage cards, Andalus daily API, Baitul Firestore iqamah for today.
#255 Madinat al Zahra MasjidBox Jumuah; Masjid Mahmoodia Batley Dec Isha jamat.
"""
from __future__ import annotations

import json
import re
import urllib.request
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
LONDON = ZoneInfo("Europe/London")
UA = {"User-Agent": "sheffield-masjids/1.0"}
APIKEY = "JejYcMS7hsOsZTPDk2ZhKOAlW9IyQ6Px"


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


def to_24h(token: str) -> str:
    return datetime.strptime(token.strip(), "%I:%M %p").strftime("%H:%M")


def patch_whitehaven() -> list[str]:
    """#253: manual congregation Fajr 07:00 and Asr 14:00 for 28 Nov only."""
    path, month = load_month("whitehaven", "whitehaven-mosque", "november")
    iq = get_iqamah_row(month, 28)
    assert iq is not None
    changes: list[str] = []
    changed = False
    changed |= set_field(iq, "fajr", "07:00", "whitehaven-mosque 2026-11-28 iqamah", changes)
    changed |= set_field(iq, "asr", "14:00", "whitehaven-mosque 2026-11-28 iqamah", changes)
    if changed:
        save_month(path, month)
    return changes


def patch_wybourn() -> list[str]:
    """#254: homepage begins/iqamah cards for 2026-11-28."""
    html = urllib.request.urlopen(
        urllib.request.Request("https://wybournislamiccentre.org/", headers=UA),
        timeout=45,
    ).read().decode("utf-8", "replace")
    parsed = {
        name: (to_24h(begins), to_24h(iqamah))
        for name, begins, iqamah in re.findall(
            r'<h4 class="mb-0">([^<]+)</h4>\s*'
            r'<p class="mb-0">Begins:\s*([^<]+)</p>\s*'
            r'<p class="mb-0">Iqamah:\s*([^<]+)</p>',
            html,
        )
    }
    dhuhr_adhan, dhuhr_iqamah = parsed["Zuhr"]
    _, maghrib_iqamah = parsed["Magrib"]

    path, month = load_month("sheffield", "wybourn-islamic-centre", "november")
    prayer = get_prayer_row(month, 28)
    iq = get_iqamah_row(month, 28)
    assert prayer and iq
    changes: list[str] = []
    changed = False
    changed |= set_field(
        prayer, "dhuhr", dhuhr_adhan, "wybourn-islamic-centre 2026-11-28 adhan", changes
    )
    changed |= set_field(
        iq, "dhuhr", dhuhr_iqamah, "wybourn-islamic-centre 2026-11-28 iqamah", changes
    )
    changed |= set_field(
        iq, "maghrib", maghrib_iqamah, "wybourn-islamic-centre 2026-11-28 iqamah", changes
    )
    if changed:
        save_month(path, month)
        source = ROOT / "public/data/mosques/gb/sheffield/wybourn-islamic-centre/SOURCE.md"
        note = (
            f"| 28 November | {dhuhr_adhan} | {dhuhr_iqamah} | {maghrib_iqamah} | "
            "(unchanged) |\n"
        )
        text = source.read_text()
        if "28 November" not in text:
            text = text.replace(
                "| 26 November | 11:53 | 12:45 | 16:04 | (unchanged) |\n",
                "| 26 November | 11:53 | 12:45 | 16:04 | (unchanged) |\n" + note,
            )
            source.write_text(text)
    return changes


def patch_andalus() -> list[str]:
    """#254: official daily API for 2026-11-28 adhan cells."""
    req = urllib.request.Request("https://www.andalus.org.uk/api/data", headers=UA)
    with urllib.request.urlopen(req, timeout=45) as resp:
        prayer = json.load(resp)["prayer"]
    path, month = load_month("sheffield", "andalus-community-centre", "november")
    row = get_prayer_row(month, 28)
    assert row is not None
    changes: list[str] = []
    changed = False
    changed |= set_field(
        row, "fajr", prayer["fajr"]["azan"], "andalus-community-centre 2026-11-28 adhan", changes
    )
    changed |= set_field(
        row,
        "maghrib",
        prayer["maghrib"]["azan"],
        "andalus-community-centre 2026-11-28 adhan",
        changes,
    )
    if changed:
        save_month(path, month)
    return changes


def patch_baitul() -> list[str]:
    """#254: add today's Firestore iqamah row (daily doc; do not invent other days)."""
    url = (
        "https://firestore.googleapis.com/v1/projects/jellylabsprojects/"
        "databases/baitulmukarram/documents/prayertimes/times"
    )
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=45) as resp:
        fields = json.load(resp)["fields"]

    def s(key: str) -> str:
        return fields[key]["stringValue"]

    live_iq = {
        "date_range": "28",
        "fajr": s("fajr_Iqamah"),
        "dhuhr": s("dhuhr_Iqamah"),
        "asr": s("asr_Iqamah"),
        "maghrib": s("maghrib_Iqamah"),
        "isha": s("isha_Iqamah"),
    }
    jummah = f"{s('jumma1')} / {s('jumma2')}"

    path, month = load_month("sheffield", "baitul-mukarram-sheffield", "november")
    changes: list[str] = []
    changed = False

    if month.get("jummah_iqamah") != jummah:
        changes.append(
            f"baitul-mukarram-sheffield november jummah "
            f"{month.get('jummah_iqamah')} -> {jummah}"
        )
        month["jummah_iqamah"] = jummah
        changed = True

    existing = get_iqamah_row(month, 28)
    if existing is None:
        month.setdefault("iqamah_times", []).append(live_iq)
        month["iqamah_times"] = sorted(
            month["iqamah_times"],
            key=lambda r: int(str(r["date_range"]).split("-", 1)[0]),
        )
        changes.append(
            "baitul-mukarram-sheffield 2026-11-28 iqamah added "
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
                "baitul-mukarram-sheffield 2026-11-28 iqamah",
                changes,
            )

    if changed:
        save_month(path, month)
    return changes


def patch_madinat() -> list[str]:
    """#255: MasjidBox Jumuah start+iqamah are both 13:00 on 4 Dec."""
    url = (
        "https://api.masjidbox.com/1.0/masjidbox/landing/athany/madinat-al-zahra"
        "?get=at&days=7&begin=2026-12-01"
    )
    req = urllib.request.Request(url, headers={**UA, "apikey": APIKEY})
    with urllib.request.urlopen(req, timeout=45) as resp:
        timetable = json.load(resp).get("timetable") or []
    day = next(t for t in timetable if t["date"].startswith("2026-12-04"))
    jumuah = (day.get("iqamah") or {}).get("jumuah") or day.get("jumuah") or []
    assert jumuah, "Madinat MasjidBox returned no Jumuah for 2026-12-04"
    live = datetime.fromisoformat(jumuah[0].replace("Z", "+00:00")).astimezone(LONDON)
    live_hhmm = live.strftime("%H:%M")

    path, month = load_month("bradford", "madinat-al-zahra", "december")
    changes: list[str] = []
    old = month.get("jummah_iqamah")
    if old != live_hhmm:
        month["jummah_iqamah"] = live_hhmm
        save_month(path, month)
        changes.append(f"madinat-al-zahra december jummah {old} -> {live_hhmm}")
    return changes


def patch_mahmoodia() -> list[str]:
    """#255: Batley monthly API Isha jamat for Dec 5-6."""
    url = "https://batleysalaahtimes.com/api/monthly-timetable.php?mosque_id=26&month=2026-12"
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=45) as resp:
        schedule = json.load(resp)["monthly_schedule"]

    path, month = load_month("batley", "masjid-mahmoodia", "december")
    changes: list[str] = []
    changed = False
    for ds, prayers in sorted(schedule.items()):
        day = int(ds.split("-")[2])
        isha = next(p for p in prayers if p["prayer_name"] == "Isha")
        live = isha["jamaat_time"][:5]
        iq = get_iqamah_row(month, day)
        assert iq is not None
        if set_field(iq, "isha", live, f"masjid-mahmoodia 2026-12-{day:02d} iqamah", changes):
            changed = True
    if changed:
        save_month(path, month)
    return changes


def verify() -> None:
    targets = [
        ("whitehaven", "whitehaven-mosque", "november", 28, "iqamah", "fajr", "07:00"),
        ("whitehaven", "whitehaven-mosque", "november", 28, "iqamah", "asr", "14:00"),
        ("sheffield", "wybourn-islamic-centre", "november", 28, "adhan", "dhuhr", "11:54"),
        ("sheffield", "wybourn-islamic-centre", "november", 28, "iqamah", "dhuhr", "12:45"),
        ("sheffield", "wybourn-islamic-centre", "november", 28, "iqamah", "maghrib", "16:02"),
        ("sheffield", "andalus-community-centre", "november", 28, "adhan", "fajr", "05:48"),
        ("sheffield", "andalus-community-centre", "november", 28, "adhan", "maghrib", "15:59"),
        (
            "sheffield",
            "baitul-mukarram-sheffield",
            "november",
            28,
            "iqamah",
            "fajr",
            "06:29",
        ),
        (
            "sheffield",
            "baitul-mukarram-sheffield",
            "november",
            28,
            "iqamah",
            "dhuhr",
            "13:00",
        ),
        (
            "sheffield",
            "baitul-mukarram-sheffield",
            "november",
            28,
            "iqamah",
            "asr",
            "14:45",
        ),
        (
            "sheffield",
            "baitul-mukarram-sheffield",
            "november",
            28,
            "iqamah",
            "maghrib",
            "16:02",
        ),
        (
            "sheffield",
            "baitul-mukarram-sheffield",
            "november",
            28,
            "iqamah",
            "isha",
            "18:45",
        ),
        ("bradford", "madinat-al-zahra", "december", None, "jummah", "", "13:00"),
        ("batley", "masjid-mahmoodia", "december", 5, "iqamah", "isha", "18:00"),
        ("batley", "masjid-mahmoodia", "december", 6, "iqamah", "isha", "18:00"),
    ]
    failed = 0
    for city, mid, month_name, day, kind, field, expected in targets:
        _, month = load_month(city, mid, month_name)
        if kind == "jummah":
            got = month.get("jummah_iqamah")
        elif kind == "adhan":
            got = (get_prayer_row(month, day) or {}).get(field)
        else:
            got = (get_iqamah_row(month, day) or {}).get(field)
        ok = got == expected
        print(("OK" if ok else "FAIL"), mid, month_name, day, kind, field or "jummah", got)
        if not ok:
            failed += 1
    if failed:
        raise SystemExit(f"{failed} verification failures")


def main() -> None:
    changes: list[str] = []
    changes.extend(patch_whitehaven())
    changes.extend(patch_wybourn())
    changes.extend(patch_andalus())
    changes.extend(patch_baitul())
    changes.extend(patch_madinat())
    changes.extend(patch_mahmoodia())
    print(f"\n{len(changes)} cell updates")
    for c in changes:
        print(" ", c)
    print("\nVerifying issue targets...")
    verify()
    print("All issue targets OK")


if __name__ == "__main__":
    main()
