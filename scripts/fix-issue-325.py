#!/usr/bin/env python3
"""Fix audited prayer mismatches from issue #325 (2026-12-11).

Sources verified before write:
  - Wybourn homepage prayer cards for Dec 11 (live today)
  - Fatima homepage Prayer Times widget reading recorded in #325
    (MasjidBox landing API is 410 Gone)
  - Baitul Mukarram Firestore yearlyTables/December for Dec 1 adhan
  - Baitul Mukarram Firestore prayertimes/times for Dec 11 iqamah
    (Fajr iqamah 06:44 = year-table Dec 11 Fajr 06:29 +15; matches #325)

Do not invent unobserved Maghrib/Dhuhr/Isha iqamah. No astronomical calculation.
"""
from __future__ import annotations

import json
import re
import urllib.request
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
UA = {"User-Agent": "sheffield-masjids/1.0"}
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
    target = {
        "date_range": str(day),
        "fajr": "",
        "dhuhr": "",
        "asr": "",
        "maghrib": "",
        "isha": "",
    }
    rows.append(target)
    month["iqamah_times"] = sorted(
        rows,
        key=lambda r: int(str(r["date_range"]).split("-", 1)[0]),
    )
    return target


def fetch(url: str, headers: dict | None = None, data: bytes | None = None) -> bytes:
    req = urllib.request.Request(url, data=data, headers=headers or UA)
    return urllib.request.urlopen(req, timeout=45).read()


def to_24h(token: str) -> str:
    return datetime.strptime(token.strip(), "%I:%M %p").strftime("%H:%M")


def fetch_wybourn_homepage() -> dict[str, tuple[str, str]]:
    html = fetch("https://wybournislamiccentre.org/").decode("utf-8", "replace")
    return {
        name: (to_24h(begins), to_24h(iqamah))
        for name, begins, iqamah in re.findall(
            r'<h4 class="mb-0">([^<]+)</h4>\s*'
            r'<p class="mb-0">Begins:\s*([^<]+)</p>\s*'
            r'<p class="mb-0">Iqamah:\s*([^<]+)</p>',
            html,
        )
    }


def baitul_api_key() -> str:
    home = fetch("https://www.baitulmukarramjamemasjid.com/").decode("utf-8", "replace")
    asset = re.search(r'src="/assets/(index-[A-Za-z0-9_-]+\.js)"', home)
    assert asset, "baitul bundle not found"
    js = fetch(
        f"https://www.baitulmukarramjamemasjid.com/assets/{asset.group(1)}"
    ).decode("utf-8", "replace")
    key = re.search(r'apiKey:"(AIza[^"]+)"', js)
    assert key, "baitul apiKey not found in bundle"
    return key.group(1)


def baitul_id_token(api_key: str) -> str:
    body = fetch(
        f"https://identitytoolkit.googleapis.com/v1/accounts:signUp?key={api_key}",
        headers={**UA, "Content-Type": "application/json"},
        data=b'{"returnSecureToken":true}',
    )
    return json.loads(body)["idToken"]


def baitul_doc(path: str, token: str) -> dict:
    url = (
        "https://firestore.googleapis.com/v1/projects/jellylabsprojects/"
        f"databases/baitulmukarram/documents/{path}"
    )
    return json.loads(
        fetch(url, headers={**UA, "Authorization": f"Bearer {token}"}).decode(
            "utf-8", "replace"
        )
    )


