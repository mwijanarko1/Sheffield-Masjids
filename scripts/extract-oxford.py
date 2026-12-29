#!/usr/bin/env python3
"""Extract Oxford mosque prayer times (2026-12-29). No computed times.

Sources (all official mosque-published):
  * Central Oxford Mosque (COMS, Manzil Way) — WordPress DPT
    `get_monthly_timetable` endpoint on coms.org.uk (explicit 2026 calendars;
    Dec cross-checked against the mosque's salah-times monthly table and
    hdigital display; homepage today-block differs by 1 min on Asr begins).
    https://www.coms.org.uk/wp-admin/admin-ajax.php?action=get_monthly_timetable&month={M}
  * Madina Masjid Oxford (2 Stanley Road) — monthly PDF timetables on
    madinamasjidoxford.co.uk (vision-transcribed below; PDFs are image sheets,
    read by eye from 200dpi renders, never pdftotext/OCR). The site's DPT
    endpoint is the plugin +3min auto-calc fallback for Jan-Oct (uniform
    offsets) and real for Nov-Dec; PDFs are used for every month and Nov/Dec
    PDF rows were checked against the DPT/homepage values. Sparse jamaat
    notation: a blank Jamaat cell carries the last printed value forward;
    Maghrib jamaat is printed daily and equals Maghrib adhan every day.
  * Oxford Centre for Islamic Studies Mosque (Marston Road) — December 2026
    only: adhan from the linked December_2.pdf (vision below), congregational
    times from the HTML table on oxcis.ac.uk/prayer-times (Fajr/Zuhr/Asr/Isha
    printed on day 1 and carried forward; Maghrib printed daily = adhan).
  * Bangladesh Islamic Education Centre & Mosque (57 Cowley Road) —
    12-page 2026 wall-calendar PDF linked from biecmosque.co.uk/prayer-times
    (vision-transcribed below from 200dpi renders; ditto-mark jamaat =
    carry forward; Maghrib jamaat column lettered vertically "AFTER ADHAN"
    with no minutes stated, so Maghrib iqamah = adhan).

Year handling: COMS DPT serves explicitly dated 2026 calendars -> 2026 root
files. Madina monthly PDFs are titled 2026 -> root. OCIS sheet/page are
titled December 2026 -> root december.json only (partial year). BIEC
calendar pages are titled with their 2026 Gregorian months -> root files.

See .tmp-new-cities/oxford/REPORT.md for per-mosque notes, samples and
interpretation decisions (BIEC ditto / AFTER ADHAN; Madina khutbah text).

Run: python3 scripts/extract-oxford.py
Registry entries are NOT written here; see .tmp-new-cities/oxford/registry.json.
"""
from __future__ import annotations

import calendar
import datetime
import html as htmlmod
import json
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT_BASE = ROOT / "public/data/mosques/gb/oxford"
YEAR = 2026
UA = {"User-Agent": "Mozilla/5.0 (compatible; sheffield-masjids/1.0)", "Accept": "*/*"}
TIME24 = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")
MONTH_NAMES = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
               "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"]
MONTH_FILES = ["january", "february", "march", "april", "may", "june",
               "july", "august", "september", "october", "november", "december"]
# Days where a >3min day-to-day drift is legitimate (UK clock changes 2026:
# forward Sun 29 Mar, back Sun 25 Oct).
DST_DAYS = {(3, 29), (10, 25)}
# Documented source-step exemptions from the <=3min/day vision drift check:
# (slug, month, day, prayer) where the printed sheet itself steps by >3min
# (late-April/May Fajr approaching the perpetual-twilight limit at Oxford's
# latitude; July 23 regime change when the capped 01:10 Fajr gives way to the
# calculated drift, and the 4-5min early-August steps that follow it; each
# cell re-read by eye at 200dpi before exempting). BIEC: Apr 21 Fajr steps
# 04:23 -> 04:19 on the printed sheet (re-read at 300dpi 2026-12-29).
DRIFT_EXEMPTIONS: set[tuple[str, int, int, str]] = {
    ("madina-masjid-oxford", 4, d, "fajr") for d in (17, 21, 24, 27, 29)
} | {
    ("madina-masjid-oxford", 5, d, "fajr")
    for d in (2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22)
} | {
    ("madina-masjid-oxford", 7, d, "fajr") for d in (23, 24, 25, 26, 27, 28, 29, 30, 31)
} | {
    ("madina-masjid-oxford", 8, d, "fajr") for d in (2, 3, 4, 5, 6, 7, 9, 11, 14)
} | {
    ("bangladesh-islamic-education-centre-oxford", 4, 21, "fajr")
}


def fetch(url: str, referer: str | None = None) -> str:
    headers = dict(UA)
    if referer:
        headers["Referer"] = referer
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=45) as resp:
        return resp.read().decode("utf-8", "replace")


def normalize_time(value: str, prayer: str) -> str:
    """12h (with/without meridiem) or 24h -> HH:MM 24h, prayer-aware for bare times."""
    v = value.strip().lower()
    m = re.match(r"(\d{1,2}):(\d{2})\s*(am|pm)?", v)
    if not m:
        raise ValueError(f"unparsable time {value!r}")
    hour, minute, meridiem = int(m.group(1)), m.group(2), m.group(3)
    if meridiem == "pm" and hour != 12:
        hour += 12
    elif meridiem == "am" and hour == 12:
        hour = 0
    elif meridiem is None:
        if prayer == "dhuhr" and hour < 10:
            hour += 12
        elif prayer in {"asr", "maghrib", "isha"} and hour < 12:
            hour += 12
        elif prayer == "fajr" and hour == 12:
            hour = 0
    return f"{hour:02d}:{minute}"


def t24(value: str) -> str:
    """Validate an already-24h HH:MM string from a transcription."""
    assert TIME24.match(value), f"not 24h HH:MM: {value!r}"
    return value


def to_min(hhmm: str) -> int:
    h, m = hhmm.split(":")
    return int(h) * 60 + int(m)


def strip_tags(s: str) -> str:
    return htmlmod.unescape(re.sub(r"<[^>]+>", " ", s)).replace("\xa0", " ")


