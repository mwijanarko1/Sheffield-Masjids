#!/usr/bin/env python3
"""Fix audited prayer mismatches from issue #280 (2026-12-01).

Wybourn: homepage begins/iqamah cards for 1 Dec only (do not invent other days).
Madni: rewrite December from live Mawaqit calendar + iqamaCalendar + jumua.
Madina Masjid Sheffield: jummah_iqamah from Mawaqit (adhan/iqamah already match).
Baitul Mukarram: add today's Firestore iqamah row (daily doc; do not invent other days).
"""
from __future__ import annotations

import json
import re
import urllib.request
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
UA = {"User-Agent": "sheffield-masjids/1.0"}
DAY = 1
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


def extract_conf_string(html: str, key: str) -> str:
    m = re.search(rf'"{re.escape(key)}"\s*:\s*"([^"]*)"', html)
    if not m:
        raise RuntimeError(f"confData string {key!r} not found")
    return m.group(1)


def resolve_iqamah(adhan: str, token: str) -> str:
    if isinstance(token, str) and token.startswith("+"):
        h, m = map(int, adhan.split(":"))
        total = h * 60 + m + int(token[1:])
        return f"{total // 60:02d}:{total % 60:02d}"
    return token


def fetch(url: str) -> str:
    return (
        urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=45)
        .read()
        .decode("utf-8", "replace")
    )


def patch_wybourn() -> list[str]:
    """Homepage begins/iqamah cards for 2026-12-01 only."""
    html = fetch("https://wybournislamiccentre.org/")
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
    _, isha_iqamah = parsed["Isha"]
    assert dhuhr_adhan == "11:55", dhuhr_adhan
    assert dhuhr_iqamah == "12:45", dhuhr_iqamah
    assert maghrib_iqamah == "16:00", maghrib_iqamah
    assert isha_iqamah == "18:45", isha_iqamah

    path, month = load_month("sheffield", "wybourn-islamic-centre", MONTH)
    prayer = get_prayer_row(month, DAY)
    iq = get_iqamah_row(month, DAY)
    assert prayer and iq
    changes: list[str] = []
    changed = False
    changed |= set_field(
        prayer, "dhuhr", dhuhr_adhan, f"wybourn-islamic-centre 2026-12-{DAY:02d} adhan", changes
    )
    changed |= set_field(
        iq, "dhuhr", dhuhr_iqamah, f"wybourn-islamic-centre 2026-12-{DAY:02d} iqamah", changes
    )
    changed |= set_field(
        iq, "maghrib", maghrib_iqamah, f"wybourn-islamic-centre 2026-12-{DAY:02d} iqamah", changes
    )
    changed |= set_field(
        iq, "isha", isha_iqamah, f"wybourn-islamic-centre 2026-12-{DAY:02d} iqamah", changes
    )
    if changed:
        save_month(path, month)
        source = ROOT / "public/data/mosques/gb/sheffield/wybourn-islamic-centre/SOURCE.md"
        note = (
            f"| 1 December | {dhuhr_adhan} | {dhuhr_iqamah} | {maghrib_iqamah} | "
            f"{isha_iqamah} |\n"
        )
        text = source.read_text()
        if "1 December" not in text:
            # Append under the November table block.
            anchor = "| 30 November | 11:55 | 12:45 | 16:00 | (unchanged) |\n"
            if anchor in text:
                text = text.replace(anchor, anchor + note)
            else:
                text += "\n## Daily corrections, December 2026\n\n" + note
            source.write_text(text)
    return changes


