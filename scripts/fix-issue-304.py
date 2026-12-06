#!/usr/bin/env python3
"""Fix audited prayer mismatches from issue #304 (2026-12-06).

Sources verified live before write:
  - Batley Salaah Times monthly API mosque_id=21 (al-ihsan-trust)
  - Bushey Islamic Circle December 2026 HTML timetable (table#1226)
  - Musalla Maryam masjid247 CDN JSON (masjidId 3908, 2026/12)

Also corrects the same live-source drifts outside the Dec 6-13 audit window
when the published month already shows them. No astronomical calculation.
"""
from __future__ import annotations

import json
import re
import urllib.request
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
    token = token.strip().upper().replace("\xa0", " ")
    m = re.match(r"^(\d{1,2}):(\d{2})\s*(AM|PM)$", token)
    if not m:
        raise ValueError(token)
    h, mi, ap = int(m.group(1)), int(m.group(2)), m.group(3)
    if ap == "AM":
        h = 0 if h == 12 else h
    else:
        h = h if h == 12 else h + 12
    return f"{h:02d}:{mi:02d}"


def hhmm(value: str | None) -> str | None:
    if not value:
        return None
    m = re.match(r"^(\d{1,2}):(\d{2})", str(value).strip())
    if not m:
        return None
    return f"{int(m.group(1)):02d}:{m.group(2)}"


def fetch_al_ihsan_asr() -> dict[int, str]:
    data = json.loads(
        fetch(
            "https://batleysalaahtimes.com/api/monthly-timetable.php"
            "?mosque_id=21&month=2026-12"
        ).decode()
    )
    out: dict[int, str] = {}
    for date, prayers in data["monthly_schedule"].items():
        day = int(date.split("-")[2])
        asr = next(p for p in prayers if p["prayer_name"] == "Asr")
        jt = hhmm(asr.get("jamaat_time"))
        if jt:
            out[day] = jt
    return out


def patch_al_ihsan() -> list[str]:
    live = fetch_al_ihsan_asr()
    for day in range(13, 32):
        assert live[day] == "14:45", (day, live[day])
    path, month = load_month("batley", "al-ihsan-trust", MONTH)
    changes: list[str] = []
    changed = False
    for day in range(13, 32):
        iq = ensure_daily_iqamah(month, day)
        changed |= set_field(
            iq,
            "asr",
            live[day],
            f"al-ihsan-trust 2026-12-{day:02d} iqamah",
            changes,
        )
    if changed:
        save_month(path, month)
    return changes


def fetch_bushey_dec() -> dict[int, dict[str, str]]:
    html = fetch("https://www.busheyislamiccircle.org.uk/timetable/").decode(
        "utf-8", "replace"
    )
    text = re.sub(r"<[^>]+>", " ", html)
    text = re.sub(r"&nbsp;", " ", text)
    text = re.sub(r"\s+", " ", text)
    out: dict[int, dict[str, str]] = {}
    for m in re.finditer(
        r"(Mon|Tue|Wed|Thu|Fri|Sat|Sun),\s+(\d+)\s+Dec\s+2026\s+"
        r"Fajr\s+(\d{1,2}:\d{2}\s+[AP]M)\s+(\d{1,2}:\d{2}\s+[AP]M)\s+"
        r"Sunrise\s+(\d{1,2}:\d{2}\s+[AP]M)\s+"
        r"Zuhr\s+(\d{1,2}:\d{2}\s+[AP]M)\s+(\d{1,2}:\d{2}\s+[AP]M)\s+"
        r"Asr\s+(\d{1,2}:\d{2}\s+[AP]M)\s+(\d{1,2}:\d{2}\s+[AP]M)",
        text,
        re.I,
    ):
        day = int(m.group(2))
        out[day] = {
            "dhuhr_iq": to_24h(m.group(7)),
            "asr_iq": to_24h(m.group(9)),
        }
    return out


