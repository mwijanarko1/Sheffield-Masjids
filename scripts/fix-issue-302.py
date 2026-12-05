#!/usr/bin/env python3
"""Fix audited prayer mismatches from issue #302 (2026-12-05).

Sources verified live before write:
  - MasjidBox landing/athany (explicit dated rows in 2026-12-05..11 window)
  - Batley Salaah Times monthly API mosque_id=21 (al-ihsan-trust)
  - Ashton Central Mosque official December 2026 HTML monthly table
  - Bushey Islamic Circle December 2026 HTML timetable

MasjidBox findings are restricted to explicitly dated published rows.
No astronomical calculation.
"""
from __future__ import annotations

import json
import re
import urllib.request
from datetime import datetime
from html.parser import HTMLParser
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
UA = {"User-Agent": "sheffield-masjids/1.0"}
LONDON = ZoneInfo("Europe/London")
MASJIDBOX_APIKEY = "JejYcMS7hsOsZTPDk2ZhKOAlW9IyQ6Px"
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


def mb_hhmm(value) -> str | None:
    if value is None:
        return None
    if isinstance(value, list):
        value = value[0] if value else None
    if not isinstance(value, str):
        return None
    if "T" in value:
        return (
            datetime.fromisoformat(value.replace("Z", "+00:00"))
            .astimezone(LONDON)
            .strftime("%H:%M")
        )
    if len(value) >= 5 and value[2] == ":":
        return value[:5]
    return None


def fetch_masjidbox_day(slug: str, day_iso: str) -> dict:
    url = (
        f"https://api.masjidbox.com/1.0/masjidbox/landing/athany/{slug}"
        f"?get=at&days=7&begin={day_iso}"
    )
    data = json.loads(
        fetch(url, headers={**UA, "apikey": MASJIDBOX_APIKEY}).decode("utf-8", "replace")
    )
    timetable = data.get("timetable") or []
    day = next(t for t in timetable if str(t.get("date", "")).startswith(day_iso))
    iq = day.get("iqamah") or {}
    return {
        "fajr": mb_hhmm(day.get("fajr")),
        "shurooq": mb_hhmm(day.get("sunrise") or day.get("shurooq")),
        "dhuhr": mb_hhmm(day.get("dhuhr")),
        "asr": mb_hhmm(day.get("asr")),
        "maghrib": mb_hhmm(day.get("maghrib")),
        "isha": mb_hhmm(day.get("isha")),
        "iq_fajr": mb_hhmm(iq.get("fajr")),
        "iq_dhuhr": mb_hhmm(iq.get("dhuhr")),
        "iq_asr": mb_hhmm(iq.get("asr")),
        "iq_maghrib": mb_hhmm(iq.get("maghrib")),
        "iq_isha": mb_hhmm(iq.get("isha")),
    }


def patch_aisha_dec11() -> list[str]:
    live = fetch_masjidbox_day("aisha-mosque-walsall", "2026-12-11")
    assert live["isha"] == "17:15", live
    path, month = load_month("walsall", "aisha-mosque-and-islamic-centre", MONTH)
    prayer = get_prayer_row(month, 11)
    assert prayer is not None
    changes: list[str] = []
    if set_field(
        prayer, "isha", live["isha"], "aisha-mosque 2026-12-11 adhan", changes
    ):
        save_month(path, month)
    return changes


def patch_al_ihsan_asr_dec5_12() -> list[str]:
    data = json.loads(
        fetch(
            "https://batleysalaahtimes.com/api/monthly-timetable.php"
            "?mosque_id=21&month=2026-12"
        ).decode("utf-8", "replace")
    )
    schedule = data.get("monthly_schedule") or {}
    path, month = load_month("batley", "al-ihsan-trust", MONTH)
    changes: list[str] = []
    changed = False
    for day in range(5, 13):
        rows = schedule.get(f"2026-12-{day:02d}") or []
        asr = next(r for r in rows if r.get("prayer_name") == "Asr")
        jamat = (asr.get("jamaat_time") or "")[:5]
        assert jamat == "14:45", (day, asr)
        iq = ensure_daily_iqamah(month, day)
        changed |= set_field(
            iq, "asr", jamat, f"al-ihsan-trust 2026-12-{day:02d} iqamah", changes
        )
    if changed:
        save_month(path, month)
    return changes


