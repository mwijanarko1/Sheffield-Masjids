#!/usr/bin/env python3
"""Fix audited prayer mismatches from issues #257 and #258.

#257 Whitehaven: congregation settings for 2026-11-29 only (do not extrapolate).
#258 Wybourn homepage cards; Madni Mawaqit day 29; Baitul Mukarram Firestore
     iqamah for today. Hanfia: follow MasjidBox Isha iqamah 18:30 (not Facebook).
"""
from __future__ import annotations

import json
import re
import urllib.request
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
UA = {"User-Agent": "sheffield-masjids/1.0"}
LONDON = ZoneInfo("Europe/London")
MASJIDBOX_APIKEY = "JejYcMS7hsOsZTPDk2ZhKOAlW9IyQ6Px"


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


def extract_json_array_after(html: str, marker: str):
    i = html.find(marker)
    if i < 0:
        raise RuntimeError(f"marker not found: {marker}")
    i = i + len(marker) - 1
    if html[i] != "[":
        raise RuntimeError(f"expected '[' after {marker}")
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
    if isinstance(token, str) and token.startswith("+"):
        h, m = map(int, adhan.split(":"))
        total = h * 60 + m + int(token[1:])
        return f"{total // 60:02d}:{total % 60:02d}"
    return token


def patch_whitehaven() -> list[str]:
    """#257: manual congregation Fajr 07:00 and Asr 14:00 for 29 Nov only."""
    path, month = load_month("whitehaven", "whitehaven-mosque", "november")
    live = json.loads(
        urllib.request.urlopen(
            urllib.request.Request("https://www.whitehavenmosque.org.uk/api/data", headers=UA),
            timeout=45,
        ).read()
    )
    prayers = live["congregation"]["prayers"]
    fajr = prayers["fajr"]["time"]
    asr = prayers["asr"]["time"]
    assert fajr == "07:00" and asr == "14:00", (fajr, asr)

    iq = get_iqamah_row(month, 29)
    assert iq is not None
    changes: list[str] = []
    changed = False
    changed |= set_field(iq, "fajr", fajr, "whitehaven-mosque 2026-11-29 iqamah", changes)
    changed |= set_field(iq, "asr", asr, "whitehaven-mosque 2026-11-29 iqamah", changes)
    if changed:
        save_month(path, month)
    return changes


def patch_wybourn() -> list[str]:
    """#258: homepage begins/iqamah cards for 2026-11-29."""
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
    prayer = get_prayer_row(month, 29)
    iq = get_iqamah_row(month, 29)
    assert prayer and iq
    changes: list[str] = []
    changed = False
    changed |= set_field(
        prayer, "dhuhr", dhuhr_adhan, "wybourn-islamic-centre 2026-11-29 adhan", changes
    )
    changed |= set_field(
        iq, "dhuhr", dhuhr_iqamah, "wybourn-islamic-centre 2026-11-29 iqamah", changes
    )
    changed |= set_field(
        iq, "maghrib", maghrib_iqamah, "wybourn-islamic-centre 2026-11-29 iqamah", changes
    )
    if changed:
        save_month(path, month)
        source = ROOT / "public/data/mosques/gb/sheffield/wybourn-islamic-centre/SOURCE.md"
        note = (
            f"| 29 November | {dhuhr_adhan} | {dhuhr_iqamah} | {maghrib_iqamah} | "
            "(unchanged) |\n"
        )
        text = source.read_text()
        if "29 November" not in text:
            # Append after the last dated row in the daily corrections table.
            text = text.replace(
                "| 28 November | 11:54 | 12:45 | 16:02 | (unchanged) |\n",
                "| 28 November | 11:54 | 12:45 | 16:02 | (unchanged) |\n" + note,
            )
            source.write_text(text)
    return changes


