#!/usr/bin/env python3
"""Fix audited prayer mismatches from issue #286 (2026-12-02).

MasjidBox rolling window: apply only explicitly published Dec 8 rows
(do not extrapolate to Dec 9). Madina Sheffield: Mawaqit iqamaCalendar
Isha 19:00 for Dec 2-9. Makki Heckmondwike: Batley monthly API Isha jamat.
"""
from __future__ import annotations

import json
import urllib.request
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
UA = {"User-Agent": "sheffield-masjids/1.0"}
LONDON = ZoneInfo("Europe/London")
MASJIDBOX_APIKEY = "JejYcMS7hsOsZTPDk2ZhKOAlW9IyQ6Px"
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
    """Return a single-day iqamah row for `day`, splitting ranges if needed."""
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
        # Split range so only `day` is mutated.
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
    raise RuntimeError(f"no iqamah row covering day {day}")


def fetch(url: str, headers: dict | None = None) -> bytes:
    req = urllib.request.Request(url, headers=headers or UA)
    return urllib.request.urlopen(req, timeout=45).read()


def mb_hhmm(value) -> str | None:
    if value is None:
        return None
    if isinstance(value, list):
        value = value[0] if value else None
    if not isinstance(value, str):
        return None
    if "T" in value:
        return (
            datetime.fromisoformat(value.replace("Z", "+00:00"))
            .astimezone(LONDON)
            .strftime("%H:%M")
        )
    if len(value) >= 5 and value[2] == ":":
        return value[:5]
    return None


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
        "fajr": mb_hhmm(day.get("fajr")),
        "shurooq": mb_hhmm(day.get("sunrise") or day.get("shurooq")),
        "dhuhr": mb_hhmm(day.get("dhuhr")),
        "asr": mb_hhmm(day.get("asr")),
        "maghrib": mb_hhmm(day.get("maghrib")),
        "isha": mb_hhmm(day.get("isha")),
        "iq_fajr": mb_hhmm(iq.get("fajr")),
        "iq_dhuhr": mb_hhmm(iq.get("dhuhr")),
        "iq_asr": mb_hhmm(iq.get("asr")),
        "iq_maghrib": mb_hhmm(iq.get("maghrib")),
        "iq_isha": mb_hhmm(iq.get("isha")),
    }


def resolve_iqamah(adhan: str, token: str) -> str:
    if isinstance(token, str) and token.startswith("+"):
        h, m = map(int, adhan.split(":"))
        total = h * 60 + m + int(token[1:])
        return f"{total // 60:02d}:{total % 60:02d}"
    return token


def patch_aisha() -> list[str]:
    live = fetch_masjidbox_day("aisha-mosque-walsall", "2026-12-08")
    assert live["isha"] == "17:16", live
    path, month = load_month("walsall", "aisha-mosque-and-islamic-centre", MONTH)
    prayer = get_prayer_row(month, 8)
    assert prayer is not None
    changes: list[str] = []
    if set_field(
        prayer, "isha", live["isha"], "aisha-mosque 2026-12-08 adhan", changes
    ):
        save_month(path, month)
    return changes


def patch_bathgate() -> list[str]:
    live = fetch_masjidbox_day("bathgatemosque", "2026-12-08")
    assert live["iq_isha"] == "18:45", live
    path, month = load_month("bathgate", "bathgate-mosque", MONTH)
    iq = ensure_daily_iqamah(month, 8)
    changes: list[str] = []
    if set_field(
        iq, "isha", live["iq_isha"], "bathgate-mosque 2026-12-08 iqamah", changes
    ):
        save_month(path, month)
    return changes


def patch_fatima() -> list[str]:
    live = fetch_masjidbox_day("fatima-community-centre-1754779129430", "2026-12-08")
    assert live["iq_fajr"] == "06:45", live
    assert live["iq_dhuhr"] == "12:30", live
    assert live["iq_asr"] == "14:15", live
    path, month = load_month("sheffield", "fatima-community-centre", MONTH)
    iq = ensure_daily_iqamah(month, 8)
    changes: list[str] = []
    changed = False
    for field, key in (("fajr", "iq_fajr"), ("dhuhr", "iq_dhuhr"), ("asr", "iq_asr")):
        changed |= set_field(
            iq, field, live[key], "fatima-community-centre 2026-12-08 iqamah", changes
        )
    if changed:
        save_month(path, month)
    return changes


