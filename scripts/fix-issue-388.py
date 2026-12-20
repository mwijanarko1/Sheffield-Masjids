#!/usr/bin/env python3
"""Fix audited prayer mismatches from issue #388 (2026-12-20).

Sources verified before write:
  - Ashton Central HTML table (?month=12&year=2026) Dec 27 Isha jamaat 19:00
  - Batley feed madina-masjid mosque_id=25 Dec 21-27 Fajr jamaat 07:30
  - Musalla Maryam Masjid247 CDN 3908/2026/12 (jamFajr/jamAsar/jamEsha)
  - Didsbury Dec PDF Latestv2 Dec 27 Prayer columns (Dhuhr 13:20, Asr 13:40, Isha 18:30)
  - Al Furqan Dec image Maghrib under JAMAA'S TIME (= begin) Dec 27 15:58
  - AthanPlus monthly widgets (combined begin|iqamah cells) for Adam CC,
    AIMOM, and Al Ansar Society — full December resync for systemic drift

No astronomical calculation.
"""
from __future__ import annotations

import json
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
UA = {"User-Agent": "sheffield-masjids/1.0", "Accept": "text/html,application/json"}
MONTH = "december"


def fetch(url: str, headers: dict | None = None) -> bytes:
    req = urllib.request.Request(url, headers=headers or UA)
    return urllib.request.urlopen(req, timeout=45).read()


def load_month(*parts: str) -> tuple[Path, dict]:
    path = ROOT.joinpath("public/data/mosques", *parts, f"{MONTH}.json")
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


def hhmm(value: str | None) -> str:
    if not value:
        return ""
    m = re.match(r"(\d{1,2}):(\d{2})", str(value).strip())
    if not m:
        return ""
    return f"{int(m.group(1)):02d}:{m.group(2)}"


def normalize_time(value: str, prayer: str) -> str:
    value = value.replace("\n", " ").strip().upper()
    if not value:
        return ""
    match = re.match(r"(\d{1,2}):(\d{2})\s*(AM|PM)?", value)
    if not match:
        return ""
    hour = int(match.group(1))
    minute = match.group(2)
    meridiem = match.group(3)
    if meridiem:
        if meridiem == "PM" and hour != 12:
            hour += 12
        if meridiem == "AM" and hour == 12:
            hour = 0
    elif prayer in {"asr", "maghrib", "isha"} and hour < 12:
        hour += 12
    elif prayer == "dhuhr" and hour < 10:
        hour += 12
    elif prayer == "fajr" and hour == 12:
        hour = 0
    return f"{hour:02d}:{minute}"


def parse_athanplus_combined(html: str) -> dict[int, dict[str, str]]:
    """Parse current AthanPlus monthly HTML where cells are 'begin | iqamah'."""
    from bs4 import BeautifulSoup

    soup = BeautifulSoup(html, "html.parser")
    out: dict[int, dict[str, str]] = {}
    for tr in soup.find_all("tr"):
        cells = [td.get_text(" ", strip=True) for td in tr.find_all("td")]
        if len(cells) < 8:
            continue
        m = re.match(r"(\d{1,2}),\s*[A-Z]{3}", cells[0])
        if not m:
            continue
        day = int(m.group(1))

        def split_pair(val: str, prayer: str) -> tuple[str, str]:
            parts = [p.strip() for p in re.split(r"\|\s*", val) if p.strip()]
            if not parts:
                return "", ""
            begin = normalize_time(parts[0], prayer)
            iqamah = normalize_time(parts[1], prayer) if len(parts) > 1 else ""
            return begin, iqamah

        fajr, fajr_iq = split_pair(cells[2], "fajr")
        shurooq, _ = split_pair(cells[3], "shurooq")
        dhuhr, dhuhr_iq = split_pair(cells[4], "dhuhr")
        asr, asr_iq = split_pair(cells[5], "asr")
        maghrib, maghrib_iq = split_pair(cells[6], "maghrib")
        isha, isha_iq = split_pair(cells[7], "isha")
        out[day] = {
            "fajr": fajr,
            "shurooq": shurooq,
            "dhuhr": dhuhr,
            "asr": asr,
            "maghrib": maghrib,
            "isha": isha,
            "fajr_iq": fajr_iq,
            "dhuhr_iq": dhuhr_iq,
            "asr_iq": asr_iq,
            "maghrib_iq": maghrib_iq,
            "isha_iq": isha_iq,
        }
    return out


