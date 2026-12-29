#!/usr/bin/env python3
"""Fix audited prayer mismatches from GitHub issue #451 (29 Dec 2026 – 5 Jan 2027).

Sources (no astronomical calculation / no PDF OCR):
  - MasjidBox mosque-site widget SSR (rolling ~9 day window)
  - Batley / Dewsbury Salaah Times monthly JSON feeds
  - MosquePrayerApp TV JSON (Firth Park)
  - AirMyPrayer API (Faizan-e-Siddeeq-e-Akbar)
  - Masjid Al-Jannah Supabase REST (site anon key)
  - Birmingham Central Mosque MPTT admin-ajax `fulltabledata`
  - MAI Tallaght published CSV (2026-12)
  - Ihsan Mosque Dec PDF footer rules (vision-read): Dhuhr iqamah 13:00,
    Asr iqamah = begins + 10 minutes

Bournemouth BICCM Dec PDF was vision-read: only Fajr EQAMA is printed;
audit iqamah.isha values (17:52–17:54) do not appear on the sheet (Isha
begins are 17:42–17:44). Left unchanged (adhan-only storage).
"""
from __future__ import annotations

import csv
import io
import json
import re
import subprocess
import sys
import urllib.parse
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
    # country, city, slug, widget, referer
    ("gb", "walsall", "aisha-mosque-and-islamic-centre", "dWCUvPqdYySi7Xe7bkszV", "https://www.aishamosque.org.uk/"),
    ("gb", "glasgow", "bishopbriggs-islamic-community-centre", "CDIGoE28-UNnJ6rrpj09f", "https://www.bishopbriggsicc.org.uk/"),
    ("gb", "cardiff", "dar-ul-isra", "PLUbjQBK0yDEf60gYvLpd", "https://darulisra.org.uk/"),
    ("gb", "derby", "faizan-e-madinah-derby", "zkXUrXojszEfoq1FiPoz5", "https://www.faizanemadinahderby.com/"),
    ("gb", "sheffield", "fatima-community-centre", "HPdVHtEGzR4rSCOX7ywiO", "https://fatimacentre.org.uk/"),
    ("gb", "cardiff", "madni-masjid-cardiff", "VuziCYPhz4zBbJYSzcmJY", "https://madnicardiff.co.uk/"),
    ("gb", "london", "masjid-as-sahabah", "qr5YbXShClECg8qrrg9sa", "https://masjidsahabah.org/"),
    ("gb", "slough", "masjid-ibrahim", "Lfb5XVKR0Zddo8f8v6FyK", "https://www.sloughummahtrust.org/"),
    ("gb", "cardiff", "masjid-umar-cardiff", "32kxHPItT45e7xnq5TQtn", "https://masjidumarcardiff.org/"),
    ("gb", "cardiff", "masjid-uthman-cardiff", "8MuBiHc7N1rYNy1Hl3aGC", "https://uthmanmosque.co.uk/"),
    ("gb", "nottingham", "taybah-masjid", "uE9lGWaGPZaRvWfz1EkLd", "https://www.taybahmasjid.co.uk"),
]


def fetch(url: str, data: bytes | None = None, headers: dict | None = None) -> bytes:
    req = urllib.request.Request(url, data=data, headers=headers or UA)
    with urllib.request.urlopen(req, timeout=60) as resp:
        return resp.read()


def fetch_text(url: str, data: bytes | None = None, headers: dict | None = None) -> str:
    return fetch(url, data=data, headers=headers).decode("utf-8", "replace")


def hhmm(value: str | None) -> str:
    if not value:
        return ""
    m = re.match(r"(\d{1,2})[:.](\d{2})", str(value).strip())
    if not m:
        return ""
    return f"{int(m.group(1)):02d}:{m.group(2)}"


