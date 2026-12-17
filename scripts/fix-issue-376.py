#!/usr/bin/env python3
"""Fix audited prayer mismatches from issue #376 (2026-12-17).

Sources verified before write (MasjidBox site widgets; landing API is 410 Gone):
  - Aisha Mosque widget dWCUvPqdYySi7Xe7bkszV
  - Bishopbriggs ICC widget CDIGoE28-UNnJ6rrpj09f
  - Daar Al-Hadeeth widget s6cOczHPCKu4Wup8JSqCG
  - Faizan-e-Madinah Derby widget zkXUrXojszEfoq1FiPoz5 (partial Dec only)
  - Masjid As-Sahabah widget qr5YbXShClECg8qrrg9sa
  - Masjid Ibrahim (Slough) widget Lfb5XVKR0Zddo8f8v6FyK
  - Taybah Masjid widget uE9lGWaGPZaRvWfz1EkLd (partial Dec only)
  - UKIM Madina Newbold widget PWBLrueLA4SvrYgZZ_B5q
  - Didsbury Dec 24 Dhuhr iqamah from audited PDF
    https://didsburymosque.org/wp-content/uploads/2026/11/December-Timetable-Latestv2.pdf
    (issue #376: Dec 24 inherits Dec 19 ditto → 13:20)

No astronomical calculation. Do not invent days beyond the published widget window.
"""
from __future__ import annotations

import json
import re
import urllib.request
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
UA = {"User-Agent": "sheffield-masjids/1.0", "Accept": "text/html"}
MONTH = "december"

WIDGETS: dict[str, tuple[str, str, str]] = {
    # slug: (city, widget_key, referer)
    "aisha-mosque-and-islamic-centre": (
        "walsall",
        "dWCUvPqdYySi7Xe7bkszV",
        "https://www.aishamosque.org",
    ),
    "bishopbriggs-islamic-community-centre": (
        "glasgow",
        "CDIGoE28-UNnJ6rrpj09f",
        "https://bishopbriggsicc.org.uk/",
    ),
    "daar-hadeeth-masjid": (
        "london",
        "s6cOczHPCKu4Wup8JSqCG",
        "https://daarhadeeth.com",
    ),
    "faizan-e-madinah-derby": (
        "derby",
        "zkXUrXojszEfoq1FiPoz5",
        "https://faizanemadinaderby.co.uk",
    ),
    "masjid-as-sahabah": (
        "london",
        "qr5YbXShClECg8qrrg9sa",
        "https://masjidsahabah.org/",
    ),
    "masjid-ibrahim": (
        "slough",
        "Lfb5XVKR0Zddo8f8v6FyK",
        "http://www.masjidibrahimslough.com",
    ),
    "taybah-masjid": (
        "nottingham",
        "uE9lGWaGPZaRvWfz1EkLd",
        "https://www.taybahmasjid.co.uk",
    ),
    "ukim-madina-masjid-newbold": (
        "rochdale",
        "PWBLrueLA4SvrYgZZ_B5q",
        "https://www.madina-masjid.com",
    ),
}

# Mosques whose December file is absent: write only published widget days.
PARTIAL_DECEMBER = {"faizan-e-madinah-derby", "taybah-masjid"}


def fetch(url: str, headers: dict | None = None) -> bytes:
    req = urllib.request.Request(url, headers=headers or UA)
    return urllib.request.urlopen(req, timeout=45).read()


def load_month(city: str, mosque_id: str, month: str) -> tuple[Path, dict]:
    path = ROOT / "public/data/mosques/gb" / city / mosque_id / f"{month}.json"
    if path.exists():
        return path, json.loads(path.read_text())
    return path, {
        "month": month.upper(),
        "prayer_times": [],
        "iqamah_times": [],
        "jummah_iqamah": "",
    }