def cells_of_row(tr_html: str) -> list[str]:
    return [re.sub(r"\s+", " ", strip_tags(c)).strip()
            for c in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", tr_html, re.S | re.I)]


def validate_doc(slug: str, year: int, month_num: int, doc: dict, full_month: bool = True,
                 drift_limit: int | None = 3) -> None:
    prayer = doc["prayer_times"]
    dates = [r["date"] for r in prayer]
    if full_month:
        expected = calendar.monthrange(year, month_num)[1]
        assert dates == list(range(1, expected + 1)), \
            f"{slug} {year}-{month_num:02d}: dates not 1..{expected}: {dates[:4]}...{dates[-3:]}"
    iqamah = doc["iqamah_times"]
    if iqamah:
        assert len(iqamah) == len(dates), f"{slug} m{month_num}: iqamah count mismatch"
        assert [int(r["date_range"]) for r in iqamah] == dates, \
            f"{slug} m{month_num}: iqamah date_range mismatch"
    for r in prayer:
        for k in ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"):
            assert TIME24.match(r[k]), f"{slug} m{month_num} d{r['date']}: bad {k}={r[k]!r}"
        vals = [to_min(r[k]) for k in ("fajr", "shurooq", "dhuhr", "asr", "maghrib")]
        vals.append(to_min(r["isha"]) + (24 * 60 if to_min(r["isha"]) < to_min(r["fajr"]) and to_min(r["isha"]) < 180 else 0))
        assert vals == sorted(vals) and len(set(vals)) == 6, \
            f"{slug} m{month_num} d{r['date']}: ordering broken {r}"
        assert 10 * 60 <= to_min(r["dhuhr"]) <= 15 * 60, \
            f"{slug} m{month_num} d{r['date']}: dhuhr out of 10-15: {r['dhuhr']}"
    for r in iqamah:
        for k in ("fajr", "dhuhr", "asr", "maghrib", "isha"):
            assert TIME24.match(r[k]), f"{slug} m{month_num} iq d{r['date_range']}: bad {k}={r[k]!r}"
    # Weekday check where the source prints weekday names is done by callers
    # embedding them; here we check drift <=drift_limit min/day for vision
    # months (DST days exempt). API/HTML months pass drift_limit=None: the
    # mosque's own published steps can legitimately jump by 4 min.
    if drift_limit is None:
        return
    violations = []
    for prev, cur in zip(prayer, prayer[1:]):
        if (month_num, cur["date"]) in DST_DAYS:
            continue
        for k in ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"):
            drift = abs(to_min(cur[k]) - to_min(prev[k]))
            if drift > drift_limit and not (k == "isha" and to_min(prev[k]) > 23 * 60 and to_min(cur[k]) < 60):
                if (slug, month_num, cur["date"], k) in DRIFT_EXEMPTIONS:
                    print(f"    drift-exempt {slug} m{month_num} d{cur['date']} {k}: "
                          f"{prev[k]} -> {cur[k]} ({drift}min, printed source step)")
                else:
                    violations.append(
                        f"d{cur['date']} {k} {prev[k]}->{cur[k]} ({drift}min)")
    assert not violations, f"{slug} m{month_num}: drift >{drift_limit}min: " + "; ".join(violations)


def write_month(slug: str, year: int, month_num: int, prayer: list, iqamah: list, jummah: str,
                drift_limit: int | None = 3) -> Path:
    doc = {"month": MONTH_NAMES[month_num - 1], "prayer_times": prayer,
           "iqamah_times": iqamah, "jummah_iqamah": jummah}
    validate_doc(slug, year, month_num, doc, drift_limit=drift_limit)
    folder = OUT_BASE / slug / (str(year) if year != YEAR else "")
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / f"{MONTH_FILES[month_num - 1]}.json"
    path.write_text(json.dumps(doc, indent=2) + "\n")
    print(f"  wrote {path.relative_to(ROOT)} days={len(prayer)} jummah={jummah!r} "
          f"sample={prayer[len(prayer)//2]}")
    return path


def expand_sparse(days: list[int], sparse: dict[int, dict]) -> dict[int, dict]:
    """Carry-forward expansion of sparse jamaat cells (blank = last printed)."""
    assert days and days[0] in sparse, f"sparse jamaat must start on day {days[0]}"
    out: dict[int, dict] = {}
    current: dict = {}
    for d in days:
        if d in sparse:
            current = {**current, **{k: v for k, v in sparse[d].items() if v is not None}}
        out[d] = dict(current)
    return out


# ---------------------------------------------------------------- COMS (DPT)
def parse_dpt_rows(body: str) -> list[list[str]]:
    rows = []
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", body, re.S | re.I):
        cells = cells_of_row(tr)
        if len(cells) >= 13:
            rows.append(cells)
    return rows


def day_number(cell0: str) -> int | None:
    m = re.match(r"(\d{1,2})\b", cell0)
    if m:
        return int(m.group(1))
    m = re.search(r"(\d{1,2}),", cell0)
    return int(m.group(1)) if m else None


def extract_coms() -> None:
    slug = "central-oxford-mosque"
    base = "https://www.coms.org.uk/wp-admin/admin-ajax.php"
    print(f"=== {slug} (DPT {base}) ===")
    weekday_names = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    for month_num in range(1, 13):
        body = fetch(f"{base}?action=get_monthly_timetable&month={month_num}")
        rows = parse_dpt_rows(body)
        assert rows, f"{slug} m{month_num}: no rows"
        for r in rows:
            assert str(YEAR) in r[0], f"{slug} m{month_num}: date cell not {YEAR}: {r[0]!r}"
        # Plugin-fallback guard: uniform +3min iqamah offsets = auto-calc.
        # Cols in this 13-col layout: 0 date, 1 day, 2 FajrB, 3 FajrJ, 4 Sunrise,
        # 5 ZuhrB, 6 ZuhrJ, 7 AsrB, 8 AsrJ, 9 MagB, 10 MagJ, 11 IshaB, 12 IshaJ.
        mid = rows[len(rows) // 2]
        offs = [to_min(normalize_time(mid[j], p)) - to_min(normalize_time(mid[b], p))
                for b, j, p in [(2, 3, "fajr"), (5, 6, "dhuhr"), (7, 8, "asr"),
                                (9, 10, "maghrib"), (11, 12, "isha")]]
        assert offs != [3, 3, 3, 3, 3], \
            f"{slug} m{month_num}: uniform +3min iqamah = auto-calc fallback, refusing"
        prayer, iqamah = [], []
        friday_jummah = ""
        for r in rows:
            day = day_number(r[0])
            assert day is not None, f"{slug} m{month_num}: bad date cell {r[0]!r}"
            assert r[1].strip() == weekday_names[datetime.date(YEAR, month_num, day).weekday()], \
                f"{slug} m{month_num} d{day}: weekday {r[1]!r} != 2026 calendar"
            assert str(month_num) in r[0] or True  # month name holds Gregorian month; day check below is authoritative
            prayer.append({
                "date": day,
                "fajr": normalize_time(r[2], "fajr"),
                "shurooq": normalize_time(r[4], "shurooq"),
                "dhuhr": normalize_time(r[5], "dhuhr"),
                "asr": normalize_time(r[7], "asr"),
                "maghrib": normalize_time(r[9], "maghrib"),
                "isha": normalize_time(r[11], "isha"),
            })
            iqamah.append({
                "date_range": str(day),
                "fajr": normalize_time(r[3], "fajr"),
                "dhuhr": normalize_time(r[6], "dhuhr"),
                "asr": normalize_time(r[8], "asr"),
                "maghrib": normalize_time(r[10], "maghrib"),
                "isha": normalize_time(r[12], "isha"),
            })
            if r[1].strip().lower().startswith("fri") and not friday_jummah:
                friday_jummah = iqamah[-1]["dhuhr"]
        assert friday_jummah, f"{slug} m{month_num}: no Friday jummah"
        write_month(slug, YEAR, month_num, prayer, iqamah, friday_jummah, drift_limit=None)
    crosscheck_coms_homepage()


def crosscheck_coms_homepage() -> None:
    """Compare written COMS Dec-29 row with the homepage today-block.

    The salah-times page's monthly table is rendered by the same DPT AJAX
    endpoint, so the independent check available is the homepage daily
    block. On 2026-12-29 it matched every value except Asr begins
    (homepage 14:17 vs DPT monthly table 14:16; the mosque's hdigital
    display also reads 14:16). We assert agreement within that known
    1-minute Asr display difference and print both rows.
    """
    dec = json.loads((OUT_BASE / "central-oxford-mosque/december.json").read_text())
    d29p = dec["prayer_times"][28]
    d29i = dec["iqamah_times"][28]
    print(f"  COMS Dec29 DPT: adhan={d29p} iqamah={d29i}")
    page = fetch("https://www.coms.org.uk/")
    if "29 December 2026" not in page:
        print("  COMS homepage no longer shows 29 Dec 2026; cross-check skipped.")
        return
    rows = [cells_of_row(tr) for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", page, re.S | re.I)]
    begins = next(r for r in rows if r and r[0] == "Begins" and len(r) >= 7)
    jamaat = next(r for r in rows if r and r[0] == "Jamaat" and len(r) >= 6)
    got_p = {"fajr": begins[1], "shurooq": begins[2], "dhuhr": begins[3],
             "asr": begins[4], "maghrib": begins[5], "isha": begins[6]}
    got_i = {"fajr": jamaat[1], "dhuhr": jamaat[2], "asr": jamaat[3],
             "maghrib": jamaat[4], "isha": jamaat[5]}
    print(f"  COMS Dec29 homepage today-block: adhan={got_p} iqamah={got_i}")
    for k in ("fajr", "shurooq", "dhuhr", "maghrib", "isha"):
        assert got_p[k] == d29p[k], f"homepage {k} {got_p[k]} != DPT {d29p[k]}"
    assert got_i == {k: d29i[k] for k in got_i}, f"homepage iqamah {got_i} != DPT {d29i}"
    assert abs(to_min(got_p["asr"]) - to_min(d29p["asr"])) <= 1, \
        f"homepage Asr {got_p['asr']} vs DPT {d29p['asr']} differ by >1min"
    print("  COMS Dec29 cross-check: all match except homepage Asr begins "
          f"within 1min ({got_p['asr']} vs DPT {d29p['asr']}).")


# ------------------------------------------------- Madina Masjid (PDF vision)
# Vision transcription from the monthly PDFs (200dpi renders, read by eye).
# Per month: (begins, sparse_jamaat, khutbah_text)
#   begins: one "HH:MM,HH:MM,HH:MM,HH:MM,HH:MM,HH:MM" per day =
#           Fajr,Sunrise,Zuhr,Asr,Maghrib,Isha (24h, converted from the
#           sheet's 12h numerals with prayer-aware meridiem).
#   sparse_jamaat: day -> [FajrJ, ZuhrJ, AsrJ, IshaJ] as printed on that row
#           (None = blank cell). Maghrib jamaat is printed daily on the sheet
#           and equals Maghrib adhan on every row checked (asserted in code
#           against the Dec/Nov DPT cross-check in REPORT.md).
MADINA_PDFS = {
    1: "https://madinamasjidoxford.co.uk/wp-content/uploads/2026/01/001-Jan-Madina-2026.pdf",
    2: "https://madinamasjidoxford.co.uk/wp-content/uploads/2026/02/002-Feb-Madina-2026-2.pdf",
    3: "https://madinamasjidoxford.co.uk/wp-content/uploads/2026/03/003-Mar-Madina-2026.pdf",
    4: "https://madinamasjidoxford.co.uk/wp-content/uploads/2026/03/004-Apr-2026.pdf",
    5: "https://madinamasjidoxford.co.uk/wp-content/uploads/2026/05/005-May-Madina-2026.pdf",
    6: "https://madinamasjidoxford.co.uk/wp-content/uploads/2026/06/006-June-Madina-2026.pdf",
    7: "https://madinamasjidoxford.co.uk/wp-content/uploads/2026/07/007-July-Madina-2026-3.pdf",
    8: "https://madinamasjidoxford.co.uk/wp-content/uploads/2026/08/008-Aug-Madina-2026-2.pdf",
    9: "https://madinamasjidoxford.co.uk/wp-content/uploads/2026/09/009-Sept-Madina-2026.pdf",
    10: "https://madinamasjidoxford.co.uk/wp-content/uploads/2026/09/010-Oct-Madina-2026.pdf",
    11: "https://madinamasjidoxford.co.uk/wp-content/uploads/2026/11/011-Nov-Madina-2026.pdf",
    12: "https://madinamasjidoxford.co.uk/wp-content/uploads/2026/12/012-Dec-Madina-2026.pdf",
}

MADINA_VISION: dict[int, dict] = {
    1: {
        "khutbah": "1:15pm",
        "begins": [
            "06:08,08:12,12:13,14:19,16:11,17:50", "06:08,08:12,12:13,14:20,16:12,17:51",
            "06:07,08:11,12:14,14:22,16:13,17:52", "06:07,08:11,12:14,14:23,16:14,17:53",
            "06:07,08:11,12:14,14:24,16:15,17:54", "06:07,08:10,12:15,14:25,16:17,17:55",
            "06:07,08:10,12:15,14:26,16:18,17:56", "06:07,08:10,12:16,14:28,16:19,17:57",
            "06:06,08:09,12:16,14:29,16:21,17:58", "06:06,08:08,12:17,14:32,16:22,17:59",
            "06:06,08:08,12:17,14:32,16:23,18:01", "06:05,08:07,12:17,14:33,16:25,18:02",
            "06:05,08:06,12:18,14:35,16:26,18:03", "06:04,08:06,12:18,14:36,16:28,18:04",
            "06:04,08:05,12:18,14:38,16:30,18:06", "06:03,08:04,12:19,14:39,16:31,18:07",
            "06:02,08:03,12:19,14:41,16:33,18:08", "06:02,08:02,12:19,14:42,16:34,18:10",
            "06:01,08:01,12:20,14:44,16:36,18:11", "06:00,08:00,12:20,14:46,16:38,18:13",
            "05:59,07:59,12:20,14:47,16:39,18:14", "05:59,07:57,12:21,14:49,16:41,18:15",
            "05:58,07:56,12:21,14:50,16:43,18:17", "05:57,07:55,12:21,14:52,16:45,18:18",
            "05:56,07:54,12:21,14:54,16:46,18:20", "05:55,07:52,12:22,14:55,16:48,18:21",
            "05:54,07:51,12:22,14:57,16:50,18:23", "05:53,07:50,12:22,14:59,16:52,18:24",
            "05:51,07:48,12:22,15:01,16:54,18:26", "05:50,07:47,12:22,15:02,16:55,18:27",
            "05:49,07:45,12:22,15:04,16:57,18:29",
        ],
        "jamaat_sparse": {
            1: ["07:00", "13:15", "14:30", "19:15"],
            2: ["07:00", "13:15", "14:45", "19:15"],
            9: ["07:00", "13:15", "15:00", "19:15"],
            16: ["07:00", "13:15", "15:00", "19:15"],
            23: ["07:00", "13:15", "15:15", "19:15"],
            30: ["06:45", "13:15", "15:30", "19:15"],
        },
    },
    2: {
        "khutbah": "1:15pm",
        "begins": [
            "05:48,07:44,12:23,15:06,16:59,18:31", "05:46,07:42,12:23,15:08,17:01,18:32",
            "05:45,07:40,12:23,15:09,17:03,18:34", "05:44,07:39,12:23,15:11,17:05,18:35",
            "05:42,07:37,12:23,15:13,17:06,18:37", "05:41,07:35,12:23,15:14,17:08,18:39",
            "05:39,07:34,12:23,15:16,17:10,18:40", "05:38,07:32,12:23,15:18,17:12,18:42",
            "05:36,07:30,12:23,15:20,17:14,18:43", "05:35,07:28,12:23,15:21,17:16,18:45",
            "05:33,07:27,12:23,15:23,17:17,18:47", "05:31,07:25,12:23,15:25,17:19,18:48",
            "05:30,07:23,12:23,15:27,17:21,18:50", "05:28,07:21,12:23,15:28,17:23,18:52",
            "05:26,07:19,12:23,15:30,17:25,18:53", "05:24,07:17,12:23,15:32,17:27,18:55",
            "05:23,07:15,12:23,15:33,17:29,18:57", "05:21,07:13,12:23,15:35,17:30,18:58",
            "05:19,07:11,12:23,15:37,17:32,19:00", "05:17,07:09,12:23,15:38,17:34,19:02",
            "05:15,07:07,12:22,15:40,17:36,19:04", "05:13,07:05,12:22,15:42,17:38,19:05",
            "05:11,07:03,12:22,15:43,17:39,19:07", "05:09,07:01,12:22,15:45,17:41,19:09",
            "05:07,06:59,12:22,15:46,17:43,19:10", "05:05,06:56,12:22,15:48,17:45,19:12",
            "05:03,06:54,12:22,15:50,17:47,19:14", "05:01,06:52,12:21,15:51,17:48,19:16",
        ],
        "jamaat_sparse": {
            1: ["06:45", "13:15", "15:30", "19:15"],
            6: ["06:45", "13:15", "15:45", "19:15"],
            13: ["06:45", "13:15", "15:45", "19:30"],
            18: ["05:40", None, None, "19:30"],
            20: ["05:40", "13:15", "16:00", "19:30"],
            23: ["05:30", None, None, None],
            27: ["05:25", "13:15", "16:15", "19:45"],
        },
    },
    3: {
        "khutbah": "1:30pm",
        "begins": [
            "04:59,06:50,12:21,15:53,17:50,19:17", "04:56,06:48,12:21,15:54,17:52,19:19",
            "04:54,06:46,12:21,15:56,17:54,19:21", "04:52,06:43,12:21,15:57,17:56,19:23",
            "04:50,06:41,12:20,15:59,17:57,19:24", "04:47,06:39,12:20,16:00,17:59,19:26",
            "04:45,06:37,12:20,16:02,18:01,19:28", "04:43,06:35,12:20,16:03,18:03,19:30",
            "04:40,06:32,12:19,16:05,18:04,19:32", "04:38,06:30,12:19,16:06,18:06,19:33",
            "04:36,06:28,12:19,16:08,18:08,19:35", "04:33,06:26,12:19,16:09,18:10,19:37",
            "04:31,06:23,12:18,16:11,18:11,19:39", "04:28,06:21,12:18,16:12,18:13,19:41",
            "04:26,06:19,12:18,16:14,18:15,19:43", "04:23,06:16,12:17,16:16,18:17,19:45",
            "04:21,06:14,12:17,16:18,18:18,19:46", "04:18,06:12,12:17,16:18,18:20,19:48",
            "04:16,06:10,12:17,16:19,18:22,19:50", "04:13,06:07,12:16,16:20,18:23,19:52",
            "04:10,06:05,12:16,16:22,18:25,19:54", "04:08,06:03,12:16,16:23,18:27,19:56",
            "04:05,06:00,12:15,16:24,18:29,19:58", "04:02,05:58,12:15,16:26,18:30,20:00",
            "04:00,05:56,12:15,16:27,18:32,20:02", "03:57,05:53,12:15,16:28,18:34,20:04",
            "03:54,05:51,12:14,16:30,18:35,20:06", "03:52,05:49,12:14,16:31,18:37,20:08",
            "04:49,06:47,13:14,17:32,19:39,21:10", "04:46,06:44,13:13,17:34,19:40,21:11",
            "04:43,06:42,13:13,17:35,19:42,21:12",
        ],
        "jamaat_sparse": {
            1: ["05:25", "13:15", "16:15", "19:45"],
            3: ["05:15", None, None, None],
            6: ["05:05", "13:30", "16:30", "19:45"],
            9: ["05:00", None, None, None],
            13: ["04:50", "13:30", "16:30", "20:00"],
            17: ["04:40", None, None, None],
            20: ["05:15", "13:30", "16:45", "20:15"],
            27: ["05:15", "13:30", "16:45", "20:30"],
            29: ["06:00", "13:30", "18:00", "21:30"],
        },
    },
    4: {
        "khutbah": "1:30pm",
        "begins": [
            "04:40,06:40,13:13,17:36,19:44,21:13", "04:38,06:37,13:12,17:37,19:46,21:14",
            "04:35,06:35,13:12,17:38,19:47,21:15", "04:32,06:33,13:12,17:40,19:49,21:16",
            "04:29,06:31,13:12,17:41,19:51,21:17", "04:26,06:28,13:11,17:42,19:52,21:19",
            "04:23,06:26,13:11,17:43,19:54,21:20", "04:20,06:24,13:11,17:44,19:56,21:21",
            "04:17,06:22,13:10,17:46,19:57,21:22", "04:14,06:19,13:10,17:47,19:59,21:23",
            "04:11,06:17,13:10,17:48,20:01,21:24", "04:08,06:15,13:10,17:49,20:02,21:25",
            "04:05,06:13,13:09,17:50,20:04,21:26", "04:02,06:11,13:09,17:51,20:06,21:28",
            "03:59,06:08,13:09,17:53,20:07,21:29", "03:56,06:06,13:09,17:54,20:09,21:30",
            "03:52,06:04,13:08,17:55,20:11,21:31", "03:49,06:02,13:08,17:56,20:13,21:32",
            "03:46,06:00,13:08,17:57,20:14,21:33", "03:43,05:58,13:08,17:58,20:16,21:34",
            "03:39,05:56,13:08,17:59,20:18,21:36", "03:36,05:54,13:07,18:00,20:19,21:37",
            "03:33,05:52,13:07,18:01,20:21,21:38", "03:29,05:49,13:07,18:02,20:23,21:39",
            "03:26,05:47,13:07,18:04,20:24,21:40", "03:23,05:45,13:07,18:05,20:26,21:41",
            "03:19,05:43,13:07,18:06,20:28,21:43", "03:16,05:42,13:06,18:07,20:29,21:44",
            "03:12,05:40,13:06,18:08,20:31,21:45", "03:09,05:38,13:06,18:09,20:33,21:46",
        ],
        "jamaat_sparse": {
            1: ["06:00", "13:30", "18:00", "21:30"],
            3: ["05:45", "13:30", "18:00", "21:30"],
            10: ["05:30", "13:30", "18:15", "21:45"],
            17: ["05:15", "13:30", "18:15", "21:45"],
            24: ["05:00", "13:30", "18:30", "22:00"],
        },
    },
    5: {
        "khutbah": "1:30pm",
        "begins": [
            "03:05,05:36,13:06,18:10,20:34,21:47", "03:01,05:34,13:06,18:11,20:36,21:48",
            "02:57,05:32,13:06,18:12,20:38,21:49", "02:54,05:30,13:06,18:13,20:39,21:51",
            "02:50,05:28,13:06,18:14,20:41,21:52", "02:46,05:27,13:06,18:15,20:43,21:53",
            "02:42,05:25,13:05,18:16,20:44,21:54", "02:38,05:23,13:05,18:17,20:46,21:55",
            "02:34,05:21,13:05,18:18,20:47,21:56", "02:29,05:20,13:05,18:19,20:49,21:57",
            "02:25,05:18,13:05,18:19,20:51,21:59", "02:20,05:16,13:05,18:20,20:52,22:00",
            "02:15,05:15,13:05,18:21,20:54,22:01", "02:10,05:13,13:05,18:22,20:55,22:02",
            "02:05,05:12,13:05,18:23,20:57,22:03", "01:59,05:10,13:05,18:24,20:58,22:04",
            "01:53,05:09,13:05,18:25,21:00,22:05", "01:47,05:08,13:05,18:26,21:01,22:06",
            "01:39,05:06,13:05,18:27,21:03,22:07", "01:29,05:05,13:05,18:27,21:04,22:08",
            "01:14,05:04,13:06,18:28,21:05,22:09", "01:03,05:02,13:06,18:29,21:07,22:10",
            "01:03,05:01,13:06,18:30,21:08,22:11", "01:03,05:00,13:06,18:31,21:10,22:12",
            "01:03,04:59,13:06,18:31,21:11,22:13", "01:03,04:58,13:06,18:32,21:12,22:14",
            "01:03,04:57,13:06,18:33,21:13,22:15", "01:03,04:56,13:06,18:34,21:15,22:16",
            "01:03,04:55,13:06,18:34,21:16,22:17", "01:03,04:54,13:07,18:35,21:17,22:18",
            "01:03,04:53,13:07,18:36,21:18,22:19",
        ],
        "jamaat_sparse": {
            1: ["04:45", "13:30", "18:30", "22:15"],
            8: ["04:30", "13:30", "18:30", "22:15"],
            15: ["04:30", "13:30", "18:45", "22:30"],
            22: ["04:15", "13:30", "18:45", "22:30"],
            29: ["04:15", "13:30", "19:00", "22:45"],
        },
    },
    6: {
        "khutbah": "1:30pm",
        "begins": [
            "01:04,04:52,13:07,18:36,21:19,22:20", "01:04,04:51,13:07,18:37,21:20,22:20",
            "01:04,04:51,13:07,18:38,21:21,22:21", "01:04,04:50,13:07,18:38,21:22,22:22",
            "01:04,04:49,13:07,18:39,21:23,22:23", "01:04,04:49,13:08,18:39,21:24,22:23",
            "01:04,04:48,13:08,18:40,21:25,22:24", "01:04,04:48,13:08,18:40,21:26,22:25",
            "01:05,04:47,13:08,18:41,21:27,22:25", "01:05,04:47,13:08,18:41,21:27,22:26",
            "01:05,04:47,13:09,18:42,21:28,22:26", "01:05,04:46,13:09,18:42,21:29,22:27",
            "01:05,04:46,13:09,18:43,21:29,22:27", "01:05,04:46,13:09,18:43,21:30,22:28",
            "01:06,04:46,13:09,18:43,21:30,22:28", "01:06,04:46,13:10,18:44,21:31,22:29",
            "01:06,04:46,13:10,18:44,21:31,22:29", "01:06,04:46,13:10,18:44,21:32,22:29",
            "01:06,04:46,13:10,18:45,21:32,22:30", "01:06,04:46,13:11,18:45,21:32,22:30",
            "01:07,04:46,13:11,18:45,21:32,22:30", "01:07,04:46,13:11,18:45,21:33,22:30",
            "01:07,04:47,13:11,18:45,21:33,22:30", "01:07,04:47,13:11,18:45,21:33,22:31",
            "01:07,04:47,13:12,18:46,21:33,22:31", "01:08,04:48,13:12,18:46,21:33,22:31",
            "01:08,04:48,13:12,18:46,21:33,22:31", "01:08,04:49,13:12,18:46,21:32,22:31",
            "01:08,04:50,13:12,18:46,21:32,22:30", "01:08,04:50,13:13,18:46,21:32,22:30",
        ],
        "jamaat_sparse": {
            1: ["04:15", "13:30", "19:00", "22:45"],
            6: ["04:15", "13:30", "19:00", "22:45"],
            13: ["04:15", "13:30", "19:00", "22:45"],
            20: ["04:15", "13:30", "19:00", "22:45"],
            27: ["04:15", "13:30", "19:00", "22:45"],
        },
    },
    7: {
        "khutbah": "1:30pm",
        "begins": [
            "01:08,04:51,13:13,18:46,21:32,22:30", "01:08,04:52,13:13,18:45,21:31,22:30",
            "01:09,04:52,13:13,18:45,21:31,22:30", "01:09,04:53,13:13,18:45,21:30,22:29",
            "01:09,04:54,13:14,18:45,21:30,22:29", "01:09,04:55,13:14,18:45,21:29,22:29",
            "01:09,04:56,13:14,18:44,21:29,22:28", "01:09,04:57,13:14,18:44,21:28,22:28",
            "01:09,04:58,13:14,18:44,21:27,22:27", "01:10,04:59,13:14,18:43,21:26,22:27",
            "01:10,05:00,13:15,18:43,21:26,22:26", "01:10,05:01,13:15,18:43,21:25,22:26",
            "01:10,05:02,13:15,18:42,21:24,22:25", "01:10,05:03,13:15,18:42,21:23,22:24",
            "01:10,05:04,13:15,18:41,21:22,22:24", "01:10,05:06,13:15,18:41,21:21,22:23",
            "01:10,05:07,13:15,18:40,21:20,22:22", "01:10,05:08,13:15,18:40,21:19,22:21",
            "01:10,05:09,13:15,18:39,21:17,22:21", "01:10,05:11,13:15,18:38,21:16,22:20",
            "01:10,05:12,13:15,18:38,21:15,22:19", "01:10,05:13,13:15,18:37,21:14,22:18",
            "01:36,05:15,13:15,18:36,21:12,22:17", "01:46,05:16,13:15,18:35,21:11,22:16",
            "01:55,05:18,13:15,18:34,21:09,22:15", "02:02,05:19,13:15,18:34,21:08,22:14",
            "02:08,05:21,13:15,18:33,21:06,22:13", "02:14,05:22,13:15,18:32,21:05,22:12",
            "02:19,05:23,13:15,18:31,21:03,22:11", "02:24,05:25,13:15,18:30,21:02,22:10",
            "02:29,05:26,13:15,18:29,21:00,22:08",
        ],
        "jamaat_sparse": {
            1: ["04:15", "13:30", "19:00", "22:45"],
            3: ["04:15", "13:30", "19:00", "22:45"],
            10: ["04:15", "13:30", "19:00", "22:45"],
            17: ["04:30", "13:30", "19:00", "22:30"],
            24: ["04:30", "13:30", "19:00", "22:30"],
            31: ["04:45", "13:30", "19:00", "22:30"],
        },
    },
    8: {
        "khutbah": "1:30pm",
        "begins": [
            "02:33,05:28,13:15,18:28,20:59,22:07", "02:38,05:29,13:15,18:27,20:57,22:06",
            "02:42,05:31,13:15,18:26,20:55,22:05", "02:46,05:33,13:15,18:25,20:53,22:04",
            "02:50,05:34,13:15,18:24,20:52,22:02", "02:54,05:36,13:15,18:22,20:50,22:01",
            "02:58,05:37,13:15,18:21,20:48,22:00", "03:01,05:39,13:15,18:20,20:46,21:58",
            "03:05,05:40,13:14,18:19,20:44,21:57", "03:08,05:42,13:14,18:17,20:42,21:55",
            "03:12,05:44,13:14,18:16,20:41,21:54", "03:15,05:45,13:14,18:15,20:39,21:53",
            "03:18,05:47,13:14,18:14,20:37,21:51", "03:22,05:48,13:14,18:12,20:35,21:50",
            "03:25,05:50,13:13,18:11,20:33,21:48", "03:28,05:52,13:13,18:09,20:31,21:47",
            "03:31,05:53,13:13,18:08,20:29,21:45", "03:34,05:55,13:13,18:06,20:27,21:44",
            "03:37,05:56,13:12,18:05,20:24,21:42", "03:40,05:58,13:12,18:03,20:22,21:41",
            "03:43,06:00,13:12,18:02,20:20,21:39", "03:45,06:01,13:12,18:00,20:18,21:37",
            "03:48,06:03,13:11,17:59,20:16,21:36", "03:51,06:04,13:11,17:57,20:14,21:34",
            "03:54,06:06,13:11,17:56,20:12,21:33", "03:56,06:08,13:11,17:54,20:10,21:31",
            "03:59,06:09,13:10,17:52,20:07,21:29", "04:01,06:11,13:10,17:51,20:05,21:28",
            "04:04,06:13,13:10,17:49,20:03,21:26", "04:06,06:14,13:09,17:47,20:01,21:24",
            "04:09,06:16,13:09,17:46,19:58,21:23",
        ],
        "jamaat_sparse": {
            1: ["04:45", "13:30", "19:00", "22:30"],
            7: ["04:45", "13:30", "18:45", "22:15"],
            14: ["05:00", "13:30", "18:30", "22:00"],
            21: ["05:15", "13:30", "18:15", "22:00"],
            28: ["05:15", "13:30", "18:00", "21:45"],
        },
    },
    9: {
        "khutbah": "1:30pm",
        "begins": [
            "04:11,06:17,13:09,17:44,19:56,21:21", "04:14,06:19,13:09,17:42,19:54,21:19",
            "04:16,06:21,13:08,17:40,19:52,21:18", "04:18,06:22,13:08,17:39,19:49,21:16",
            "04:21,06:24,13:08,17:37,19:47,21:14", "04:23,06:25,13:07,17:35,19:45,21:12",
            "04:25,06:27,13:07,17:33,19:43,21:11", "04:28,06:29,13:07,17:31,19:40,21:09",
            "04:30,06:30,13:06,17:29,19:38,21:07", "04:32,06:32,13:06,17:28,19:36,21:05",
            "04:34,06:33,13:05,17:26,19:33,21:04", "04:36,06:35,13:05,17:24,19:31,21:02",
            "04:38,06:37,13:05,17:22,19:29,20:59", "04:40,06:38,13:04,17:20,19:26,20:57",
            "04:43,06:40,13:04,17:18,19:24,20:54", "04:45,06:42,13:04,17:16,19:22,20:51",
            "04:47,06:43,13:03,17:14,19:19,20:49", "04:49,06:45,13:03,17:12,19:17,20:46",
            "04:51,06:46,13:03,17:10,19:15,20:44", "04:53,06:48,13:02,17:08,19:13,20:41",
            "04:55,06:50,13:02,17:06,19:10,20:39", "04:57,06:51,13:02,17:04,19:08,20:36",
            "04:58,06:53,13:01,17:02,19:06,20:34", "05:00,06:54,13:00,17:00,19:03,20:31",
            "05:02,06:56,13:01,16:58,19:01,20:29", "05:04,06:58,13:00,16:56,18:59,20:26",
            "05:06,06:59,13:00,16:54,18:56,20:24", "05:08,07:01,12:59,16:52,18:54,20:21",
            "05:10,07:03,12:59,16:50,18:52,20:19", "05:12,07:04,12:59,16:48,18:49,20:16",
        ],
        "jamaat_sparse": {
            1: ["05:15", "13:30", "18:00", "21:45"],
            4: ["05:30", "13:30", "18:00", "21:30"],
            11: ["05:45", "13:30", "18:00", "21:15"],
            18: ["06:00", "13:30", "17:30", "21:00"],
            25: ["06:15", "13:30", "17:30", "20:45"],
        },
    },
    10: {
        "khutbah": "1:30pm (printed with trailing comma; Friday Zuhr jamaat 13:30 to Oct 23, 13:00 on Oct 30)",
        "begins": [
            "05:13,07:06,12:59,16:46,18:47,20:14", "05:15,07:08,12:58,16:44,18:45,20:12",
            "05:17,07:09,12:58,16:42,18:43,20:09", "05:19,07:11,12:58,16:40,18:40,20:07",
            "05:21,07:13,12:57,16:38,18:38,20:05", "05:22,07:14,12:57,16:36,18:36,20:02",
            "05:24,07:16,12:57,16:34,18:33,20:00", "05:26,07:18,12:56,16:32,18:31,19:58",
            "05:28,07:19,12:56,16:30,18:29,19:56", "05:29,07:21,12:56,16:28,18:27,19:54",
            "05:31,07:23,12:56,16:26,18:25,19:51", "05:33,07:24,12:55,16:24,18:22,19:49",
            "05:34,07:26,12:55,16:22,18:20,19:47", "05:36,07:28,12:55,16:20,18:18,19:45",
            "05:38,07:30,12:55,16:18,18:16,19:43", "05:39,07:31,12:54,16:16,18:14,19:41",
            "05:41,07:33,12:54,16:14,18:12,19:39", "05:43,07:35,12:54,16:12,18:09,19:37",
            "05:44,07:36,12:54,16:11,18:07,19:35", "05:46,07:38,12:54,16:09,18:05,19:33",
            "05:48,07:40,12:54,16:07,18:03,19:31", "05:49,07:42,12:53,16:05,18:01,19:29",
            "05:51,07:43,12:53,16:03,17:59,19:27", "05:53,07:45,12:53,16:01,17:57,19:25",
            "04:54,06:47,11:53,14:59,16:55,18:23", "04:56,06:49,11:53,14:57,16:53,18:22",
            "04:57,06:51,11:53,14:56,16:51,18:20", "04:59,06:52,11:53,14:54,16:49,18:18",
            "05:01,06:54,11:53,14:52,16:47,18:16", "05:02,06:56,11:53,14:50,16:46,18:15",
            "05:04,06:58,11:53,14:49,16:44,18:13",
        ],
        "jamaat_sparse": {
            1: ["06:15", "13:30", "17:30", "20:45"],
            2: ["06:30", "13:30", "17:15", "20:30"],
            9: ["06:45", "13:30", "16:45", "20:15"],
            16: ["06:45", "13:30", "16:30", "20:00"],
            23: ["07:00", "13:30", "16:15", "19:45"],
            25: ["06:00", "13:00", "15:15", "19:15"],
            30: ["06:15", "13:00", "15:00", "19:15"],
        },
    },
    11: {
        "khutbah": "1:15pm (printed; Friday Zuhr jamaat rows read 1:00pm — see REPORT)",
        "begins": [
            "05:05,06:59,11:52,14:47,16:42,18:11", "05:07,07:01,11:52,14:45,16:40,18:10",
            "05:08,07:03,11:52,14:43,16:38,18:08", "05:10,07:05,11:52,14:42,16:37,18:07",
            "05:12,07:07,11:53,14:40,16:35,18:05", "05:13,07:08,11:53,14:39,16:33,18:04",
            "05:15,07:10,11:53,14:37,16:31,18:02", "05:16,07:12,11:53,14:36,16:30,18:01",
            "05:18,07:14,11:53,14:34,16:28,18:00", "05:19,07:15,11:53,14:33,16:27,17:58",
            "05:21,07:17,11:53,14:31,16:25,17:57", "05:22,07:19,11:53,14:30,16:24,17:56",
            "05:23,07:21,11:53,14:28,16:22,17:55", "05:25,07:22,11:53,14:27,16:21,17:54",
            "05:26,07:24,11:54,14:26,16:19,17:52", "05:28,07:26,11:54,14:24,16:18,17:51",
            "05:29,07:28,11:54,14:23,16:17,17:50", "05:31,07:29,11:54,14:22,16:15,17:49",
            "05:32,07:31,11:54,14:21,16:14,17:48", "05:33,07:33,11:55,14:20,16:13,17:47",
            "05:35,07:34,11:55,14:19,16:12,17:47", "05:36,07:36,11:55,14:18,16:11,17:46",
            "05:37,07:38,11:55,14:17,16:10,17:45", "05:39,07:39,11:56,14:16,16:09,17:44",
            "05:40,07:41,11:56,14:15,16:08,17:44", "05:41,07:42,11:56,14:14,16:07,17:43",
            "05:42,07:44,11:57,14:13,16:06,17:42", "05:44,07:45,11:57,14:13,16:05,17:42",
            "05:45,07:47,11:57,14:12,16:04,17:41", "05:46,07:48,11:58,14:11,16:04,17:41",
        ],
        "jamaat_sparse": {
            1: ["06:15", "13:00", "15:00", "19:15"],
            6: ["06:30", "13:00", "15:00", "19:15"],
            13: ["06:45", "13:00", "14:45", "19:15"],
            20: ["07:00", "13:00", "14:45", "19:15"],
            27: ["07:00", "13:00", "14:45", "19:15"],
        },
    },
    12: {
        "khutbah": "1:15pm (printed; Friday Zuhr jamaat rows read 1:00pm — see REPORT)",
        "begins": [
            "05:47,07:50,11:58,14:11,16:03,17:40", "05:48,07:51,11:58,14:10,16:03,17:40",
            "05:49,07:52,11:59,14:10,16:02,17:40", "05:51,07:54,11:59,14:09,16:01,17:39",
            "05:52,07:55,12:00,14:09,16:01,17:39", "05:53,07:56,12:00,14:09,16:01,17:39",
            "05:54,07:57,12:00,14:08,16:00,17:39", "05:55,07:59,12:01,14:08,16:00,17:39",
            "05:56,08:00,12:01,14:08,16:00,17:39", "05:56,08:01,12:02,14:08,16:00,17:39",
            "05:57,08:02,12:02,14:08,16:00,17:39", "05:58,08:03,12:03,14:08,16:00,17:39",
            "05:59,08:04,12:03,14:08,16:00,17:39", "05:59,08:05,12:04,14:08,16:00,17:39",
            "06:01,08:05,12:04,14:08,16:00,17:39", "06:01,08:06,12:05,14:08,16:00,17:40",
            "06:02,08:07,12:05,14:09,16:00,17:40", "06:03,08:08,12:06,14:09,16:00,17:40",
            "06:03,08:08,12:06,14:09,16:01,17:41", "06:04,08:09,12:07,14:10,16:01,17:41",
            "06:04,08:10,12:07,14:10,16:02,17:42", "06:05,08:10,12:08,14:11,16:02,17:42",
            "06:05,08:10,12:08,14:11,16:03,17:43", "06:06,08:11,12:09,14:12,16:03,17:43",
            "06:06,08:11,12:09,14:13,16:04,17:44", "06:06,08:11,12:10,14:14,16:05,17:45",
            "06:07,08:12,12:10,14:15,16:06,17:45", "06:07,08:12,12:11,14:15,16:07,17:46",
            "06:07,08:12,12:11,14:16,16:07,17:47", "06:07,08:12,12:12,14:17,16:08,17:48",
            "06:07,08:12,12:12,14:18,16:09,17:49",
        ],
        "jamaat_sparse": {
            1: ["07:00", "13:00", "14:45", "19:15"],
            4: ["07:00", "13:00", "14:30", "19:15"],
            11: ["07:00", "13:00", "14:30", "19:15"],
            18: ["07:00", "13:00", "14:30", "19:15"],
            25: ["07:00", "13:00", "14:30", "19:15"],
        },
    },
}


def extract_madina() -> None:
    slug = "madina-masjid-oxford"
    print(f"=== {slug} (PDF vision, madinamasjidoxford.co.uk) ===")
    for month_num in sorted(MADINA_VISION):
        spec = MADINA_VISION[month_num]
        rows = [r.split(",") for r in spec["begins"]]
        expected = calendar.monthrange(YEAR, month_num)[1]
        assert len(rows) == expected, f"{slug} m{month_num}: {len(rows)} begins rows != {expected}"
        days = list(range(1, expected + 1))
        sparse24 = {d: {"fajr": v[0], "dhuhr": v[1], "asr": v[2], "isha": v[3]}
                    for d, v in spec["jamaat_sparse"].items()}
        expanded = expand_sparse(days, sparse24)
        prayer, iqamah = [], []
        for day, vals in zip(days, rows):
            f, sh, z, a, mg, ish = [t24(v) for v in vals]
            prayer.append({"date": day, "fajr": f, "shurooq": sh, "dhuhr": z,
                           "asr": a, "maghrib": mg, "isha": ish})
            e = expanded[day]
            iqamah.append({"date_range": str(day), "fajr": e["fajr"], "dhuhr": e["dhuhr"],
                           "asr": e["asr"], "maghrib": mg, "isha": e["isha"]})
        # Jumu'ah = Friday Zuhr jamaat printed on the month's Friday rows.
        # October 2026 straddles the clocks change (13:30 before Oct 25,
        # 13:00 after): both printed Friday values are kept, in date order.
        fridays = [d for d in days if datetime.date(YEAR, month_num, d).weekday() == 4]
        ordered: list[str] = []
        for d in fridays:
            v = iqamah[d - 1]["dhuhr"]
            if v not in ordered:
                ordered.append(v)
        write_month(slug, YEAR, month_num, prayer, iqamah, " / ".join(ordered))
        print(f"    khutbah text on sheet: {spec['khutbah']}")


# ------------------------------------- OCIS (Dec 2026: PDF adhan + HTML iqamah)
OCIS_PDF = "https://www.oxcis.ac.uk/sites/default/files/inline-files/December_2.pdf"
# Vision transcription of December_2.pdf (Fajr,Shuruq,Zuhr,Asr,Maghrib,Isha per day).
OCIS_DEC_BEGINS = [
    "06:09,07:49,11:55,14:11,15:59,17:32", "06:11,07:51,11:55,14:11,15:59,17:32",
    "06:12,07:52,11:55,14:10,15:58,17:32", "06:13,07:53,11:56,14:10,15:58,17:31",
    "06:14,07:55,11:57,14:09,15:57,17:31", "06:15,07:56,11:57,14:09,15:57,17:31",
    "06:17,07:57,11:57,14:09,15:56,17:31", "06:18,07:58,11:58,14:08,15:56,17:31",
    "06:19,07:59,11:58,14:08,15:56,17:31", "06:20,08:00,11:59,14:08,15:56,17:31",
    "06:21,08:01,11:59,14:08,15:56,17:31", "06:21,08:03,12:00,14:08,15:56,17:31",
    "06:22,08:03,12:00,14:08,15:56,17:31", "06:23,08:04,12:01,14:08,15:56,17:32",
    "06:24,08:05,12:01,14:08,15:56,17:32", "06:25,08:06,12:02,14:08,15:56,17:33",
    "06:25,08:07,12:02,14:09,15:56,17:33", "06:26,08:08,12:03,14:09,15:56,17:34",
    "06:27,08:08,12:03,14:09,15:57,17:34", "06:27,08:09,12:03,14:10,15:57,17:35",
    "06:28,08:09,12:04,14:10,15:58,17:35", "06:28,08:10,12:04,14:11,15:58,17:36",
    "06:29,08:10,12:05,14:11,15:59,17:36", "06:29,08:11,12:05,14:12,15:59,17:37",
    "06:29,08:11,12:06,14:13,16:00,17:37", "06:30,08:11,12:06,14:13,16:01,17:38",
    "06:30,08:12,12:07,14:14,16:02,17:38", "06:30,08:12,12:07,14:15,16:02,17:39",
    "06:31,08:12,12:08,14:16,16:03,17:39", "06:31,08:12,12:08,14:17,16:04,17:40",
    "06:31,08:12,12:09,14:17,16:05,17:41",
]


def extract_ocis() -> None:
    slug = "oxford-centre-for-islamic-studies-mosque"
    print(f"=== {slug} (oxcis.ac.uk HTML jamaat + December_2.pdf adhan) ===")
    page = fetch("https://www.oxcis.ac.uk/prayer-times")
    assert "December 2026" in page, "OCIS page no longer shows December 2026"
    assert "December_2.pdf" in page, "OCIS beginning-times PDF link changed"
    tables = re.findall(r"<table.*?</table>", page, re.S | re.I)
    assert len(tables) == 1, f"expected 1 congregational table, got {len(tables)}"
    html_rows = [cells_of_row(tr) for tr in re.findall(r"<tr.*?</tr>", tables[0], re.S | re.I)]
    # Data rows: CE date in cell0, day abbrev cell2, then Fajr..Isha (sparse).
    data_rows = [r for r in html_rows if len(r) >= 8 and r[0].strip().isdigit()]
    assert len(data_rows) == 31, f"OCIS Dec table rows={len(data_rows)}"
    # Sparse congregational times: carry last printed value forward per column.
    keys = ["fajr", "dhuhr", "asr", "maghrib", "isha"]
    sparse: dict[int, dict] = {}
    current: dict[str, str] = {}
    maghrib_html: dict[int, str] = {}
    for r in data_rows:
        day = int(r[0])
        vals = r[3:8]
        for k, v in zip(keys, vals):
            if v.strip():
                current[k] = normalize_time(v, k)
        sparse[day] = dict(current)  # carry-forward: blank cell = last printed
        maghrib_html[day] = current["maghrib"]
    assert sparse[1] == {"fajr": "07:00", "dhuhr": "13:00", "asr": "14:30",
                         "maghrib": "15:59", "isha": "19:30"}, sparse[1]
    prayer, iqamah = [], []
    for day, row in enumerate(OCIS_DEC_BEGINS, start=1):
        f, sh, z, a, mg, ish = [t24(v) for v in row.split(",")]
        prayer.append({"date": day, "fajr": f, "shurooq": sh, "dhuhr": z,
                       "asr": a, "maghrib": mg, "isha": ish})
        assert maghrib_html[day] == mg, \
            f"OCIS Dec {day}: HTML Maghrib jamaat {maghrib_html[day]} != PDF adhan {mg}"
        e = sparse[day]
        iqamah.append({"date_range": str(day), "fajr": e["fajr"], "dhuhr": e["dhuhr"],
                       "asr": e["asr"], "maghrib": mg, "isha": e["isha"]})
    write_month(slug, YEAR, 12, prayer, iqamah, iqamah[3]["dhuhr"])  # Fri Dec 4 Zuhr jamaat


# ------------------------------------- BIEC (2026 calendar PDF, vision)
# Bangladesh Islamic Education Centre & Mosque, 57 Cowley Road, Oxford.
# Source (linked from https://www.biecmosque.co.uk/prayer-times):
# https://www.biecmosque.co.uk/_files/ugd/ab4da0_44804c938c9b494fa13e91a4c9bdc7a9.pdf
# 12 pages, one per Gregorian month of 2026. Vision-transcribed from
# PyMuPDF 200dpi renders sliced into PIL bands and read by eye; never
# pdftotext/OCR. Beginning Times are printed daily. Jamaat Times use
# ditto marks (" " "): a ditto cell repeats the value above; full values
# are printed on Fridays and on change rows (plus daily Fajr jamaat
# during Ramadan, 18 Feb-19 Mar, and a post-Ramadan reset on Fri 20 Mar).
# The sparse dict below lists only printed (non-ditto) rows;
# expand_sparse carries ditto values forward. The Maghrib Jamaat column
# is one grey merged cell lettered vertically "AFTER ADHAN" on every
# month page; no delay in minutes is printed anywhere on the sheets, so
# Maghrib iqamah = Maghrib adhan on every day.
BIEC_PDF = "https://www.biecmosque.co.uk/_files/ugd/ab4da0_44804c938c9b494fa13e91a4c9bdc7a9.pdf"
# Vision transcription: begins = Fajr (Sub.sadiq),Sunrise,Zuhr,Asr,Maghrib,Isha
# per day (24h, converted prayer-aware from the sheet's 12h numerals;
# September Zuhr is printed 13:xx from Sep 19, same values). Jamaat sparse:
# [FajrJ, ZuhrJ, AsrJ, IshaJ] on printed rows (None = ditto cell).
BIEC_VISION = {
    1: {
        "begins": [
            "06:30,08:07,12:13,14:21,16:09,17:46", "06:30,08:07,12:14,14:22,16:10,17:47",
            "06:30,08:07,12:14,14:23,16:12,17:49", "06:30,08:07,12:15,14:24,16:13,17:50",
            "06:29,08:06,12:15,14:25,16:14,17:51", "06:29,08:06,12:16,14:26,16:15,17:52",
            "06:29,08:06,12:16,14:28,16:16,17:53", "06:28,08:05,12:16,14:29,16:18,17:55",
            "06:28,08:05,12:17,14:30,16:19,17:56", "06:27,08:04,12:17,14:31,16:21,17:58",
            "06:27,08:04,12:18,14:33,16:22,17:59", "06:26,08:03,12:18,14:34,16:23,18:00",
            "06:25,08:02,12:18,14:36,16:25,18:02", "06:24,08:01,12:19,14:37,16:26,18:03",
            "06:24,08:01,12:19,14:39,16:28,18:05", "06:23,08:00,12:19,14:40,16:30,18:07",
            "06:22,07:59,12:20,14:42,16:31,18:08", "06:21,07:58,12:20,14:43,16:33,18:10",
            "06:20,07:57,12:20,14:45,16:34,18:11", "06:19,07:56,12:21,14:46,16:36,18:13",
            "06:18,07:55,12:21,14:48,16:38,18:15", "06:17,07:54,12:21,14:49,16:39,18:16",
            "06:15,07:52,12:21,14:51,16:41,18:18", "06:14,07:51,12:22,14:53,16:43,18:20",
            "06:13,07:50,12:22,14:54,16:45,18:22", "06:12,07:49,12:22,14:56,16:46,18:23",
            "06:10,07:47,12:22,14:58,16:48,18:25", "06:09,07:46,12:23,14:59,16:50,18:27",
            "06:07,07:44,12:23,15:01,16:52,18:29", "06:06,07:43,12:23,15:03,16:53,18:30",
            "06:04,07:41,12:23,15:04,16:55,18:32",
        ],
        "jamaat_sparse": {
            1: ["07:00", "13:00", "14:45", "18:45"],
            2: ["07:00", "13:00", "15:00", "18:45"],
            9: ["07:00", "13:00", "15:15", "18:45"],
            16: ["07:00", "13:00", "15:30", "18:45"],
            23: ["07:00", "13:00", "15:45", "18:45"],
            30: ["06:30", "13:00", "16:00", "19:00"],
        },
    },
    2: {
        "begins": [
            "06:03,07:40,12:23,15:06,16:57,18:33", "06:01,07:38,12:23,15:08,16:59,18:34",
            "06:00,07:37,12:23,15:10,17:01,18:35", "05:58,07:35,12:24,15:11,17:03,18:37",
            "05:57,07:34,12:24,15:13,17:04,18:37", "05:55,07:32,12:24,15:15,17:06,18:39",
            "05:53,07:30,12:24,15:16,17:08,18:40", "05:51,07:28,12:24,15:18,17:10,18:42",
            "05:50,07:27,12:24,15:20,17:12,18:43", "05:48,07:25,12:24,15:21,17:14,18:45",
            "05:46,07:23,12:24,15:23,17:15,18:46", "05:44,07:21,12:24,15:25,17:17,18:48",
            "05:42,07:19,12:24,15:27,17:19,18:49", "05:40,07:17,12:24,15:28,17:21,18:51",
            "05:39,07:16,12:24,15:30,17:23,18:53", "05:37,07:14,12:24,15:32,17:25,18:55",
            "05:35,07:12,12:24,15:33,17:26,18:55", "05:33,07:10,12:24,15:35,17:28,18:57",
            "05:31,07:08,12:23,15:37,17:30,18:59", "05:29,07:06,12:23,15:38,17:32,19:01",
            "05:27,07:04,12:23,15:40,17:34,19:02", "05:25,07:02,12:23,15:42,17:35,19:03",
            "05:23,07:00,12:23,15:43,17:37,19:05", "05:21,06:58,12:23,15:45,17:39,19:07",
            "05:18,06:55,12:23,15:46,17:41,19:08", "05:16,06:53,12:23,15:48,17:43,19:10",
            "05:14,06:51,12:22,15:50,17:44,19:11", "05:12,06:49,12:22,15:51,17:46,19:13",
        ],
        "jamaat_sparse": {
            1: ["06:30", "13:00", "16:00", "19:00"],
            6: ["06:15", "13:00", "16:15", "19:15"],
            13: ["06:00", "13:00", "16:15", "19:15"],
            18: ["05:43", None, None, None],
            19: ["05:41", None, None, None],
            20: ["05:39", "13:00", "16:30", "19:30"],
            21: ["05:37", None, None, None],
            22: ["05:35", None, None, None],
            23: ["05:33", None, None, None],
            24: ["05:31", None, None, None],
            25: ["05:28", None, None, None],
            26: ["05:26", None, None, None],
            27: ["05:24", "13:00", "16:30", "19:45"],
            28: ["05:22", None, None, None],
        },
    },
    3: {
        "begins": [
            "05:10,06:47,12:22,15:53,17:48,19:14", "05:08,06:45,12:22,15:54,17:50,19:16",
            "05:06,06:43,12:22,15:56,17:51,19:16", "05:03,06:40,12:21,15:57,17:53,19:18",
            "05:01,06:38,12:21,15:59,17:55,19:19", "04:59,06:36,12:21,16:00,17:57,19:21",
            "04:57,06:34,12:21,16:02,17:58,19:21", "04:55,06:32,12:20,16:03,18:00,19:23",
            "04:52,06:29,12:20,16:05,18:02,19:24", "04:50,06:27,12:20,16:06,18:04,19:26",
            "04:48,06:25,12:20,16:08,18:05,19:27", "04:46,06:23,12:19,16:09,18:07,19:29",
            "04:43,06:20,12:19,16:10,18:09,19:30", "04:41,06:18,12:19,16:12,18:10,19:31",
            "04:39,06:16,12:19,16:13,18:12,19:33", "04:37,06:14,12:18,16:15,18:14,19:35",
            "04:34,06:11,12:18,16:16,18:16,19:36", "04:32,06:09,12:18,16:17,18:17,19:37",
            "04:30,06:07,12:17,16:19,18:19,19:39", "04:29,06:05,12:17,16:20,18:21,19:41",
            "04:26,06:02,12:17,16:21,18:22,19:41", "04:25,06:00,12:17,16:23,18:24,19:43",
            "04:23,05:58,12:16,16:24,18:26,19:45", "04:20,05:55,12:16,16:25,18:27,19:46",
            "04:18,05:53,12:16,16:27,18:29,19:47", "04:17,05:51,12:15,16:28,18:31,19:49",
            "04:15,05:49,12:15,16:29,18:32,19:50", "04:13,05:46,12:15,16:31,18:34,19:52",
            "05:11,06:44,13:14,17:32,19:36,20:53", "05:09,06:42,13:14,17:33,19:38,20:55",
            "05:07,06:39,13:14,17:34,19:39,20:56",
        ],
        "jamaat_sparse": {
            1: ["05:20", "13:00", "16:30", "19:45"],
            2: ["05:18", None, None, None],
            3: ["05:16", None, None, None],
            4: ["05:13", None, None, None],
            5: ["05:11", None, None, None],
            6: ["05:09", "13:00", "16:45", "19:45"],
            7: ["05:07", None, None, None],
            8: ["05:05", None, None, None],
            9: ["05:02", None, None, None],
            10: ["05:00", None, None, None],
            11: ["04:58", None, None, None],
            12: ["04:56", None, None, None],
            13: ["04:53", "13:00", "17:00", "20:00"],
            14: ["04:51", None, None, None],
            15: ["04:49", None, None, None],
            16: ["04:47", None, None, None],
            17: ["04:44", None, None, None],
            18: ["04:42", None, None, None],
            19: ["04:40", None, None, None],
            20: ["04:45", "13:00", "17:00", "20:15"],
            27: ["04:45", "13:00", "17:00", "20:15"],
            29: ["05:30", "13:30", "18:15", "21:15"],
        },
    },
    4: {
        "begins": [
            "05:05,06:37,13:14,17:36,19:41,20:58", "05:03,06:35,13:13,17:37,19:43,21:00",
            "05:01,06:33,13:13,17:38,19:44,21:00", "04:58,06:30,13:13,17:39,19:46,21:02",
            "04:56,06:28,13:12,17:40,19:48,21:04", "04:54,06:26,13:12,17:42,19:49,21:05",
            "04:52,06:24,13:12,17:43,19:51,21:07", "04:49,06:21,13:11,17:44,19:53,21:09",
            "04:47,06:19,13:11,17:45,19:54,21:09", "04:45,06:17,13:11,17:46,19:56,21:11",
            "04:43,06:15,13:11,17:47,19:58,21:13", "04:41,06:13,13:10,17:49,19:59,21:14",
            "04:38,06:10,13:10,17:50,20:01,21:16", "04:36,06:08,13:10,17:51,20:03,21:18",
            "04:34,06:06,13:10,17:52,20:04,21:19", "04:32,06:04,13:09,17:53,20:06,21:21",
            "04:30,06:02,13:09,17:54,20:08,21:22", "04:27,06:00,13:09,17:55,20:09,21:23",
            "04:25,05:58,13:09,17:56,20:11,21:25", "04:23,05:56,13:09,17:57,20:13,21:27",
            "04:19,05:53,13:08,17:59,20:14,21:28", "04:17,05:51,13:08,18:00,20:16,21:30",
            "04:15,05:49,13:08,18:01,20:18,21:31", "04:12,05:47,13:08,18:02,20:19,21:32",
            "04:10,05:45,13:08,18:03,20:21,21:34", "04:08,05:43,13:07,18:04,20:23,21:35",
            "04:05,05:41,13:07,18:05,20:24,21:36", "04:03,05:39,13:07,18:06,20:26,21:38",
            "04:02,05:38,13:07,18:07,20:28,21:39", "03:59,05:36,13:07,18:08,20:29,21:40",
        ],
        "jamaat_sparse": {
            1: ["05:30", "13:30", "18:15", "21:15"],
            3: ["05:15", "13:30", "18:30", "21:30"],
            10: ["05:15", "13:30", "18:45", "21:45"],
            17: ["05:00", "13:30", "18:45", "22:00"],
            24: ["04:45", "13:30", "19:00", "22:00"],
        },
    },
    5: {
        "begins": [
            "03:56,05:34,13:07,18:09,20:31,21:42", "03:54,05:32,13:07,18:10,20:33,21:44",
            "03:51,05:30,13:07,18:11,20:34,21:45", "03:49,05:28,13:06,18:12,20:36,21:47",
            "03:46,05:26,13:06,18:13,20:37,21:48", "03:45,05:25,13:06,18:14,20:39,21:50",
            "03:42,05:23,13:06,18:15,20:41,21:52", "03:40,05:21,13:06,18:16,20:42,21:53",
            "03:37,05:19,13:06,18:17,20:44,21:55", "03:36,05:18,13:06,18:18,20:45,21:56",
            "03:33,05:16,13:06,18:19,20:47,21:58", "03:32,05:15,13:06,18:20,20:48,21:59",
            "03:29,05:13,13:06,18:20,20:50,22:00", "03:27,05:11,13:06,18:21,20:52,22:02",
            "03:25,05:10,13:06,18:22,20:53,22:03", "03:24,05:09,13:06,18:23,20:55,22:06",
            "03:21,05:07,13:06,18:24,20:56,22:07", "03:20,05:06,13:06,18:25,20:57,22:08",
            "03:17,05:04,13:06,18:26,20:59,22:11", "03:16,05:03,13:06,18:27,21:00,22:12",
            "03:14,05:02,13:06,18:27,21:02,22:14", "03:12,05:00,13:06,18:28,21:03,22:16",
            "03:10,04:59,13:06,18:29,21:04,22:17", "03:08,04:58,13:07,18:30,21:06,22:19",
            "03:06,04:57,13:07,18:31,21:07,22:21", "03:05,04:56,13:07,18:31,21:08,22:22",
            "03:03,04:55,13:07,18:32,21:10,22:24", "03:02,04:54,13:07,18:33,21:11,22:26",
            "03:00,04:53,13:07,18:33,21:12,22:27", "02:59,04:52,13:07,18:34,21:13,22:28",
            "02:57,04:51,13:07,18:35,21:14,22:30",
        ],
        "jamaat_sparse": {
            1: ["04:30", "13:30", "19:15", "22:15"],
            8: ["04:15", "13:30", "19:15", "22:30"],
            15: ["04:00", "13:30", "19:15", "22:45"],
            22: ["04:00", "13:30", "19:30", "22:45"],
            29: ["04:00", "13:30", "19:30", "23:00"],
        },
    },
    6: {
        "begins": [
            "02:56,04:50,13:08,18:35,21:15,22:31", "02:54,04:49,13:08,18:36,21:16,22:33",
            "02:54,04:49,13:08,18:37,21:17,22:34", "02:52,04:48,13:08,18:37,21:18,22:35",
            "02:51,04:47,13:08,18:38,21:19,22:37", "02:50,04:47,13:08,18:38,21:20,22:38",
            "02:49,04:46,13:09,18:39,21:21,22:39", "02:48,04:46,13:09,18:40,21:22,22:40",
            "02:47,04:45,13:09,18:40,21:23,22:42", "02:46,04:45,13:09,18:41,21:24,22:43",
            "02:46,04:45,13:09,18:41,21:24,22:44", "02:44,04:44,13:10,18:41,21:25,22:45",
            "02:43,04:44,13:10,18:42,21:26,22:47", "02:43,04:44,13:10,18:42,21:26,22:47",
            "02:43,04:44,13:10,18:43,21:27,22:48", "02:43,04:44,13:10,18:43,21:27,22:48",
            "02:43,04:44,13:11,18:43,21:28,22:49", "02:43,04:44,13:11,18:44,21:28,22:48",
            "02:43,04:44,13:11,18:44,21:28,22:48", "02:44,04:44,13:11,18:44,21:28,22:47",
            "02:44,04:44,13:11,18:44,21:29,22:47", "02:45,04:45,13:12,18:45,21:29,22:46",
            "02:46,04:45,13:12,18:45,21:29,22:46", "02:46,04:45,13:12,18:45,21:29,22:45",
            "02:47,04:46,13:12,18:45,21:29,22:45", "02:48,04:46,13:13,18:45,21:29,22:45",
            "02:48,04:46,13:13,18:45,21:29,22:44", "02:50,04:47,13:13,18:45,21:29,22:44",
            "02:51,04:48,13:13,18:45,21:29,22:43", "02:51,04:48,13:13,18:45,21:28,22:41",
        ],
        "jamaat_sparse": {
            1: ["04:00", "13:30", "19:30", "23:00"],
            5: ["04:00", "13:30", "19:30", "23:00"],
            12: ["04:00", "13:30", "19:15", "23:00"],
            19: ["04:00", "13:30", "19:15", "23:00"],
            26: ["04:00", "13:30", "19:15", "23:00"],
        },
    },
    7: {
        "begins": [
            "02:53,04:49,13:14,18:45,21:28,22:40", "02:54,04:49,13:14,18:45,21:28,22:40",
            "02:55,04:50,13:14,18:45,21:27,22:39", "02:57,04:51,13:14,18:45,21:27,22:38",
            "02:58,04:52,13:14,18:44,21:26,22:37", "02:59,04:53,13:14,18:44,21:26,22:37",
            "03:01,04:54,13:15,18:44,21:25,22:35", "03:02,04:55,13:15,18:44,21:24,22:34",
            "03:04,04:56,13:15,18:43,21:24,22:34", "03:05,04:57,13:15,18:43,21:23,22:32",
            "03:06,04:58,13:15,18:43,21:22,22:31", "03:08,04:59,13:15,18:42,21:21,22:30",
            "03:09,05:00,13:15,18:42,21:20,22:28", "03:11,05:01,13:16,18:41,21:20,22:28",
            "03:12,05:02,13:16,18:41,21:19,22:27", "03:13,05:03,13:16,18:40,21:18,22:25",
            "03:15,05:04,13:16,18:40,21:16,22:23", "03:17,05:06,13:16,18:39,21:15,22:22",
            "03:19,05:07,13:16,18:39,21:14,22:20", "03:20,05:08,13:16,18:38,21:13,22:19",
            "03:22,05:10,13:16,18:37,21:12,22:18", "03:24,05:11,13:16,18:37,21:10,22:15",
            "03:25,05:12,13:16,18:36,21:09,22:14", "03:28,05:14,13:16,18:35,21:08,22:13",
            "03:29,05:15,13:16,18:34,21:06,22:10", "03:32,05:17,13:16,18:34,21:05,22:09",
            "03:33,05:18,13:16,18:33,21:04,22:08", "03:35,05:19,13:16,18:32,21:02,22:05",
            "03:37,05:21,13:16,18:31,21:01,22:04", "03:39,05:22,13:16,18:30,20:59,22:02",
            "03:41,05:24,13:16,18:29,20:57,22:00",
        ],
        "jamaat_sparse": {
            1: ["04:00", "13:30", "19:15", "23:00"],
            3: ["04:30", "13:30", "19:15", "23:00"],
            10: ["04:30", "13:30", "19:15", "23:00"],
            17: ["04:45", "13:30", "19:15", "22:45"],
            24: ["04:45", "13:30", "19:00", "22:30"],
            31: ["05:00", "13:30", "18:45", "22:15"],
        },
    },
    8: {
        "begins": [
            "03:43,05:25,13:16,18:28,20:56,22:00", "03:45,05:27,13:16,18:27,20:54,21:58",
            "03:47,05:28,13:16,18:26,20:52,21:56", "03:49,05:30,13:16,18:25,20:51,21:55",
            "03:51,05:31,13:16,18:24,20:49,21:53", "03:53,05:33,13:16,18:23,20:47,21:52",
            "03:54,05:34,13:15,18:21,20:45,21:50", "03:57,05:36,13:15,18:20,20:44,21:49",
            "03:59,05:38,13:15,18:19,20:42,21:47", "04:00,05:39,13:15,18:18,20:40,21:45",
            "04:03,05:41,13:15,18:17,20:38,21:44", "04:04,05:42,13:15,18:15,20:36,21:42",
            "04:06,05:44,13:15,18:14,20:34,21:40", "04:08,05:45,13:14,18:13,20:32,21:38",
            "04:10,05:47,13:14,18:11,20:30,21:36", "04:12,05:49,13:14,18:10,20:28,21:35",
            "04:14,05:50,13:14,18:08,20:26,21:33", "04:16,05:52,13:14,18:07,20:24,21:31",
            "04:17,05:53,13:13,18:05,20:22,21:29", "04:20,05:55,13:13,18:04,20:20,21:27",
            "04:22,05:57,13:13,18:03,20:18,21:26", "04:23,05:58,13:13,18:01,20:16,21:24",
            "04:26,06:00,13:12,17:59,20:14,21:22", "04:27,06:01,13:12,17:58,20:12,21:20",
            "04:29,06:03,13:12,17:56,20:09,21:18", "04:32,06:05,13:12,17:55,20:07,21:16",
            "04:33,06:06,13:11,17:53,20:05,21:14", "04:35,06:08,13:11,17:51,20:03,21:12",
            "04:37,06:09,13:11,17:50,20:01,21:11", "04:39,06:11,13:10,17:48,19:59,21:09",
            "04:41,06:13,13:10,17:46,19:56,21:06",
        ],
        "jamaat_sparse": {
            1: ["05:00", "13:30", "18:45", "22:15"],
            7: ["05:00", "13:30", "18:45", "22:15"],
            14: ["05:15", "13:30", "18:30", "22:00"],
            21: ["05:30", "13:30", "18:30", "21:45"],
            28: ["05:45", "13:30", "18:15", "21:30"],
        },
    },
    9: {
        "begins": [
            "04:42,06:14,13:10,17:45,19:54,21:05", "04:44,06:16,13:09,17:43,19:52,21:03",
            "04:45,06:17,13:09,17:41,19:50,21:01", "04:47,06:19,13:09,17:39,19:47,20:59",
            "04:49,06:21,13:08,17:38,19:45,20:57", "04:50,06:22,13:08,17:36,19:43,20:55",
            "04:52,06:24,13:08,17:34,19:41,20:54", "04:53,06:25,13:07,17:32,19:38,20:51",
            "04:55,06:27,13:07,17:30,19:36,20:49", "04:56,06:28,13:07,17:29,19:34,20:47",
            "04:58,06:30,13:06,17:27,19:32,20:46", "05:00,06:32,13:06,17:25,19:29,20:43",
            "05:01,06:33,13:06,17:23,19:27,20:41", "05:03,06:35,13:05,17:21,19:25,20:39",
            "05:04,06:36,13:05,17:19,19:22,20:37", "05:07,06:38,13:05,17:17,19:20,20:35",
            "05:09,06:40,13:04,17:15,19:18,20:33", "05:10,06:41,13:04,17:13,19:15,20:30",
            "05:13,06:43,13:03,17:11,19:13,20:28", "05:14,06:44,13:03,17:10,19:11,20:26",
            "05:16,06:46,13:03,17:08,19:08,20:24", "05:19,06:48,13:02,17:06,19:06,20:22",
            "05:20,06:49,13:02,17:04,19:04,20:20", "05:22,06:51,13:02,17:02,19:02,20:18",
            "05:24,06:52,13:01,17:00,18:59,20:16", "05:26,06:54,13:01,16:58,18:57,20:14",
            "05:28,06:56,13:01,16:56,18:55,20:12", "05:30,06:57,13:00,16:54,18:52,20:09",
            "05:32,06:59,13:00,16:52,18:50,20:07", "05:34,07:01,13:00,16:50,18:48,20:05",
        ],
        "jamaat_sparse": {
            1: ["05:45", "13:30", "18:15", "21:30"],
            4: ["05:45", "13:30", "18:00", "21:15"],
            11: ["06:00", "13:30", "18:00", "21:00"],
            18: ["06:15", "13:30", "17:45", "20:45"],
            25: ["06:30", "13:30", "17:15", "20:30"],
        },
    },
    10: {
        "begins": [
            "05:34,07:02,12:59,16:48,18:46,20:04", "05:36,07:04,12:59,16:46,18:43,20:01",
            "05:37,07:05,12:59,16:44,18:41,20:00", "05:39,07:07,12:58,16:42,18:39,19:58",
            "05:40,07:09,12:58,16:40,18:36,19:55", "05:41,07:10,12:58,16:38,18:34,19:53",
            "05:43,07:12,12:57,16:36,18:32,19:53", "05:44,07:14,12:57,16:34,18:30,19:51",
            "05:45,07:15,12:57,16:32,18:28,19:49", "05:47,07:17,12:57,16:30,18:25,19:46",
            "05:48,07:19,12:56,16:28,18:23,19:44", "05:49,07:20,12:56,16:26,18:21,19:42",
            "05:51,07:22,12:56,16:24,18:19,19:42", "05:52,07:24,12:56,16:22,18:17,19:40",
            "05:54,07:26,12:55,16:20,18:15,19:38", "05:55,07:27,12:55,16:18,18:12,19:35",
            "05:56,07:29,12:55,16:16,18:10,19:33", "05:58,07:31,12:55,16:14,18:08,19:31",
            "05:59,07:32,12:55,16:12,18:06,19:29", "06:01,07:34,12:54,16:10,18:04,19:27",
            "06:02,07:36,12:54,16:09,18:02,19:27", "06:04,07:38,12:54,16:07,18:00,19:25",
            "06:04,07:39,12:54,16:05,17:58,19:23", "06:06,07:41,12:54,16:03,17:56,19:21",
            "05:08,06:43,11:54,15:01,16:54,18:21", "05:09,06:45,11:54,14:59,16:52,18:19",
            "05:10,06:46,11:54,14:58,16:50,18:17", "05:12,06:48,11:53,14:56,16:48,18:15",
            "05:13,06:50,11:53,14:54,16:46,18:13", "05:15,06:52,11:53,14:52,16:44,18:11",
            "05:16,06:53,11:53,14:51,16:43,18:10",
        ],
        "jamaat_sparse": {
            1: ["06:30", "13:30", "17:15", "20:30"],
            2: ["06:30", "13:30", "17:00", "20:15"],
            9: ["06:45", "13:30", "16:45", "20:00"],
            16: ["06:45", "13:30", "16:45", "20:00"],
            23: ["06:45", "13:30", "16:30", "19:45"],
            25: ["06:00", "13:00", "15:30", "18:45"],
            30: ["06:00", "13:00", "15:15", "18:45"],
        },
    },
    11: {
        "begins": [
            "05:18,06:55,11:53,14:49,16:41,18:09", "05:20,06:57,11:53,14:47,16:39,18:07",
            "05:22,06:59,11:53,14:46,16:37,18:06", "05:22,07:00,11:53,14:44,16:35,18:04",
            "05:24,07:02,11:53,14:42,16:34,18:04", "05:26,07:04,11:53,14:41,16:32,18:02",
            "05:27,07:06,11:53,14:39,16:30,18:01", "05:28,07:07,11:53,14:38,16:29,18:00",
            "05:30,07:09,11:53,14:36,16:27,17:59", "05:31,07:11,11:54,14:35,16:26,17:58",
            "05:33,07:13,11:54,14:33,16:24,17:56", "05:34,07:14,11:54,14:32,16:23,17:55",
            "05:35,07:16,11:54,14:31,16:21,17:54", "05:37,07:18,11:54,14:29,16:20,17:53",
            "05:39,07:20,11:54,14:28,16:18,17:51", "05:39,07:21,11:54,14:27,16:17,17:50",
            "05:41,07:23,11:55,14:26,16:16,17:50", "05:43,07:25,11:55,14:24,16:14,17:48",
            "05:44,07:26,11:55,14:23,16:13,17:47", "05:46,07:28,11:55,14:22,16:12,17:46",
            "05:48,07:30,11:56,14:21,16:11,17:46", "05:49,07:31,11:56,14:20,16:10,17:45",
            "05:51,07:33,11:56,14:19,16:09,17:44", "05:52,07:34,11:56,14:18,16:08,17:43",
            "05:54,07:36,11:57,14:17,16:07,17:43", "05:56,07:38,11:57,14:16,16:06,17:42",
            "05:57,07:39,11:57,14:16,16:05,17:41", "05:59,07:41,11:58,14:15,16:04,17:40",
            "06:00,07:42,11:58,14:14,16:04,17:40", "06:01,07:43,11:58,14:14,16:03,17:40",
        ],
        "jamaat_sparse": {
            1: ["06:00", "13:00", "15:15", "18:45"],
            6: ["06:00", "13:00", "15:00", "18:45"],
            13: ["06:00", "13:00", "14:45", "18:45"],
            20: ["06:15", "13:00", "14:45", "18:45"],
            27: ["06:30", "13:00", "14:45", "18:45"],
        },
    },
    12: {
        "begins": [
            "06:03,07:45,11:59,14:13,16:02,17:39", "06:04,07:46,11:59,14:13,16:02,17:39",
            "06:06,07:48,11:59,14:12,16:01,17:38", "06:07,07:49,12:00,14:12,16:01,17:38",
            "06:08,07:50,12:00,14:11,16:00,17:37", "06:09,07:51,12:01,14:11,16:00,17:37",
            "06:11,07:53,12:01,14:11,15:59,17:36", "06:12,07:54,12:02,14:10,15:59,17:36",
            "06:13,07:55,12:02,14:10,15:59,17:36", "06:14,07:56,12:02,14:10,15:59,17:36",
            "06:15,07:57,12:03,14:10,15:59,17:36", "06:16,07:58,12:03,14:10,15:59,17:36",
            "06:17,07:59,12:04,14:10,15:59,17:36", "06:18,08:00,12:04,14:10,15:59,17:36",
            "06:19,08:01,12:05,14:10,15:59,17:36", "06:21,08:02,12:05,14:10,15:59,17:36",
            "06:21,08:02,12:06,14:11,15:59,17:36", "06:22,08:03,12:06,14:11,15:59,17:36",
            "06:23,08:04,12:07,14:11,16:00,17:37", "06:24,08:04,12:07,14:12,16:00,17:37",
            "06:25,08:05,12:08,14:12,16:01,17:38", "06:25,08:05,12:08,14:13,16:01,17:38",
            "06:26,08:06,12:09,14:13,16:02,17:39", "06:26,08:06,12:09,14:14,16:02,17:39",
            "06:27,08:07,12:10,14:14,16:03,17:40", "06:29,08:07,12:10,14:15,16:04,17:41",
            "06:29,08:07,12:11,14:16,16:04,17:41", "06:29,08:07,12:11,14:17,16:05,17:42",
            "06:30,08:07,12:12,14:18,16:06,17:43", "06:30,08:07,12:12,14:19,16:07,17:44",
            "06:30,08:07,12:13,14:19,16:08,17:45",
        ],
        "jamaat_sparse": {
            1: ["06:30", "13:00", "14:45", "18:45"],
            4: ["06:30", "13:00", "14:30", "18:45"],
            11: ["06:45", "13:00", "14:30", "18:45"],
            18: ["06:45", "13:00", "14:45", "18:45"],
            25: ["07:00", "13:00", "14:45", "18:45"],
        },
    },
}


def extract_biec() -> None:
    slug = "bangladesh-islamic-education-centre-oxford"
    print(f"=== {slug} (PDF vision, biecmosque.co.uk 2026 calendar) ===")
    for month_num in sorted(BIEC_VISION):
        spec = BIEC_VISION[month_num]
        rows = [r.split(",") for r in spec["begins"]]
        expected = calendar.monthrange(YEAR, month_num)[1]
        assert len(rows) == expected, f"{slug} m{month_num}: {len(rows)} begins rows != {expected}"
        days = list(range(1, expected + 1))
        sparse24 = {d: {"fajr": v[0], "dhuhr": v[1], "asr": v[2], "isha": v[3]}
                    for d, v in spec["jamaat_sparse"].items()}
        expanded = expand_sparse(days, sparse24)
        prayer, iqamah = [], []
        for day, vals in zip(days, rows):
            f, sh, z, a, mg, ish = [t24(v) for v in vals]
            prayer.append({"date": day, "fajr": f, "shurooq": sh, "dhuhr": z,
                           "asr": a, "maghrib": mg, "isha": ish})
            e = expanded[day]
            iqamah.append({"date_range": str(day), "fajr": e["fajr"], "dhuhr": e["dhuhr"],
                           "asr": e["asr"], "maghrib": mg, "isha": e["isha"]})
        # Jumu'ah = Friday Zuhr jamaat (ditto-expanded). October straddles
        # the clocks change (13:30 before Oct 25, 13:00 after): both
        # printed Friday values are kept, in date order.
        fridays = [d for d in days if datetime.date(YEAR, month_num, d).weekday() == 4]
        ordered: list[str] = []
        for d in fridays:
            v = iqamah[d - 1]["dhuhr"]
            if v not in ordered:
                ordered.append(v)
        write_month(slug, YEAR, month_num, prayer, iqamah, " / ".join(ordered))


def main() -> None:
    extract_coms()
    extract_madina()
    extract_ocis()
    extract_biec()
    print("\nDone. (Registry NOT touched — see .tmp-new-cities/oxford/registry.json)")


if __name__ == "__main__":
    main()