def patch_madni_december() -> list[str]:
    """Rewrite December from live Madni Mawaqit calendars (full published month)."""
    html = fetch(
        "https://mawaqit.net/en/madni-masjid-nottingham-ng7-6hx-united-kingdom"
    )
    calendar = extract_json_array_after(html, '"calendar":[')
    iqama_calendar = extract_json_array_after(html, '"iqamaCalendar":[')
    jumua = extract_conf_string(html, "jumua")
    assert jumua == "13:00", jumua

    dec = calendar[11]
    iq_dec = iqama_calendar[11]
    prayer_times = []
    iqamah_times = []
    for day in range(1, 32):
        key = str(day)
        adhan = dec[key]
        iq_raw = iq_dec[key]
        prayer_times.append(
            {
                "date": day,
                "fajr": adhan[0],
                "shurooq": adhan[1],
                "dhuhr": adhan[2],
                "asr": adhan[3],
                "maghrib": adhan[4],
                "isha": adhan[5],
            }
        )
        iqamah_times.append(
            {
                "date_range": key,
                "fajr": resolve_iqamah(adhan[0], iq_raw[0]),
                "dhuhr": resolve_iqamah(adhan[2], iq_raw[1]),
                "asr": resolve_iqamah(adhan[3], iq_raw[2]),
                "maghrib": resolve_iqamah(adhan[4], iq_raw[3]),
                "isha": resolve_iqamah(adhan[5], iq_raw[4]),
            }
        )

    # Sanity against the audited Dec 1 cells from #280.
    d1 = prayer_times[0]
    i1 = iqamah_times[0]
    assert d1["maghrib"] == "15:54", d1
    assert i1["fajr"] == "07:00", i1
    assert i1["asr"] == "14:15", i1
    assert i1["maghrib"] == "15:56", i1
    assert i1["isha"] == "19:00", i1

    path, old = load_month("nottingham", "madni-masjid", MONTH)
    new = {
        "month": "DECEMBER",
        "prayer_times": prayer_times,
        "iqamah_times": iqamah_times,
        "jummah_iqamah": jumua,
    }
    changes: list[str] = []
    if old != new:
        old_d1 = get_prayer_row(old, DAY) or {}
        old_i1 = get_iqamah_row(old, DAY) or {}
        for field in ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"):
            if old_d1.get(field) != d1[field]:
                changes.append(
                    f"madni-masjid 2026-12-01 adhan {field} {old_d1.get(field)} -> {d1[field]}"
                )
        for field in ("fajr", "dhuhr", "asr", "maghrib", "isha"):
            if old_i1.get(field) != i1[field]:
                changes.append(
                    f"madni-masjid 2026-12-01 iqamah {field} {old_i1.get(field)} -> {i1[field]}"
                )
        if old.get("jummah_iqamah") != jumua:
            changes.append(
                f"madni-masjid december jummah {old.get('jummah_iqamah')} -> {jumua}"
            )
        changes.append(
            "madni-masjid december rewritten from Mawaqit calendar+iqamaCalendar (31 days)"
        )
        save_month(path, new)
    return changes


def patch_madina_jummah() -> list[str]:
    """Standing Friday jummah from Madina Sheffield Mawaqit."""
    html = fetch(
        "https://mawaqit.net/en/madina-masjid-sheffield-sheffield-s8-0zu-united-kingdom"
    )
    jumua = extract_conf_string(html, "jumua")
    assert jumua == "13:00", jumua

    path, month = load_month("sheffield", "madina-masjid-sheffield", MONTH)
    changes: list[str] = []
    if month.get("jummah_iqamah") != jumua:
        changes.append(
            f"madina-masjid-sheffield december jummah "
            f"{month.get('jummah_iqamah')} -> {jumua}"
        )
        month["jummah_iqamah"] = jumua
        save_month(path, month)
    return changes


