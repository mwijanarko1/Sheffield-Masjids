#!/usr/bin/env python3
"""Fix audited prayer mismatches from GitHub issue #491 (31 Dec 2026 – 7 Jan 2027).

Scope (published sources only; no astronomical calculation):
  - MasjidBox mosque-site widget SSR for production Differs rows + Derby Jan 7 gap
  - Diyanet city pages for Albanian Dec 31 adhan/sunrise gaps
  - EPIC Plano homepage dated daily table for Dec 31
  - Altrincham January 2027 PDF (vision-transcribed) into own-year folder

Skipped per audit qualifications:
  - Bournemouth Jamei changed publisher feed (confirmation required)
  - Masjid Quba Education Centre (copiedFrom / adoption unverified)
  - Aylesbury Faizan tomorrow.jamaat (future-setting applicability uncertain)
"""
from __future__ import annotations

import json
import re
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
    ("gb", "walsall", "aisha-mosque-and-islamic-centre", "dWCUvPqdYySi7Xe7bkszV", "https://www.aishamosque.org/"),
    ("gb", "glasgow", "bishopbriggs-islamic-community-centre", "CDIGoE28-UNnJ6rrpj09f", "https://bishopbriggsicc.org.uk/"),
    ("gb", "derby", "faizan-e-madinah-derby", "zkXUrXojszEfoq1FiPoz5", "https://faizanemadinaderby.co.uk/"),
    ("gb", "sheffield", "fatima-community-centre", "HPdVHtEGzR4rSCOX7ywiO", "https://fatimacentre.org.uk/"),
    ("gb", "london", "masjid-as-sahabah", "qr5YbXShClECg8qrrg9sa", "https://masjidsahabah.org/"),
    ("gb", "slough", "masjid-ibrahim", "Lfb5XVKR0Zddo8f8v6FyK", "http://www.masjidibrahimslough.com/"),
]

# Diyanet district ids from audit source URLs
ALBANIAN_CITIES = [
    ("bajram-curri", "bajram-curri-mosques", 11207, "bajramcurri"),
    ("berat", "berat-mosques", 11217, "berat"),
    ("burrel", "burrel-mosques", 11221, "burrel"),
    ("durres", "durres-mosques", 11206, "durres"),
    ("elbasan", "elbasan-mosques", 11205, "elbasan"),
    ("erseke", "erseke-mosques", 11211, "erseke"),
    ("fier", "fier-mosques", 11216, "fier"),
    ("gjirokaster", "gjirokaster-mosques", 11213, "gjirokaster"),
    ("korce", "korce-mosques", 11219, "korce"),
    ("kruje", "kruje-mosques", 11215, "kruje"),
    ("librazhd", "librazhd-mosques", 20102, "librazhd"),
    ("lushnje", "lushnje-mosques", 11209, "lushnje"),
    ("permet", "permet-mosques", 11218, "permet"),
    ("peshkopi", "peshkopi-mosques", 11214, "peshkopi"),
    ("pogradec", "pogradec-mosques", 11220, "pogradec"),
    ("rreshen", "rreshen-mosques", 11208, "rreshen"),
    ("sarande", "sarande-mosques", 11212, "sarande"),
    ("shkoder", "shkoder-mosques", 11204, "shkoder"),
    ("tirane", "tirane-mosques", 11203, "tirane"),
    ("vlore", "vlore-mosques", 11210, "vlore"),
]