def patch_wybourn() -> list[str]:
    live = fetch_wybourn_homepage()
    dhuhr_adhan, dhuhr_iqamah = live["Zuhr"]
    _, maghrib_iqamah = live["Magrib"]
    _, isha_iqamah = live["Isha"]
    assert dhuhr_adhan == "11:59", live
    assert dhuhr_iqamah == "12:45", live
    assert maghrib_iqamah == "15:55", live
    assert isha_iqamah == "18:45", live

    day11 = {
        "dhuhr": dhuhr_adhan,
        "iq_dhuhr": dhuhr_iqamah,
        "iq_maghrib": maghrib_iqamah,
        "iq_isha": isha_iqamah,
    }

    path, month = load_month("sheffield", "wybourn-islamic-centre", MONTH)
    changes: list[str] = []
    changed = False

    prayer = get_prayer_row(month, 11)
    iq = ensure_daily_iqamah(month, 11)
    assert prayer is not None
    changed |= set_field(
        prayer,
        "dhuhr",
        day11["dhuhr"],
        "wybourn-islamic-centre 2026-12-11 adhan",
        changes,
    )
    changed |= set_field(
        iq,
        "dhuhr",
        day11["iq_dhuhr"],
        "wybourn-islamic-centre 2026-12-11 iqamah",
        changes,
    )
    changed |= set_field(
        iq,
        "maghrib",
        day11["iq_maghrib"],
        "wybourn-islamic-centre 2026-12-11 iqamah",
        changes,
    )
    changed |= set_field(
        iq,
        "isha",
        day11["iq_isha"],
        "wybourn-islamic-centre 2026-12-11 iqamah",
        changes,
    )

    if changed:
        save_month(path, month)
        source = ROOT / "public/data/mosques/gb/sheffield/wybourn-islamic-centre/SOURCE.md"
        text = source.read_text()
        label = "| 11 December |"
        note = (
            f"| 11 December | {day11['dhuhr']} | {day11['iq_dhuhr']} | "
            f"{day11['iq_maghrib']} | {day11['iq_isha']} |\n"
        )
        if label not in text:
            anchor = "| 10 December | 11:59 | 12:45 | 15:55 | 18:45 |\n"
            if anchor in text:
                text = text.replace(anchor, anchor + note)
            else:
                text += note
            # note API 404 if not already
            if "404" not in text:
                text += (
                    "\nAs of 11 December 2026 the dated API returns HTTP 404, so "
                    "unobserved December days cannot be bulk-corrected from that "
                    "feed. Keep applying homepage cards day by day.\n"
                )
            source.write_text(text)
    return changes


def patch_fatima() -> list[str]:
    # MasjidBox landing API is 410 Gone. Use the live homepage widget reading
    # recorded in issue #325 for 11 December 2026.
    want = "17:58"
    path, month = load_month("sheffield", "fatima-community-centre", MONTH)
    changes: list[str] = []
    iq = ensure_daily_iqamah(month, 11)
    if set_field(
        iq,
        "isha",
        want,
        "fatima-community-centre 2026-12-11 iqamah (audit live #325)",
        changes,
    ):
        save_month(path, month)
    return changes


def patch_baitul() -> list[str]:
    token = baitul_id_token(baitul_api_key())
    fields = baitul_doc("prayertimes/times", token)["fields"]

    def s(key: str) -> str:
        return fields[key]["stringValue"]

    live11 = {
        "date_range": "11",
        "fajr": s("fajr_Iqamah"),
        "dhuhr": s("dhuhr_Iqamah"),
        "asr": s("asr_Iqamah"),
        "maghrib": s("maghrib_Iqamah"),
        "isha": s("isha_Iqamah"),
    }
    # Issue #325 verified these against the site today.
    assert live11["fajr"] == "06:44", live11
    assert live11["dhuhr"] == "13:00", live11
    assert live11["asr"] == "14:45", live11
    assert live11["maghrib"] == "15:56", live11
    assert live11["isha"] == "18:45", live11

    jummah = f"{s('jumma1')} / {s('jumma2')}"

    # Dec 1 adhan still carries 30 Nov values; restore from yearlyTables.
    year_doc = baitul_doc("yearlyTables/December", token)
    day1_fields = None
    for entry in year_doc["fields"]["days"]["arrayValue"]["values"]:
        fmap = entry["mapValue"]["fields"]
        day = int(fmap["day"]["integerValue"])
        if day == 1:
            day1_fields = fmap
            break
    assert day1_fields is not None
    day1_adhan = {
        "fajr": to_24h(day1_fields["Fajr"]["stringValue"]),
        "dhuhr": to_24h(day1_fields["Zuhr"]["stringValue"]),
        "asr": to_24h(day1_fields["Asr_H"]["stringValue"]),
        "maghrib": to_24h(day1_fields["Maghrib"]["stringValue"]),
        "isha": to_24h(day1_fields["Isha"]["stringValue"]),
    }
    assert day1_adhan == {
        "fajr": "06:17",
        "dhuhr": "12:00",
        "asr": "14:04",
        "maghrib": "15:55",
        "isha": "17:29",
    }, day1_adhan

    path, month = load_month("sheffield", "baitul-mukarram-sheffield", MONTH)
    changes: list[str] = []
    changed = False

    prayer1 = get_prayer_row(month, 1)
    assert prayer1 is not None
    for field, want in day1_adhan.items():
        changed |= set_field(
            prayer1,
            field,
            want,
            "baitul-mukarram-sheffield 2026-12-01 adhan (yearlyTables)",
            changes,
        )

    if month.get("jummah_iqamah") != jummah:
        changes.append(
            f"baitul-mukarram-sheffield december jummah "
            f"{month.get('jummah_iqamah')} -> {jummah}"
        )
        month["jummah_iqamah"] = jummah
        changed = True

    day = 11
    existing = get_iqamah_row(month, day)
    if existing is None:
        month.setdefault("iqamah_times", []).append(dict(live11))
        month["iqamah_times"] = sorted(
            month["iqamah_times"],
            key=lambda r: int(str(r["date_range"]).split("-", 1)[0]),
        )
        changes.append(
            "baitul-mukarram-sheffield 2026-12-11 iqamah added "
            f"{live11['fajr']}/{live11['dhuhr']}/{live11['asr']}/"
            f"{live11['maghrib']}/{live11['isha']}"
        )
        changed = True
    else:
        for field in ("fajr", "dhuhr", "asr", "maghrib", "isha"):
            changed |= set_field(
                existing,
                field,
                live11[field],
                "baitul-mukarram-sheffield 2026-12-11 iqamah",
                changes,
            )

    if changed or changes:
        save_month(path, month)

    source = ROOT / "public/data/mosques/gb/sheffield/baitul-mukarram-sheffield/SOURCE.md"
    if not source.exists():
        source.write_text(
            """# Baitul Mukarram Jame Masjid, Sheffield

Website: <https://www.baitulmukarramjamemasjid.com> (React SPA).

## Sources

- Adhan: Firestore `yearlyTables/{Month}` (full year).
- Iqamah / Jumu'ah: Firestore `prayertimes/times` (current day only).

Reachable with anonymous Firebase Auth using the public web `apiKey` from the
site's own JS bundle. Do not store that key in the repo.

## Traps

- `prayertimes/times` can lag by a day on its adhan cells. Confirm Fajr against
  today's year-table row before trusting iqamah as "today".
- No full-year iqamah is published; keep one `iqamah_times` row per audited day.
- 1 December 2026 adhan must come from `yearlyTables/December`, not from a
  lagging daily document (that is how 30 November values were written as day 1).
"""
        )
    return changes