def fetch_ashton_isha_iqamah() -> dict[int, str]:
    html = fetch(
        "https://www.ashtoncentralmosque.com/prayer-times?month=12&year=2026"
    ).decode("utf-8", "replace")
    # Monthly table cells are plain text rows; parse day + final Isha jama'at.
    # Example row fragment: Sat 5 Today 05:57 07:00 ... 18:00 18:15
    out: dict[int, str] = {}
    for m in re.finditer(
        r"(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s+(\d+)(?:\s+Today)?"
        r"(?:\s+\d{2}:\d{2}){10}\s+(\d{2}:\d{2})",
        html,
    ):
        out[int(m.group(1))] = m.group(2)
    if not out:
        # Fallback: BeautifulSoup-free strip of second table via HTMLParser
        class TableParser(HTMLParser):
            def __init__(self) -> None:
                super().__init__()
                self.tables: list[list[list[str]]] = []
                self._cur: list[list[str]] | None = None
                self._row: list[str] | None = None
                self._cell: list[str] | None = None
                self._in_td = False

            def handle_starttag(self, tag, attrs):
                if tag == "table":
                    self._cur = []
                elif tag == "tr" and self._cur is not None:
                    self._row = []
                elif tag in ("td", "th") and self._row is not None:
                    self._cell = []
                    self._in_td = True

            def handle_endtag(self, tag):
                if tag in ("td", "th") and self._row is not None and self._cell is not None:
                    self._row.append("".join(self._cell).strip())
                    self._cell = None
                    self._in_td = False
                elif tag == "tr" and self._cur is not None and self._row is not None:
                    self._cur.append(self._row)
                    self._row = None
                elif tag == "table" and self._cur is not None:
                    self.tables.append(self._cur)
                    self._cur = None

            def handle_data(self, data):
                if self._in_td and self._cell is not None:
                    self._cell.append(data)

        p = TableParser()
        p.feed(html)
        # Second table is the monthly timetable
        for row in p.tables[1][2:]:
            if not row:
                continue
            dm = re.search(r"(\d+)", row[0])
            if not dm:
                continue
            out[int(dm.group(1))] = row[-1]
    return out


def patch_ashton_isha_dec5_11() -> list[str]:
    live = fetch_ashton_isha_iqamah()
    expected = {
        5: "18:15",
        6: "18:15",
        7: "19:15",
        8: "19:15",
        9: "19:15",
        10: "19:15",
        11: "19:15",
    }
    for day, want in expected.items():
        assert live.get(day) == want, (day, live.get(day), want)
    path, month = load_month("ashton-under-lyne", "ashton-central-mosque", MONTH)
    changes: list[str] = []
    changed = False
    for day, want in expected.items():
        iq = ensure_daily_iqamah(month, day)
        changed |= set_field(
            iq, "isha", want, f"ashton-central-mosque 2026-12-{day:02d} iqamah", changes
        )
    if changed:
        save_month(path, month)
    return changes


def patch_bathgate_dec11() -> list[str]:
    live = fetch_masjidbox_day("bathgatemosque", "2026-12-11")
    assert live["iq_isha"] == "18:45", live
    path, month = load_month("bathgate", "bathgate-mosque", MONTH)
    iq = ensure_daily_iqamah(month, 11)
    changes: list[str] = []
    if set_field(
        iq, "isha", live["iq_isha"], "bathgate-mosque 2026-12-11 iqamah", changes
    ):
        save_month(path, month)
    return changes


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


def fetch_bushey_dec() -> dict[int, dict[str, str]]:
    html = fetch("https://www.busheyislamiccircle.org.uk/timetable/").decode(
        "utf-8", "replace"
    )
    # Rows look like: Fri, 11 Dec 2026 ... Zuhr 11:59 AM 1:10 PM Asr 1:36 PM 1:40 PM
    out: dict[int, dict[str, str]] = {}
    row_re = re.compile(
        r"(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun),\s+(\d+)\s+Dec\s+2026"
        r".*?Zuhr\s+\d{1,2}:\d{2}\s+[AP]M\s+(\d{1,2}:\d{2}\s+[AP]M)"
        r".*?Asr\s+\d{1,2}:\d{2}\s+[AP]M\s+(\d{1,2}:\d{2}\s+[AP]M)",
        re.S | re.I,
    )
    # Prefer the December tab table; match all Dec 2026 day blocks from stripped text.
    text = re.sub(r"<[^>]+>", " ", html)
    text = re.sub(r"&nbsp;", " ", text)
    text = re.sub(r"\s+", " ", text)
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
    for day in list(range(5, 11)) + [12]:
        assert live[day]["asr_iq"] == "14:30", (day, live[day])
    assert live[11]["dhuhr_iq"] == "13:10", live[11]
    assert live[11]["asr_iq"] == "13:40", live[11]
    path, month = load_month("bushey", "bushey-islamic-circle", MONTH)
    changes: list[str] = []
    changed = False
    for day in list(range(5, 11)) + [12]:
        iq = ensure_daily_iqamah(month, day)
        changed |= set_field(
            iq,
            "asr",
            live[day]["asr_iq"],
            f"bushey-islamic-circle 2026-12-{day:02d} iqamah",
            changes,
        )
    iq11 = ensure_daily_iqamah(month, 11)
    changed |= set_field(
        iq11,
        "dhuhr",
        live[11]["dhuhr_iq"],
        "bushey-islamic-circle 2026-12-11 iqamah",
        changes,
    )
    changed |= set_field(
        iq11,
        "asr",
        live[11]["asr_iq"],
        "bushey-islamic-circle 2026-12-11 iqamah",
        changes,
    )
    old_j = month.get("jummah_iqamah")
    if old_j != live[11]["dhuhr_iq"]:
        month["jummah_iqamah"] = live[11]["dhuhr_iq"]
        changes.append(
            f"bushey-islamic-circle jummah_iqamah {old_j} -> {live[11]['dhuhr_iq']}"
        )
        changed = True
    if changed:
        save_month(path, month)
    return changes