def patch_ashton() -> list[str]:
    html = fetch(
        "https://www.ashtoncentralmosque.com/prayer-times?month=12&year=2026"
    ).decode("utf-8", errors="replace")
    from bs4 import BeautifulSoup

    soup = BeautifulSoup(html, "html.parser")
    live_isha: str | None = None
    for tr in soup.find_all("tr"):
        cells = [c.get_text(" ", strip=True) for c in tr.find_all(["th", "td"])]
        if not cells:
            continue
        if cells[0].endswith("27") or cells[0].split()[-1:] == ["27"]:
            # Date FajrStart FajrJ Sunrise ZuhrS ZuhrJ AsrS AsrJ MagS MagJ IshaS IshaJ
            if len(cells) >= 12:
                live_isha = hhmm(cells[11])
            break
    assert live_isha == "19:00", live_isha
    path, month = load_month("gb", "ashton-under-lyne", "ashton-central-mosque")
    changes: list[str] = []
    iq = ensure_daily_iqamah(month, 27)
    set_field(iq, "isha", live_isha, "ashton-central-mosque 2026-12-27 iqamah", changes)
    if changes:
        save_month(path, month)
    return changes


def patch_madina_batley() -> list[str]:
    data = json.loads(
        fetch(
            "https://batleysalaahtimes.com/api/monthly-timetable.php"
            "?mosque_id=25&month=2026-12"
        ).decode()
    )
    sched = data["monthly_schedule"]
    path, month = load_month("gb", "batley", "madina-masjid")
    changes: list[str] = []
    for day in range(21, 28):
        key = f"2026-12-{day:02d}"
        fajr = next(p for p in sched[key] if p["prayer_name"] == "Fajr")
        want = hhmm(fajr["jamaat_time"])
        assert want == "07:30", (day, want)
        iq = ensure_daily_iqamah(month, day)
        set_field(
            iq,
            "fajr",
            want,
            f"madina-masjid 2026-12-{day:02d} iqamah (Batley feed)",
            changes,
        )
    if changes:
        save_month(path, month)
    return changes


def patch_maryam() -> list[str]:
    raw = fetch(
        "https://cdn.masjid247.com/jsonfiles/timetables/3908/2026/12.json.gz"
    ).decode("utf-8-sig")
    data = json.loads(raw)
    assert data.get("masjidId") == 3908 or str(data.get("masjidId")) == "3908"
    path, month = load_month("gb", "blackburn", "musalla-maryam")
    changes: list[str] = []
    for d in data["days"]:
        day = int(d["date"])
        iq = ensure_daily_iqamah(month, day)
        label = f"musalla-maryam 2026-12-{day:02d} iqamah (Masjid247)"
        for field, key in (
            ("fajr", "jamFajr"),
            ("asr", "jamAsar"),
            ("isha", "jamEsha"),
        ):
            want = hhmm(d.get(key))
            if want:
                set_field(iq, field, want, label, changes)
    assert get_iqamah_row(month, 20)["fajr"] == "08:00"
    assert get_iqamah_row(month, 20)["asr"] == "14:50"
    assert get_iqamah_row(month, 20)["isha"] == "18:00"
    assert get_iqamah_row(month, 27)["fajr"] == "08:00"
    if changes:
        save_month(path, month)
    return changes


def patch_didsbury() -> list[str]:
    path, month = load_month("gb", "manchester", "didsbury-mosque")
    changes: list[str] = []
    iq = ensure_daily_iqamah(month, 27)
    label = "didsbury-mosque 2026-12-27 iqamah (PDF Latestv2)"
    set_field(iq, "dhuhr", "13:20", label, changes)
    set_field(iq, "asr", "13:40", label, changes)
    set_field(iq, "isha", "18:30", label, changes)
    if changes:
        save_month(path, month)
    return changes


def patch_alfurqan() -> list[str]:
    path, month = load_month("gb", "manchester", "alfurqan-islamic-centre")
    changes: list[str] = []
    iq = ensure_daily_iqamah(month, 27)
    set_field(
        iq,
        "maghrib",
        "15:58",
        "alfurqan-islamic-centre 2026-12-27 iqamah (Dec image)",
        changes,
    )
    if changes:
        save_month(path, month)
    return changes


def patch_athanplus(
    *parts: str,
    masjid_id: str,
    assert_day27_maghrib_iq: str | None = None,
    assert_day20_fajr: str | None = None,
) -> list[str]:
    html = fetch(
        "https://timing.athanplus.com/masjid/widgets/monthly"
        f"?masjid_id={masjid_id}&date=2026-12-01"
    ).decode("utf-8", errors="replace")
    live = parse_athanplus_combined(html)
    assert 27 in live and 31 in live, sorted(live)
    if assert_day27_maghrib_iq:
        assert live[27]["maghrib_iq"] == assert_day27_maghrib_iq, live[27]
    if assert_day20_fajr:
        assert live[20]["fajr"] == assert_day20_fajr, live[20]
    path, month = load_month(*parts)
    changes: list[str] = []
    slug = parts[-1]
    for day, row in sorted(live.items()):
        label = f"{slug} 2026-12-{day:02d} adhan (AthanPlus)"
        prayer = ensure_prayer_row(month, day)
        for field in ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"):
            set_field(prayer, field, row[field], label, changes)
        iq = ensure_daily_iqamah(month, day)
        label_iq = f"{slug} 2026-12-{day:02d} iqamah (AthanPlus)"
        set_field(iq, "fajr", row["fajr_iq"] or row["fajr"], label_iq, changes)
        set_field(iq, "dhuhr", row["dhuhr_iq"] or row["dhuhr"], label_iq, changes)
        set_field(iq, "asr", row["asr_iq"] or row["asr"], label_iq, changes)
        set_field(
            iq, "maghrib", row["maghrib_iq"] or row["maghrib"], label_iq, changes
        )
        set_field(iq, "isha", row["isha_iq"] or row["isha"], label_iq, changes)
    if changes:
        save_month(path, month)
    return changes