def patch_baitul() -> list[str]:
    """Add today's Firestore iqamah row (daily doc; do not invent other days)."""
    url = (
        "https://firestore.googleapis.com/v1/projects/jellylabsprojects/"
        "databases/baitulmukarram/documents/prayertimes/times"
    )
    fields = json.loads(
        urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=45).read()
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

    # Issue #280 verified today: Fajr 06:32, Dhuhr 13:00, Asr 14:45, Maghrib 16:01, Isha 18:45
    assert live_iq["fajr"] == "06:32", live_iq
    assert live_iq["dhuhr"] == "13:00", live_iq
    assert live_iq["asr"] == "14:45", live_iq
    assert live_iq["maghrib"] == "16:01", live_iq
    assert live_iq["isha"] == "18:45", live_iq

    path, month = load_month("sheffield", "baitul-mukarram-sheffield", MONTH)
    changes: list[str] = []
    changed = False

    prayer = get_prayer_row(month, DAY)
    assert prayer is not None
    for field, value in live_prayer.items():
        changed |= set_field(
            prayer,
            field,
            value,
            f"baitul-mukarram-sheffield 2026-12-{DAY:02d} adhan",
            changes,
        )

    if month.get("jummah_iqamah") != jummah:
        changes.append(
            f"baitul-mukarram-sheffield december jummah "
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
            f"baitul-mukarram-sheffield 2026-12-{DAY:02d} iqamah added "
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
                f"baitul-mukarram-sheffield 2026-12-{DAY:02d} iqamah",
                changes,
            )

    if changed:
        save_month(path, month)
    return changes


def verify() -> None:
    targets = [
        ("sheffield", "wybourn-islamic-centre", MONTH, DAY, "adhan", "dhuhr", "11:55"),
        ("sheffield", "wybourn-islamic-centre", MONTH, DAY, "iqamah", "dhuhr", "12:45"),
        ("sheffield", "wybourn-islamic-centre", MONTH, DAY, "iqamah", "maghrib", "16:00"),
        ("sheffield", "wybourn-islamic-centre", MONTH, DAY, "iqamah", "isha", "18:45"),
        ("nottingham", "madni-masjid", MONTH, DAY, "adhan", "maghrib", "15:54"),
        ("nottingham", "madni-masjid", MONTH, DAY, "iqamah", "fajr", "07:00"),
        ("nottingham", "madni-masjid", MONTH, DAY, "iqamah", "asr", "14:15"),
        ("nottingham", "madni-masjid", MONTH, DAY, "iqamah", "maghrib", "15:56"),
        ("nottingham", "madni-masjid", MONTH, DAY, "iqamah", "isha", "19:00"),
        (
            "sheffield",
            "baitul-mukarram-sheffield",
            MONTH,
            DAY,
            "iqamah",
            "fajr",
            "06:32",
        ),
        (
            "sheffield",
            "baitul-mukarram-sheffield",
            MONTH,
            DAY,
            "iqamah",
            "dhuhr",
            "13:00",
        ),
        (
            "sheffield",
            "baitul-mukarram-sheffield",
            MONTH,
            DAY,
            "iqamah",
            "asr",
            "14:45",
        ),
        (
            "sheffield",
            "baitul-mukarram-sheffield",
            MONTH,
            DAY,
            "iqamah",
            "maghrib",
            "16:01",
        ),
        (
            "sheffield",
            "baitul-mukarram-sheffield",
            MONTH,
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

    _, madni = load_month("nottingham", "madni-masjid", MONTH)
    _, madina = load_month("sheffield", "madina-masjid-sheffield", MONTH)
    for label, month, expected in (
        ("madni-masjid", madni, "13:00"),
        ("madina-masjid-sheffield", madina, "13:00"),
    ):
        got = month.get("jummah_iqamah")
        ok = got == expected
        print(("OK" if ok else "FAIL"), label, MONTH, "jummah", got)
        if not ok:
            failed += 1

    if failed:
        raise SystemExit(f"{failed} verification failures")


def main() -> None:
    changes: list[str] = []
    changes.extend(patch_wybourn())
    changes.extend(patch_madni_december())
    changes.extend(patch_madina_jummah())
    changes.extend(patch_baitul())
    print(f"\n{len(changes)} updates")
    for c in changes:
        print(" ", c)
    print("\nVerifying issue #280 targets...")
    verify()
    print("All issue #280 targets OK")


if __name__ == "__main__":
    main()
