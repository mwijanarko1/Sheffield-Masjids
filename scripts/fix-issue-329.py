#!/usr/bin/env python3
"""Fix Dec 11 audit iqamah mismatches (#329): Ashton, ICN Naperville, ISBCC Boston."""

from __future__ import annotations

import json
import re
import urllib.request
from html.parser import HTMLParser
from pathlib import Path

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
YEAR = 2026
MONTH = 12


def fetch(url: str) -> bytes:
    req = urllib.request.Request(
        url, headers={"User-Agent": "Mozilla/5.0 (compatible; Sheffield-Masjids/1.0)"}
    )
    with urllib.request.urlopen(req, timeout=45) as resp:
        return resp.read()


def load_month(rel: str) -> tuple[Path, dict]:
    path = ROOT / "public/data/mosques" / rel / "december.json"
    return path, json.loads(path.read_text())


def save_month(path: Path, month: dict) -> None:
    path.write_text(json.dumps(month, indent=2) + "\n")


def iqamah_for_day(month: dict, day: int) -> dict:
    for row in month["iqamah_times"]:
        if row["date_range"] == str(day):
            return row
    raise KeyError(f"missing iqamah date_range={day}")


def set_field(row: dict, field: str, want: str, label: str, changes: list[str]) -> bool:
    old = row.get(field)
    if old == want:
        return False
    row[field] = want
    changes.append(f"{label}: {old} -> {want}")
    return True


def fetch_ashton_isha_iqamah() -> dict[int, str]:
    html = fetch(
        "https://www.ashtoncentralmosque.com/prayer-times?month=12&year=2026"
    ).decode("utf-8", "replace")
    out: dict[int, str] = {}
    for m in re.finditer(
        r"(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s+(\d+)(?:\s+Today)?"
        r"(?:\s+\d{2}:\d{2}){10}\s+(\d{2}:\d{2})",
        html,
    ):
        out[int(m.group(1))] = m.group(2)
    if out:
        return out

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

    parser = TableParser()
    parser.feed(html)
    for row in parser.tables[1][2:]:
        if not row:
            continue
        dm = re.search(r"(\d+)", row[0])
        if not dm:
            continue
        out[int(dm.group(1))] = row[-1]
    return out


def normalize_time(value: str, prayer: str) -> str:
    value = value.strip().upper().replace("SUNSET", "").strip()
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
    elif prayer == "dhuhr" and hour < 10:
        hour += 12
    elif prayer in {"asr", "maghrib", "isha"} and hour < 12:
        hour += 12
    elif prayer == "fajr" and hour == 12:
        hour = 0
    return f"{hour:02d}:{minute}"


def parse_prayer_rows(html: str) -> dict[int, dict]:
    soup = BeautifulSoup(html, "html.parser")
    rows: dict[int, dict] = {}
    for tr in soup.find_all("tr"):
        cells = [td.get_text(" ", strip=True) for td in tr.find_all("td")]
        if len(cells) != 9 or not cells[0].isdigit():
            continue
        day = int(cells[0])
        rows[day] = {
            "fajr": normalize_time(cells[3], "fajr"),
            "shurooq": normalize_time(cells[4], "shurooq"),
            "dhuhr": normalize_time(cells[5], "dhuhr"),
            "asr": normalize_time(cells[6], "asr"),
            "maghrib": normalize_time(cells[7], "maghrib"),
            "isha": normalize_time(cells[8], "isha"),
        }
    return rows


def parse_iqamah_sparse(html: str) -> dict[int, dict]:
    soup = BeautifulSoup(html, "html.parser")
    rows: dict[int, dict] = {}
    in_iqamah = False
    for tr in soup.find_all("tr"):
        cells = [td.get_text(" ", strip=True) for td in tr.find_all("td")]
        if not cells:
            continue
        header = " ".join(cells)
        if "IQAMAH" in header and "TIMINGS" in header:
            in_iqamah = True
            continue
        if not in_iqamah:
            continue
        if cells[0] in {"DATE", "FAJR", "DHUHR"}:
            continue
        if "JUMU" in cells[0]:
            break
        match = re.match(r"[A-Z]{3},\s*(\d{1,2})$", cells[0])
        if not match or len(cells) < 6:
            continue
        day = int(match.group(1))
        rows[day] = {
            "fajr": normalize_time(cells[1], "fajr"),
            "dhuhr": normalize_time(cells[2], "dhuhr"),
            "asr": normalize_time(cells[3], "asr"),
            "isha": normalize_time(cells[5], "isha"),
        }
    return rows