def parse_ampm(value: str) -> str:
    """Parse '6:46 AM' / '12:13PM' / '2:45 PM' into 24h HH:MM."""
    v = value.strip()
    m = re.match(r"(\d{1,2}):(\d{2})\s*(AM|PM|am|pm)?", v)
    if not m:
        raise ValueError(f"bad am/pm time {value!r}")
    hour, minute = int(m.group(1)), int(m.group(2))
    meridiem = (m.group(3) or "").upper()
    if meridiem == "PM" and hour != 12:
        hour += 12
    elif meridiem == "AM" and hour == 12:
        hour = 0
    elif not meridiem:
        # bare afternoon columns sometimes omit meridiem after noon tokens
        if hour < 12 and "PM" in v.upper():
            hour += 12
    return f"{hour:02d}:{minute:02d}"


def load_json(path: Path) -> dict:
    return json.loads(path.read_text())


def save_json(path: Path, data: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")


def month_path(country: str, city: str, slug: str, year: int | None, month_name: str) -> Path:
    base = DATA / country / city / slug
    if year is None:
        return base / f"{month_name}.json"
    return base / str(year) / f"{month_name}.json"


def ensure_daily_iqamah(month: dict, day: int) -> dict:
    key = str(day)
    for row in month.setdefault("iqamah_times", []):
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
    for row in month.setdefault("prayer_times", []):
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


def parse_masjidbox_window(html: str) -> tuple[dict[tuple[int, int, int], dict], dict[tuple[int, int], str]]:
    """Return {(y,m,d): times} and {(y,m): jummah} from widget SSR."""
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
    rows: dict[tuple[int, int, int], dict] = {}
    for m in pattern.finditer(html):
        y, mo, d = map(int, m.group(2).split("-"))
        rows[(y, mo, d)] = {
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
    assert rows, "no MasjidBox rows parsed"

    jummah_by_month: dict[tuple[int, int], str] = {}
    friday_blocks = re.findall(
        r'date:"(\d{4}-\d{2}-\d{2})T00:00:00Z".{0,800}?iqamah:\$R\[\d+\]=\{.{0,400}?'
        r"jumuah:\$R\[\d+\]=(\[[^\]]+\])",
        html,
        re.S,
    )
    for date_iso, arr_raw in friday_blocks:
        y, mo, d = map(int, date_iso.split("-"))
        if (y, mo, d) not in rows:
            continue
        times = re.findall(r"T(\d{2}:\d{2}):00Z", arr_raw)
        normalized = []
        for t in times:
            nt = normalize_jummah(t)
            if nt not in normalized:
                normalized.append(nt)
        if normalized:
            jummah_by_month[(y, mo)] = " / ".join(normalized)

    for key, row in rows.items():
        for k, v in row.items():
            assert TIME_RE.match(v), f"{key} bad {k}={v}"
        assert "10:00" <= row["dhuhr"] <= "15:00", f"{key} dhuhr {row['dhuhr']}"
        y, mo, d = key
        if (y, mo) not in jummah_by_month and date(y, mo, d).weekday() == 4:
            jummah_by_month[(y, mo)] = row["iq_dhuhr"]
    return rows, jummah_by_month


def apply_masjidbox() -> list[str]:
    changes: list[str] = []
    month_names = {
        12: "december",
        1: "january",
    }
    for country, city, slug, widget, referer in MASJIDBOX_TARGETS:
        html = fetch_text(
            f"https://masjidbox.com/w/{widget}?i=0&v=0.1.2-beta.2",
            headers={**UA, "Referer": referer, "Accept": "text/html"},
        )
        rows, jummah_by_month = parse_masjidbox_window(html)
        by_month: dict[tuple[int, int], dict[int, dict]] = {}
        for (y, mo, d), row in rows.items():
            by_month.setdefault((y, mo), {})[d] = row

        for (y, mo), day_rows in sorted(by_month.items()):
            if mo not in month_names:
                continue
            # Year folders for cross-year January; yearless for same-year Dec.
            year_folder = y if mo == 1 or y != 2026 else None
            if mo == 1:
                year_folder = y
            elif y == 2026 and mo == 12:
                year_folder = None
            else:
                year_folder = y

            path = month_path(country, city, slug, year_folder, month_names[mo])
            if path.exists():
                month = load_json(path)
            else:
                month = {
                    "month": month_names[mo].upper(),
                    "prayer_times": [],
                    "iqamah_times": [],
                    "jummah_iqamah": jummah_by_month.get((y, mo), ""),
                }
            label = f"{slug} {y}-{mo:02d} MasjidBox"
            for d, row in sorted(day_rows.items()):
                ad = ensure_daily_adhan(month, d)
                iq = ensure_daily_iqamah(month, d)
                for field in ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"):
                    set_field(ad, field, row[field], f"{label} d{d} adhan", changes)
                for field, key in (
                    ("fajr", "iq_fajr"),
                    ("dhuhr", "iq_dhuhr"),
                    ("asr", "iq_asr"),
                    ("maghrib", "iq_maghrib"),
                    ("isha", "iq_isha"),
                ):
                    set_field(iq, field, row[key], f"{label} d{d} iqamah", changes)
            jummah = jummah_by_month.get((y, mo))
            if jummah and month.get("jummah_iqamah") != jummah:
                old = month.get("jummah_iqamah")
                month["jummah_iqamah"] = jummah
                changes.append(f"{label}: jummah {old} -> {jummah}")
            month["prayer_times"].sort(key=lambda r: r["date"])
            month["iqamah_times"].sort(key=lambda r: int(str(r["date_range"]).split("-")[0]))
            save_json(path, month)
            print(f"  {slug}: {path.relative_to(ROOT)} days={sorted(day_rows)}")
    return changes


def apply_salaah_times_apps() -> list[str]:
    """Pull full January 2027 for Batley/Dewsbury mosques named in #451."""
    before: dict[str, str] = {}
    targets = [
        "gb/batley/masjid-ali/2027/january.json",
        "gb/batley/masjid-quba-batley/2027/january.json",
        "gb/batley/masjid-taqwa/2027/january.json",
        "gb/batley/upper-soothill-islamic-centre/2027/january.json",
        "gb/dewsbury/masjid-salaam/2027/january.json",
        "gb/dewsbury/masjid-talha/2027/january.json",
    ]
    for rel in targets:
        path = DATA / rel.replace("gb/", "", 1) if False else ROOT / "public/data/mosques" / rel
        # DATA already includes mosques root with country
        path = ROOT / "public" / "data" / "mosques" / rel
        before[rel] = path.read_text() if path.exists() else ""

    cmd = [
        sys.executable,
        str(ROOT / "scripts" / "extract-salaah-times-apps.py"),
        "--year",
        "2027",
        "--months",
        "1",
        "--skip-scunthorpe",
    ]
    subprocess.check_call(cmd, cwd=ROOT)
    changes: list[str] = []
    for rel in targets:
        path = ROOT / "public" / "data" / "mosques" / rel
        after = path.read_text() if path.exists() else ""
        if after and after != before[rel]:
            changes.append(f"{rel}: refreshed from Salaah Times feed")
            month = load_json(path)
            assert len(month["prayer_times"]) >= 5, rel
            d1 = next(r for r in month["prayer_times"] if r["date"] == 1)
            assert "10:00" <= d1["dhuhr"] <= "15:00", (rel, d1["dhuhr"])
        elif not after:
            changes.append(f"{rel}: MISSING after extract")
    return changes


def apply_firth_park() -> list[str]:
    data = json.loads(fetch("https://mosqueprayerapp.com/api/tv/fpcc").decode())
    path = month_path("gb", "sheffield", "firth-park-cultural-centre", 2027, "january")
    month = load_json(path) if path.exists() else {
        "month": "JANUARY",
        "prayer_times": [],
        "iqamah_times": [],
        "jummah_iqamah": "",
    }
    changes: list[str] = []
    for row in data.get("days") or []:
        iso = row.get("date") or ""
        if not iso.startswith("2027-01-"):
            continue
        day = int(iso.split("-")[2])
        ad = ensure_daily_adhan(month, day)
        iq = ensure_daily_iqamah(month, day)
        label = f"firth-park-cultural-centre 2027-01-{day:02d} (MosquePrayerApp)"
        mapping_adhan = {
            "fajr": "fajr",
            "shurooq": "sunrise",
            "dhuhr": "dhuhur",
            "asr": "asr",
            "maghrib": "maghrib",
            "isha": "isha",
        }
        for field, key in mapping_adhan.items():
            set_field(ad, field, hhmm(row.get(key)), f"{label} adhan", changes)
        mapping_iq = {
            "fajr": "fajr_iqamah",
            "dhuhr": "dhuhur_iqamah",
            "asr": "asr_iqamah",
            "maghrib": "maghrib_iqamah",
            "isha": "isha_iqamah",
        }
        for field, key in mapping_iq.items():
            set_field(iq, field, hhmm(row.get(key)), f"{label} iqamah", changes)
        if row.get("jumah_prayer") and not month.get("jummah_iqamah"):
            month["jummah_iqamah"] = hhmm(row["jumah_prayer"])
    assert "10:00" <= next(r["dhuhr"] for r in month["prayer_times"] if r["date"] == 1) <= "15:00"
    save_json(path, month)
    return changes


def apply_faizan_aylesbury() -> list[str]:
    data = json.loads(fetch("https://www.airmyprayer.co.uk/api/prayertimes?id=5"))
    path = month_path("gb", "aylesbury", "faizan-e-siddeeq-e-akbar", None, "december")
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
    # Issue #451 finding is Dec 30 — if API window has moved past it, still
    # require today/tomorrow within late December.
    assert data["today"]["date"].startswith("2026-12-") or data["tomorrow"]["date"].startswith(
        "2026-12-"
    )
    if changes:
        save_json(path, month)
    return changes


def apply_al_jannah() -> list[str]:
    js = fetch_text("https://www.masjid-al-jannah.co.uk/assets/index-Ezd1OtjA.js")
    supa = re.search(r"https://[a-z0-9]+\.supabase\.co", js).group(0)
    anon = re.search(r"eyJ[A-Za-z0-9_\-\.]{50,}", js).group(0)
    headers = {**UA, "apikey": anon, "Authorization": f"Bearer {anon}"}

    def pull(table: str) -> list[dict]:
        url = (
            f"{supa}/rest/v1/{table}?select=*&date_iso=gte.2027-01-01"
            f"&date_iso=lt.2027-02-01&order=date_iso.asc"
        )
        return json.loads(fetch(url, headers=headers).decode())

    prayer_rows = pull("prayer_times")
    iq_rows = pull("iqamah_times")
    assert len(prayer_rows) == len(iq_rows) >= 5
    by_iq = {r["date_iso"]: r for r in iq_rows}
    path = month_path("gb", "derby", "masjid-al-jannah", 2027, "january")
    if path.exists():
        month = load_json(path)
    else:
        month = {
            "month": "JANUARY",
            "prayer_times": [],
            "iqamah_times": [],
            "jummah_iqamah": "",
        }
    changes: list[str] = []
    jummah = month.get("jummah_iqamah") or ""
    for ps in prayer_rows:
        iso = ps["date_iso"]
        isx = by_iq[iso]
        day = int(iso[8:10])
        ad = ensure_daily_adhan(month, day)
        iq = ensure_daily_iqamah(month, day)
        label = f"masjid-al-jannah 2027-01-{day:02d} (Supabase)"
        set_field(ad, "fajr", hhmm(ps["fajr"]), f"{label} adhan", changes)
        set_field(ad, "shurooq", hhmm(ps["sunrise"]), f"{label} adhan", changes)
        set_field(ad, "dhuhr", hhmm(ps["dhuhr"]), f"{label} adhan", changes)
        set_field(ad, "asr", hhmm(ps["asr"]), f"{label} adhan", changes)
        set_field(ad, "maghrib", hhmm(ps["maghrib"]), f"{label} adhan", changes)
        set_field(ad, "isha", hhmm(ps["isha"]), f"{label} adhan", changes)
        for field in ("fajr", "dhuhr", "asr", "maghrib", "isha"):
            set_field(iq, field, hhmm(isx[field]), f"{label} iqamah", changes)
        if isx.get("jumuah") and not jummah:
            jummah = hhmm(isx["jumuah"])
    if jummah and month.get("jummah_iqamah") != jummah:
        old = month.get("jummah_iqamah")
        month["jummah_iqamah"] = jummah
        changes.append(f"masjid-al-jannah jummah {old} -> {jummah}")
    # Spot-check audit days 2–5 Asr iqamah 14:15
    for day in (2, 3, 4, 5):
        iq = next(r for r in month["iqamah_times"] if r["date_range"] == str(day))
        assert iq["asr"] == "14:15", (day, iq["asr"])
    assert next(r for r in month["iqamah_times"] if r["date_range"] == "5")["maghrib"] == "16:04"
    save_json(path, month)
    return changes


def apply_birmingham_central() -> list[str]:
    body = urllib.parse.urlencode(
        {"action": "fulltabledata", "year": "2027", "month": "January"}
    ).encode()
    html = ""
    last_err: Exception | None = None
    for attempt in range(1, 4):
        try:
            html = fetch_text(
                "https://centralmosque.org.uk/wp-admin/admin-ajax.php",
                data=body,
                headers={
                    **UA,
                    "Content-Type": "application/x-www-form-urlencoded",
                    "Referer": "https://centralmosque.org.uk/timetable",
                    "User-Agent": "Mozilla/5.0",
                },
            )
            if "January 2027" in html:
                break
        except Exception as err:  # noqa: BLE001 — flaky Cloudflare 520s
            last_err = err
            html = ""
        # curl often succeeds when urllib hits intermittent 520s
        curl = subprocess.run(
            [
                "curl",
                "-fsSL",
                "-A",
                "Mozilla/5.0",
                "-X",
                "POST",
                "-d",
                "action=fulltabledata&year=2027&month=January",
                "-H",
                "Content-Type: application/x-www-form-urlencoded",
                "-H",
                "Referer: https://centralmosque.org.uk/timetable",
                "https://centralmosque.org.uk/wp-admin/admin-ajax.php",
            ],
            check=False,
            capture_output=True,
            text=True,
        )
        if curl.returncode == 0 and "January 2027" in curl.stdout:
            html = curl.stdout
            break
        last_err = RuntimeError(curl.stderr.strip() or f"curl exit {curl.returncode}")
    if "January 2027" not in html:
        raise RuntimeError(f"BCM January 2027 fetch failed: {last_err}")
    rows: list[dict] = []
    jummah = ""
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", html, re.S | re.I):
        tds = [
            re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", x)).strip()
            for x in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", tr, re.S | re.I)
        ]
        if len(tds) < 14:
            continue
        day_m = re.search(r"(\d+)", tds[0])
        if not day_m:
            continue
        day = int(day_m.group(1))
        # columns: date, weekday, fajr, fajr_j, sunrise, ?, dhuhr, dhuhr_j,
        # asr, asr_j, maghrib, maghrib_j, isha, isha_j
        adhan = {
            "date": day,
            "fajr": parse_ampm(tds[2]),
            "shurooq": parse_ampm(tds[4]),
            "dhuhr": parse_ampm(tds[6]),
            "asr": parse_ampm(tds[8]),
            "maghrib": parse_ampm(tds[10]),
            "isha": parse_ampm(tds[12]),
        }
        iqamah = {
            "date_range": str(day),
            "fajr": parse_ampm(tds[3]),
            "dhuhr": parse_ampm(tds[7]),
            "asr": parse_ampm(tds[9]),
            "maghrib": parse_ampm(tds[11]),
            "isha": parse_ampm(tds[13]),
        }
        for t in list(adhan.values())[1:] + list(iqamah.values())[1:]:
            assert TIME_RE.match(t), (day, t)
        assert "10:00" <= adhan["dhuhr"] <= "15:00", adhan["dhuhr"]
        rows.append({"adhan": adhan, "iqamah": iqamah, "weekday": tds[1]})
        if tds[1].lower().startswith("fri") and not jummah:
            jummah = iqamah["dhuhr"]
    assert len(rows) == 31, len(rows)
    # Issue #451 day-5 checks
    d5 = next(r for r in rows if r["adhan"]["date"] == 5)
    assert d5["iqamah"]["asr"] == "14:45", d5["iqamah"]
    assert d5["iqamah"]["isha"] == "19:15", d5["iqamah"]
    assert d5["iqamah"]["maghrib"] == "16:11", d5["iqamah"]

    path = month_path("gb", "birmingham", "birmingham-central-mosque", 2027, "january")
    old = load_json(path) if path.exists() else None
    payload = {
        "month": "JANUARY",
        "prayer_times": [r["adhan"] for r in rows],
        "iqamah_times": [r["iqamah"] for r in rows],
        "jummah_iqamah": jummah or "13:15",
    }
    save_json(path, payload)
    changes = ["birmingham-central-mosque: wrote 2027/january.json from MPTT fulltabledata"]
    if old:
        old_iq = next(
            (r for r in old.get("iqamah_times", []) if r.get("date_range") == "5"),
            None,
        )
        if old_iq and old_iq.get("asr") != "14:45":
            changes.append(
                f"birmingham-central-mosque 2027-01-05 asr iqamah {old_iq.get('asr')} -> 14:45"
            )
    return changes


def apply_tallaght_december() -> list[str]:
    raw = fetch_text("https://mai.ie/api/prayers/timetable/MAI-timetable-2026-12.csv")
    rows = list(csv.DictReader(io.StringIO(raw.lstrip("\ufeff"))))
    assert len(rows) == 31, len(rows)
    prayer, iqamah = [], []
    jummah = ""
    for r in rows:
        d = date.fromisoformat(r["gregorian_date"])
        assert d.year == 2026 and d.month == 12, r["gregorian_date"]
        for key in (
            "fajr",
            "sunrise",
            "dhuhr",
            "asr",
            "maghrib",
            "isha",
            "fajr_iqama",
            "asr_iqama",
            "maghrib_iqama",
            "isha_iqama",
        ):
            assert r[key].strip(), (d, key)
        dhuhr_iq = r["dhuhr_iqama"].strip()
        if not dhuhr_iq:
            m = re.search(r"Jumuaa\s+(\d{2}:\d{2})", r.get("notes", ""))
            assert m, r
            dhuhr_iq = m.group(1)
            jummah = jummah or dhuhr_iq
        prayer.append(
            {
                "date": d.day,
                "fajr": r["fajr"],
                "shurooq": r["sunrise"],
                "dhuhr": r["dhuhr"],
                "asr": r["asr"],
                "maghrib": r["maghrib"],
                "isha": r["isha"],
            }
        )
        iqamah.append(
            {
                "date_range": str(d.day),
                "fajr": r["fajr_iqama"],
                "dhuhr": dhuhr_iq,
                "asr": r["asr_iqama"],
                "maghrib": r["maghrib_iqama"],
                "isha": r["isha_iqama"],
            }
        )
        for t in list(prayer[-1].values())[1:] + list(iqamah[-1].values())[1:]:
            assert TIME_RE.match(t), t
    # Audit samples Dec 29
    assert prayer[28]["fajr"] == "06:43"
    assert iqamah[28]["isha"] == "19:30"
    path = month_path("ie", "dublin", "tallaght-mosque", 2026, "december")
    payload = {
        "month": "DECEMBER",
        "prayer_times": prayer,
        "iqamah_times": iqamah,
        "jummah_iqamah": jummah or "12:45",
    }
    save_json(path, payload)
    return ["tallaght-mosque: wrote 2026/december.json from MAI CSV"]


def apply_ihsan_pdf_rules() -> list[str]:
    """Apply vision-verified Dec PDF footer rules for late-month iqamah."""
    path = month_path("gb", "norwich", "ihsan-mosque-norwich", None, "december")
    month = load_json(path)
    changes: list[str] = []
    for day in (29, 30, 31):
        ad = next(r for r in month["prayer_times"] if r["date"] == day)
        iq = ensure_daily_iqamah(month, day)
        label = f"ihsan-mosque-norwich 2026-12-{day:02d} iqamah (Dec PDF footer)"
        # Dhuhr iqamah fixed at 13:00; Asr iqamah = begins + 10 minutes.
        set_field(iq, "dhuhr", "13:00", label, changes)
        h, m = map(int, ad["asr"].split(":"))
        asr_iq = f"{h:02d}:{m + 10:02d}" if m + 10 < 60 else f"{h + 1:02d}:{m + 10 - 60:02d}"
        set_field(iq, "asr", asr_iq, label, changes)
    assert next(r for r in month["iqamah_times"] if r["date_range"] == "29")["asr"] == "13:42"
    assert next(r for r in month["iqamah_times"] if r["date_range"] == "29")["dhuhr"] == "13:00"
    if changes:
        save_json(path, month)
    return changes


def main() -> None:
    all_changes: list[str] = []
    print("=== MasjidBox widgets ===")
    all_changes.extend(apply_masjidbox())
    print("=== Batley/Dewsbury Salaah Times Jan 2027 ===")
    all_changes.extend(apply_salaah_times_apps())
    print("=== Firth Park MosquePrayerApp ===")
    all_changes.extend(apply_firth_park())
    print("=== Faizan Aylesbury AirMyPrayer ===")
    all_changes.extend(apply_faizan_aylesbury())
    print("=== Masjid Al-Jannah Supabase ===")
    all_changes.extend(apply_al_jannah())
    print("=== Birmingham Central MPTT ===")
    all_changes.extend(apply_birmingham_central())
    print("=== Tallaght / MAI Dec CSV ===")
    all_changes.extend(apply_tallaght_december())
    print("=== Ihsan Norwich PDF footer rules ===")
    all_changes.extend(apply_ihsan_pdf_rules())

    print(f"\n{len(all_changes)} cell/file updates")
    for c in all_changes[:100]:
        print(" ", c)
    if len(all_changes) > 100:
        print(f"  ... {len(all_changes) - 100} more")

    # Spot-checks against #451 published values
    aisha = load_json(month_path("gb", "walsall", "aisha-mosque-and-islamic-centre", 2027, "january"))
    assert next(r for r in aisha["prayer_times"] if r["date"] == 1)["isha"] == "17:25"
    assert next(r for r in aisha["iqamah_times"] if r["date_range"] == "2")["asr"] == "14:45"
    fatima = load_json(month_path("gb", "sheffield", "fatima-community-centre", 2027, "january"))
    assert next(r for r in fatima["iqamah_times"] if r["date_range"] == "5")["asr"] == "14:15"
    assert next(r for r in fatima["iqamah_times"] if r["date_range"] == "5")["fajr"] == "06:45"
    bishop = load_json(
        month_path("gb", "glasgow", "bishopbriggs-islamic-community-centre", 2027, "january")
    )
    assert next(r for r in bishop["iqamah_times"] if r["date_range"] == "5")["fajr"] == "06:45"
    faizan_d = load_json(month_path("gb", "derby", "faizan-e-madinah-derby", 2027, "january"))
    assert next(r for r in faizan_d["iqamah_times"] if r["date_range"] == "5")["isha"] == "19:45"
    print("spot-checks OK")


if __name__ == "__main__":
    main()
