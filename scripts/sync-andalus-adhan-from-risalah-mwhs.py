#!/usr/bin/env python3
"""Sync Andalus Community Centre adhan times from Masjid Risalah / MWHS.

Andalus shares Sheffield entry (adhan) times with Masjid Risalah and Muslim
Welfare House. Its public daily API (https://www.andalus.org.uk/api/data) is
undated and, after Fajr, already shows the *next* day's adhan — so it must not
be written onto today's dated row.

This script copies prayer_times fields from masjid-risalah (identical to MWHS)
into andalus-community-centre for every shared month/day, leaving Andalus
iqamah_times and jummah_iqamah unchanged.
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SHEFFIELD = ROOT / "public/data/mosques/gb/sheffield"
ANDALUS = "andalus-community-centre"
RISALAH = "masjid-risalah"
MWHS = "muslim-welfare-house"
ADHAN_FIELDS = ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha")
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


def load(slug: str, month: str) -> dict | None:
    path = SHEFFIELD / slug / f"{month}.json"
    if not path.exists():
        return None
    return json.loads(path.read_text())


def save(slug: str, month: str, data: dict) -> None:
    path = SHEFFIELD / slug / f"{month}.json"
    path.write_text(json.dumps(data, indent=2) + "\n")


def prayer_index(month: dict) -> dict[int, dict]:
    return {p["date"]: p for p in month.get("prayer_times") or []}


def main() -> None:
    changes: list[str] = []
    for month in MONTHS:
        andalus = load(ANDALUS, month)
        if andalus is None:
            continue
        risalah = load(RISALAH, month)
        mwhs = load(MWHS, month)
        if risalah is None or mwhs is None:
            raise SystemExit(f"missing Risalah/MWHS for {month}")

        r_idx = prayer_index(risalah)
        w_idx = prayer_index(mwhs)
        # Sanity: Risalah and MWHS adhan must already agree.
        for day, rrow in sorted(r_idx.items()):
            wrow = w_idx.get(day)
            if wrow is None:
                raise SystemExit(f"MWHS missing {month} day {day}")
            for field in ADHAN_FIELDS:
                if rrow.get(field) != wrow.get(field):
                    raise SystemExit(
                        f"Risalah/MWHS disagree {month} {day} {field}: "
                        f"{rrow.get(field)} vs {wrow.get(field)}"
                    )

        changed = False
        for prow in andalus.get("prayer_times") or []:
            day = prow["date"]
            src = r_idx.get(day)
            if src is None:
                raise SystemExit(f"Risalah missing {month} day {day} needed by Andalus")
            for field in ADHAN_FIELDS:
                new = src[field]
                old = prow.get(field)
                if old != new:
                    prow[field] = new
                    changes.append(f"{month} day {day} {field} {old} -> {new}")
                    changed = True
        if changed:
            save(ANDALUS, month, andalus)

    source = SHEFFIELD / ANDALUS / "SOURCE.md"
    source.write_text(
        """# Andalus Community Centre

Website: <https://www.andalus.org.uk/>

## Adhan (entry) times

Andalus uses the same Sheffield entry times as **Masjid Risalah** and
**Muslim Welfare House Sheffield**. For every dated month file, copy
`prayer_times` adhan fields from `masjid-risalah` (they must match MWHS).

Do **not** write the undated daily API at
`https://www.andalus.org.uk/api/data` onto a calendar day after Fajr: that
endpoint already shows the **next** day's adhan times once Fajr has passed.

Rebuild with:

```
python3 scripts/sync-andalus-adhan-from-risalah-mwhs.py
```

## Iqamah

Keep Andalus's own congregation times (`iqamah_times`, `jummah_iqamah`). Maghrib
iqamah is often `Adhan+5` relative to Andalus's (Risalah/MWHS-aligned) Maghrib
adhan. The daily API may still be used to read today's **iqamah** only, with
care about which calendar day the feed represents.
"""
    )
    print(f"{len(changes)} adhan field updates")
    for c in changes[:40]:
        print(" ", c)
    if len(changes) > 40:
        print(f"  ... {len(changes) - 40} more")
    print(f"wrote {source}")


if __name__ == "__main__":
    main()
