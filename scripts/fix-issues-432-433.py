#!/usr/bin/env python3
"""Fix wrong prayer times from GitHub issues #432 and #433.

#432 whitehaven-mosque: sticky congregation Fajr iqamah 07:30
#433 audit Dec 27–Jan 3 across 12 mosques (MasjidBox window, Batley,
     AirMyPrayer, Quilliam PDF, East London HTML).
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
import urllib.request
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "public" / "data" / "mosques"
UA = {
    "User-Agent": "Mozilla/5.0 (compatible; sheffield-masjids/1.0)",
    "Accept": "text/html,application/json,*/*",
}
TIME_RE = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")

MASJIDBOX_TARGETS = [
    # country, city, slug, widget, referer, merge_into_existing
    ("gb", "cardiff", "dar-ul-isra", "PLUbjQBK0yDEf60gYvLpd", "https://darulisra.org.uk/", False),
    ("gb", "cardiff", "madni-masjid-cardiff", "VuziCYPhz4zBbJYSzcmJY", "https://madnicardiff.co.uk/", False),
    ("gb", "cardiff", "masjid-umar-cardiff", "32kxHPItT45e7xnq5TQtn", "https://masjidumarcardiff.org/", False),
    ("gb", "cardiff", "masjid-uthman-cardiff", "8MuBiHc7N1rYNy1Hl3aGC", "https://uthmanmosque.co.uk/", False),
    ("gb", "nottingham", "taybah-masjid", "uE9lGWaGPZaRvWfz1EkLd", "https://www.taybahmasjid.co.uk", False),
    ("gb", "sheffield", "fatima-community-centre", "HPdVHtEGzR4rSCOX7ywiO", "https://fatimacentre.org.uk/", True),
    ("gb", "london", "masjid-as-sahabah", "qr5YbXShClECg8qrrg9sa", "https://masjidsahabah.org/", True),
    ("gb", "slough", "masjid-ibrahim", "Lfb5XVKR0Zddo8f8v6FyK", "http://www.masjidibrahimslough.com/", True),
]

# Quilliam Jan 2027 Asr Jamaat from official PDF (WebFetch transcription).
# Times are 12h afternoon → 24h.
QUILLIAM_ASR_JAMAAT_2027_JAN = {
    1: "13:48",
    2: "14:00",
    3: "14:00",
    4: "14:00",
    5: "14:15",
    6: "14:15",
    7: "14:15",
    8: "13:55",
    9: "14:15",
    10: "14:15",
    11: "14:15",
    12: "14:15",
    13: "14:15",
    14: "14:15",
    15: "14:04",
    16: "14:15",
    17: "14:30",
    18: "14:30",
    19: "14:30",
    20: "14:30",
    21: "14:30",
    22: "14:30",
    23: "14:30",
    24: "14:30",
    25: "14:30",
    26: "14:30",
    27: "14:30",
    28: "14:45",
    29: "14:45",
    30: "14:45",
    31: "14:45",
}


def fetch(url: str, referer: str | None = None) -> bytes:
    headers = dict(UA)
    if referer:
        headers["Referer"] = referer
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=60) as resp:
        return resp.read()


def fetch_text(url: str, referer: str | None = None) -> str:
    return fetch(url, referer).decode("utf-8", "replace")


def hhmm(value: str | None) -> str:
    if not value:
        return ""
    m = re.match(r"(\d{1,2})[:.](\d{2})", str(value).strip())
    if not m:
        return ""
    return f"{int(m.group(1)):02d}:{m.group(2)}"


def to_24h_pm(value: str) -> str:
    """12h afternoon clock like 4:14 → 16:14; 12:xx stays 12:xx."""
    h, m = map(int, hhmm(value).split(":"))
    if h < 12:
        h += 12
    return f"{h:02d}:{m:02d}"


def load_json(path: Path) -> dict:
    return json.loads(path.read_text())


def save_json(path: Path, data: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")


def ensure_daily_iqamah(month: dict, day: int) -> dict:
    key = str(day)
    for row in month["iqamah_times"]:
        if row.get("date_range") == key:
            return row
    row = {
        "date_range": key,
        "fajr": "",
        "dhuhr": "",
        "asr": "",
        "maghrib": "",
        "isha": "",
    }
    month["iqamah_times"].append(row)
    month["iqamah_times"].sort(key=lambda r: int(str(r["date_range"]).split("-")[0]))
    return row


def ensure_daily_adhan(month: dict, day: int) -> dict:
    for row in month["prayer_times"]:
        if row.get("date") == day:
            return row
    row = {
        "date": day,
        "fajr": "",
        "shurooq": "",
        "dhuhr": "",
        "asr": "",
        "maghrib": "",
        "isha": "",
    }
    month["prayer_times"].append(row)
    month["prayer_times"].sort(key=lambda r: r["date"])
    return row


def set_field(row: dict, field: str, want: str, label: str, changes: list[str]) -> bool:
    if not want:
        return False
    assert TIME_RE.match(want), f"{label}: bad {field}={want!r}"
    old = row.get(field)
    if old == want:
        return False
    row[field] = want
    changes.append(f"{label}: {field} {old} -> {want}")
    return True


def widget_hhmm(token: str) -> str:
    return token.split("T", 1)[1]


def normalize_jummah(hhmm_s: str) -> str:
    hour, minute = map(int, hhmm_s.split(":"))
    if hour == 0:
        return f"12:{minute:02d}"
    if 1 <= hour <= 6:
        return f"{hour + 12:02d}:{minute:02d}"
    return f"{hour:02d}:{minute:02d}"


def parse_masjidbox_january(html: str) -> tuple[dict[int, dict], str]:
    pattern = re.compile(
        r'fajr:"(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}):00Z",'
        r'date:"(\d{4}-\d{2}-\d{2})T00:00:00Z",'
        r'sunrise:"(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}):00Z",'
        r'dhuhr:"(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}):00Z",'
        r'asr:"(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}):00Z",'
        r'maghrib:"(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}):00Z",'
        r'isha:"(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}):00Z"'
        r".{0,500}?"
        r"iqamah:\$R\[\d+\]=\{"
        r'fajr:"(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}):00Z",'
        r'dhuhr:"(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}):00Z",'
        r'asr:"(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}):00Z",'
        r'maghrib:"(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}):00Z",'
        r'isha:"(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}):00Z"',
        re.S,
    )
    rows: dict[int, dict] = {}
    for m in pattern.finditer(html):
        y, mo, d = map(int, m.group(2).split("-"))
        if y != 2027 or mo != 1:
            continue
        rows[d] = {
            "fajr": widget_hhmm(m.group(1)),
            "shurooq": widget_hhmm(m.group(3)),
            "dhuhr": widget_hhmm(m.group(4)),
            "asr": widget_hhmm(m.group(5)),
            "maghrib": widget_hhmm(m.group(6)),
            "isha": widget_hhmm(m.group(7)),
            "iq_fajr": widget_hhmm(m.group(8)),
            "iq_dhuhr": widget_hhmm(m.group(9)),
            "iq_asr": widget_hhmm(m.group(10)),
            "iq_maghrib": widget_hhmm(m.group(11)),
            "iq_isha": widget_hhmm(m.group(12)),
        }
    assert rows, "no January 2027 rows in MasjidBox widget"

    jummah = ""
    friday_blocks = re.findall(
        r'date:"(\d{4}-\d{2}-\d{2})T00:00:00Z".{0,800}?iqamah:\$R\[\d+\]=\{.{0,400}?'
        r"jumuah:\$R\[\d+\]=(\[[^\]]+\])",
        html,
        re.S,
    )
    for date_iso, arr_raw in friday_blocks:
        y, mo, d = map(int, date_iso.split("-"))
        if y != 2027 or mo != 1 or d not in rows:
            continue
        times = re.findall(r"T(\d{2}:\d{2}):00Z", arr_raw)
        normalized = []
        for t in times:
            nt = normalize_jummah(t)
            if nt not in normalized:
                normalized.append(nt)
        if normalized:
            jummah = " / ".join(normalized)
            break
    if not jummah:
        for d, row in sorted(rows.items()):
            if date(2027, 1, d).weekday() == 4:
                jummah = row["iq_dhuhr"]
                break
    if not jummah:
        jummah = next(iter(sorted(rows.items())))[1]["iq_dhuhr"]

    for d, row in rows.items():
        for k, v in row.items():
            assert TIME_RE.match(v), f"day {d} bad {k}={v}"
        assert "10:00" <= row["dhuhr"] <= "15:00", f"day {d} dhuhr {row['dhuhr']}"
    return rows, jummah


def apply_masjidbox() -> list[str]:
    changes: list[str] = []
    for country, city, slug, widget, referer, merge in MASJIDBOX_TARGETS:
        html = fetch_text(f"https://masjidbox.com/w/{widget}?i=0&v=0.1.2-beta.2", referer)
        rows, jummah = parse_masjidbox_january(html)
        path = DATA / country / city / slug / "2027" / "january.json"
        if merge and path.exists():
            month = load_json(path)
        else:
            month = {
                "month": "JANUARY",
                "prayer_times": [],
                "iqamah_times": [],
                "jummah_iqamah": jummah,
            }
        label = f"{slug} 2027-01 MasjidBox"
        for d, row in sorted(rows.items()):
            ad = ensure_daily_adhan(month, d)
            iq = ensure_daily_iqamah(month, d)
            for field, key in (
                ("fajr", "fajr"),
                ("shurooq", "shurooq"),
                ("dhuhr", "dhuhr"),
                ("asr", "asr"),
                ("maghrib", "maghrib"),
                ("isha", "isha"),
            ):
                set_field(ad, field, row[key], f"{label} d{d} adhan", changes)
            for field, key in (
                ("fajr", "iq_fajr"),
                ("dhuhr", "iq_dhuhr"),
                ("asr", "iq_asr"),
                ("maghrib", "iq_maghrib"),
                ("isha", "iq_isha"),
            ):
                set_field(iq, field, row[key], f"{label} d{d} iqamah", changes)
        if jummah and month.get("jummah_iqamah") != jummah:
            old = month.get("jummah_iqamah")
            month["jummah_iqamah"] = jummah
            changes.append(f"{label}: jummah {old} -> {jummah}")
        # Drop empty shell days when replacing a partial-only month.
        if not merge:
            keep = set(rows)
            month["prayer_times"] = [r for r in month["prayer_times"] if r["date"] in keep]
            month["iqamah_times"] = [
                r for r in month["iqamah_times"] if int(str(r["date_range"]).split("-")[0]) in keep
            ]
        month["prayer_times"].sort(key=lambda r: r["date"])
        month["iqamah_times"].sort(key=lambda r: int(str(r["date_range"]).split("-")[0]))
        save_json(path, month)
        print(f"  {slug}: wrote days {sorted(rows)} jummah={jummah}")
    return changes


def apply_whitehaven() -> list[str]:
    script = ROOT / "scripts" / "apply-whitehaven-congregation.py"
    before = DATA / "gb" / "whitehaven" / "whitehaven-mosque" / "december.json"
    old = load_json(before)
    old_fajr = next(r["fajr"] for r in old["iqamah_times"] if r["date_range"] == "27")
    subprocess.check_call([sys.executable, str(script)], cwd=ROOT)
    new = load_json(before)
    new_fajr = next(r["fajr"] for r in new["iqamah_times"] if r["date_range"] == "27")
    changes = []
    if old_fajr != new_fajr:
        changes.append(f"whitehaven-mosque dec27 fajr iqamah {old_fajr} -> {new_fajr}")
    assert new_fajr == "07:30", new_fajr
    return changes


def apply_quilliam() -> list[str]:
    path = DATA / "gb" / "liverpool" / "abdullah-quilliam-mosque" / "2027" / "january.json"
    month = load_json(path)
    changes: list[str] = []
    for day, want in QUILLIAM_ASR_JAMAAT_2027_JAN.items():
        iq = ensure_daily_iqamah(month, day)
        set_field(
            iq,
            "asr",
            want,
            f"abdullah-quilliam-mosque 2027-01-{day:02d} iqamah (PDF)",
            changes,
        )
    if changes:
        save_json(path, month)
    return changes


def apply_faizan() -> list[str]:
    data = json.loads(fetch("https://www.airmyprayer.co.uk/api/prayertimes?id=5"))
    path = DATA / "gb" / "aylesbury" / "faizan-e-siddeeq-e-akbar" / "december.json"
    month = load_json(path)
    changes: list[str] = []

    def apply_day(iso: str, block: dict) -> None:
        y, mo, d = map(int, iso.split("-"))
        assert y == 2026 and mo == 12, iso
        jamaat = block["jamaat"]
        iq = ensure_daily_iqamah(month, d)
        label = f"faizan-e-siddeeq-e-akbar 2026-12-{d:02d} iqamah (AirMyPrayer)"
        for field in ("fajr", "dhuhr", "asr", "maghrib", "isha"):
            set_field(iq, field, hhmm(jamaat[field]), label, changes)
        jummah = " / ".join(hhmm(jamaat[k]) for k in ("jummah1", "jummah2") if jamaat.get(k))
        if jummah and month.get("jummah_iqamah") != jummah:
            old = month.get("jummah_iqamah")
            month["jummah_iqamah"] = jummah
            changes.append(f"{label}: jummah {old} -> {jummah}")

    apply_day(data["today"]["date"], data["today"])
    apply_day(data["tomorrow"]["date"], data["tomorrow"])
    # Issue #433 finding is Dec 28.
    assert data["tomorrow"]["date"] == "2026-12-28" or data["today"]["date"] == "2026-12-28"
    if changes:
        save_json(path, month)
    return changes


def apply_madina() -> list[str]:
    raw = json.loads(
        fetch("https://batleysalaahtimes.com/api/monthly-timetable.php?mosque_id=25&month=2027-01")
    )
    schedule = raw["monthly_schedule"]
    path = DATA / "gb" / "batley" / "madina-masjid" / "2027" / "january.json"
    month = load_json(path)
    changes: list[str] = []
    for iso, rows in sorted(schedule.items()):
        day = int(iso.split("-")[2])
        by_name = {r["prayer_name"]: r for r in rows}
        fajr_j = hhmm(by_name["Fajr"]["jamaat_time"])
        iq = ensure_daily_iqamah(month, day)
        set_field(
            iq,
            "fajr",
            fajr_j,
            f"madina-masjid 2027-01-{day:02d} iqamah (Batley)",
            changes,
        )
    if changes:
        save_json(path, month)
    return changes


def elm_morning(value: str) -> str:
    return hhmm(value)


def elm_afternoon(value: str) -> str:
    """ELM table uses 12h without am/pm; afternoon columns need +12 when hour < 12."""
    t = hhmm(value)
    h, m = map(int, t.split(":"))
    if h < 12:
        h += 12
    return f"{h:02d}:{m:02d}"


def elm_zuhr(value: str) -> str:
    t = hhmm(value)
    h, m = map(int, t.split(":"))
    # 12:xx stays; 1:00 Friday jamaat → 13:00
    if 1 <= h <= 6:
        h += 12
    return f"{h:02d}:{m:02d}"


def apply_east_london() -> list[str]:
    """Build 2027/january.json from the live ELM prayer-times table."""
    artifact = Path(
        "/home/mikhail/.cursor/projects/home-mikhail-t3-worktrees-sheffield-masjids-"
        "t3-ac8e24cd-a8c9abd740979af0/agent-tools/b543b6f5-5fc5-417f-adc6-f6edd4faf559.txt"
    )
    if artifact.exists():
        text = artifact.read_text("utf-8", "replace")
    else:
        text = fetch_text("https://www.eastlondonmosque.org.uk/prayer-times")

    row_re = re.compile(
        r"\|\s*(\d{2})/(\d{2})/(2027)\s*\|\s*[^|]+\|\s*[^|]+\|\s*[^|]+\|\s*"
        r"([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|\s*"
        r"([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|\s*"
        r"([^|]+)\|\s*([^|]+)\s*\|"
    )
    # Columns after date/islamic: Sunrise, Fajr Begins, Fajr Jamaah, Zuhr Begins,
    # Zuhr Jamaah, Asr Mithl1, Asr Mithl2, Asr Jamaah, Maghrib Begins, Maghrib Jamaah,
    # Isha Begins, Isha Jamaah
    prayer: list[dict] = []
    iqamah: list[dict] = []
    jummah = ""
    for m in row_re.finditer(text):
        day = int(m.group(1))
        month_n = int(m.group(2))
        if month_n != 1:
            continue
        shurooq = elm_morning(m.group(4))
        fajr = elm_morning(m.group(5))
        fajr_j = elm_morning(m.group(6))
        dhuhr = elm_zuhr(m.group(7))
        dhuhr_j = elm_zuhr(m.group(8))
        asr1 = elm_afternoon(m.group(9))
        asr2 = elm_afternoon(m.group(10))
        asr_j = elm_afternoon(m.group(11))
        maghrib = elm_afternoon(m.group(12))
        maghrib_j = elm_afternoon(m.group(13))
        isha = elm_afternoon(m.group(14))
        isha_j = elm_afternoon(m.group(15))
        for t in (fajr, shurooq, dhuhr, asr1, maghrib, isha, fajr_j, dhuhr_j, asr_j, maghrib_j, isha_j):
            assert TIME_RE.match(t), (day, t)
        assert "10:00" <= dhuhr <= "15:00", (day, dhuhr)
        prayer.append(
            {
                "date": day,
                "fajr": fajr,
                "shurooq": shurooq,
                "dhuhr": dhuhr,
                "asr": asr1,
                "asr_mithl2": asr2,
                "maghrib": maghrib,
                "isha": isha,
            }
        )
        iqamah.append(
            {
                "date_range": str(day),
                "fajr": fajr_j,
                "dhuhr": dhuhr_j,
                "asr": asr_j,
                "maghrib": maghrib_j,
                "isha": isha_j,
            }
        )
        if date(2027, 1, day).weekday() == 4 and not jummah:
            jummah = dhuhr_j

    assert len(prayer) == 31, len(prayer)
    assert prayer[2]["maghrib"] == "16:07", prayer[2]
    assert iqamah[2]["maghrib"] == "16:14", iqamah[2]
    if not jummah:
        jummah = "13:00"
    path = DATA / "gb" / "london" / "east-london-mosque" / "2027" / "january.json"
    payload = {
        "month": "JANUARY",
        "prayer_times": prayer,
        "iqamah_times": iqamah,
        "jummah_iqamah": jummah,
    }
    old = load_json(path) if path.exists() else None
    save_json(path, payload)
    changes = ["east-london-mosque: wrote 2027/january.json from live prayer-times table"]
    if old:
        old_iq = next(r for r in old.get("iqamah_times", []) if r.get("date_range") == "3")
        if old_iq.get("maghrib") != "16:14":
            changes.append(
                f"east-london-mosque 2027-01-03 maghrib iqamah {old_iq.get('maghrib')} -> 16:14"
            )
    else:
        yearless = load_json(DATA / "gb" / "london" / "east-london-mosque" / "january.json")
        yiq = next(r for r in yearless["iqamah_times"] if r["date_range"] == "3")
        changes.append(
            f"east-london-mosque 2027-01-03 maghrib iqamah (yearless fallback {yiq['maghrib']}) -> 16:14"
        )
    return changes


def main() -> None:
    all_changes: list[str] = []
    print("=== whitehaven (#432) ===")
    all_changes.extend(apply_whitehaven())
    print("=== masjidbox widgets (#433) ===")
    all_changes.extend(apply_masjidbox())
    print("=== quilliam PDF asr (#433) ===")
    all_changes.extend(apply_quilliam())
    print("=== faizan AirMyPrayer (#433) ===")
    all_changes.extend(apply_faizan())
    print("=== madina batley (#433) ===")
    all_changes.extend(apply_madina())
    print("=== east london (#433) ===")
    all_changes.extend(apply_east_london())

    print(f"\n{len(all_changes)} cell/file updates")
    for c in all_changes[:80]:
        print(" ", c)
    if len(all_changes) > 80:
        print(f"  ... {len(all_changes) - 80} more")

    # Spot-check issue findings
    wh = load_json(DATA / "gb/whitehaven/whitehaven-mosque/december.json")
    assert next(r["fajr"] for r in wh["iqamah_times"] if r["date_range"] == "27") == "07:30"
    aq = load_json(DATA / "gb/liverpool/abdullah-quilliam-mosque/2027/january.json")
    assert next(r["asr"] for r in aq["iqamah_times"] if r["date_range"] == "3") == "14:00"
    elm = load_json(DATA / "gb/london/east-london-mosque/2027/january.json")
    assert next(r["maghrib"] for r in elm["iqamah_times"] if r["date_range"] == "3") == "16:14"
    fz = load_json(DATA / "gb/aylesbury/faizan-e-siddeeq-e-akbar/december.json")
    assert next(r["fajr"] for r in fz["iqamah_times"] if r["date_range"] == "28") == "07:30"
    assert next(r["asr"] for r in fz["iqamah_times"] if r["date_range"] == "28") == "14:30"
    md = load_json(DATA / "gb/batley/madina-masjid/2027/january.json")
    assert next(r["fajr"] for r in md["iqamah_times"] if r["date_range"] == "3") == "07:00"
    ft = load_json(DATA / "gb/sheffield/fatima-community-centre/2027/january.json")
    assert next(r["asr"] for r in ft["iqamah_times"] if r["date_range"] == "3") == "14:15"
    assert next(r["fajr"] for r in ft["iqamah_times"] if r["date_range"] == "3") == "06:45"
    print("spot-checks OK")


if __name__ == "__main__":
    main()
