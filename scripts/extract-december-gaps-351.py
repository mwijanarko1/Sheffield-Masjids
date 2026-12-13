#!/usr/bin/env python3
"""Extract December 2026 prayer times for issue #351 section 1 (HTTP sources only).

Mosques (repo slug -> source):
  birmingham-jame-masjid       MasjidBox custom domain, REDUX_STATE masjidMonthlyAzan (full month)
  madina-mosque-cardiff        MasjidBox custom domain, REDUX_STATE masjidMonthlyAzan (full month)
  faizan-e-madina-leicester    Server-rendered HTML table at faizanemadina.co.uk/calendar
  brixton-hill-islamic-centre  WordPress DPT plugin AJAX get_monthly_timetable (cross-checked vs repo November)
  newcastle-central-mosque     Laravel tenant POST /api/prayer-time, bearer tok read from page (cross-checked vs repo November)
  masjid-al-jannah             Supabase REST prayer_times/iqamah_times (anon key from site JS), cross-checked vs site CSV fallbacks

manchester-jame-masjid is intentionally absent: manchesterjamemasjid.com returns an empty
403 (StackPath bot protection) to every client, masjidbox.com is behind a Cloudflare
challenge, and the Wayback Machine holds no snapshot. Revisit from a residential/browser session.

No times are computed. Every value is copied from the published source; each mosque's
Dec 1 (Dec 13 for Newcastle) row is asserted against the sample in issue #351.
"""
import csv
import io
import json
import re
import ssl
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GB = ROOT / "public" / "data" / "mosques" / "gb"
CTX = ssl.create_default_context()
CTX.check_hostname = False
CTX.verify_mode = 0
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124 Safari/537.36", "Accept": "*/*"}
TIME_RE = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")


def fetch(url, method="GET", data=None, headers=None):
    h = dict(UA)
    if headers:
        h.update(headers)
    req = urllib.request.Request(url, data=data, headers=h, method=method)
    with urllib.request.urlopen(req, timeout=30, context=CTX) as resp:
        return resp.read().decode("utf-8", "replace")


def hhmm(iso):
    m = re.search(r"T(\d{2}):(\d{2})", iso or "")
    return f"{m.group(1)}:{m.group(2)}" if m else ""


def check_time(value, ctx, allow_dash=False):
    if allow_dash and value == "-":
        return value
    assert TIME_RE.match(value or ""), f"{ctx}: bad time {value!r}"
    return value


def validate(payload, slug):
    assert payload["month"] == "DECEMBER", slug
    pt, iq = payload["prayer_times"], payload["iqamah_times"]
    assert [r["date"] for r in pt] == list(range(1, 32)), f"{slug}: prayer dates {[r['date'] for r in pt]}"
    assert [r["date_range"] for r in iq] == [str(d) for d in range(1, 32)], f"{slug}: iqamah dates"
    for r in pt:
        vals = [check_time(r[k], f"{slug} pt {r['date']} {k}") for k in ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha")]
        assert vals == sorted(vals), f"{slug} pt {r['date']} out of order: {vals}"
        assert "10:00" <= r["dhuhr"] <= "15:00", f"{slug} pt {r['date']} dhuhr implausible {r['dhuhr']}"
    for r in iq:
        for k, v in r.items():
            if k != "date_range":
                check_time(v, f"{slug} iq {r['date_range']} {k}", allow_dash=True)


def write_month(slug, city, payload):
    validate(payload, slug)
    out = GB / city / slug / "december.json"
    out.write_text(json.dumps(payload, indent=2) + "\n")
    d1 = payload["prayer_times"][0]
    i1 = payload["iqamah_times"][0]
    print(f"wrote {out.relative_to(ROOT)} Dec1 fajr {d1['fajr']} iq {i1['fajr']} jummah_iqamah={payload['jummah_iqamah']!r}")


def build_from_days(days, jummah):
    """days: list of dicts with adhan keys + iq_* keys (+ optional iq_jumuah list)."""
    pt, iq = [], []
    for d in days:
        pt.append({"date": d["date"], "fajr": d["fajr"], "shurooq": d["shurooq"], "dhuhr": d["dhuhr"],
                   "asr": d["asr"], "maghrib": d["maghrib"], "isha": d["isha"]})
        row = {"date_range": str(d["date"]), "fajr": d["iq_fajr"] or d["fajr"], "dhuhr": d["iq_dhuhr"] or d["dhuhr"],
               "asr": d["iq_asr"] or d["asr"], "maghrib": d["iq_maghrib"] or d["maghrib"], "isha": d["iq_isha"] or d["isha"]}
        iq.append(row)
    return {"month": "DECEMBER", "prayer_times": pt, "iqamah_times": iq, "jummah_iqamah": jummah}


# ---------------------------------------------------------------- MasjidBox (Birmingham, Cardiff)
def extract_masjidbox(slug, city, url, sample_fajr, sample_iq):
    html = fetch(url)
    m = re.search(r"REDUX_STATE\s*=\s*'([^']+)'", html)
    assert m, f"{slug}: no REDUX_STATE"
    redux = json.loads(urllib.parse.unquote(m.group(1)))
    monthly = redux["azan"]["masjidMonthlyAzan"]["item"]["timetable"]
    weekly = redux["azan"]["masjidAzan"]["item"]["timetable"]
    by_date = {d["date"][:10]: d for d in monthly}
    for d in weekly:  # monthly and weekly windows must agree where they overlap
        if d["date"][:10] in by_date:
            assert by_date[d["date"][:10]] == d, f"{slug}: monthly/weekly mismatch {d['date'][:10]}"
    assert all(d["date"].startswith("2026-12") for d in monthly), f"{slug}: monthly window is not Dec 2026"
    days, jummah = [], ""
    for d in sorted(monthly, key=lambda x: x["date"]):
        iq = d.get("iqamah") or {}
        if iq.get("jumuah") and not jummah:
            jummah = hhmm(iq["jumuah"][0])
        days.append({"date": int(d["date"][8:10]), "fajr": hhmm(d["fajr"]), "shurooq": hhmm(d["sunrise"]),
                     "dhuhr": hhmm(d["dhuhr"]), "asr": hhmm(d["asr"]), "maghrib": hhmm(d["maghrib"]), "isha": hhmm(d["isha"]),
                     "iq_fajr": hhmm(iq.get("fajr")), "iq_dhuhr": hhmm(iq.get("dhuhr")), "iq_asr": hhmm(iq.get("asr")),
                     "iq_maghrib": hhmm(iq.get("maghrib")), "iq_isha": hhmm(iq.get("isha"))})
    payload = build_from_days(days, jummah)
    assert payload["prayer_times"][0]["fajr"] == sample_fajr, f"{slug} Dec1 fajr {payload['prayer_times'][0]['fajr']} != {sample_fajr}"
    assert payload["iqamah_times"][0]["fajr"] == sample_iq, f"{slug} Dec1 fajr iq {payload['iqamah_times'][0]['fajr']} != {sample_iq}"
    write_month(slug, city, payload)


# ---------------------------------------------------------------- Faizan-e-Madina Leicester (HTML table)
def extract_faizan():
    slug, city = "faizan-e-madina-leicester", "leicester"
    html = fetch("https://faizanemadina.co.uk/calendar")
    assert "December 2026 Timetable" in html, "faizan: December table not on page"
    rows = re.findall(r"<tr[^>]*>(.*?)</tr>", html, re.S | re.I)
    days = []
    for r in rows[1:]:
        cells = [re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", c)).strip()
                 for c in re.findall(r"<t[dh][^>]*>(.*?)</t[dh]>", r, re.S | re.I)]
        assert len(cells) == 12, f"faizan: expected 12 cells, got {cells}"
        date = int(cells[0].split()[0])
        # cells: Date, Hijri, Fajr start, Fajr Jamaat, Sunrise, Duhr start, Duhr Jamaat,
        #        Asr start, Asr Jamaat, Maghrib (single time, no jamaat column), Isha start, Isha Jamaat
        days.append({"date": date, "fajr": cells[2], "shurooq": cells[4], "dhuhr": cells[5], "asr": cells[7],
                     "maghrib": cells[9], "isha": cells[10],
                     "iq_fajr": cells[3], "iq_dhuhr": cells[6], "iq_asr": cells[8],
                     "iq_maghrib": cells[9], "iq_isha": cells[11]})  # no Maghrib jamaat column -> iqamah = adhan
    # Friday Duhr Jamaat cells print "-" on the page and no Jumu'ah times are published
    # anywhere on it, so jummah_iqamah stays "" rather than carrying November values over.
    payload = build_from_days(days, "")
    assert payload["prayer_times"][0]["fajr"] == "05:47" and payload["iqamah_times"][0]["fajr"] == "07:15", "faizan Dec1 sample mismatch"
    write_month(slug, city, payload)


# ---------------------------------------------------------------- Brixton Hill (WP DPT AJAX)
def parse_dpt(html):
    rows = []
    for r in re.findall(r"<tr[^>]*>(.*?)</tr>", html, re.S | re.I):
        cells = [re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", c)).strip()
                 for c in re.findall(r"<td[^>]*>(.*?)</td>", r, re.S | re.I)]
        if len(cells) < 13:
            continue
        rows.append(cells)
    return rows


def to24(s):
    m = re.match(r"(\d{1,2}):(\d{2})\s*(am|pm)", s, re.I)
    assert m, f"bad 12h time {s!r}"
    h = int(m.group(1))
    if m.group(3).lower() == "pm" and h != 12:
        h += 12
    if m.group(3).lower() == "am" and h == 12:
        h = 0
    return f"{h:02d}:{m.group(2)}"


def dpt_days(rows):
    days, jummah = [], ""
    for c in rows:
        date = int(c[0].split("/")[0])
        vals = [to24(x) for x in c[2:13]]
        # FajrB, FajrIq, Sunrise, DhuhrB, DhuhrIq, AsrB, AsrIq, MaghribB, MaghribIq, IshaB, IshaIq
        if c[1] == "Friday" and not jummah:
            jummah = vals[4]
        days.append({"date": date, "fajr": vals[0], "shurooq": vals[2], "dhuhr": vals[3], "asr": vals[5],
                     "maghrib": vals[7], "isha": vals[9],
                     "iq_fajr": vals[1], "iq_dhuhr": vals[4], "iq_asr": vals[6], "iq_maghrib": vals[8], "iq_isha": vals[10]})
    return days, jummah


def extract_bhic():
    slug, city = "brixton-hill-islamic-centre", "london"
    base = "https://www.bhic.org.uk/wp-admin/admin-ajax.php?action=get_monthly_timetable&month={}"
    # Cross-verify: the AJAX feed must reproduce the repo's verified October/November,
    # proving it is the mosque's published timetable and not plugin auto-calculation.
    # October matches exactly. November matches except 18 Nov Isha iqamah (feed 19:00,
    # repo 19:15 -- the live feed was edited after the repo file was extracted).
    # Repo Oct/Nov also leave jummah_iqamah "" even though Friday Zuhr jama'ah is
    # published in the table, so December follows that convention.
    for month_name, fname in (("october", "october.json"), ("november", "november.json")):
        mnum = 10 if month_name == "october" else 11
        m_days, _ = dpt_days(parse_dpt(fetch(base.format(mnum))))
        repo = json.loads((GB / city / slug / fname).read_text())
        expected = build_from_days(m_days, "")
        assert expected["prayer_times"] == repo["prayer_times"], f"bhic: AJAX {month_name} adhan != repo"
        diffs = [(a["date_range"], k, a[k], b[k])
                 for a, b in zip(expected["iqamah_times"], repo["iqamah_times"])
                 for k in a if a[k] != b[k]]
        assert all(d == ("18", "isha", "19:00", "19:15") for d in diffs), f"bhic: unexpected {month_name} iq diffs {diffs}"
        print(f"bhic: AJAX {month_name} matches repo (iqamah diffs: {diffs or 'none'})")
    days, _friday_jamaah = dpt_days(parse_dpt(fetch(base.format(12))))
    payload = build_from_days(days, "")
    assert payload["prayer_times"][0]["fajr"] == "05:59" and payload["iqamah_times"][0]["fajr"] == "06:30", "bhic Dec1 sample mismatch"
    write_month(slug, city, payload)


# ---------------------------------------------------------------- Newcastle Central (Laravel tenant)
def extract_newcastle():
    slug, city = "newcastle-central-mosque", "newcastle-upon-tyne"
    page = fetch("https://www.newcastlecentralmosque.com/prayer-times")
    tok = re.search(r'id="tok" value="([^"]+)"', page).group(1)

    def fetch_month(month):
        body = json.dumps({"month": month, "year": 2026}).encode()
        raw = fetch("https://www.newcastlecentralmosque.com/api/prayer-time", method="POST", data=body,
                    headers={"Content-Type": "application/json", "Authorization": f"Bearer {tok}"})
        return json.loads(raw)["data"]["web"]

    def convert(rows, month_name):
        days, jummah = [], ""
        for d in rows:
            if not jummah and (d.get("zuhr") or {}).get("jamah"):
                jummah = d["zuhr"]["jamah"]
            days.append({"date": int(d["date"]), "fajr": d["fajr"]["begin"], "shurooq": d["fajr"]["sunrise"],
                         "dhuhr": d["zuhr"]["begin"], "asr": d["asr"]["begin"], "maghrib": d["maghrib"]["begin"],
                         "isha": d["isha"]["begin"],
                         "iq_fajr": d["fajr"]["jamah"], "iq_dhuhr": d["zuhr"]["jamah"], "iq_asr": d["asr"]["jamah"],
                         "iq_maghrib": d["maghrib"]["jamah"], "iq_isha": d["isha"]["jamah"]})
        return build_from_days(days, jummah) | {"month": month_name}

    nov = convert(fetch_month(11), "NOVEMBER")
    repo_nov = json.loads((GB / city / slug / "november.json").read_text())
    assert nov["prayer_times"] == repo_nov["prayer_times"], "newcastle: API November adhan != repo November"
    assert nov["iqamah_times"] == repo_nov["iqamah_times"], "newcastle: API November iqamah != repo November"
    assert nov["jummah_iqamah"] == repo_nov["jummah_iqamah"], "newcastle: API November jummah != repo November"
    print("newcastle: API November matches repo November exactly (cross-verified)")
    dec = convert(fetch_month(12), "DECEMBER")
    assert dec["prayer_times"][12]["fajr"] == "06:40" and dec["iqamah_times"][12]["fajr"] == "07:05", "newcastle Dec13 sample mismatch"
    write_month(slug, city, dec)


# ---------------------------------------------------------------- Masjid Al-Jannah (Supabase + CSV fallback)
def extract_jannah():
    slug, city = "masjid-al-jannah", "derby"
    js = fetch("https://www.masjid-al-jannah.co.uk/assets/index-Ezd1OtjA.js")
    supa_url = re.search(r"https://[a-z0-9]+\.supabase\.co", js).group(0)
    anon = re.search(r"eyJ[A-Za-z0-9_\-\.]{50,}", js).group(0)

    def supa(table, month):
        nxt = f"2027-01-01" if month == 12 else f"2026-{month + 1:02d}-01"
        url = (f"{supa_url}/rest/v1/{table}?select=*&date_iso=gte.2026-{month:02d}-01"
               f"&date_iso=lt.{nxt}&order=date_iso.asc")
        return json.loads(fetch(url, headers={"apikey": anon, "Authorization": f"Bearer {anon}"}))

    def convert(prayer_rows, iq_rows):
        days, jummah = [], ""
        for ps, isx in zip(prayer_rows, iq_rows):
            if isx.get("jumuah") and not jummah:
                jummah = isx["jumuah"]
            days.append({"date": int(ps["date_iso"][8:10]), "fajr": ps["fajr"], "shurooq": ps["sunrise"],
                         "dhuhr": ps["dhuhr"], "asr": ps["asr"], "maghrib": ps["maghrib"], "isha": ps["isha"],
                         "iq_fajr": isx["fajr"], "iq_dhuhr": isx["dhuhr"], "iq_asr": isx["asr"],
                         "iq_maghrib": isx["maghrib"], "iq_isha": isx["isha"]})
        return build_from_days(days, jummah)

    # Cross-verify mapping against repo November (Supabase is the site's live source;
    # the /data/*.csv fallbacks still hold 00:00/12:00 placeholder rows for December,
    # though their jumuah column agrees with Supabase on Fridays).
    nov = convert(supa("prayer_times", 11), supa("iqamah_times", 11))
    repo_nov = json.loads((GB / city / slug / "november.json").read_text())
    assert nov["prayer_times"] == repo_nov["prayer_times"], "jannah: Supabase November adhan != repo"
    assert nov["iqamah_times"] == repo_nov["iqamah_times"], "jannah: Supabase November iqamah != repo"
    assert nov["jummah_iqamah"] == repo_nov["jummah_iqamah"], "jannah: Supabase November jummah != repo"
    print("jannah: Supabase November matches repo November exactly (cross-verified)")
    csv_text = fetch("https://www.masjid-al-jannah.co.uk/data/prayer_times.csv")
    dec_csv = {r["date"]: r for r in csv.DictReader(io.StringIO(csv_text)) if "/12/2026" in r["date"]}
    assert len(dec_csv) == 31 and all(r["fajr"] == "00:00" for r in dec_csv.values()), "jannah: CSV December no longer placeholder?"
    print("jannah: CSV December rows are 00:00 placeholders (unused); Supabase is live source")

    prayer_s, iq_s = supa("prayer_times", 12), supa("iqamah_times", 12)
    assert len(prayer_s) == len(iq_s) == 31, f"jannah: supabase row counts {len(prayer_s)}/{len(iq_s)}"
    payload = convert(prayer_s, iq_s)
    assert payload["prayer_times"][0]["fajr"] == "06:28" and payload["iqamah_times"][0]["fajr"] == "06:45", "jannah Dec1 sample mismatch"
    write_month(slug, city, payload)


def main():
    extract_masjidbox("birmingham-jame-masjid", "birmingham",
                      "https://www.birminghamjamemasjid.org.uk/prayer-times", "05:51", "07:15")
    extract_masjidbox("madina-mosque-cardiff", "cardiff",
                      "https://www.madinamosquecardiff.co.uk/prayer-times", "06:17", "07:15")
    extract_faizan()
    extract_bhic()
    extract_newcastle()
    extract_jannah()
    print("done: 6 December files written (manchester-jame-masjid skipped: CDN 403, see docstring)")


if __name__ == "__main__":
    main()