def patch_madni() -> list[str]:
    """#258: Madni Mawaqit calendar + iqamaCalendar for 2026-11-29."""
    html = urllib.request.urlopen(
        urllib.request.Request(
            "https://mawaqit.net/en/madni-masjid-nottingham-ng7-6hx-united-kingdom",
            headers=UA,
        ),
        timeout=45,
    ).read().decode("utf-8", "replace")
    calendar = extract_json_array_after(html, '"calendar":[')
    iqama_calendar = extract_json_array_after(html, '"iqamaCalendar":[')
    nov = calendar[10]
    iq_nov = iqama_calendar[10]
    adhan = nov["29"]  # fajr, shuruq, dhuhr, asr, maghrib, isha
    iq_raw = iq_nov["29"]
    live_prayer = {
        "fajr": adhan[0],
        "shurooq": adhan[1],
        "dhuhr": adhan[2],
        "asr": adhan[3],
        "maghrib": adhan[4],
        "isha": adhan[5],
    }
    live_iq = {
        "fajr": resolve_iqamah(adhan[0], iq_raw[0]),
        "dhuhr": resolve_iqamah(adhan[2], iq_raw[1]),
        "asr": resolve_iqamah(adhan[3], iq_raw[2]),
        "maghrib": resolve_iqamah(adhan[4], iq_raw[3]),
        "isha": resolve_iqamah(adhan[5], iq_raw[4]),
    }

    path, month = load_month("nottingham", "madni-masjid", "november")
    prayer = get_prayer_row(month, 29)
    iq = get_iqamah_row(month, 29)
    assert prayer and iq
    changes: list[str] = []
    changed = False
    for field in ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"):
        changed |= set_field(
            prayer, field, live_prayer[field], "madni-masjid 2026-11-29 adhan", changes
        )
    for field in ("fajr", "dhuhr", "asr", "maghrib", "isha"):
        changed |= set_field(
            iq, field, live_iq[field], "madni-masjid 2026-11-29 iqamah", changes
        )
    if changed:
        save_month(path, month)
    return changes


def patch_hanfia() -> list[str]:
    """#258: prefer MasjidBox Isha iqamah 18:30 over the Facebook timetable image."""
    url = (
        "https://api.masjidbox.com/1.0/masjidbox/landing/athany/"
        "hanfia-masjid-and-islamic-cultural-centre?get=at&days=7&begin=2026-11-29"
    )
    req = urllib.request.Request(url, headers={**UA, "apikey": MASJIDBOX_APIKEY})
    timetable = json.loads(urllib.request.urlopen(req, timeout=45).read()).get(
        "timetable"
    ) or []
    day = next(t for t in timetable if str(t.get("date", "")).startswith("2026-11-29"))
    isha = (day.get("iqamah") or {}).get("isha")
    if isinstance(isha, list):
        isha = isha[0] if isha else None
    if isinstance(isha, str) and "T" in isha:
        isha = (
            datetime.fromisoformat(isha.replace("Z", "+00:00"))
            .astimezone(LONDON)
            .strftime("%H:%M")
        )
    assert isha == "18:30", isha

    path, month = load_month(
        "sheffield", "hanfia-masjid-and-islamic-cultural-centre", "november"
    )
    iq = get_iqamah_row(month, 29)
    assert iq is not None
    changes: list[str] = []
    if set_field(iq, "isha", isha, "hanfia 2026-11-29 iqamah (MasjidBox)", changes):
        save_month(path, month)
    else:
        changes.append(
            "hanfia 2026-11-29 iqamah isha already 18:30 (MasjidBox; Facebook 19:00 ignored)"
        )
    return changes


def patch_baitul() -> list[str]:
    """#258: add today's Firestore iqamah row (daily doc; do not invent other days)."""
    url = (
        "https://firestore.googleapis.com/v1/projects/jellylabsprojects/"
        "databases/baitulmukarram/documents/prayertimes/times"
    )
    fields = json.loads(
        urllib.request.urlopen(
            urllib.request.Request(url, headers=UA), timeout=45
        ).read()
    )["fields"]

    def s(key: str) -> str:
        return fields[key]["stringValue"]

    live_iq = {
        "date_range": "29",
        "fajr": s("fajr_Iqamah"),
        "dhuhr": s("dhuhr_Iqamah"),
        "asr": s("asr_Iqamah"),
        "maghrib": s("maghrib_Iqamah"),
        "isha": s("isha_Iqamah"),
    }
    jummah = f"{s('jumma1')} / {s('jumma2')}"

    # Keep adhan aligned with the refreshed daily doc for today.
    live_prayer = {
        "fajr": s("fajr"),
        "dhuhr": s("dhuhr"),
        "asr": s("asr"),
        "maghrib": s("maghrib"),
        "isha": s("isha"),
    }

    path, month = load_month("sheffield", "baitul-mukarram-sheffield", "november")
    changes: list[str] = []
    changed = False

    prayer = get_prayer_row(month, 29)
    assert prayer is not None
    for field, value in live_prayer.items():
        changed |= set_field(
            prayer, field, value, "baitul-mukarram-sheffield 2026-11-29 adhan", changes
        )

    if month.get("jummah_iqamah") != jummah:
        changes.append(
            f"baitul-mukarram-sheffield november jummah "
            f"{month.get('jummah_iqamah')} -> {jummah}"
        )
        month["jummah_iqamah"] = jummah
        changed = True

    existing = get_iqamah_row(month, 29)
    if existing is None:
        month.setdefault("iqamah_times", []).append(live_iq)
        month["iqamah_times"] = sorted(
            month["iqamah_times"],
            key=lambda r: int(str(r["date_range"]).split("-", 1)[0]),
        )
        changes.append(
            "baitul-mukarram-sheffield 2026-11-29 iqamah added "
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
                "baitul-mukarram-sheffield 2026-11-29 iqamah",
                changes,
            )

    if changed:
        save_month(path, month)
    return changes


