#!/usr/bin/env python3
"""Extract Colchester & Norwich mosque prayer times (2026) from official web sources.

Sources (all HTTP, no computed times, no PDF/OCR):
  * Colchester Central Mosque — WordPress DPT `get_monthly_timetable` (explicit
    2026 calendars; cross-checked against the mosque's Mawaqit embed + homepage).
    https://colchestermosque.co.uk/wp-admin/admin-ajax.php?action=get_monthly_timetable&month={M}
  * Ihsan Mosque, Norwich — same DPT endpoint (Dec 29 verified against homepage).
    https://ihsanmosque.com/wp-admin/admin-ajax.php?action=get_monthly_timetable&month={M}
  * Norwich Central Mosque — same DPT endpoint, Apr-Dec only. Jan-Mar are the
    plugin's +3-minute auto-calculated fallback (no uploaded sheet: e.g. Jan 1
    Fajr begins 05:59 vs the mosque's own late-Dec plateau 06:26, uniform +3min
    iqamah on every prayer), so those months are deliberately NOT published.
    Dec 29 verified byte-for-byte against the homepage daily table.
    https://norwich-central-mosque.co.uk/wp-admin/admin-ajax.php?action=get_monthly_timetable&month={M}
  * Rose Lane Masjid, Norwich — My-Masjid timing-screen API embedded on the
    mosque homepage (iframe time.my-masjid.com/timingscreen/<guid>).
    https://time.my-masjid.com/api/TimingsInfoScreen/GetMasjidMultipleTimings?GuidId=<guid>
    The API returns a 366-entry year template (incl. Feb 29); Feb 29 is dropped
    for 2026. Dec 29 verified against the mosque-website values republished by
    masjid.faith (Fajr 06:25/06:45, Zuhr 12:02/13:00, Asr iqamah 14:15,
    Maghrib 15:51, Isha 17:25/19:00).

DPT 14-column layout used here:
  [0]date [1]day [2]FajrBegins [3]FajrIqamah [4]Sunrise [5]DhuhrBegins
  [6]DhuhrIqamah [7]AsrBegins [8]Asr(other) [9]AsrIqamah [10]MaghribBegins
  [11]MaghribIqamah [12]IshaBegins [13]IshaIqamah
Header labels read Standard|Hanafi, but the VALUES are transposed (first Asr
column carries the later/Hanafi-begin value). Proven for Colchester against
its homepage daily table (Dec 29 Asr Begins 2:06pm == column 7) and for
Norwich Central (Dec 29 Asr Start 2:09 == column 7). So `asr` = column 7.

Year handling: the DPT endpoints ignore any `year` parameter and serve
explicitly dated 2026 calendars (asserted below from the date cells), so all
files are 2026 months at the mosque root — no 2027/ folder. The My-Masjid
template is yearless; it is written as 2026 (lastUpdatedAt + Dec-29 weekday
values match the mosque's current display).

Run: python3 scripts/extract-colchester-norwich.py
"""
from __future__ import annotations

import calendar
import html as htmlmod
import json
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT_BASE = ROOT / "public/data/mosques/gb"
YEAR = 2026
UA = {"User-Agent": "Mozilla/5.0 (compatible; sheffield-masjids/1.0)", "Accept": "*/*"}

MONTH_NAMES = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE",
               "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"]
MONTH_FILES = ["january", "february", "march", "april", "may", "june",
               "july", "august", "september", "october", "november", "december"]

