#!/usr/bin/env python3
"""Fix audited prayer mismatches from issues #294 and #295 (2026-12-03).

#294 (today live):
  Wybourn homepage cards for Dec 3 only (do not invent Dec 2).
  Andalus daily API for Dec 3 adhan (+ Maghrib Adhan+5 resolves).
  Fatima MasjidBox Isha iqamah Dec 3.
  Baitul Mukarram Firestore iqamah for Dec 3 only.

#295 (explicit dated rows; no MasjidBox Dec 10 extrapolation):
  Aisha Dec 9 Isha adhan.
  Bathgate Dec 9 Isha iqamah.
  Fatima Dec 9 Fajr/Dhuhr/Asr iqamah.
  Hanfia Dec 9 Isha iqamah (MasjidBox).
  Sheffield Grand Dec 9 Asr iqamah.
  Sultan Bahu Dec 9 Fajr/Dhuhr/Asr/Isha iqamah.
  Makki Heckmondwike Dec 10 Isha iqamah from Batley monthly API.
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


def to_24h(token: str) -> str:
    return datetime.strptime(token.strip(), "%I:%M %p").strftime("%H:%M")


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


def patch_wybourn() -> list[str]:
    html = fetch("https://wybournislamiccentre.org/").decode("utf-8", "replace")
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
    assert dhuhr_adhan == "11:56", parsed
    assert dhuhr_iqamah == "12:45", parsed
    assert maghrib_iqamah == "15:58", parsed
    assert isha_iqamah == "18:45", parsed

    path, month = load_month("sheffield", "wybourn-islamic-centre", MONTH)
    prayer = get_prayer_row(month, 3)
    iq = ensure_daily_iqamah(month, 3)
    assert prayer is not None
    changes: list[str] = []
    changed = False
    changed |= set_field(
        prayer, "dhuhr", dhuhr_adhan, "wybourn-islamic-centre 2026-12-03 adhan", changes
    )
    changed |= set_field(
        iq, "dhuhr", dhuhr_iqamah, "wybourn-islamic-centre 2026-12-03 iqamah", changes
    )
    changed |= set_field(
        iq, "maghrib", maghrib_iqamah, "wybourn-islamic-centre 2026-12-03 iqamah", changes
    )
    changed |= set_field(
        iq, "isha", isha_iqamah, "wybourn-islamic-centre 2026-12-03 iqamah", changes
    )
    if changed:
        save_month(path, month)
        source = ROOT / "public/data/mosques/gb/sheffield/wybourn-islamic-centre/SOURCE.md"
        note = (
            f"| 3 December | {dhuhr_adhan} | {dhuhr_iqamah} | {maghrib_iqamah} | "
            f"{isha_iqamah} |\n"
        )
        text = source.read_text()
        if "3 December" not in text:
            text = text.replace(
                "| 1 December | 11:55 | 12:45 | 16:00 | 18:45 |\n",
                "| 1 December | 11:55 | 12:45 | 16:00 | 18:45 |\n" + note,
            )
            source.write_text(text)
    return changes


def patch_andalus() -> list[str]:
    data = json.loads(
        fetch("https://www.andalus.org.uk/api/data").decode("utf-8", "replace")
    )
    prayer = data["prayer"]
    assert prayer["fajr"]["azan"] == "05:54", prayer
    assert prayer["dhuhr"]["azan"] == "11:56", prayer
    assert prayer["maghrib"]["azan"] == "15:53", prayer
    assert prayer["isha"]["azan"] == "17:58", prayer
    assert prayer["maghrib"]["iqama"] == "15:58", prayer

    path, month = load_month("sheffield", "andalus-community-centre", MONTH)
    row = get_prayer_row(month, 3)
    assert row is not None
    changes: list[str] = []
    changed = False
    for field, key in (
        ("fajr", "fajr"),
        ("dhuhr", "dhuhr"),
        ("maghrib", "maghrib"),
        ("isha", "isha"),
    ):
        changed |= set_field(
            row,
            field,
            prayer[key]["azan"],
            "andalus-community-centre 2026-12-03 adhan",
            changes,
        )
    # Maghrib iqamah stays Adhan+5; after maghrib adhan fix it resolves to 15:58.
    if changed:
        save_month(path, month)
    return changes


def patch_fatima_dec3() -> list[str]:
    live = fetch_masjidbox_day("fatima-community-centre-1754779129430", "2026-12-03")
    assert live["iq_isha"] == "17:59", live
    path, month = load_month("sheffield", "fatima-community-centre", MONTH)
    iq = ensure_daily_iqamah(month, 3)
    changes: list[str] = []
    if set_field(
        iq, "isha", live["iq_isha"], "fatima-community-centre 2026-12-03 iqamah", changes
    ):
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

    live_iq = {
        "date_range": "3",
        "fajr": s("fajr_Iqamah"),
        "dhuhr": s("dhuhr_Iqamah"),
        "asr": s("asr_Iqamah"),
        "maghrib": s("maghrib_Iqamah"),
        "isha": s("isha_Iqamah"),
    }
    assert live_iq["fajr"] == "06:36", live_iq
    assert live_iq["dhuhr"] == "13:00", live_iq
    assert live_iq["asr"] == "14:45", live_iq
    assert live_iq["maghrib"] == "15:59", live_iq
    assert live_iq["isha"] == "18:45", live_iq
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

    existing = get_iqamah_row(month, 3)
    if existing is None:
        month.setdefault("iqamah_times", []).append(live_iq)
        month["iqamah_times"] = sorted(
            month["iqamah_times"],
            key=lambda r: int(str(r["date_range"]).split("-", 1)[0]),
        )
        changes.append(
            "baitul-mukarram-sheffield 2026-12-03 iqamah added "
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
                "baitul-mukarram-sheffield 2026-12-03 iqamah",
                changes,
            )

    if changed:
        save_month(path, month)
    return changes


def patch_aisha_dec9() -> list[str]:
    live = fetch_masjidbox_day("aisha-mosque-walsall", "2026-12-09")
    assert live["isha"] == "17:16", live
    path, month = load_month("walsall", "aisha-mosque-and-islamic-centre", MONTH)
    prayer = get_prayer_row(month, 9)
    assert prayer is not None
    changes: list[str] = []
    if set_field(
        prayer, "isha", live["isha"], "aisha-mosque 2026-12-09 adhan", changes
    ):
        save_month(path, month)
    return changes


def patch_bathgate_dec9() -> list[str]:
    live = fetch_masjidbox_day("bathgatemosque", "2026-12-09")
    assert live["iq_isha"] == "18:45", live
    path, month = load_month("bathgate", "bathgate-mosque", MONTH)
    iq = ensure_daily_iqamah(month, 9)
    changes: list[str] = []
    if set_field(
        iq, "isha", live["iq_isha"], "bathgate-mosque 2026-12-09 iqamah", changes
    ):
        save_month(path, month)
    return changes


def patch_fatima_dec9() -> list[str]:
    live = fetch_masjidbox_day("fatima-community-centre-1754779129430", "2026-12-09")
    assert live["iq_fajr"] == "06:45", live
    assert live["iq_dhuhr"] == "12:30", live
    assert live["iq_asr"] == "14:15", live
    path, month = load_month("sheffield", "fatima-community-centre", MONTH)
    iq = ensure_daily_iqamah(month, 9)
    changes: list[str] = []
    changed = False
    for field, key in (("fajr", "iq_fajr"), ("dhuhr", "iq_dhuhr"), ("asr", "iq_asr")):
        changed |= set_field(
            iq, field, live[key], "fatima-community-centre 2026-12-09 iqamah", changes
        )
    if changed:
        save_month(path, month)
    return changes


def patch_hanfia_dec9() -> list[str]:
    live = fetch_masjidbox_day(
        "hanfia-masjid-and-islamic-cultural-centre", "2026-12-09"
    )
    assert live["iq_isha"] == "18:30", live
    path, month = load_month(
        "sheffield", "hanfia-masjid-and-islamic-cultural-centre", MONTH
    )
    iq = ensure_daily_iqamah(month, 9)
    changes: list[str] = []
    if set_field(
        iq,
        "isha",
        live["iq_isha"],
        "hanfia 2026-12-09 iqamah (MasjidBox)",
        changes,
    ):
        save_month(path, month)
    return changes


def patch_sheffield_grand_dec9() -> list[str]:
    live = fetch_masjidbox_day("sheffield-grand-mosque-1696948767583", "2026-12-09")
    assert live["iq_asr"] == "14:15", live
    path, month = load_month("sheffield", "sheffield-grand-mosque", MONTH)
    iq = ensure_daily_iqamah(month, 9)
    changes: list[str] = []
    if set_field(
        iq,
        "asr",
        live["iq_asr"],
        "sheffield-grand-mosque 2026-12-09 iqamah",
        changes,
    ):
        save_month(path, month)
    return changes


def patch_sultan_bahu_dec9() -> list[str]:
    live = fetch_masjidbox_day("sultan-bahu-bradford", "2026-12-09")
    assert live["iq_fajr"] == "07:00", live
    assert live["iq_dhuhr"] == "13:00", live
    assert live["iq_asr"] == "15:00", live
    assert live["iq_isha"] == "18:30", live
    path, month = load_month("bradford", "sultan-bahu-bradford", MONTH)
    iq = ensure_daily_iqamah(month, 9)
    changes: list[str] = []
    changed = False
    for field, key in (
        ("fajr", "iq_fajr"),
        ("dhuhr", "iq_dhuhr"),
        ("asr", "iq_asr"),
        ("isha", "iq_isha"),
    ):
        changed |= set_field(
            iq, field, live[key], "sultan-bahu-bradford 2026-12-09 iqamah", changes
        )
    if changed:
        save_month(path, month)
    return changes


def patch_makki_dec10() -> list[str]:
    data = json.loads(
        fetch(
            "https://batleysalaahtimes.com/api/monthly-timetable.php"
            "?mosque_id=34&month=2026-12"
        ).decode("utf-8", "replace")
    )
    rows = (data.get("monthly_schedule") or {}).get("2026-12-10") or []
    isha = next(
        (
            r["jamaat_time"][:5]
            for r in rows
            if r.get("prayer_name") == "Isha" and r.get("jamaat_time")
        ),
        None,
    )
    assert isha == "18:45", isha
    path, month = load_month("batley", "makki-masjid-heckmondwike", MONTH)
    iq = ensure_daily_iqamah(month, 10)
    changes: list[str] = []
    if set_field(
        iq,
        "isha",
        isha,
        "makki-masjid-heckmondwike 2026-12-10 iqamah",
        changes,
    ):
        save_month(path, month)
    return changes


def verify() -> None:
    targets = [
        ("sheffield", "wybourn-islamic-centre", 3, "adhan", "dhuhr", "11:56"),
        ("sheffield", "wybourn-islamic-centre", 3, "iqamah", "dhuhr", "12:45"),
        ("sheffield", "wybourn-islamic-centre", 3, "iqamah", "maghrib", "15:58"),
        ("sheffield", "wybourn-islamic-centre", 3, "iqamah", "isha", "18:45"),
        ("sheffield", "andalus-community-centre", 3, "adhan", "fajr", "05:54"),
        ("sheffield", "andalus-community-centre", 3, "adhan", "dhuhr", "11:56"),
        ("sheffield", "andalus-community-centre", 3, "adhan", "maghrib", "15:53"),
        ("sheffield", "andalus-community-centre", 3, "adhan", "isha", "17:58"),
        ("sheffield", "fatima-community-centre", 3, "iqamah", "isha", "17:59"),
        ("sheffield", "baitul-mukarram-sheffield", 3, "iqamah", "fajr", "06:36"),
        ("sheffield", "baitul-mukarram-sheffield", 3, "iqamah", "dhuhr", "13:00"),
        ("sheffield", "baitul-mukarram-sheffield", 3, "iqamah", "asr", "14:45"),
        ("sheffield", "baitul-mukarram-sheffield", 3, "iqamah", "maghrib", "15:59"),
        ("sheffield", "baitul-mukarram-sheffield", 3, "iqamah", "isha", "18:45"),
        ("walsall", "aisha-mosque-and-islamic-centre", 9, "adhan", "isha", "17:16"),
        ("bathgate", "bathgate-mosque", 9, "iqamah", "isha", "18:45"),
        ("sheffield", "fatima-community-centre", 9, "iqamah", "fajr", "06:45"),
        ("sheffield", "fatima-community-centre", 9, "iqamah", "dhuhr", "12:30"),
        ("sheffield", "fatima-community-centre", 9, "iqamah", "asr", "14:15"),
        (
            "sheffield",
            "hanfia-masjid-and-islamic-cultural-centre",
            9,
            "iqamah",
            "isha",
            "18:30",
        ),
        ("sheffield", "sheffield-grand-mosque", 9, "iqamah", "asr", "14:15"),
        ("bradford", "sultan-bahu-bradford", 9, "iqamah", "fajr", "07:00"),
        ("bradford", "sultan-bahu-bradford", 9, "iqamah", "dhuhr", "13:00"),
        ("bradford", "sultan-bahu-bradford", 9, "iqamah", "asr", "15:00"),
        ("bradford", "sultan-bahu-bradford", 9, "iqamah", "isha", "18:30"),
        ("batley", "makki-masjid-heckmondwike", 10, "iqamah", "isha", "18:45"),
    ]
    for city, mid, day, kind, field, want in targets:
        _, month = load_month(city, mid, MONTH)
        if kind == "adhan":
            row = get_prayer_row(month, day)
        else:
            row = get_iqamah_row(month, day)
        assert row is not None, (mid, day)
        got = row.get(field)
        assert got == want, f"{mid} day {day} {kind}.{field}: {got} != {want}"
    print("verify ok")


def main() -> None:
    all_changes: list[str] = []
    for name, fn in (
        ("wybourn", patch_wybourn),
        ("andalus", patch_andalus),
        ("fatima-dec3", patch_fatima_dec3),
        ("baitul", patch_baitul),
        ("aisha-dec9", patch_aisha_dec9),
        ("bathgate-dec9", patch_bathgate_dec9),
        ("fatima-dec9", patch_fatima_dec9),
        ("hanfia-dec9", patch_hanfia_dec9),
        ("sheffield-grand-dec9", patch_sheffield_grand_dec9),
        ("sultan-bahu-dec9", patch_sultan_bahu_dec9),
        ("makki-dec10", patch_makki_dec10),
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
