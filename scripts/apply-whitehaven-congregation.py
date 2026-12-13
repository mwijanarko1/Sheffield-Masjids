#!/usr/bin/env python3
"""Apply Whitehaven sticky congregation settings forward.

Whitehaven does not publish a monthly iqamah table. https://www.whitehavenmosque.org.uk/api/data
exposes one congregation object; site JS uses it for every day until updatedAt changes.

Rules (see /js/time.js congregation()):
  - mode manual → fixed config.time every day
  - mode auto → adhan + offset (Maghrib)
  - Isha: keep secondTime (20:30); primary config.time is 23:00 and is not the
    single iqamah value this repo stores

Applies from the later of (congregation.updatedAt local date, today) through the
end of each month that already has prayer_times. Does not invent adhan rows.
"""
from __future__ import annotations

import json
import urllib.request
from datetime import date, datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parents[1]
MOSQUE = ROOT / "public/data/mosques/gb/whitehaven/whitehaven-mosque"
UA = {"User-Agent": "sheffield-masjids/1.0"}
LONDON = ZoneInfo("Europe/London")
MONTHS = [
    "january",
    "february",
    "march",
    "april",
    "may",
    "june",
    "july",
    "august",
    "september",
    "october",
    "november",
    "december",
]


def shift(hhmm: str, minutes: int) -> str:
    h, m = map(int, hhmm.split(":"))
    total = (h * 60 + m + minutes) % (24 * 60)
    return f"{total // 60:02d}:{total % 60:02d}"


def load_live() -> dict:
    return json.loads(
        urllib.request.urlopen(
            urllib.request.Request("https://www.whitehavenmosque.org.uk/api/data", headers=UA),
            timeout=45,
        ).read()
    )


def iqamah_from_congregation(prayers: dict, adhan: dict) -> dict:
    maghrib_cfg = prayers["maghrib"]
    assert maghrib_cfg["mode"] == "auto", maghrib_cfg
    isha_cfg = prayers["isha"]
    isha = isha_cfg.get("secondTime") or isha_cfg["time"]
    assert isha == "20:30", isha
    return {
        "fajr": prayers["fajr"]["time"],
        "dhuhr": prayers["dhuhr"]["time"],
        "asr": prayers["asr"]["time"],
        "maghrib": shift(adhan["maghrib"], int(maghrib_cfg["offset"])),
        "isha": isha,
    }


def set_field(row: dict, field: str, new: str, label: str, changes: list[str]) -> bool:
    old = row.get(field)
    if old == new:
        return False
    row[field] = new
    changes.append(f"{label} {field} {old} -> {new}")
    return True


def apply_month(
    month_name: str,
    month_num: int,
    year: int,
    start: date,
    prayers: dict,
    jummah: str,
) -> list[str]:
    path = MOSQUE / f"{month_name}.json"
    month = json.loads(path.read_text())
    adhan_rows = {p["date"]: p for p in month.get("prayer_times") or []}
    if not adhan_rows:
        return []

    iq_by_day = {}
    for row in month.get("iqamah_times") or []:
        dr = str(row["date_range"])
        if "-" in dr:
            a, b = map(int, dr.split("-", 1))
            for d in range(a, b + 1):
                iq_by_day[d] = dict(row)
                iq_by_day[d]["date_range"] = str(d)
        else:
            iq_by_day[int(dr)] = dict(row)

    changes: list[str] = []
    changed = False
    last_day = max(adhan_rows)
    for day in range(1, last_day + 1):
        day_date = date(year, month_num, day)
        if day_date < start:
            continue
        adhan = adhan_rows.get(day)
        if not adhan:
            continue
        live_iq = iqamah_from_congregation(prayers, adhan)
        existing = iq_by_day.get(day)
        if existing is None:
            iq_by_day[day] = {"date_range": str(day), **live_iq}
            changes.append(
                f"whitehaven-mosque {year}-{month_num:02d}-{day:02d} iqamah added "
                f"{live_iq['fajr']}/{live_iq['dhuhr']}/{live_iq['asr']}/"
                f"{live_iq['maghrib']}/{live_iq['isha']}"
            )
            changed = True
            continue
        label = f"whitehaven-mosque {year}-{month_num:02d}-{day:02d} iqamah"
        for field, value in live_iq.items():
            if set_field(existing, field, value, label, changes):
                changed = True
        existing["date_range"] = str(day)
        iq_by_day[day] = existing

    if month.get("jummah_iqamah") != jummah and any(
        date(year, month_num, d) >= start for d in adhan_rows
    ):
        changes.append(
            f"whitehaven-mosque {month_name} jummah "
            f"{month.get('jummah_iqamah')} -> {jummah}"
        )
        month["jummah_iqamah"] = jummah
        changed = True

    if changed:
        month["iqamah_times"] = [iq_by_day[d] for d in sorted(iq_by_day)]
        path.write_text(json.dumps(month, indent=2) + "\n")
    return changes


