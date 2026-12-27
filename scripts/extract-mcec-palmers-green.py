#!/usr/bin/env python3
"""Extract Palmers Green Mosque (MCEC) 2026 prayer times.

Source: WordPress Daily Prayer Time plugin monthly AJAX
  https://mcec.org.uk/wp-admin/admin-ajax.php?action=get_monthly_timetable&month={1..12}
Cross-verified against the mosque's published annual timetable PDF
  https://mcec.org.uk/wp-content/uploads/2026/07/MCEC-2026-Calendar.pdf
(vision-read page by page; 48 sample rows / 480 values matched the feed
after the Dhuhr fix below).

Plugin trap: where Zuhr begins is 11:xx (25 Oct-12 Dec), the feed emits
23:xx (11:49 -> 23:49, 11:55 -> 23:55). The PDF shows 11:xx, so Dhuhr
adhan 23:xx is rewritten to 11:xx. No other conversion is applied; the
feed already returns 24h times.

Friday rows carry `jummah` = that Friday's Zuhr Jama'ah (the published
Jumu'ah prayer time). October is mixed (BST Fridays 13:30, Fri 30 Oct
13:00 after clocks go back), so the per-row field matters there; the
top-level `jummah_iqamah` is the first Friday's value.

Writes public/data/mosques/gb/london/palmers-green-mosque/{month}.json
(2026 is the yearless year; see public/data/timetable-coverage.json).
"""
import calendar
import html as htmllib
import json
import re
import urllib.parse
import urllib.request
from pathlib import Path

BASE = "https://mcec.org.uk/wp-admin/admin-ajax.php"
OUT_DIR = Path("public/data/mosques/gb/london/palmers-green-mosque")
YEAR = 2026
MONTHS = [
    ("JANUARY", "january"), ("FEBRUARY", "february"), ("MARCH", "march"),
    ("APRIL", "april"), ("MAY", "may"), ("JUNE", "june"),
    ("JULY", "july"), ("AUGUST", "august"), ("SEPTEMBER", "september"),
    ("OCTOBER", "october"), ("NOVEMBER", "november"), ("DECEMBER", "december"),
]


def fetch_month(month: int) -> str:
    url = BASE + "?" + urllib.parse.urlencode(
        {"action": "get_monthly_timetable", "month": str(month)})
    req = urllib.request.Request(
        url, headers={"User-Agent": "Mozilla/5.0",
                      "Referer": "https://mcec.org.uk/prayers",
                      "X-Requested-With": "XMLHttpRequest"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        return resp.read().decode("utf-8", errors="ignore")


def strip_cell(raw: str) -> str:
    text = re.sub(r"<[^>]+>", " ", raw)
    return re.sub(r"\s+", " ", htmllib.unescape(text)).strip()


def parse_time(raw: str) -> str:
    text = raw.strip()
    m = re.match(r"^(\d{1,2}):(\d{2})$", text)
    if m:
        return f"{int(m.group(1)):02d}:{m.group(2)}"
    m = re.match(r"^(\d{1,2}):(\d{2})\s*([AaPp][Mm])$", text)
    if m:
        hour = int(m.group(1))
        if m.group(3).lower() == "pm" and hour != 12:
            hour += 12
        if m.group(3).lower() == "am" and hour == 12:
            hour = 0
        return f"{hour:02d}:{m.group(2)}"
    raise ValueError(f"unparseable time: {raw!r}")


def fix_dhuhr(value: str) -> str:
    # Plugin emits 23:xx for an 11:xx Zuhr (see docstring / PDF).
    if value.startswith("23:"):
        return "11:" + value[3:]
    return value


def parse_month(body: str, month: int) -> list[dict]:
    rows = []
    for trm in re.finditer(r"<tr[^>]*>(.*?)</tr>", body, re.S | re.I):
        tds = [strip_cell(x) for x in
               re.findall(r"<td[^>]*>(.*?)</td>", trm.group(1), re.S | re.I)]
        if len(tds) < 13:
            continue
        dm = re.match(r"(\d{1,2})\s", tds[0])
        if not dm:
            continue
        day = int(dm.group(1))
        weekday_name = calendar.day_name[
            calendar.weekday(YEAR, month, day)].lower()
        assert tds[1].lower() == weekday_name, (
            f"month {month} day {day}: weekday {tds[1]!r} != {weekday_name}")
        rows.append({
            "date": day,
            "weekday": tds[1],
            "fajr": parse_time(tds[2]), "fajr_iq": parse_time(tds[3]),
            "shurooq": parse_time(tds[4]),
            "dhuhr": fix_dhuhr(parse_time(tds[5])),
            "dhuhr_iq": parse_time(tds[6]),
            "asr": parse_time(tds[7]), "asr_iq": parse_time(tds[8]),
            "maghrib": parse_time(tds[9]),
            "maghrib_iq": parse_time(tds[10]),
            "isha": parse_time(tds[11]), "isha_iq": parse_time(tds[12]),
        })
    rows.sort(key=lambda r: r["date"])
    expected = calendar.monthrange(YEAR, month)[1]
    assert len(rows) == expected, f"month {month}: {len(rows)} rows, want {expected}"
    assert [r["date"] for r in rows] == list(range(1, expected + 1))
    for r in rows:
        assert "10:00" <= r["dhuhr"] <= "15:00", f"month {month} day {r['date']}: dhuhr {r['dhuhr']}"
        order = [r["fajr"], r["shurooq"], r["dhuhr"], r["asr"], r["maghrib"], r["isha"]]
        assert order == sorted(order), f"month {month} day {r['date']}: adhan order {order}"
        assert r["maghrib_iq"] == r["maghrib"], (
            f"month {month} day {r['date']}: maghrib iq {r['maghrib_iq']} != adhan {r['maghrib']}")
    return rows


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for idx, (month_name, month_file) in enumerate(MONTHS, start=1):
        rows = parse_month(fetch_month(idx), idx)
        prayer_times = [{
            "date": r["date"], "fajr": r["fajr"], "shurooq": r["shurooq"],
            "dhuhr": r["dhuhr"], "asr": r["asr"], "maghrib": r["maghrib"],
            "isha": r["isha"],
        } for r in rows]
        iqamah_times = []
        for r in rows:
            entry = {
                "date_range": str(r["date"]), "fajr": r["fajr_iq"],
                "dhuhr": r["dhuhr_iq"], "asr": r["asr_iq"],
                "maghrib": r["maghrib_iq"], "isha": r["isha_iq"],
            }
            if r["weekday"].lower() == "friday":
                entry["jummah"] = r["dhuhr_iq"]
            iqamah_times.append(entry)
        first_friday = next(r for r in rows if r["weekday"].lower() == "friday")
        payload = {
            "month": month_name,
            "prayer_times": prayer_times,
            "iqamah_times": iqamah_times,
            "jummah_iqamah": first_friday["dhuhr_iq"],
        }
        out_path = OUT_DIR / f"{month_file}.json"
        out_path.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
        print(f"wrote {out_path} ({len(rows)} days, jummah {payload['jummah_iqamah']})")


if __name__ == "__main__":
    main()