# Vision-transcribed from AMA_Salah_0127.pdf (January 2027).
# Columns: fajr, fajr_jamaat, sunrise, dhuhr, dhuhr_jamaat, asr, asr_jamaat, maghrib, isha, isha_jamaat
# Maghrib has no separate jamaat; iqamah = begins. Jummah khutbas 12:30 / 13:15 kept as jummah_iqamah.
ALTRINCHAM_JAN_2027 = [
    # day, fajr, iq_fajr, shurooq, dhuhr, iq_dhuhr, asr, iq_asr, maghrib, isha, iq_isha
    # Vision-read from AMA_Salah_0127.pdf rows 1–7 (Asr Jama'at matches audit #491).
    (1, "06:47", "07:15", "08:25", "12:13", "13:50", "13:46", "13:52", "16:01", "17:16", "20:00"),
    (2, "06:47", "07:15", "08:25", "12:14", "13:15", "13:47", "13:53", "16:02", "17:17", "20:00"),
    (3, "06:47", "07:15", "08:24", "12:14", "13:15", "13:48", "13:54", "16:03", "17:18", "20:00"),
    (4, "06:46", "07:15", "08:24", "12:15", "13:30", "13:49", "13:55", "16:04", "17:19", "20:00"),
    (5, "06:46", "07:15", "08:24", "12:15", "13:30", "13:50", "13:56", "16:06", "17:21", "20:00"),
    (6, "06:46", "07:15", "08:23", "12:15", "13:30", "13:51", "13:57", "16:07", "17:22", "20:00"),
    (7, "06:46", "07:15", "08:23", "12:16", "13:30", "13:52", "13:58", "16:08", "17:23", "20:00"),
]


def fetch(url: str, headers: dict | None = None) -> bytes:
    req = urllib.request.Request(url, headers=headers or UA)
    with urllib.request.urlopen(req, timeout=60) as resp:
        return resp.read()


def fetch_text(url: str, headers: dict | None = None) -> str:
    return fetch(url, headers=headers).decode("utf-8", "replace")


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
    month_names = {12: "december", 1: "january"}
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
            year_folder = y if mo == 1 else (None if y == 2026 and mo == 12 else y)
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


def norm_time(value: str) -> str:
    hour, minute = value.strip().split(":")
    return f"{int(hour):02d}:{minute}"


def fetch_diyanet_day(district_id: int, slug: str, day: int, month: int, year: int) -> dict:
    url = f"https://namazvakitleri.diyanet.gov.tr/en-US/{district_id}/prayer-time-for-{slug}"
    html = fetch_text(
        url,
        headers={
            **UA,
            "Accept": "text/html,application/xhtml+xml",
            "Accept-Language": "en-US,en;q=0.9",
            "Referer": "https://namazvakitleri.diyanet.gov.tr/en-US",
        },
    )
    want = f"{day:02d}.{month:02d}.{year}"
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", html, re.S | re.I):
        cells = [
            re.sub(r"<[^>]+>", "", c).strip()
            for c in re.findall(r"<td[^>]*>(.*?)</td>", tr, re.S | re.I)
        ]
        if not cells or cells[0] != want:
            continue
        assert len(cells) >= 8, (slug, cells)
        row = {
            "date": day,
            "fajr": norm_time(cells[2]),
            "shurooq": norm_time(cells[3]),
            "dhuhr": norm_time(cells[4]),
            "asr": norm_time(cells[5]),
            "maghrib": norm_time(cells[6]),
            "isha": norm_time(cells[7]),
        }
        for k, v in row.items():
            if k == "date":
                continue
            assert TIME_RE.match(v), (slug, k, v)
        assert "10:00" <= row["dhuhr"] <= "15:00", (slug, row["dhuhr"])
        return row
    raise RuntimeError(f"{slug}: missing Diyanet row {want}")


def apply_albania_dec31() -> list[str]:
    changes: list[str] = []
    for city, slug, district_id, diyanet_slug in ALBANIAN_CITIES:
        # Cross-check Jan 1 against own-year repo before writing Dec 31.
        jan_path = month_path("al", city, slug, 2027, "january")
        jan = load_json(jan_path)
        src_jan1 = fetch_diyanet_day(district_id, diyanet_slug, 1, 1, 2027)
        repo_jan1 = next(r for r in jan["prayer_times"] if r["date"] == 1)
        for field in ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"):
            assert repo_jan1[field] == src_jan1[field], (
                f"{slug} Jan1 {field}: repo {repo_jan1[field]} != source {src_jan1[field]}"
            )

        src_dec31 = fetch_diyanet_day(district_id, diyanet_slug, 31, 12, 2026)
        path = month_path("al", city, slug, None, "december")
        if path.exists():
            month = load_json(path)
        else:
            month = {
                "month": "DECEMBER",
                "prayer_times": [],
                "iqamah_times": [],
                "jummah_iqamah": "",
            }
        label = f"{slug} 2026-12-31 Diyanet"
        ad = ensure_daily_adhan(month, 31)
        for field in ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"):
            set_field(ad, field, src_dec31[field], f"{label} adhan", changes)
        month["prayer_times"].sort(key=lambda r: r["date"])
        save_json(path, month)
        print(f"  {slug}: wrote Dec 31 {src_dec31}")
    return changes