def patch_fatima_dec11() -> list[str]:
    live = fetch_masjidbox_day("fatima-community-centre-1754779129430", "2026-12-11")
    assert live["iq_fajr"] == "06:45", live
    assert live["iq_dhuhr"] == "12:30", live
    assert live["iq_asr"] == "14:15", live
    path, month = load_month("sheffield", "fatima-community-centre", MONTH)
    iq = ensure_daily_iqamah(month, 11)
    changes: list[str] = []
    changed = False
    for field, key in (("fajr", "iq_fajr"), ("dhuhr", "iq_dhuhr"), ("asr", "iq_asr")):
        changed |= set_field(
            iq, field, live[key], "fatima-community-centre 2026-12-11 iqamah", changes
        )
    if changed:
        save_month(path, month)
    return changes


def patch_hanfia_dec11() -> list[str]:
    live = fetch_masjidbox_day(
        "hanfia-masjid-and-islamic-cultural-centre", "2026-12-11"
    )
    assert live["iq_isha"] == "18:30", live
    path, month = load_month(
        "sheffield", "hanfia-masjid-and-islamic-cultural-centre", MONTH
    )
    iq = ensure_daily_iqamah(month, 11)
    changes: list[str] = []
    if set_field(
        iq,
        "isha",
        live["iq_isha"],
        "hanfia 2026-12-11 iqamah (MasjidBox)",
        changes,
    ):
        save_month(path, month)
    return changes


def patch_ilford_dec11() -> list[str]:
    live = fetch_masjidbox_day("ilfordmosque", "2026-12-11")
    assert live["iq_fajr"] == "07:15", live
    path, month = load_month("ilford", "ilford-islamic-centre", MONTH)
    iq = ensure_daily_iqamah(month, 11)
    changes: list[str] = []
    if set_field(
        iq,
        "fajr",
        live["iq_fajr"],
        "ilford-islamic-centre 2026-12-11 iqamah",
        changes,
    ):
        save_month(path, month)
    return changes


def patch_neeli_dec11() -> list[str]:
    live = fetch_masjidbox_day("neelimosqueislamiccentreukim", "2026-12-11")
    assert live["iq_fajr"] == "07:30", live
    path, month = load_month("rochdale", "neeli-mosque-rochdale", MONTH)
    iq = ensure_daily_iqamah(month, 11)
    changes: list[str] = []
    if set_field(
        iq,
        "fajr",
        live["iq_fajr"],
        "neeli-mosque-rochdale 2026-12-11 iqamah",
        changes,
    ):
        save_month(path, month)
    return changes


def patch_sheffield_grand_dec11() -> list[str]:
    live = fetch_masjidbox_day("sheffield-grand-mosque-1696948767583", "2026-12-11")
    assert live["iq_asr"] == "14:15", live
    path, month = load_month("sheffield", "sheffield-grand-mosque", MONTH)
    iq = ensure_daily_iqamah(month, 11)
    changes: list[str] = []
    if set_field(
        iq,
        "asr",
        live["iq_asr"],
        "sheffield-grand-mosque 2026-12-11 iqamah",
        changes,
    ):
        save_month(path, month)
    return changes