def expand_iqamah(days: list[int], sparse: dict[int, dict]) -> dict[int, dict]:
    schedule_days = sorted(sparse)
    expanded: dict[int, dict] = {}
    cursor = 0
    for day in days:
        while cursor + 1 < len(schedule_days) and schedule_days[cursor + 1] <= day:
            cursor += 1
        expanded[day] = sparse[schedule_days[cursor]]
    return expanded


def patch_ashton() -> list[str]:
    live = fetch_ashton_isha_iqamah()
    expected = {
        12: "18:15",
        13: "18:15",
        14: "19:15",
        15: "19:15",
        16: "19:15",
        17: "19:15",
        18: "19:15",
    }
    for day, want in expected.items():
        assert live.get(day) == want, (day, live.get(day), want)

    path, month = load_month("gb/ashton-under-lyne/ashton-central-mosque")
    changes: list[str] = []
    changed = False
    for day, want in expected.items():
        iq = iqamah_for_day(month, day)
        changed |= set_field(
            iq, "isha", want, f"ashton-central-mosque 2026-12-{day:02d} iqamah isha", changes
        )
    if changed:
        save_month(path, month)
    return changes


def patch_athanplus(mosque_rel: str, masjid_id: str, label: str) -> list[str]:
    url = (
        "https://timing.athanplus.com/masjid/widgets/monthly"
        f"?theme=1&masjid_id={masjid_id}&date={YEAR}-{MONTH:02d}-01"
    )
    html = fetch(url).decode("utf-8", "replace")
    prayer_rows = parse_prayer_rows(html)
    sparse = parse_iqamah_sparse(html)
    assert prayer_rows, f"{label}: no prayer rows"
    assert sparse, f"{label}: no iqamah anchors"
    days = sorted(prayer_rows.keys())
    iqamah_rows = expand_iqamah(days, sparse)

    path, month = load_month(mosque_rel)
    preserved_jummah = month.get("jummah_iqamah")
    changes: list[str] = []
    changed = False

    # Keep existing adhan rows; issue says checked adhan fields match.
    for day in days:
        iq = iqamah_for_day(month, day)
        want = iqamah_rows[day]
        maghrib = prayer_rows[day]["maghrib"]
        for field in ("fajr", "dhuhr", "asr", "isha"):
            changed |= set_field(
                iq,
                field,
                want[field],
                f"{label} 2026-12-{day:02d} iqamah {field}",
                changes,
            )
        changed |= set_field(
            iq,
            "maghrib",
            maghrib,
            f"{label} 2026-12-{day:02d} iqamah maghrib",
            changes,
        )

    if preserved_jummah and month.get("jummah_iqamah") != preserved_jummah:
        month["jummah_iqamah"] = preserved_jummah
        changes.append(f"{label}: restored jummah_iqamah {preserved_jummah}")
        changed = True

    if changed:
        save_month(path, month)
    return changes


def main() -> None:
    all_changes: list[str] = []
    all_changes.extend(patch_ashton())
    all_changes.extend(
        patch_athanplus(
            "us/naperville/islamic-center-naperville",
            "BYADpxAN",
            "islamic-center-naperville",
        )
    )
    all_changes.extend(
        patch_athanplus(
            "us/boston/islamic-society-boston-cultural-center",
            "zVKp9PLP",
            "islamic-society-boston-cultural-center",
        )
    )
    if not all_changes:
        print("No changes needed")
        return
    print(f"{len(all_changes)} changes:")
    for line in all_changes:
        print(f"  {line}")


if __name__ == "__main__":
    main()