def verify() -> None:
    checks: list[tuple[tuple[str, ...], int, str, str, str]] = [
        (("gb", "ashton-under-lyne", "ashton-central-mosque"), 27, "iqamah", "isha", "19:00"),
        (("gb", "batley", "madina-masjid"), 21, "iqamah", "fajr", "07:30"),
        (("gb", "batley", "madina-masjid"), 27, "iqamah", "fajr", "07:30"),
        (("gb", "blackburn", "musalla-maryam"), 20, "iqamah", "fajr", "08:00"),
        (("gb", "blackburn", "musalla-maryam"), 20, "iqamah", "asr", "14:50"),
        (("gb", "blackburn", "musalla-maryam"), 20, "iqamah", "isha", "18:00"),
        (("gb", "blackburn", "musalla-maryam"), 27, "iqamah", "fajr", "08:00"),
        (("gb", "blackburn", "musalla-maryam"), 27, "iqamah", "asr", "14:50"),
        (("gb", "blackburn", "musalla-maryam"), 27, "iqamah", "isha", "18:00"),
        (("gb", "manchester", "didsbury-mosque"), 27, "iqamah", "dhuhr", "13:20"),
        (("gb", "manchester", "didsbury-mosque"), 27, "iqamah", "asr", "13:40"),
        (("gb", "manchester", "didsbury-mosque"), 27, "iqamah", "isha", "18:30"),
        (("gb", "manchester", "alfurqan-islamic-centre"), 27, "iqamah", "maghrib", "15:58"),
        (("us", "troy", "adam-community-center"), 27, "iqamah", "maghrib", "17:16"),
        (("us", "minneapolis", "al-ansar-islamic-movement-of-minnesota"), 20, "adhan", "fajr", "06:19"),
        (("us", "minneapolis", "al-ansar-islamic-movement-of-minnesota"), 20, "iqamah", "fajr", "06:49"),
        (("us", "minneapolis", "al-ansar-islamic-movement-of-minnesota"), 20, "iqamah", "maghrib", "16:44"),
        (("us", "minneapolis", "al-ansar-islamic-movement-of-minnesota"), 27, "adhan", "fajr", "06:22"),
        (("us", "minneapolis", "al-ansar-islamic-movement-of-minnesota"), 27, "iqamah", "fajr", "06:52"),
        (("us", "minneapolis", "al-ansar-islamic-movement-of-minnesota"), 27, "iqamah", "maghrib", "16:48"),
        (("us", "richardson", "al-ansar-society"), 20, "iqamah", "maghrib", "17:34"),
        (("us", "richardson", "al-ansar-society"), 27, "iqamah", "maghrib", "17:38"),
    ]
    for parts, day, kind, field, want in checks:
        _, month = load_month(*parts)
        if kind == "adhan":
            row = get_prayer_row(month, day)
        else:
            row = get_iqamah_row(month, day)
        assert row is not None, (parts, day)
        got = row.get(field)
        assert got == want, f"{parts[-1]} day {day} {kind}.{field}: {got} != {want}"
    print("verify ok")


def main() -> None:
    all_changes: list[str] = []
    steps = [
        ("ashton-central-mosque", patch_ashton),
        ("madina-masjid", patch_madina_batley),
        ("musalla-maryam", patch_maryam),
        ("didsbury-mosque", patch_didsbury),
        ("alfurqan-islamic-centre", patch_alfurqan),
        (
            "adam-community-center",
            lambda: patch_athanplus(
                "us",
                "troy",
                "adam-community-center",
                masjid_id="0kAklzdq",
                assert_day27_maghrib_iq="17:16",
            ),
        ),
        (
            "al-ansar-islamic-movement-of-minnesota",
            lambda: patch_athanplus(
                "us",
                "minneapolis",
                "al-ansar-islamic-movement-of-minnesota",
                masjid_id="QKMqgGKB",
                assert_day20_fajr="06:19",
                assert_day27_maghrib_iq="16:48",
            ),
        ),
        (
            "al-ansar-society",
            lambda: patch_athanplus(
                "us",
                "richardson",
                "al-ansar-society",
                masjid_id="OLnz5WLM",
                assert_day27_maghrib_iq="17:38",
            ),
        ),
    ]
    for name, fn in steps:
        print(f"== {name}")
        changes = fn()
        if not changes:
            print("  (no changes)")
        for c in changes:
            print(f"  {c}")
        all_changes.extend(changes)
    verify()
    print(f"TOTAL {len(all_changes)} field changes")


if __name__ == "__main__":
    main()