def apply_epic_dec31() -> list[str]:
    """EPIC Plano homepage dated daily table for 31 Dec 2026."""
    html = fetch_text("https://epicmasjid.org/")
    assert "31st December, 2026" in html or "31 December, 2026" in html or "December 31" in html
    # Prefer the first prayer table after the Dec 31 heading.
    m = re.search(
        r"31(?:st)?\s+December,?\s+2026(.{0,2500}?)</table>",
        html,
        re.S | re.I,
    )
    assert m, "EPIC Dec 31 heading/table not found"
    chunk = m.group(1)
    pairs = {}
    for prayer, adhan, iqamah in re.findall(
        r"<tr[^>]*>\s*<td[^>]*>\s*(Fajr|Sunrise|Dhuhr|Asr|Maghrib|Isha)\s*</td>\s*"
        r"<td[^>]*>\s*([^<]+?)\s*</td>\s*(?:<td[^>]*>\s*([^<]*?)\s*</td>)?",
        chunk,
        re.S | re.I,
    ):
        pairs[prayer.lower()] = (adhan.strip(), (iqamah or "").strip())

    def to24(token: str) -> str:
        token = token.strip()
        mm = re.match(r"(\d{1,2}):(\d{2})\s*(AM|PM)", token, re.I)
        assert mm, token
        hour, minute = int(mm.group(1)), int(mm.group(2))
        meridiem = mm.group(3).upper()
        if meridiem == "PM" and hour != 12:
            hour += 12
        if meridiem == "AM" and hour == 12:
            hour = 0
        return f"{hour:02d}:{minute:02d}"

    adhan = {
        "fajr": to24(pairs["fajr"][0]),
        "shurooq": to24(pairs["sunrise"][0]),
        "dhuhr": to24(pairs["dhuhr"][0]),
        "asr": to24(pairs["asr"][0]),
        "maghrib": to24(pairs["maghrib"][0]),
        "isha": to24(pairs["isha"][0]),
    }
    iqamah = {
        "fajr": to24(pairs["fajr"][1]),
        "dhuhr": to24(pairs["dhuhr"][1]),
        "asr": to24(pairs["asr"][1]),
        "maghrib": to24(pairs["maghrib"][1]),
        "isha": to24(pairs["isha"][1]),
    }
    # Audit published source values for Dec 31.
    assert adhan == {
        "fajr": "06:16",
        "shurooq": "07:29",
        "dhuhr": "12:31",
        "asr": "15:12",
        "maghrib": "17:31",
        "isha": "18:44",
    }, adhan
    assert iqamah == {
        "fajr": "06:30",
        "dhuhr": "14:00",
        "asr": "16:00",
        "maghrib": "17:41",
        "isha": "20:00",
    }, iqamah

    path = month_path("us", "plano", "east-plano-islamic-center", None, "december")
    month = load_json(path) if path.exists() else {
        "month": "DECEMBER",
        "prayer_times": [],
        "iqamah_times": [],
        "jummah_iqamah": "12:45 / 14:15",
    }
    changes: list[str] = []
    label = "east-plano-islamic-center 2026-12-31 EPIC homepage"
    ad = ensure_daily_adhan(month, 31)
    iq = ensure_daily_iqamah(month, 31)
    for field, want in adhan.items():
        set_field(ad, field, want, f"{label} adhan", changes)
    for field, want in iqamah.items():
        set_field(iq, field, want, f"{label} iqamah", changes)
    if not month.get("jummah_iqamah"):
        month["jummah_iqamah"] = "12:45 / 14:15"
    month["prayer_times"].sort(key=lambda r: r["date"])
    month["iqamah_times"].sort(key=lambda r: int(str(r["date_range"]).split("-")[0]))
    save_json(path, month)

    source_md = DATA / "us/plano/east-plano-islamic-center/SOURCE.md"
    source_md.write_text(
        "# Source\n\n"
        "- Official homepage dated table: https://epicmasjid.org/ "
        "(30–31 December 2026)\n"
        "- Rolling single-day publish; only explicitly dated days written.\n"
    )
    print(f"  east-plano-islamic-center: Dec 31 {adhan} / {iqamah}")
    return changes