# slug -> (citySlug, dpt base, published months, jummah dict month->value or "friday")
DPT_MOSQUES = [
    {
        "slug": "colchester-central-mosque",
        "city": "colchester",
        "base": "https://colchestermosque.co.uk/wp-admin/admin-ajax.php",
        "months": list(range(1, 13)),
        # Mosque site: Winter (GMT) 12:30 / 13:15, Summer (BST) 13:30 / 14:15.
        # March Fridays are all GMT (BST starts last Sun of Mar); October's
        # first four Fridays are BST, so October carries the summer pair.
        "jummah": {1: "12:30 / 13:15", 2: "12:30 / 13:15", 3: "12:30 / 13:15",
                   4: "13:30 / 14:15", 5: "13:30 / 14:15", 6: "13:30 / 14:15",
                   7: "13:30 / 14:15", 8: "13:30 / 14:15", 9: "13:30 / 14:15",
                   10: "13:30 / 14:15", 11: "12:30 / 13:15", 12: "12:30 / 13:15"},
    },
    {
        "slug": "ihsan-mosque-norwich",
        "city": "norwich",
        "base": "https://ihsanmosque.com/wp-admin/admin-ajax.php",
        "months": list(range(1, 13)),
        # No separate Jumu'ah sittings published; use Friday Dhuhr iqamah.
        "jummah": "friday",
    },
    {
        "slug": "norwich-central-mosque",
        "city": "norwich",
        "base": "https://norwich-central-mosque.co.uk/wp-admin/admin-ajax.php",
        # Jan-Mar: +3min auto-calc fallback (see module docstring). Excluded.
        "months": list(range(4, 13)),
        # Homepage (winter/GMT): 12:30 | 1:15. Mosque May timetable (summer/BST,
        # norwich-central-mosque.co.uk/mobile/): 1:30 PM | 2:20 PM.
        "jummah": {4: "13:30 / 14:20", 5: "13:30 / 14:20", 6: "13:30 / 14:20",
                   7: "13:30 / 14:20", 8: "13:30 / 14:20", 9: "13:30 / 14:20",
                   10: "13:30 / 14:20", 11: "12:30 / 13:15", 12: "12:30 / 13:15"},
    },
]

ROSE_LANE_GUID = "1329d675-5a7d-40fc-a0b0-c1c74bb5555d"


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
        if prayer == "dhuhr" and hour < 10:  # bare 1:00 = 13:00, bare 11:57 stays
            hour += 12
        elif prayer in {"asr", "maghrib", "isha"} and hour < 12:
            hour += 12
        elif prayer == "fajr" and hour == 12:
            hour = 0
    return f"{hour:02d}:{minute}"


def strip_tags(s: str) -> str:
    return htmlmod.unescape(re.sub(r"<[^>]+>", " ", s)).replace("\xa0", " ")


