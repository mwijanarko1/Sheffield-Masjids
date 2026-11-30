#!/usr/bin/env python3
"""Fix audited prayer mismatches from issues #260 and #261 (2026-11-30).

#260 Whitehaven: congregation settings Fajr 07:00 and Asr 14:00 for 30 Nov only.
#261 Wybourn homepage cards; Madni Mawaqit day 30; Baitul Mukarram Firestore
     iqamah for today. Do not extrapolate to other days.
"""
from __future__ import annotations

import json
import re
import urllib.request
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
UA = {"User-Agent": "sheffield-masjids/1.0"}
DAY = 30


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
    """#260: manual congregation Fajr 07:00 and Asr 14:00 for 30 Nov only."""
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

    iq = get_iqamah_row(month, DAY)
    assert iq is not None
    changes: list[str] = []
    changed = False
    changed |= set_field(iq, "fajr", fajr, f"whitehaven-mosque 2026-11-{DAY} iqamah", changes)
    changed |= set_field(iq, "asr", asr, f"whitehaven-mosque 2026-11-{DAY} iqamah", changes)
    if changed:
        save_month(path, month)
    return changes


def patch_wybourn() -> list[str]:
    """#261: homepage begins/iqamah cards for 2026-11-30."""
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
    assert dhuhr_adhan == "11:55", dhuhr_adhan
    assert dhuhr_iqamah == "12:45", dhuhr_iqamah
    assert maghrib_iqamah == "16:00", maghrib_iqamah

    path, month = load_month("sheffield", "wybourn-islamic-centre", "november")
    prayer = get_prayer_row(month, DAY)
    iq = get_iqamah_row(month, DAY)
    assert prayer and iq
    changes: list[str] = []
    changed = False
    changed |= set_field(
        prayer, "dhuhr", dhuhr_adhan, f"wybourn-islamic-centre 2026-11-{DAY} adhan", changes
    )
    changed |= set_field(
        iq, "dhuhr", dhuhr_iqamah, f"wybourn-islamic-centre 2026-11-{DAY} iqamah", changes
    )
    changed |= set_field(
        iq, "maghrib", maghrib_iqamah, f"wybourn-islamic-centre 2026-11-{DAY} iqamah", changes
    )
    if changed:
        save_month(path, month)
        source = ROOT / "public/data/mosques/gb/sheffield/wybourn-islamic-centre/SOURCE.md"
        note = (
            f"| 30 November | {dhuhr_adhan} | {dhuhr_iqamah} | {maghrib_iqamah} | "
            "(unchanged) |\n"
        )
        text = source.read_text()
        if "30 November" not in text:
            text = text.replace(
                "| 29 November | 11:54 | 12:45 | 16:01 | (unchanged) |\n",
                "| 29 November | 11:54 | 12:45 | 16:01 | (unchanged) |\n" + note,
            )
            source.write_text(text)
    return changes


def patch_madni() -> list[str]:
    """#261: Madni Mawaqit calendar + iqamaCalendar for 2026-11-30."""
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
    day_key = str(DAY)
    adhan = nov[day_key]
    iq_raw = iq_nov[day_key]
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
    prayer = get_prayer_row(month, DAY)
    iq = get_iqamah_row(month, DAY)
    assert prayer and iq
    changes: list[str] = []
    changed = False
    for field in ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"):
        changed |= set_field(
            prayer, field, live_prayer[field], f"madni-masjid 2026-11-{DAY} adhan", changes
        )
    for field in ("fajr", "dhuhr", "asr", "maghrib", "isha"):
        changed |= set_field(
            iq, field, live_iq[field], f"madni-masjid 2026-11-{DAY} iqamah", changes
        )
    if changed:
        save_month(path, month)
    return changes


def patch_baitul() -> list[str]:
    """#261: add today's Firestore iqamah row (daily doc; do not invent other days)."""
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
        "date_range": str(DAY),
        "fajr": s("fajr_Iqamah"),
        "dhuhr": s("dhuhr_Iqamah"),
        "asr": s("asr_Iqamah"),
        "maghrib": s("maghrib_Iqamah"),
        "isha": s("isha_Iqamah"),
    }
    jummah = f"{s('jumma1')} / {s('jumma2')}"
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

    prayer = get_prayer_row(month, DAY)
    assert prayer is not None
    for field, value in live_prayer.items():
        changed |= set_field(
            prayer, field, value, f"baitul-mukarram-sheffield 2026-11-{DAY} adhan", changes
        )

    if month.get("jummah_iqamah") != jummah:
        changes.append(
            f"baitul-mukarram-sheffield november jummah "
            f"{month.get('jummah_iqamah')} -> {jummah}"
        )
        month["jummah_iqamah"] = jummah
        changed = True

    existing = get_iqamah_row(month, DAY)
    if existing is None:
        month.setdefault("iqamah_times", []).append(live_iq)
        month["iqamah_times"] = sorted(
            month["iqamah_times"],
            key=lambda r: int(str(r["date_range"]).split("-", 1)[0]),
        )
        changes.append(
            f"baitul-mukarram-sheffield 2026-11-{DAY} iqamah added "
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
                f"baitul-mukarram-sheffield 2026-11-{DAY} iqamah",
                changes,
            )

    if changed:
        save_month(path, month)
    return changes


def verify() -> None:
    targets = [
        ("whitehaven", "whitehaven-mosque", "november", DAY, "iqamah", "fajr", "07:00"),
        ("whitehaven", "whitehaven-mosque", "november", DAY, "iqamah", "asr", "14:00"),
        ("sheffield", "wybourn-islamic-centre", "november", DAY, "adhan", "dhuhr", "11:55"),
        ("sheffield", "wybourn-islamic-centre", "november", DAY, "iqamah", "dhuhr", "12:45"),
        ("sheffield", "wybourn-islamic-centre", "november", DAY, "iqamah", "maghrib", "16:00"),
        ("nottingham", "madni-masjid", "november", DAY, "adhan", "dhuhr", "11:59"),
        ("nottingham", "madni-masjid", "november", DAY, "adhan", "maghrib", "15:55"),
        ("nottingham", "madni-masjid", "november", DAY, "adhan", "isha", "17:35"),
        ("nottingham", "madni-masjid", "november", DAY, "iqamah", "fajr", "07:00"),
        ("nottingham", "madni-masjid", "november", DAY, "iqamah", "asr", "14:15"),
        ("nottingham", "madni-masjid", "november", DAY, "iqamah", "maghrib", "15:57"),
        ("nottingham", "madni-masjid", "november", DAY, "iqamah", "isha", "19:00"),
        (
            "sheffield",
            "baitul-mukarram-sheffield",
            "november",
            DAY,
            "iqamah",
            "fajr",
            "06:32",
        ),
        (
            "sheffield",
            "baitul-mukarram-sheffield",
            "november",
            DAY,
            "iqamah",
            "dhuhr",
            "13:00",
        ),
        (
            "sheffield",
            "baitul-mukarram-sheffield",
            "november",
            DAY,
            "iqamah",
            "asr",
            "14:45",
        ),
        (
            "sheffield",
            "baitul-mukarram-sheffield",
            "november",
            DAY,
            "iqamah",
            "maghrib",
            "16:01",
        ),
        (
            "sheffield",
            "baitul-mukarram-sheffield",
            "november",
            DAY,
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
    changes.extend(patch_baitul())
    print(f"\n{len(changes)} cell updates")
    for c in changes:
        print(" ", c)
    print("\nVerifying issue targets...")
    verify()
    print("All issue targets OK")


if __name__ == "__main__":
    main()