def patch_hanfia() -> list[str]:
    live = fetch_masjidbox_day(
        "hanfia-masjid-and-islamic-cultural-centre", "2026-12-08"
    )
    assert live["iq_isha"] == "18:30", live
    path, month = load_month(
        "sheffield", "hanfia-masjid-and-islamic-cultural-centre", MONTH
    )
    iq = ensure_daily_iqamah(month, 8)
    changes: list[str] = []
    if set_field(
        iq,
        "isha",
        live["iq_isha"],
        "hanfia 2026-12-08 iqamah (MasjidBox)",
        changes,
    ):
        save_month(path, month)
    return changes


def patch_sheffield_grand() -> list[str]:
    live = fetch_masjidbox_day("sheffield-grand-mosque-1696948767583", "2026-12-08")
    assert live["iq_asr"] == "14:15", live
    path, month = load_month("sheffield", "sheffield-grand-mosque", MONTH)
    # Existing file uses date_range 8-9; only mutate day 8.
    iq = ensure_daily_iqamah(month, 8)
    changes: list[str] = []
    if set_field(
        iq,
        "asr",
        live["iq_asr"],
        "sheffield-grand-mosque 2026-12-08 iqamah",
        changes,
    ):
        save_month(path, month)
    return changes


def patch_sultan_bahu() -> list[str]:
    live = fetch_masjidbox_day("sultan-bahu-bradford", "2026-12-08")
    assert live["iq_fajr"] == "07:00", live
    assert live["iq_dhuhr"] == "13:00", live
    assert live["iq_asr"] == "15:00", live
    assert live["iq_isha"] == "18:30", live
    path, month = load_month("bradford", "sultan-bahu-bradford", MONTH)
    iq = ensure_daily_iqamah(month, 8)
    changes: list[str] = []
    changed = False
    for field, key in (
        ("fajr", "iq_fajr"),
        ("dhuhr", "iq_dhuhr"),
        ("asr", "iq_asr"),
        ("isha", "iq_isha"),
    ):
        changed |= set_field(
            iq, field, live[key], "sultan-bahu-bradford 2026-12-08 iqamah", changes
        )
    if changed:
        save_month(path, month)
    return changes


def patch_madina() -> list[str]:
    html = fetch(
        "https://mawaqit.net/en/madina-masjid-sheffield-sheffield-s8-0zu-united-kingdom"
    ).decode("utf-8", "replace")
    calendar = None
    marker = '"iqamaCalendar":'
    i = html.find(marker)
    if i < 0:
        raise RuntimeError("iqamaCalendar not found")
    i = i + len(marker)
    while i < len(html) and html[i].isspace():
        i += 1
    if html[i] != "[":
        raise RuntimeError("iqamaCalendar is not an array")
    depth = 0
    for j in range(i, len(html)):
        if html[j] == "[":
            depth += 1
        elif html[j] == "]":
            depth -= 1
            if depth == 0:
                calendar = json.loads(html[i : j + 1])
                break
    if not calendar or len(calendar) < 12:
        raise RuntimeError("incomplete iqamaCalendar")
    december = calendar[11]  # 0-indexed month
    changes: list[str] = []
    path, month = load_month("sheffield", "madina-masjid-sheffield", MONTH)
    changed = False
    for day in range(2, 10):
        raw = december.get(str(day))
        if not isinstance(raw, list) or len(raw) < 5:
            raise RuntimeError(f"madina missing iqama day {day}: {raw}")
        # Mawaqit order: fajr,dhuhr,asr,maghrib,isha
        isha_token = raw[4]
        prayer = get_prayer_row(month, day)
        assert prayer is not None
        isha = resolve_iqamah(prayer["isha"], isha_token)
        assert isha == "19:00", (day, isha_token, isha)
        iq = ensure_daily_iqamah(month, day)
        changed |= set_field(
            iq, "isha", isha, f"madina-masjid-sheffield 2026-12-{day:02d} iqamah", changes
        )
    if changed:
        save_month(path, month)
    return changes