def patch_sultan_bahu() -> list[str]:
    path, month = load_month("bradford", "sultan-bahu-bradford", MONTH)
    changes: list[str] = []
    changed = False
    for day in range(5, 12):
        live = fetch_masjidbox_day("sultan-bahu-bradford", f"2026-12-{day:02d}")
        assert live["iq_asr"] == "14:45", (day, live)
        iq = ensure_daily_iqamah(month, day)
        changed |= set_field(
            iq,
            "asr",
            live["iq_asr"],
            f"sultan-bahu-bradford 2026-12-{day:02d} iqamah",
            changes,
        )
        if day == 11:
            assert live["iq_fajr"] == "07:00", live
            assert live["iq_dhuhr"] == "13:00", live
            assert live["iq_isha"] == "18:30", live
            for field, key in (
                ("fajr", "iq_fajr"),
                ("dhuhr", "iq_dhuhr"),
                ("isha", "iq_isha"),
            ):
                changed |= set_field(
                    iq,
                    field,
                    live[key],
                    "sultan-bahu-bradford 2026-12-11 iqamah",
                    changes,
                )
    if changed:
        save_month(path, month)
    return changes


def verify() -> None:
    targets = [
        ("walsall", "aisha-mosque-and-islamic-centre", 11, "adhan", "isha", "17:15"),
        ("bathgate", "bathgate-mosque", 11, "iqamah", "isha", "18:45"),
        ("sheffield", "fatima-community-centre", 11, "iqamah", "fajr", "06:45"),
        ("sheffield", "fatima-community-centre", 11, "iqamah", "dhuhr", "12:30"),
        ("sheffield", "fatima-community-centre", 11, "iqamah", "asr", "14:15"),
        (
            "sheffield",
            "hanfia-masjid-and-islamic-cultural-centre",
            11,
            "iqamah",
            "isha",
            "18:30",
        ),
        ("ilford", "ilford-islamic-centre", 11, "iqamah", "fajr", "07:15"),
        ("rochdale", "neeli-mosque-rochdale", 11, "iqamah", "fajr", "07:30"),
        ("sheffield", "sheffield-grand-mosque", 11, "iqamah", "asr", "14:15"),
        ("bradford", "sultan-bahu-bradford", 11, "iqamah", "fajr", "07:00"),
        ("bradford", "sultan-bahu-bradford", 11, "iqamah", "dhuhr", "13:00"),
        ("bradford", "sultan-bahu-bradford", 11, "iqamah", "asr", "14:45"),
        ("bradford", "sultan-bahu-bradford", 11, "iqamah", "isha", "18:30"),
        ("bushey", "bushey-islamic-circle", 11, "iqamah", "dhuhr", "13:10"),
        ("bushey", "bushey-islamic-circle", 11, "iqamah", "asr", "13:40"),
        ("ashton-under-lyne", "ashton-central-mosque", 5, "iqamah", "isha", "18:15"),
        ("ashton-under-lyne", "ashton-central-mosque", 6, "iqamah", "isha", "18:15"),
        ("ashton-under-lyne", "ashton-central-mosque", 7, "iqamah", "isha", "19:15"),
    ]
    for day in range(5, 13):
        targets.append(("batley", "al-ihsan-trust", day, "iqamah", "asr", "14:45"))
    for day in range(5, 11):
        targets.append(
            ("bradford", "sultan-bahu-bradford", day, "iqamah", "asr", "14:45")
        )
        targets.append(("bushey", "bushey-islamic-circle", day, "iqamah", "asr", "14:30"))
    targets.append(("bushey", "bushey-islamic-circle", 12, "iqamah", "asr", "14:30"))
    for day in range(8, 12):
        targets.append(
            (
                "ashton-under-lyne",
                "ashton-central-mosque",
                day,
                "iqamah",
                "isha",
                "19:15",
            )
        )
    for city, mid, day, kind, field, want in targets:
        _, month = load_month(city, mid, MONTH)
        if kind == "adhan":
            row = get_prayer_row(month, day)
        else:
            row = get_iqamah_row(month, day)
        assert row is not None, (mid, day)
        got = row.get(field)
        assert got == want, f"{mid} day {day} {kind}.{field}: {got} != {want}"
    _, bushey = load_month("bushey", "bushey-islamic-circle", MONTH)
    assert bushey.get("jummah_iqamah") == "13:10", bushey.get("jummah_iqamah")
    print("verify ok")


def main() -> None:
    all_changes: list[str] = []
    for name, fn in (
        ("aisha-dec11", patch_aisha_dec11),
        ("al-ihsan-asr-dec5-12", patch_al_ihsan_asr_dec5_12),
        ("ashton-isha-dec5-11", patch_ashton_isha_dec5_11),
        ("bathgate-dec11", patch_bathgate_dec11),
        ("bushey", patch_bushey),
        ("fatima-dec11", patch_fatima_dec11),
        ("hanfia-dec11", patch_hanfia_dec11),
        ("ilford-dec11", patch_ilford_dec11),
        ("neeli-dec11", patch_neeli_dec11),
        ("sheffield-grand-dec11", patch_sheffield_grand_dec11),
        ("sultan-bahu", patch_sultan_bahu),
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