def verify() -> None:
    targets = [
        ("whitehaven", "whitehaven-mosque", "november", 29, "iqamah", "fajr", "07:00"),
        ("whitehaven", "whitehaven-mosque", "november", 29, "iqamah", "asr", "14:00"),
        ("sheffield", "wybourn-islamic-centre", "november", 29, "adhan", "dhuhr", "11:54"),
        ("sheffield", "wybourn-islamic-centre", "november", 29, "iqamah", "dhuhr", "12:45"),
        ("sheffield", "wybourn-islamic-centre", "november", 29, "iqamah", "maghrib", "16:01"),
        ("nottingham", "madni-masjid", "november", 29, "adhan", "shurooq", "07:49"),
        ("nottingham", "madni-masjid", "november", 29, "adhan", "dhuhr", "11:59"),
        ("nottingham", "madni-masjid", "november", 29, "adhan", "maghrib", "15:56"),
        ("nottingham", "madni-masjid", "november", 29, "iqamah", "fajr", "07:00"),
        ("nottingham", "madni-masjid", "november", 29, "iqamah", "asr", "14:15"),
        ("nottingham", "madni-masjid", "november", 29, "iqamah", "maghrib", "15:58"),
        ("nottingham", "madni-masjid", "november", 29, "iqamah", "isha", "19:00"),
        (
            "sheffield",
            "hanfia-masjid-and-islamic-cultural-centre",
            "november",
            29,
            "iqamah",
            "isha",
            "18:30",
        ),
        (
            "sheffield",
            "baitul-mukarram-sheffield",
            "november",
            29,
            "iqamah",
            "fajr",
            "06:31",
        ),
        (
            "sheffield",
            "baitul-mukarram-sheffield",
            "november",
            29,
            "iqamah",
            "dhuhr",
            "13:00",
        ),
        (
            "sheffield",
            "baitul-mukarram-sheffield",
            "november",
            29,
            "iqamah",
            "asr",
            "14:45",
        ),
        (
            "sheffield",
            "baitul-mukarram-sheffield",
            "november",
            29,
            "iqamah",
            "maghrib",
            "16:02",
        ),
        (
            "sheffield",
            "baitul-mukarram-sheffield",
            "november",
            29,
            "iqamah",
            "isha",
            "18:45",
        ),
    ]
    failed = 0
    for city, mid, month_name, day, kind, field, expected in targets:
        _, month = load_month(city, mid, month_name)
        if kind == "adhan":
            got = (get_prayer_row(month, day) or {}).get(field)
        else:
            got = (get_iqamah_row(month, day) or {}).get(field)
        ok = got == expected
        print(("OK" if ok else "FAIL"), mid, month_name, day, kind, field, got)
        if not ok:
            failed += 1
    if failed:
        raise SystemExit(f"{failed} verification failures")


def main() -> None:
    changes: list[str] = []
    changes.extend(patch_whitehaven())
    changes.extend(patch_wybourn())
    changes.extend(patch_madni())
    changes.extend(patch_hanfia())
    changes.extend(patch_baitul())
    print(f"\n{len(changes)} cell updates")
    for c in changes:
        print(" ", c)
    print("\nVerifying issue targets...")
    verify()
    print("All issue targets OK")


if __name__ == "__main__":
    main()