def patch_makki() -> list[str]:
    data = json.loads(
        fetch(
            "https://batleysalaahtimes.com/api/monthly-timetable.php"
            "?mosque_id=34&month=2026-12"
        ).decode("utf-8", "replace")
    )
    schedule = data.get("monthly_schedule") or {}
    expected = {
        2: "18:45",
        3: "18:45",
        4: "18:45",
        5: "18:00",
        6: "18:00",
        7: "18:45",
        8: "18:45",
        9: "18:45",
    }
    path, month = load_month("batley", "makki-masjid-heckmondwike", MONTH)
    changes: list[str] = []
    changed = False
    for day, want in expected.items():
        rows = schedule.get(f"2026-12-{day:02d}") or []
        isha = next(
            (
                r["jamaat_time"][:5]
                for r in rows
                if r.get("prayer_name") == "Isha" and r.get("jamaat_time")
            ),
            None,
        )
        assert isha == want, (day, isha, want)
        iq = ensure_daily_iqamah(month, day)
        # Issue lists 2,3,4,7,8,9; still correct 5-6 if they drift.
        changed |= set_field(
            iq,
            "isha",
            isha,
            f"makki-masjid-heckmondwike 2026-12-{day:02d} iqamah",
            changes,
        )
    if changed:
        save_month(path, month)
    return changes


def verify() -> None:
    targets = [
        ("walsall", "aisha-mosque-and-islamic-centre", 8, "adhan", "isha", "17:16"),
        ("bathgate", "bathgate-mosque", 8, "iqamah", "isha", "18:45"),
        ("sheffield", "fatima-community-centre", 8, "iqamah", "fajr", "06:45"),
        ("sheffield", "fatima-community-centre", 8, "iqamah", "dhuhr", "12:30"),
        ("sheffield", "fatima-community-centre", 8, "iqamah", "asr", "14:15"),
        (
            "sheffield",
            "hanfia-masjid-and-islamic-cultural-centre",
            8,
            "iqamah",
            "isha",
            "18:30",
        ),
        ("sheffield", "sheffield-grand-mosque", 8, "iqamah", "asr", "14:15"),
        ("bradford", "sultan-bahu-bradford", 8, "iqamah", "fajr", "07:00"),
        ("bradford", "sultan-bahu-bradford", 8, "iqamah", "dhuhr", "13:00"),
        ("bradford", "sultan-bahu-bradford", 8, "iqamah", "asr", "15:00"),
        ("bradford", "sultan-bahu-bradford", 8, "iqamah", "isha", "18:30"),
    ]
    for day in range(2, 10):
        targets.append(
            ("sheffield", "madina-masjid-sheffield", day, "iqamah", "isha", "19:00")
        )
    for day, want in (
        (2, "18:45"),
        (3, "18:45"),
        (4, "18:45"),
        (5, "18:00"),
        (6, "18:00"),
        (7, "18:45"),
        (8, "18:45"),
        (9, "18:45"),
    ):
        targets.append(
            ("batley", "makki-masjid-heckmondwike", day, "iqamah", "isha", want)
        )

    for city, mid, day, kind, field, want in targets:
        _, month = load_month(city, mid, MONTH)
        if kind == "adhan":
            row = get_prayer_row(month, day)
        else:
            row = get_iqamah_row(month, day)
        assert row is not None, (mid, day)
        got = row.get(field)
        assert got == want, f"{mid} day {day} {kind}.{field}: {got} != {want}"
    # Ensure grand mosque day 9 was not extrapolated if it still exists as separate row
    _, grand = load_month("sheffield", "sheffield-grand-mosque", MONTH)
    iq9 = get_iqamah_row(grand, 9)
    iq8 = get_iqamah_row(grand, 8)
    assert iq8 is not None and iq8.get("asr") == "14:15"
    # Day 9 may still be 14:00 (not in audited scope) or absent; do not require 14:15
    print("verify ok; sheffield-grand day9 asr =", None if iq9 is None else iq9.get("asr"))


def main() -> None:
    all_changes: list[str] = []
    for name, fn in (
        ("aisha", patch_aisha),
        ("bathgate", patch_bathgate),
        ("fatima", patch_fatima),
        ("hanfia", patch_hanfia),
        ("sheffield-grand", patch_sheffield_grand),
        ("sultan-bahu", patch_sultan_bahu),
        ("madina", patch_madina),
        ("makki", patch_makki),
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