def patch_bushey() -> list[str]:
    live = fetch_bushey_dec()
    assert live[13]["asr_iq"] == "14:30", live[13]
    for day in (1, 2, 3, 13, 14, 15):
        assert live[day]["asr_iq"] == "14:30", (day, live[day])
    for day in (4, 18, 25):
        assert live[day]["dhuhr_iq"] == "13:10", (day, live[day])
    path, month = load_month("bushey", "bushey-islamic-circle", MONTH)
    changes: list[str] = []
    changed = False
    for day, fields in live.items():
        iq = ensure_daily_iqamah(month, day)
        for field, key in (("dhuhr", "dhuhr_iq"), ("asr", "asr_iq")):
            changed |= set_field(
                iq,
                field,
                fields[key],
                f"bushey-islamic-circle 2026-12-{day:02d} iqamah",
                changes,
            )
    # Keep jummah_iqamah aligned with Friday Zuhr jama'ah (mode of Fri values).
    friday_dhuhr = [live[d]["dhuhr_iq"] for d in (4, 11, 18, 25) if d in live]
    if friday_dhuhr:
        mode = max(set(friday_dhuhr), key=friday_dhuhr.count)
        old_j = month.get("jummah_iqamah")
        if old_j != mode:
            month["jummah_iqamah"] = mode
            changes.append(f"bushey-islamic-circle jummah_iqamah {old_j} -> {mode}")
            changed = True
    if changed:
        save_month(path, month)
    return changes


def fetch_maryam_dec() -> dict[int, dict[str, str]]:
    # Endpoint advertises .gz but currently returns UTF-8 BOM JSON text.
    raw = fetch(
        "https://cdn.masjid247.com/jsonfiles/timetables/3908/2026/12.json.gz"
    ).decode("utf-8-sig")
    data = json.loads(raw)
    out: dict[int, dict[str, str]] = {}
    for d in data["days"]:
        day = int(d["date"])
        out[day] = {
            "fajr_iq": hhmm(d.get("jamFajr")) or "",
            "asr_iq": hhmm(d.get("jamAsar")) or "",
        }
    return out


def patch_maryam() -> list[str]:
    live = fetch_maryam_dec()
    assert live[6]["fajr_iq"] == "07:45", live[6]
    for day in range(8, 12):
        assert live[day]["asr_iq"] == "14:50", (day, live[day])
    path, month = load_month("blackburn", "musalla-maryam", MONTH)
    changes: list[str] = []
    changed = False
    for day in (5, 6):
        iq = ensure_daily_iqamah(month, day)
        changed |= set_field(
            iq,
            "fajr",
            live[day]["fajr_iq"],
            f"musalla-maryam 2026-12-{day:02d} iqamah",
            changes,
        )
    for day in range(8, 12):
        iq = ensure_daily_iqamah(month, day)
        changed |= set_field(
            iq,
            "asr",
            live[day]["asr_iq"],
            f"musalla-maryam 2026-12-{day:02d} iqamah",
            changes,
        )
    if changed:
        save_month(path, month)
    return changes


def verify() -> None:
    targets: list[tuple[str, str, int, str, str]] = []
    for day in range(13, 32):
        targets.append(("batley", "al-ihsan-trust", day, "asr", "14:45"))
    for day in [1, 2, 3, 13, 14, 15, 16, 17, 19, 20, 21, 22, 23, 24, 26, 27, 28, 29, 30, 31]:
        targets.append(("bushey", "bushey-islamic-circle", day, "asr", "14:30"))
    for day in (4, 18, 25):
        targets.append(("bushey", "bushey-islamic-circle", day, "dhuhr", "13:10"))
    targets.append(("bushey", "bushey-islamic-circle", 18, "asr", "13:40"))
    targets.append(("bushey", "bushey-islamic-circle", 25, "asr", "13:45"))
    for day in (5, 6):
        targets.append(("blackburn", "musalla-maryam", day, "fajr", "07:45"))
    for day in range(8, 12):
        targets.append(("blackburn", "musalla-maryam", day, "asr", "14:50"))

    for city, mid, day, field, want in targets:
        _, month = load_month(city, mid, MONTH)
        row = get_iqamah_row(month, day)
        assert row is not None, (mid, day)
        got = row.get(field)
        assert got == want, f"{mid} day {day} iqamah.{field}: {got} != {want}"

    _, bushey = load_month("bushey", "bushey-islamic-circle", MONTH)
    assert bushey.get("jummah_iqamah") == "13:10", bushey.get("jummah_iqamah")
    print("verify ok")


def main() -> None:
    all_changes: list[str] = []
    for name, fn in (
        ("al-ihsan-asr-dec13-31", patch_al_ihsan),
        ("bushey-full-dec", patch_bushey),
        ("musalla-maryam-dec5-11", patch_maryam),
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
