#!/usr/bin/env python3
"""Fix prayer mismatches from GitHub issue #429 (audit Dec 26–Jan 2).

Mosques:
  - abdullah-quilliam-mosque: 2027-01-02 Asr iqamah 14:00 (audited Jan PDF)
  - faizan-e-siddeeq-e-akbar: Dec 26–27 iqamah from AirMyPrayer id=5
  - jumma-masjid: 2027-01-01 Isha iqamah from Batley feed
  - madina-masjid: Dec 26–31 + Jan 1–2 Fajr/Isha iqamah from Batley feed
  - masjid-e-salaam-preston: full 2027 January from Masjid247 2093
"""
from __future__ import annotations

import json
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "public" / "data" / "mosques"
UA = {"User-Agent": "Sheffield-Masjids/1.0 (fix-issue-429)"}


def fetch(url: str) -> bytes:
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as resp:
        return resp.read()


def hhmm(value: str | None) -> str:
    if not value:
        return ""
    m = re.match(r"(\d{1,2}):(\d{2})", str(value).strip())
    if not m:
        return ""
    return f"{int(m.group(1)):02d}:{m.group(2)}"


def load_json(path: Path) -> dict:
    return json.loads(path.read_text())


def save_json(path: Path, data: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")


def mosque_dir(*parts: str) -> Path:
    return DATA.joinpath(*parts)


def ensure_daily_iqamah(month: dict, day: int) -> dict:
    key = str(day)
    for row in month["iqamah_times"]:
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


def set_field(row: dict, field: str, want: str, label: str, changes: list[str]) -> bool:
    if not want:
        return False
    old = row.get(field)
    if old == want:
        return False
    row[field] = want
    changes.append(f"{label}: {field} {old} -> {want}")
    return True


def batley_day(schedule: dict, iso_date: str) -> dict[str, dict]:
    rows = schedule[iso_date]
    return {r["prayer_name"]: r for r in rows}


def patch_quilliam() -> list[str]:
    path = mosque_dir("gb", "liverpool", "abdullah-quilliam-mosque", "2027", "january.json")
    month = load_json(path)
    changes: list[str] = []
    iq = ensure_daily_iqamah(month, 2)
    set_field(
        iq,
        "asr",
        "14:00",
        "abdullah-quilliam-mosque 2027-01-02 iqamah (audit PDF #429)",
        changes,
    )
    if changes:
        save_json(path, month)
    return changes


def patch_faizan() -> list[str]:
    data = json.loads(fetch("https://www.airmyprayer.co.uk/api/prayertimes?id=5"))
    assert data["today"]["date"] == "2026-12-26", data["today"]["date"]
    assert data["tomorrow"]["date"] == "2026-12-27", data["tomorrow"]["date"]
    path = mosque_dir("gb", "aylesbury", "faizan-e-siddeeq-e-akbar", "december.json")
    month = load_json(path)
    changes: list[str] = []

    def apply_day(day: int, block: dict, update_jummah: bool) -> None:
        jamaat = block["jamaat"]
        iq = ensure_daily_iqamah(month, day)
        label = f"faizan-e-siddeeq-e-akbar 2026-12-{day:02d} iqamah (AirMyPrayer)"
        for field in ("fajr", "dhuhr", "asr", "maghrib", "isha"):
            set_field(iq, field, hhmm(jamaat[field]), label, changes)
        if update_jummah:
            jummah = " / ".join(
                hhmm(jamaat[k]) for k in ("jummah1", "jummah2") if jamaat.get(k)
            )
            if jummah and month.get("jummah_iqamah") != jummah:
                old = month.get("jummah_iqamah")
                month["jummah_iqamah"] = jummah
                changes.append(f"faizan-e-siddeeq-e-akbar jummah {old} -> {jummah}")

    apply_day(26, data["today"], update_jummah=True)
    apply_day(27, data["tomorrow"], update_jummah=False)
    if changes:
        save_json(path, month)
    return changes


def patch_jumma() -> list[str]:
    data = json.loads(
        fetch(
            "https://batleysalaahtimes.com/api/monthly-timetable.php"
            "?mosque_id=30&month=2027-01"
        )
    )
    by_name = batley_day(data["monthly_schedule"], "2027-01-01")
    want = hhmm(by_name["Isha"]["jamaat_time"])
    assert want == "18:00", want
    path = mosque_dir("gb", "batley", "jumma-masjid", "2027", "january.json")
    month = load_json(path)
    changes: list[str] = []
    iq = ensure_daily_iqamah(month, 1)
    set_field(
        iq,
        "isha",
        want,
        "jumma-masjid 2027-01-01 iqamah (Batley feed)",
        changes,
    )
    if changes:
        save_json(path, month)
    return changes


def patch_madina() -> list[str]:
    changes: list[str] = []

    dec = json.loads(
        fetch(
            "https://batleysalaahtimes.com/api/monthly-timetable.php"
            "?mosque_id=25&month=2026-12"
        )
    )
    path_dec = mosque_dir("gb", "batley", "madina-masjid", "december.json")
    month_dec = load_json(path_dec)
    for day in range(26, 32):
        by_name = batley_day(dec["monthly_schedule"], f"2026-12-{day:02d}")
        iq = ensure_daily_iqamah(month_dec, day)
        label = f"madina-masjid 2026-12-{day:02d} iqamah (Batley feed)"
        set_field(iq, "fajr", hhmm(by_name["Fajr"]["jamaat_time"]), label, changes)
        set_field(iq, "isha", hhmm(by_name["Isha"]["jamaat_time"]), label, changes)
    assert ensure_daily_iqamah(month_dec, 26)["fajr"] == "07:00"
    assert ensure_daily_iqamah(month_dec, 30)["isha"] == "19:00"
    if any("madina-masjid 2026-12" in c for c in changes):
        save_json(path_dec, month_dec)

    jan = json.loads(
        fetch(
            "https://batleysalaahtimes.com/api/monthly-timetable.php"
            "?mosque_id=25&month=2027-01"
        )
    )
    path_jan = mosque_dir("gb", "batley", "madina-masjid", "2027", "january.json")
    month_jan = load_json(path_jan)
    for day in (1, 2):
        by_name = batley_day(jan["monthly_schedule"], f"2027-01-{day:02d}")
        iq = ensure_daily_iqamah(month_jan, day)
        label = f"madina-masjid 2027-01-{day:02d} iqamah (Batley feed)"
        set_field(iq, "fajr", hhmm(by_name["Fajr"]["jamaat_time"]), label, changes)
        set_field(iq, "isha", hhmm(by_name["Isha"]["jamaat_time"]), label, changes)
    assert ensure_daily_iqamah(month_jan, 1)["fajr"] == "07:00"
    if any("madina-masjid 2027-01" in c for c in changes):
        save_json(path_jan, month_jan)
    return changes


def patch_salaam_january() -> list[str]:
    raw = fetch(
        "https://cdn.masjid247.com/jsonfiles/timetables/2093/2027/1.json.gz"
    ).decode("utf-8-sig")
    data = json.loads(raw)
    assert str(data.get("masjidId")) == "2093", data.get("masjidId")
    assert str(data.get("year")) == "2027" and str(data.get("month")) == "1"

    prayer_times = []
    iqamah_times = []
    jummah_parts: list[str] = []
    for row in data["days"]:
        day = int(row["date"])
        prayer_times.append(
            {
                "date": day,
                "fajr": hhmm(row["begFajr"]),
                "shurooq": hhmm(row["sunrise"]),
                "dhuhr": hhmm(row["begDhuhr"]),
                "asr": hhmm(row["begAsar"]),
                "maghrib": hhmm(row["begMaghrib"]),
                "isha": hhmm(row["begEsha"]),
            }
        )
        iqamah_times.append(
            {
                "date_range": str(day),
                "fajr": hhmm(row["jamFajr"]) or hhmm(row["begFajr"]),
                "dhuhr": hhmm(row["jamDhuhr"]) or hhmm(row["begDhuhr"]),
                "asr": hhmm(row["jamAsar"]) or hhmm(row["begAsar"]),
                "maghrib": hhmm(row["jamMaghrib"]) or hhmm(row["begMaghrib"]),
                "isha": hhmm(row["jamEsha"]) or hhmm(row["begEsha"]),
            }
        )
        if not jummah_parts:
            for key in ("jummah1", "jummah2"):
                t = hhmm(row.get(key))
                if t:
                    jummah_parts.append(t)

    assert len(prayer_times) == 31
    assert prayer_times[0]["fajr"] == "06:46"
    assert iqamah_times[0]["fajr"] == "07:00"
    assert iqamah_times[0]["isha"] == "18:30"
    assert prayer_times[1]["maghrib"] == "16:06"
    jummah = " / ".join(jummah_parts)
    assert jummah == "12:40 / 13:30", jummah

    path = mosque_dir("gb", "preston", "masjid-e-salaam-preston", "2027", "january.json")
    existed = path.exists()
    month = {
        "month": "JANUARY",
        "prayer_times": prayer_times,
        "iqamah_times": iqamah_times,
        "jummah_iqamah": jummah,
    }
    save_json(path, month)
    action = "updated" if existed else "created"
    return [
        f"masjid-e-salaam-preston 2027/january.json {action} "
        f"(Masjid247 2093, {len(prayer_times)} days, jummah {jummah})"
    ]


def verify() -> None:
    q = load_json(
        mosque_dir("gb", "liverpool", "abdullah-quilliam-mosque", "2027", "january.json")
    )
    assert ensure_daily_iqamah(q, 2)["asr"] == "14:00"

    a = load_json(mosque_dir("gb", "aylesbury", "faizan-e-siddeeq-e-akbar", "december.json"))
    assert ensure_daily_iqamah(a, 26) == {
        **{k: ensure_daily_iqamah(a, 26)[k] for k in ensure_daily_iqamah(a, 26)},
    }
    d26 = ensure_daily_iqamah(a, 26)
    assert d26["asr"] == "14:30" and d26["isha"] == "18:45"
    d27 = ensure_daily_iqamah(a, 27)
    assert d27["fajr"] == "07:30" and d27["asr"] == "14:30" and d27["isha"] == "18:45"
    assert d27["dhuhr"] == "13:00" and d27["maghrib"] == "16:03"

    j = load_json(mosque_dir("gb", "batley", "jumma-masjid", "2027", "january.json"))
    assert ensure_daily_iqamah(j, 1)["isha"] == "18:00"

    mdec = load_json(mosque_dir("gb", "batley", "madina-masjid", "december.json"))
    for day in range(26, 32):
        assert ensure_daily_iqamah(mdec, day)["fajr"] == "07:00"
    assert ensure_daily_iqamah(mdec, 30)["isha"] == "19:00"

    mjan = load_json(mosque_dir("gb", "batley", "madina-masjid", "2027", "january.json"))
    assert ensure_daily_iqamah(mjan, 1)["fajr"] == "07:00"
    assert ensure_daily_iqamah(mjan, 2)["fajr"] == "07:00"

    s = load_json(
        mosque_dir("gb", "preston", "masjid-e-salaam-preston", "2027", "january.json")
    )
    assert len(s["prayer_times"]) == 31
    assert s["prayer_times"][0]["dhuhr"] == "12:19"
    assert s["iqamah_times"][0]["asr"] == "15:00"
    assert s["jummah_iqamah"] == "12:40 / 13:30"
    print("verify ok")


def main() -> None:
    all_changes: list[str] = []
    for name, fn in (
        ("quilliam-jan2-asr", patch_quilliam),
        ("faizan-dec26-27", patch_faizan),
        ("jumma-jan1-isha", patch_jumma),
        ("madina-fajr-isha", patch_madina),
        ("salaam-jan-2027", patch_salaam_january),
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