def save_month(path: Path, data: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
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


def ensure_prayer_row(month: dict, day: int) -> dict:
    existing = get_prayer_row(month, day)
    if existing is not None:
        return existing
    row = {
        "date": day,
        "fajr": "",
        "shurooq": "",
        "dhuhr": "",
        "asr": "",
        "maghrib": "",
        "isha": "",
    }
    month.setdefault("prayer_times", []).append(row)
    month["prayer_times"] = sorted(month["prayer_times"], key=lambda r: r["date"])
    return row


def hhmm_from_iso_token(token: str) -> str:
    """Local wall clock from MasjidBox 'YYYY-MM-DDTHH:MM' token."""
    return token.split("T", 1)[1]


def normalize_jummah_hhmm(hhmm: str) -> str:
    """Fix common MasjidBox 12h storage of afternoon jummah as 01:xx."""
    hour, minute = map(int, hhmm.split(":"))
    if hour == 0:
        return f"12:{minute:02d}"
    if 1 <= hour <= 6:
        return f"{hour + 12:02d}:{minute:02d}"
    return f"{hour:02d}:{minute:02d}"


def parse_widget(widget_key: str, referer: str) -> tuple[dict[int, dict], str]:
    """Parse SSR timetable + Friday iqamah jumuah from MasjidBox widget iframe."""
    url = f"https://masjidbox.com/w/{widget_key}?i=0&v=0.1.2-beta.2"
    html = fetch(url, headers={**UA, "Referer": referer}).decode("utf-8", "replace")
    days: dict[int, dict] = {}
    pattern = re.compile(
        r'fajr:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'date:"(2026-12-\d{2})T00:00:00Z",'
        r'sunrise:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'dhuhr:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'asr:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'maghrib:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'isha:"(2026-12-\d{2}T\d{2}:\d{2}):00Z"'
        r".{0,400}?"
        r"iqamah:\$R\[\d+\]=\{"
        r'fajr:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'dhuhr:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'asr:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'maghrib:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'isha:"(2026-12-\d{2}T\d{2}:\d{2}):00Z"',
        re.S,
    )
    for m in pattern.finditer(html):
        day = int(m.group(2).split("-")[2])
        days[day] = {
            "fajr": hhmm_from_iso_token(m.group(1)),
            "shurooq": hhmm_from_iso_token(m.group(3)),
            "dhuhr": hhmm_from_iso_token(m.group(4)),
            "asr": hhmm_from_iso_token(m.group(5)),
            "maghrib": hhmm_from_iso_token(m.group(6)),
            "isha": hhmm_from_iso_token(m.group(7)),
            "iq_fajr": hhmm_from_iso_token(m.group(8)),
            "iq_dhuhr": hhmm_from_iso_token(m.group(9)),
            "iq_asr": hhmm_from_iso_token(m.group(10)),
            "iq_maghrib": hhmm_from_iso_token(m.group(11)),
            "iq_isha": hhmm_from_iso_token(m.group(12)),
        }
    if not days:
        raise RuntimeError(f"No timetable parsed from widget {widget_key}")

    # Iqamah jumuah sits on the iqamah object (second jumuah:$R[...] near Friday).
    jummah = ""
    friday_blocks = re.findall(
        r'date:"(2026-12-\d{2})T00:00:00Z".{0,800}?iqamah:\$R\[\d+\]=\{.{0,350}?'
        r"jumuah:\$R\[\d+\]=(\[[^\]]+\])",
        html,
        re.S,
    )
    for date_iso, arr_raw in friday_blocks:
        day = int(date_iso.split("-")[2])
        if day not in (18, 25):
            continue
        times = re.findall(r"T(\d{2}:\d{2}):00Z", arr_raw)
        if not times:
            continue
        normalized = []
        for t in times:
            nt = normalize_jummah_hhmm(t)
            if nt not in normalized:
                normalized.append(nt)
        jummah = " / ".join(normalized)
        break

    return days, jummah


def apply_widget_days(
    slug: str,
    city: str,
    days: dict[int, dict],
    jummah: str,
    *,
    partial: bool,
) -> list[str]:
    path, month = load_month(city, slug, MONTH)
    changes: list[str] = []

    if partial:
        # Keep only published widget days; do not invent the rest of December.
        month["prayer_times"] = []
        month["iqamah_times"] = []

    for day, row in sorted(days.items()):
        label_adhan = f"{slug} 2026-12-{day:02d} adhan (site widget)"
        label_iq = f"{slug} 2026-12-{day:02d} iqamah (site widget)"
        prayer = ensure_prayer_row(month, day)
        for field in ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"):
            set_field(prayer, field, row[field], label_adhan, changes)
        iq = ensure_daily_iqamah(month, day)
        set_field(iq, "fajr", row["iq_fajr"], label_iq, changes)
        set_field(iq, "dhuhr", row["iq_dhuhr"], label_iq, changes)
        set_field(iq, "asr", row["iq_asr"], label_iq, changes)
        set_field(iq, "maghrib", row["iq_maghrib"], label_iq, changes)
        set_field(iq, "isha", row["iq_isha"], label_iq, changes)

    if jummah and month.get("jummah_iqamah") != jummah:
        changes.append(
            f"{slug} december jummah {month.get('jummah_iqamah')} -> {jummah}"
        )
        month["jummah_iqamah"] = jummah

    if changes:
        save_month(path, month)
    return changes


def patch_didsbury() -> list[str]:
    """Dec 24 Dhuhr iqamah inherits Dec 19 ditto (13:20) per audited PDF."""
    path, month = load_month("manchester", "didsbury-mosque", MONTH)
    changes: list[str] = []
    day19 = get_iqamah_row(month, 19)
    assert day19 is not None and day19.get("dhuhr") == "13:20", day19
    iq24 = ensure_daily_iqamah(month, 24)
    set_field(
        iq24,
        "dhuhr",
        "13:20",
        "didsbury-mosque 2026-12-24 iqamah (PDF Dec timetable #376)",
        changes,
    )
    if changes:
        save_month(path, month)
    return changes


def patch_daar_address() -> list[str]:
    """Homerton High Street is the live site; registry still had Lower Clapton."""
    registry_path = ROOT / "public/data/mosques.json"
    data = json.loads(registry_path.read_text())
    changes: list[str] = []
    new_address = "150 Homerton High Street, London E9 6JA, United Kingdom"
    for mosque in data["mosques"]:
        if mosque.get("id") != "daar-hadeeth-masjid":
            continue
        old = mosque.get("address")
        if old == new_address:
            return changes
        # Coordinates for 150 Homerton High Street, E9 6JA
        mosque["address"] = new_address
        mosque["lat"] = 51.5489
        mosque["lng"] = -0.0423
        changes.append(f"daar-hadeeth-masjid address {old} -> {new_address}")
        registry_path.write_text(json.dumps(data, indent=2) + "\n")
        return changes
    raise RuntimeError("daar-hadeeth-masjid not found in mosques.json")


def main() -> None:
    all_changes: list[str] = []

    for slug, (city, key, referer) in WIDGETS.items():
        print(f"== {slug}")
        days, jummah = parse_widget(key, referer)
        assert 17 in days, (slug, sorted(days))
        print(f"  widget days={sorted(days)} jummah={jummah!r}")
        changes = apply_widget_days(
            slug,
            city,
            days,
            jummah,
            partial=slug in PARTIAL_DECEMBER,
        )
        if not changes:
            print("  (no changes)")
        for c in changes:
            print(f"  {c}")
        all_changes.extend(changes)

    print("== didsbury-mosque")
    changes = patch_didsbury()
    if not changes:
        print("  (no changes)")
    for c in changes:
        print(f"  {c}")
    all_changes.extend(changes)

    print("== daar-hadeeth-masjid address")
    changes = patch_daar_address()
    if not changes:
        print("  (no changes)")
    for c in changes:
        print(f"  {c}")
    all_changes.extend(changes)

    print(f"TOTAL {len(all_changes)} changes")


if __name__ == "__main__":
    main()