def verify() -> None:
    targets = [
        ("sheffield", "wybourn-islamic-centre", 11, "adhan", "dhuhr", "11:59"),
        ("sheffield", "wybourn-islamic-centre", 11, "iqamah", "dhuhr", "12:45"),
        ("sheffield", "wybourn-islamic-centre", 11, "iqamah", "maghrib", "15:55"),
        ("sheffield", "wybourn-islamic-centre", 11, "iqamah", "isha", "18:45"),
        ("sheffield", "fatima-community-centre", 11, "iqamah", "isha", "17:58"),
        ("sheffield", "baitul-mukarram-sheffield", 1, "adhan", "fajr", "06:17"),
        ("sheffield", "baitul-mukarram-sheffield", 1, "adhan", "dhuhr", "12:00"),
        ("sheffield", "baitul-mukarram-sheffield", 1, "adhan", "asr", "14:04"),
        ("sheffield", "baitul-mukarram-sheffield", 1, "adhan", "maghrib", "15:55"),
        ("sheffield", "baitul-mukarram-sheffield", 1, "adhan", "isha", "17:29"),
        ("sheffield", "baitul-mukarram-sheffield", 11, "iqamah", "fajr", "06:44"),
        ("sheffield", "baitul-mukarram-sheffield", 11, "iqamah", "dhuhr", "13:00"),
        ("sheffield", "baitul-mukarram-sheffield", 11, "iqamah", "asr", "14:45"),
        ("sheffield", "baitul-mukarram-sheffield", 11, "iqamah", "maghrib", "15:56"),
        ("sheffield", "baitul-mukarram-sheffield", 11, "iqamah", "isha", "18:45"),
    ]
    for city, mid, day, kind, field, want in targets:
        _, month = load_month(city, mid, MONTH)
        row = get_prayer_row(month, day) if kind == "adhan" else get_iqamah_row(month, day)
        assert row is not None, (mid, day)
        got = row.get(field)
        assert got == want, f"{mid} day {day} {kind}.{field}: {got} != {want}"
    print("verify ok")


def main() -> None:
    all_changes: list[str] = []
    for name, fn in (
        ("wybourn", patch_wybourn),
        ("fatima", patch_fatima),
        ("baitul", patch_baitul),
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