def write_source(updated_at: str, prayers: dict, start: date) -> None:
    path = MOSQUE / "SOURCE.md"
    fajr = prayers["fajr"]["time"]
    dhuhr = prayers["dhuhr"]["time"]
    asr = prayers["asr"]["time"]
    maghrib_off = prayers["maghrib"]["offset"]
    isha = prayers["isha"].get("secondTime") or prayers["isha"]["time"]
    jummah = prayers["jummah"]["time"]
    text = f"""# Whitehaven Mosque

Official source: <https://www.whitehavenmosque.org.uk/api/data>.

## Congregation model (not a monthly iqamah table)

The site keeps one sticky `congregation` object. Homepage JS
(`https://www.whitehavenmosque.org.uk/js/time.js`) resolves iqamah as:

- `mode: "manual"` → always `config.time` (same every day until settings change)
- `mode: "auto"` → that day's adhan + `offset` (Maghrib)
- Isha: API may show a late primary time plus `secondTime`; this repo stores the
  supported single Isha iqamah from `secondTime` (`{isha}`)

Last seen `congregation.updatedAt`: `{updated_at}` (Europe/London start date for
forward-apply: **{start.isoformat()}**).

Current sticky values applied forward from that date through published months:

| Prayer | Rule |
| --- | --- |
| Fajr | `{fajr}` |
| Dhuhr | `{dhuhr}` |
| Asr | `{asr}` |
| Maghrib | adhan + {maghrib_off} |
| Isha | `{isha}` |
| Jummah | `{jummah}` |

When `updatedAt` moves, re-run `scripts/apply-whitehaven-congregation.py` and
seed, do not patch only “today”.
"""
    path.write_text(text)


def main() -> None:
    live = load_live()
    prayers = live["congregation"]["prayers"]
    updated_at = live["congregation"]["updatedAt"]
    updated_local = datetime.fromisoformat(updated_at.replace("Z", "+00:00")).astimezone(LONDON)
    start = updated_local.date()
    today = datetime.now(LONDON).date()
    # Congregation applies from the update day; never rewrite days before it.
    assert start <= today + timedelta(days=365)

    for key in ("fajr", "dhuhr", "asr", "jummah"):
        assert prayers[key]["mode"] == "manual", (key, prayers[key])
    assert prayers["maghrib"]["mode"] == "auto"
    assert prayers["isha"].get("secondTime") == "20:30"

    jummah = prayers["jummah"]["time"]
    year = today.year
    changes: list[str] = []
    for idx, month_name in enumerate(MONTHS, start=1):
        # Only months that intersect [start, end of year]
        month_end = date(year, idx, 28)  # probe; apply_month uses real days from file
        if date(year, idx, 1) > date(year, 12, 31):
            continue
        if date(year, idx, 1) < start and date(year, idx, 28) < start and idx < start.month:
            # still may contain days >= start within the month
            pass
        changes.extend(apply_month(month_name, idx, year, start, prayers, jummah))

    write_source(updated_at, prayers, start)
    print(f"congregation.updatedAt={updated_at} forward from {start}")
    print(f"{len(changes)} cell updates")
    for c in changes[:40]:
        print(" ", c)
    if len(changes) > 40:
        print(f"  ... {len(changes) - 40} more")

    # Spot-check a day on/after the congregation start (mid-month updates leave earlier days alone)
    dec = json.loads((MOSQUE / "december.json").read_text())
    assert len(dec["iqamah_times"]) == 31, len(dec["iqamah_times"])
    check_day = start.day if start.year == year and start.month == 12 else 1
    check_iq = next(r for r in dec["iqamah_times"] if r["date_range"] == str(check_day))
    check_adhan = next(r for r in dec["prayer_times"] if r["date"] == check_day)
    assert check_iq["fajr"] == prayers["fajr"]["time"]
    assert check_iq["asr"] == prayers["asr"]["time"]
    assert check_iq["maghrib"] == shift(check_adhan["maghrib"], 1)
    assert dec["jummah_iqamah"] == jummah
    print(f"December iqamah OK (checked day {check_day})")


if __name__ == "__main__":
    main()
