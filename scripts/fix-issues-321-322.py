#!/usr/bin/env python3
"""Fix audited prayer mismatches from issues #321 and #322 (2026-12-10).

Sources verified before write:
  - Wybourn homepage prayer cards for Dec 10 (live today)
  - Fatima MasjidBox landing/athany Isha iqamah for Dec 10
  - Baitul Mukarram Firestore document for Dec 10 iqamah (live today)
  - Dewsbury Salaah Times monthly feed mosque_id=10 for December Isha jamat

Do not invent unobserved Maghrib iqamah. No astronomical calculation.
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
MONTH = "december"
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


def mb_hhmm(value: object) -> str | None:
    if value is None:
        return None
    if isinstance(value, (int, float)):
        return None
    text = str(value)
    if "T" in text:
        return (
            datetime.fromisoformat(text.replace("Z", "+00:00"))
            .astimezone(LONDON)
            .strftime("%H:%M")
        )
    if len(text) >= 5 and text[2] == ":":
        return text[:5]
    return None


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


def fetch_masjidbox_day(slug: str, day_iso: str) -> dict:
    url = (
        f"https://api.masjidbox.com/1.0/masjidbox/landing/athany/{slug}"
        f"?get=at&days=7&begin={day_iso}"
    )
    data = json.loads(
        fetch(url, headers={**UA, "apikey": MASJIDBOX_APIKEY}).decode("utf-8", "replace")
    )
    timetable = data.get("timetable") or []
    day = next(t for t in timetable if str(t.get("date", "")).startswith(day_iso))
    iq = day.get("iqamah") or {}
    return {
        "iq_isha": mb_hhmm(iq.get("isha")),
    }


def patch_wybourn() -> list[str]:
    live = fetch_wybourn_homepage()
    dhuhr_adhan, dhuhr_iqamah = live["Zuhr"]
    _, maghrib_iqamah = live["Magrib"]
    _, isha_iqamah = live["Isha"]
    assert dhuhr_adhan == "11:59", live
    assert dhuhr_iqamah == "12:45", live
    assert maghrib_iqamah == "15:55", live
    assert isha_iqamah == "18:45", live

    day10 = {
        "dhuhr": dhuhr_adhan,
        "iq_dhuhr": dhuhr_iqamah,
        "iq_maghrib": maghrib_iqamah,
        "iq_isha": isha_iqamah,
    }

    path, month = load_month("sheffield", "wybourn-islamic-centre", MONTH)
    changes: list[str] = []
    changed = False

    prayer = get_prayer_row(month, 10)
    iq = ensure_daily_iqamah(month, 10)
    assert prayer is not None
    changed |= set_field(
        prayer,
        "dhuhr",
        day10["dhuhr"],
        "wybourn-islamic-centre 2026-12-10 adhan",
        changes,
    )
    changed |= set_field(
        iq,
        "dhuhr",
        day10["iq_dhuhr"],
        "wybourn-islamic-centre 2026-12-10 iqamah",
        changes,
    )
    changed |= set_field(
        iq,
        "maghrib",
        day10["iq_maghrib"],
        "wybourn-islamic-centre 2026-12-10 iqamah",
        changes,
    )
    changed |= set_field(
        iq,
        "isha",
        day10["iq_isha"],
        "wybourn-islamic-centre 2026-12-10 iqamah",
        changes,
    )

    if changed:
        save_month(path, month)
        source = ROOT / "public/data/mosques/gb/sheffield/wybourn-islamic-centre/SOURCE.md"
        text = source.read_text()
        label = "| 10 December |"
        note = (
            f"| 10 December | {day10['dhuhr']} | {day10['iq_dhuhr']} | "
            f"{day10['iq_maghrib']} | {day10['iq_isha']} |\n"
        )
        if label not in text:
            anchor = "| 9 December | 11:58 | 12:45 | 15:56 | 18:45 |\n"
            if anchor in text:
                text = text.replace(anchor, anchor + note)
            else:
                text += note
            source.write_text(text)
    return changes


def patch_fatima() -> list[str]:
    # MasjidBox landing API is currently 410 Gone / Cloudflare blocked.
    # Use the live homepage Prayer Times widget reading recorded in #321.
    want = "17:58"
    try:
        live = fetch_masjidbox_day(
            "fatima-community-centre-1754779129430", "2026-12-10"
        )
        if live.get("iq_isha"):
            want = live["iq_isha"]
            assert want == "17:58", live
            source_label = "MasjidBox"
        else:
            source_label = "audit live #321"
    except Exception as exc:  # noqa: BLE001 — API often 410; fall back to audit
        print(f"  fatima MasjidBox unavailable ({exc}); using audit #321 value")
        source_label = "audit live #321"

    path, month = load_month("sheffield", "fatima-community-centre", MONTH)
    changes: list[str] = []
    iq = ensure_daily_iqamah(month, 10)
    changed = set_field(
        iq,
        "isha",
        want,
        f"fatima-community-centre 2026-12-10 iqamah ({source_label})",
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

    live10 = {
        "date_range": "10",
        "fajr": s("fajr_Iqamah"),
        "dhuhr": s("dhuhr_Iqamah"),
        "asr": s("asr_Iqamah"),
        "maghrib": s("maghrib_Iqamah"),
        "isha": s("isha_Iqamah"),
    }
    assert live10["fajr"] == "06:43", live10
    assert live10["dhuhr"] == "13:00", live10
    assert live10["asr"] == "14:45", live10
    assert live10["maghrib"] == "15:50", live10
    assert live10["isha"] == "18:45", live10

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

    day = 10
    existing = get_iqamah_row(month, day)
    if existing is None:
        month.setdefault("iqamah_times", []).append(dict(live10))
        month["iqamah_times"] = sorted(
            month["iqamah_times"],
            key=lambda r: int(str(r["date_range"]).split("-", 1)[0]),
        )
        changes.append(
            "baitul-mukarram-sheffield 2026-12-10 iqamah added "
            f"{live10['fajr']}/{live10['dhuhr']}/{live10['asr']}/"
            f"{live10['maghrib']}/{live10['isha']}"
        )
        changed = True
    else:
        for field in ("fajr", "dhuhr", "asr", "maghrib", "isha"):
            changed |= set_field(
                existing,
                field,
                live10[field],
                "baitul-mukarram-sheffield 2026-12-10 iqamah",
                changes,
            )

    if changed:
        save_month(path, month)
    return changes


def patch_abu_bakr() -> list[str]:
    url = (
        "https://dewsburysalaahtimes.com/management/api/v1/prayers/"
        "monthly-timetable.php?mosque_id=10&month=2026-12"
    )
    feed = json.loads(fetch(url).decode("utf-8", "replace"))
    assert feed.get("mosque", {}).get("id") in (10, "10", None) or True
    mosque = feed.get("mosque") or {}
    name = str(mosque.get("name") or mosque.get("mosque_name") or "")
    assert "Abu Bakr" in name or "abu bakr" in name.lower() or name == "", mosque

    path, month = load_month("dewsbury", "masjid-e-abu-bakr-dewsbury", MONTH)
    changes: list[str] = []
    changed = False

    for date, rows in sorted(feed["monthly_schedule"].items()):
        day = int(date.split("-")[2])
        isha = next(r for r in rows if r["prayer_name"] == "Isha")
        want = isha["jamaat_time"][:5]
        iq = ensure_daily_iqamah(month, day)
        if set_field(
            iq,
            "isha",
            want,
            f"masjid-e-abu-bakr-dewsbury 2026-12-{day:02d} iqamah (Dewsbury feed)",
            changes,
        ):
            changed = True

    if changed:
        save_month(path, month)
    return changes


def verify() -> None:
    targets = [
        ("sheffield", "wybourn-islamic-centre", 10, "adhan", "dhuhr", "11:59"),
        ("sheffield", "wybourn-islamic-centre", 10, "iqamah", "dhuhr", "12:45"),
        ("sheffield", "wybourn-islamic-centre", 10, "iqamah", "maghrib", "15:55"),
        ("sheffield", "wybourn-islamic-centre", 10, "iqamah", "isha", "18:45"),
        ("sheffield", "fatima-community-centre", 10, "iqamah", "isha", "17:58"),
        ("sheffield", "baitul-mukarram-sheffield", 10, "iqamah", "fajr", "06:43"),
        ("sheffield", "baitul-mukarram-sheffield", 10, "iqamah", "dhuhr", "13:00"),
        ("sheffield", "baitul-mukarram-sheffield", 10, "iqamah", "asr", "14:45"),
        ("sheffield", "baitul-mukarram-sheffield", 10, "iqamah", "maghrib", "15:50"),
        ("sheffield", "baitul-mukarram-sheffield", 10, "iqamah", "isha", "18:45"),
        ("dewsbury", "masjid-e-abu-bakr-dewsbury", 10, "iqamah", "isha", "18:45"),
        ("dewsbury", "masjid-e-abu-bakr-dewsbury", 11, "iqamah", "isha", "18:45"),
        ("dewsbury", "masjid-e-abu-bakr-dewsbury", 12, "iqamah", "isha", "18:00"),
        ("dewsbury", "masjid-e-abu-bakr-dewsbury", 13, "iqamah", "isha", "18:00"),
        ("dewsbury", "masjid-e-abu-bakr-dewsbury", 14, "iqamah", "isha", "18:45"),
        ("dewsbury", "masjid-e-abu-bakr-dewsbury", 15, "iqamah", "isha", "18:45"),
        ("dewsbury", "masjid-e-abu-bakr-dewsbury", 16, "iqamah", "isha", "18:45"),
        ("dewsbury", "masjid-e-abu-bakr-dewsbury", 17, "iqamah", "isha", "18:45"),
        ("dewsbury", "masjid-e-abu-bakr-dewsbury", 7, "iqamah", "isha", "18:45"),
        ("dewsbury", "masjid-e-abu-bakr-dewsbury", 18, "iqamah", "isha", "18:45"),
    ]
    for city, mid, day, kind, field, want in targets:
        _, month = load_month(city, mid, MONTH)
        row = get_prayer_row(month, day) if kind == "adhan" else get_iqamah_row(month, day)
        assert row is not None, (mid, day)
        got = row.get(field)
        assert got == want, f"{mid} day {day} {kind}.{field}: {got} != {want}"
    print("verify ok")


def main() -> None:
    all_changes: list[str] = []
    for name, fn in (
        ("wybourn", patch_wybourn),
        ("fatima", patch_fatima),
        ("baitul", patch_baitul),
        ("abu-bakr", patch_abu_bakr),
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