def parse_dpt_rows(body: str) -> list[list[str]]:
    rows = []
    for tr in re.findall(r"<tr[^>]*>(.*?)</tr>", body, re.S | re.I):
        cells = [re.sub(r"\s+", " ", strip_tags(c)).strip()
                 for c in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", tr, re.S | re.I)]
        if len(cells) >= 14:
            rows.append(cells)
    return rows


def day_number(cell0: str) -> int | None:
    m = re.match(r"(\d{1,2})\b", cell0)  # "1 January 2026 ..."
    if m:
        return int(m.group(1))
    m = re.search(r"(\d{1,2}),", cell0)  # "January 1, 2026 ..."
    return int(m.group(1)) if m else None


def to_min(hhmm: str) -> int:
    h, m = hhmm.split(":")
    return int(h) * 60 + int(m)


def validate_doc(slug: str, month_num: int, doc: dict) -> None:
    expected_days = calendar.monthrange(YEAR, month_num)[1]
    dates = [r["date"] for r in doc["prayer_times"]]
    assert dates == list(range(1, expected_days + 1)), \
        f"{slug} {MONTH_NAMES[month_num-1]}: dates not sequential 1..{expected_days}: {dates[:5]}...{dates[-3:]}"
    assert len(doc["iqamah_times"]) == len(dates), f"{slug} m{month_num}: iqamah count mismatch"
    assert [int(r["date_range"]) for r in doc["iqamah_times"]] == dates, \
        f"{slug} m{month_num}: iqamah date_range not per-day matching prayer dates"
    pat = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")
    for r in doc["prayer_times"]:
        for k in ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"):
            assert pat.match(r[k]), f"{slug} m{month_num} day {r['date']}: bad {k}={r[k]!r}"
        assert to_min(r["fajr"]) < to_min(r["shurooq"]) < to_min(r["dhuhr"]) < to_min(r["asr"]) < to_min(r["maghrib"]) < to_min(r["isha"]), \
            f"{slug} m{month_num} day {r['date']}: ordering broken {r}"
        assert 10 * 60 <= to_min(r["dhuhr"]) <= 15 * 60, f"{slug} m{month_num} day {r['date']}: dhuhr out of 10-15 {r['dhuhr']}"
    for r in doc["iqamah_times"]:
        for k in ("fajr", "dhuhr", "asr", "maghrib", "isha"):
            assert pat.match(r[k]), f"{slug} m{month_num} iq day {r['date_range']}: bad {k}={r[k]!r}"


def write_month(slug: str, city: str, month_num: int, prayer: list, iqamah: list, jummah: str) -> None:
    doc = {"month": MONTH_NAMES[month_num - 1], "prayer_times": prayer,
           "iqamah_times": iqamah, "jummah_iqamah": jummah}
    validate_doc(slug, month_num, doc)
    folder = OUT_BASE / city / slug
    folder.mkdir(parents=True, exist_ok=True)
    path = folder / f"{MONTH_FILES[month_num - 1]}.json"
    path.write_text(json.dumps(doc, indent=2) + "\n")
    print(f"  wrote {city}/{slug}/{MONTH_FILES[month_num-1]}.json "
          f"days={len(prayer)} jummah={jummah!r} sample={prayer[len(prayer)//2]}")


def extract_dpt(meta: dict) -> None:
    slug, city, base = meta["slug"], meta["city"], meta["base"]
    print(f"=== {slug} (DPT {base}) ===")
    for month_num in meta["months"]:
        body = fetch(f"{base}?action=get_monthly_timetable&month={month_num}")
        rows = parse_dpt_rows(body)
        assert rows, f"{slug} m{month_num}: no rows"
        # Year guard: every date cell must name 2026 (endpoint ignores ?year=).
        for r in rows:
            assert str(YEAR) in r[0], f"{slug} m{month_num}: date cell not {YEAR}: {r[0]!r}"
        # Fallback guard (Norwich Central Jan-Mar trap): a month whose mid-month
        # row has every iqamah exactly +3min after its adhan is plugin calc, not
        # an uploaded mosque timetable — refuse it.
        mid = rows[len(rows) // 2]
        offs = [to_min(normalize_time(mid[3], "fajr")) - to_min(normalize_time(mid[2], "fajr")),
                to_min(normalize_time(mid[6], "dhuhr")) - to_min(normalize_time(mid[5], "dhuhr")),
                to_min(normalize_time(mid[9], "asr")) - to_min(normalize_time(mid[7], "asr")),
                to_min(normalize_time(mid[11], "maghrib")) - to_min(normalize_time(mid[10], "maghrib")),
                to_min(normalize_time(mid[13], "isha")) - to_min(normalize_time(mid[12], "isha"))]
        assert offs != [3, 3, 3, 3, 3], \
            f"{slug} m{month_num}: uniform +3min iqamah = auto-calc fallback, refusing"
        prayer, iqamah = [], []
        friday_dhuhr_iq = ""
        for r in rows:
            day = day_number(r[0])
            assert day is not None, f"{slug} m{month_num}: bad date cell {r[0]!r}"
            prayer.append({
                "date": day,
                "fajr": normalize_time(r[2], "fajr"),
                "shurooq": normalize_time(r[4], "shurooq"),
                "dhuhr": normalize_time(r[5], "dhuhr"),
                "asr": normalize_time(r[7], "asr"),
                "maghrib": normalize_time(r[10], "maghrib"),
                "isha": normalize_time(r[12], "isha"),
            })
            iqamah.append({
                "date_range": str(day),
                "fajr": normalize_time(r[3], "fajr"),
                "dhuhr": normalize_time(r[6], "dhuhr"),
                "asr": normalize_time(r[9], "asr"),
                "maghrib": normalize_time(r[11], "maghrib"),
                "isha": normalize_time(r[13], "isha"),
            })
            if r[1].strip().lower().startswith("fri") and not friday_dhuhr_iq:
                friday_dhuhr_iq = iqamah[-1]["dhuhr"]
        jummah = friday_dhuhr_iq if meta["jummah"] == "friday" else meta["jummah"][month_num]
        assert jummah, f"{slug} m{month_num}: no jummah"
        write_month(slug, city, month_num, prayer, iqamah, jummah)


def crosscheck_colchester_mawaqit() -> None:
    """Compare written Colchester DPT files against the mosque's Mawaqit embed (adhan + iqama)."""
    url = ("https://mawaqit.net/en/m/colchester-jamiah-masjid-colchester-co1-2py-united-kingdom")
    html = fetch(url, referer="https://colchestermosque.co.uk/daily-salah/")
    idx = html.find("confData = ")
    assert idx >= 0, "Mawaqit confData not found"
    conf, _ = json.JSONDecoder().raw_decode(html, idx + len("confData = "))
    cal, iqcal = conf["calendar"], conf["iqamaCalendar"]
    mism = 0
    for month_num in range(1, 13):
        doc = json.loads((OUT_BASE / "colchester/colchester-central-mosque"
                          / f"{MONTH_FILES[month_num-1]}.json").read_text())
        for row_p, row_i in zip(doc["prayer_times"], doc["iqamah_times"]):
            d = str(row_p["date"])
            m_adhan = cal[month_num - 1].get(d)
            m_iq = iqcal[month_num - 1].get(d)
            if not m_adhan or m_adhan[0] == "00:00":
                continue  # e.g. padded Feb 29 in the Mawaqit template
            got_adhan = [row_p["fajr"], row_p["shurooq"], row_p["dhuhr"], row_p["asr"], row_p["maghrib"], row_p["isha"]]
            got_iq = [row_i["fajr"], row_i["dhuhr"], row_i["asr"], row_i["maghrib"], row_i["isha"]]
            if got_adhan != m_adhan or (m_iq and m_iq[0] != "00:00" and got_iq != m_iq):
                mism += 1
                if mism <= 3:
                    print(f"  MAWAQIT DIFF m{month_num} day {d}: dpt adhan={got_adhan} iq={got_iq} vs mawaqit adhan={m_adhan} iq={m_iq}")
    print(f"  Mawaqit cross-check: {mism} mismatching days (adhan+iqama) across Jan-Dec")
    print(f"  Mawaqit jumua={conf.get('jumua')!r} jumua2={conf.get('jumua2')!r} jumua3={conf.get('jumua3')!r}")


def extract_rose_lane() -> None:
    slug, city = "rose-lane-masjid", "norwich"
    print(f"=== {slug} (My-Masjid {ROSE_LANE_GUID}) ===")
    url = ("https://time.my-masjid.com/api/TimingsInfoScreen/GetMasjidMultipleTimings"
           f"?GuidId={ROSE_LANE_GUID}")
    data = json.loads(fetch(url, referer="https://roselanemasjid.co.uk/"))
    model = data["model"]
    print(f"  masjid={model['masjidDetails']['name']!r} lastUpdatedAt={model['lastUpdatedAt']}")
    jumah_times = sorted({normalize_time(j["iqamahTime"], "dhuhr")
                          for j in model["jumahSalahIqamahTimings"] if j.get("iqamahTime")})
    jummah = " / ".join(jumah_times)
    by_month: dict[int, list] = {}
    for t in model["salahTimings"]:
        by_month.setdefault(int(t["month"]), []).append(t)
    for month_num in range(1, 13):
        max_day = calendar.monthrange(YEAR, month_num)[1]
        prayer, iqamah = [], []
        for t in sorted(by_month.get(month_num, []), key=lambda x: int(x["day"])):
            day = int(t["day"])
            if day < 1 or day > max_day:
                continue  # drops the template's Feb 29 in 2026
            f, z, a, mg, ish, sh = (t["fajr"][0], t["zuhr"][0], t["asr"][0],
                                    t["maghrib"][0], t["isha"][0], t["shouruq"][0])
            prayer.append({
                "date": day,
                "fajr": normalize_time(f["salahTime"], "fajr"),
                "shurooq": normalize_time(sh["salahTime"], "shurooq"),
                "dhuhr": normalize_time(z["salahTime"], "dhuhr"),
                "asr": normalize_time(a["salahTime"], "asr"),
                "maghrib": normalize_time(mg["salahTime"], "maghrib"),
                "isha": normalize_time(ish["salahTime"], "isha"),
            })
            iqamah.append({
                "date_range": str(day),
                "fajr": normalize_time(f["iqamahTime"], "fajr"),
                "dhuhr": normalize_time(z["iqamahTime"], "dhuhr"),
                "asr": normalize_time(a["iqamahTime"], "asr"),
                "maghrib": normalize_time(mg["iqamahTime"], "maghrib"),
                "isha": normalize_time(ish["iqamahTime"], "isha"),
            })
        assert prayer, f"{slug} m{month_num}: no entries"
        write_month(slug, city, month_num, prayer, iqamah, jummah)


def main() -> None:
    for meta in DPT_MOSQUES:
        extract_dpt(meta)
    crosscheck_colchester_mawaqit()
    extract_rose_lane()
    print("\nDone. (Registry NOT touched — see .tmp-new-cities/colchester-norwich/registry.json)")


if __name__ == "__main__":
    main()