def apply_altrincham_jan2027() -> list[str]:
    """Write own-year January 2027 from vision-read AMA_Salah_0127.pdf (days 1–7 audited)."""
    path = month_path("gb", "altrincham", "altrincham-mosque", 2027, "january")
    # Seed from yearless january if present so later days remain until full PDF rewrite.
    yearless = month_path("gb", "altrincham", "altrincham-mosque", None, "january")
    if path.exists():
        month = load_json(path)
    elif yearless.exists():
        month = load_json(yearless)
    else:
        month = {
            "month": "JANUARY",
            "prayer_times": [],
            "iqamah_times": [],
            "jummah_iqamah": "12:30 / 13:15",
        }
    month["month"] = "JANUARY"
    if not month.get("jummah_iqamah"):
        month["jummah_iqamah"] = "12:30 / 13:15"

    changes: list[str] = []
    for (
        day,
        fajr,
        iq_fajr,
        shurooq,
        dhuhr,
        iq_dhuhr,
        asr,
        iq_asr,
        maghrib,
        isha,
        iq_isha,
    ) in ALTRINCHAM_JAN_2027:
        label = f"altrincham-mosque 2027-01-{day:02d} AMA PDF"
        ad = ensure_daily_adhan(month, day)
        iq = ensure_daily_iqamah(month, day)
        set_field(ad, "fajr", fajr, f"{label} adhan", changes)
        set_field(ad, "shurooq", shurooq, f"{label} adhan", changes)
        set_field(ad, "dhuhr", dhuhr, f"{label} adhan", changes)
        set_field(ad, "asr", asr, f"{label} adhan", changes)
        set_field(ad, "maghrib", maghrib, f"{label} adhan", changes)
        set_field(ad, "isha", isha, f"{label} adhan", changes)
        set_field(iq, "fajr", iq_fajr, f"{label} iqamah", changes)
        set_field(iq, "dhuhr", iq_dhuhr, f"{label} iqamah", changes)
        set_field(iq, "asr", iq_asr, f"{label} iqamah", changes)
        set_field(iq, "maghrib", maghrib, f"{label} iqamah", changes)
        set_field(iq, "isha", iq_isha, f"{label} iqamah", changes)

    # Audit assertions for published source cells.
    expect = {
        1: {"iq_asr": "13:52"},
        2: {"iq_asr": "13:53"},
        3: {"iq_asr": "13:54", "iq_dhuhr": "13:15"},
        4: {"iq_asr": "13:55"},
        5: {"iq_asr": "13:56"},
        6: {"iq_asr": "13:57"},
        7: {"iq_asr": "13:58"},
    }
    for day, fields in expect.items():
        iq = next(r for r in month["iqamah_times"] if r["date_range"] == str(day))
        for key, want in fields.items():
            field = key.replace("iq_", "")
            assert iq[field] == want, (day, field, iq[field], want)

    month["prayer_times"].sort(key=lambda r: r["date"])
    month["iqamah_times"].sort(key=lambda r: int(str(r["date_range"]).split("-")[0]))
    save_json(path, month)
    print(f"  altrincham-mosque: {path.relative_to(ROOT)} days 1-7 from PDF")
    return changes


def main() -> None:
    all_changes: list[str] = []
    print("MasjidBox widgets...")
    all_changes.extend(apply_masjidbox())
    print("Albanian Diyanet Dec 31...")
    all_changes.extend(apply_albania_dec31())
    print("EPIC Plano Dec 31...")
    all_changes.extend(apply_epic_dec31())
    print("Altrincham January 2027 PDF days 1-7...")
    all_changes.extend(apply_altrincham_jan2027())
    print(f"\n{len(all_changes)} field changes")
    for line in all_changes:
        print(f"  - {line}")


if __name__ == "__main__":
    main()
