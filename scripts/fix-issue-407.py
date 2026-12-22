#!/usr/bin/env python3
"""Fix audited prayer mismatches from issue #407 (Dec 22-29, 2026).

Sources verified before write (no astronomical calculation):
  - MasjidBox site widgets (rolling window) for Aisha, Bishopbriggs,
    Daar Al-Hadeeth, Dar Ul Isra, Faizan Derby, Fatima, Madni Cardiff,
    As-Sahabah, Ibrahim, Umar Cardiff, Uthman Cardiff, SGM, Taybah, UKIM
  - Al-Madina Association prayerData.js (mosque-owned)
  - Al-Manar Dec PDF: Isha iqamah banner 19:00 (Fajr held — source conflict)
  - Al Furqan Dec image: Maghrib jamaat = begin 16:00 on Dec 29
  - Didsbury Dec PDF Latestv2: Dhuhr prayer 13:20 on Dec 29
  - SWIC Dec image: iqamah = Athan +10 except Maghrib/Isha
  - Batley Salaah Times feed (Madina Batley Fajr jamaat)
  - Dewsbury Salaah Times feed (Uthman Isha start)
  - MosquePrayerApp TV JSON (Firth Park, Quba) — branded-app publisher
"""
from __future__ import annotations

import json
import re
import urllib.request
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
UA = {
    "User-Agent": "sheffield-masjids/1.0",
    "Accept": "text/html,application/json",
}
MONTH = "december"


def fetch(url: str, headers: dict | None = None) -> bytes:
    req = urllib.request.Request(url, headers=headers or UA)
    return urllib.request.urlopen(req, timeout=45).read()


def load_month(*parts: str) -> tuple[Path, dict]:
    path = ROOT.joinpath("public/data/mosques", *parts, f"{MONTH}.json")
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


def ensure_prayer_row(month: dict, day: int) -> dict:
    existing = get_prayer_row(month, day)
    if existing is not None:
        return existing
    row = {
        "date": day,
        "fajr": "",
        "shurooq": "",
        "dhuhr": "",
        "asr": "",
        "maghrib": "",
        "isha": "",
    }
    month.setdefault("prayer_times", []).append(row)
    month["prayer_times"] = sorted(month["prayer_times"], key=lambda r: r["date"])
    return row


def hhmm(value: str | None) -> str:
    if not value:
        return ""
    m = re.match(r"(\d{1,2}):(\d{2})", str(value).strip())
    if not m:
        return ""
    return f"{int(m.group(1)):02d}:{m.group(2)}"


def normalize_jummah(hhmm_s: str) -> str:
    hour, minute = map(int, hhmm_s.split(":"))
    if hour == 0:
        return f"12:{minute:02d}"
    if 1 <= hour <= 6:
        return f"{hour + 12:02d}:{minute:02d}"
    return f"{hour:02d}:{minute:02d}"


def fetch_site_widget(
    widget_key: str, referer: str
) -> tuple[dict[int, dict], str]:
    url = f"https://masjidbox.com/w/{widget_key}?i=0&v=0.1.2-beta.2"
    html = fetch(url, headers={**UA, "Referer": referer, "Accept": "text/html"}).decode(
        "utf-8", "replace"
    )
    days: dict[int, dict] = {}
    pattern = re.compile(
        r'fajr:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'date:"(2026-12-\d{2})T00:00:00Z",'
        r'sunrise:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'dhuhr:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'asr:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'maghrib:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'isha:"(2026-12-\d{2}T\d{2}:\d{2}):00Z"'
        r".{0,500}?"
        r"iqamah:\$R\[\d+\]=\{"
        r'fajr:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'dhuhr:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'asr:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'maghrib:"(2026-12-\d{2}T\d{2}:\d{2}):00Z",'
        r'isha:"(2026-12-\d{2}T\d{2}:\d{2}):00Z"',
        re.S,
    )

    def wall(token: str) -> str:
        return token.split("T", 1)[1]

    for m in pattern.finditer(html):
        day = int(m.group(2).split("-")[2])
        days[day] = {
            "fajr": wall(m.group(1)),
            "shurooq": wall(m.group(3)),
            "dhuhr": wall(m.group(4)),
            "asr": wall(m.group(5)),
            "maghrib": wall(m.group(6)),
            "isha": wall(m.group(7)),
            "iq_fajr": wall(m.group(8)),
            "iq_dhuhr": wall(m.group(9)),
            "iq_asr": wall(m.group(10)),
            "iq_maghrib": wall(m.group(11)),
            "iq_isha": wall(m.group(12)),
        }
    if not days:
        raise RuntimeError(f"No timetable parsed from widget {widget_key}")

    jummah = ""
    friday_blocks = re.findall(
        r'date:"(2026-12-\d{2})T00:00:00Z".{0,800}?iqamah:\$R\[\d+\]=\{.{0,400}?'
        r"jumuah:\$R\[\d+\]=(\[[^\]]+\])",
        html,
        re.S,
    )
    # Prefer the last (iqamah) jumuah array when multiple appear near Friday.
    by_date: dict[str, list[str]] = {}
    for date_iso, arr_raw in friday_blocks:
        times = re.findall(r"T(\d{2}:\d{2}):00Z", arr_raw)
        normalized = []
        for t in times:
            nt = normalize_jummah(t)
            if nt not in normalized:
                normalized.append(nt)
        if normalized:
            by_date[date_iso] = normalized
    if by_date:
        # Use most recent Friday in the window
        latest = sorted(by_date)[-1]
        jummah = " / ".join(by_date[latest])
    return days, jummah


def patch_widget_days(
    *parts: str,
    widget: str,
    referer: str,
    days: list[int] | None = None,
    fields: str = "both",
    update_jummah: bool = False,
) -> list[str]:
    live, jummah = fetch_site_widget(widget, referer)
    path, month = load_month(*parts)
    changes: list[str] = []
    slug = parts[-1]
    target_days = days or sorted(live)
    for day in target_days:
        if day not in live:
            continue
        row = live[day]
        if fields in {"both", "adhan"}:
            prayer = ensure_prayer_row(month, day)
            label = f"{slug} 2026-12-{day:02d} adhan (MasjidBox widget)"
            for field in ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"):
                set_field(prayer, field, row[field], label, changes)
        if fields in {"both", "iqamah"}:
            iq = ensure_daily_iqamah(month, day)
            label = f"{slug} 2026-12-{day:02d} iqamah (MasjidBox widget)"
            set_field(iq, "fajr", row["iq_fajr"], label, changes)
            set_field(iq, "dhuhr", row["iq_dhuhr"], label, changes)
            set_field(iq, "asr", row["iq_asr"], label, changes)
            set_field(iq, "maghrib", row["iq_maghrib"], label, changes)
            set_field(iq, "isha", row["iq_isha"], label, changes)
    if update_jummah and jummah and month.get("jummah_iqamah") != jummah:
        old = month.get("jummah_iqamah")
        month["jummah_iqamah"] = jummah
        changes.append(f"{slug} jummah {old} -> {jummah}")
    if changes:
        save_month(path, month)
    return changes


def patch_al_madina() -> list[str]:
    js = fetch("https://almadinaassociation.org/js/prayerData.js").decode(
        "utf-8", "replace"
    )
    path, month = load_month("us", "minneapolis", "al-madina-association")
    changes: list[str] = []
    for day in range(22, 30):
        key = f"2026-12-{day:02d}"
        m = re.search(rf'"{key}"\s*:\s*\{{([^}}]+)\}}', js)
        assert m, f"missing {key} in prayerData.js"
        block = m.group(1)
        raw = re.search(r'"fajr_iqamah"\s*:\s*"([^"]+)"', block)
        assert raw, key
        want = datetime.strptime(raw.group(1).strip(), "%I:%M %p").strftime("%H:%M")
        iq = ensure_daily_iqamah(month, day)
        set_field(
            iq,
            "fajr",
            want,
            f"al-madina-association 2026-12-{day:02d} iqamah (prayerData.js)",
            changes,
        )
    if changes:
        save_month(path, month)
    return changes


def patch_al_manar() -> list[str]:
    """Isha iqamah banner is 19:00 for December; Fajr held (source conflict)."""
    path, month = load_month("gb", "cardiff", "al-manar-centre")
    changes: list[str] = []
    for day in range(1, 32):
        if get_iqamah_row(month, day) is None and get_prayer_row(month, day) is None:
            continue
        iq = ensure_daily_iqamah(month, day)
        set_field(
            iq,
            "isha",
            "19:00",
            f"al-manar-centre 2026-12-{day:02d} iqamah (Dec PDF Isha banner)",
            changes,
        )
    if changes:
        save_month(path, month)
    return changes


def patch_alfurqan() -> list[str]:
    path, month = load_month("gb", "manchester", "alfurqan-islamic-centre")
    changes: list[str] = []
    iq = ensure_daily_iqamah(month, 29)
    set_field(
        iq,
        "maghrib",
        "16:00",
        "alfurqan-islamic-centre 2026-12-29 iqamah (Dec image M/RIB)",
        changes,
    )
    if changes:
        save_month(path, month)
    return changes


def patch_didsbury() -> list[str]:
    path, month = load_month("gb", "manchester", "didsbury-mosque")
    changes: list[str] = []
    iq = ensure_daily_iqamah(month, 29)
    set_field(
        iq,
        "dhuhr",
        "13:20",
        "didsbury-mosque 2026-12-29 iqamah (PDF Latestv2)",
        changes,
    )
    if changes:
        save_month(path, month)
    return changes


def patch_swic() -> list[str]:
    """Iqamah = Athan +10 except Maghrib/Isha (printed footer).

    Start and Athan columns are distinct; Dhuhr/Asr iqamah use Athan+10.
    Audit Dec 29 published: Dhuhr 12:40, Asr 14:30.
    """
    path, month = load_month("gb", "cardiff", "south-wales-islamic-centre")
    changes: list[str] = []
    iq = ensure_daily_iqamah(month, 29)
    label = "south-wales-islamic-centre 2026-12-29 iqamah (Dec image Athan+10)"
    set_field(iq, "dhuhr", "12:40", label, changes)
    set_field(iq, "asr", "14:30", label, changes)
    if changes:
        save_month(path, month)
    return changes


def patch_batley_madina() -> list[str]:
    data = json.loads(
        fetch(
            "https://batleysalaahtimes.com/api/monthly-timetable.php"
            "?mosque_id=25&month=2026-12"
        ).decode()
    )
    row = next(
        p
        for p in data["monthly_schedule"]["2026-12-29"]
        if p["prayer_name"] == "Fajr"
    )
    want = hhmm(row["jamaat_time"])
    assert want == "07:30", want
    path, month = load_month("gb", "batley", "madina-masjid")
    changes: list[str] = []
    iq = ensure_daily_iqamah(month, 29)
    set_field(
        iq,
        "fajr",
        want,
        "madina-masjid 2026-12-29 iqamah (Batley feed)",
        changes,
    )
    if changes:
        save_month(path, month)
    return changes


def patch_uthman_dewsbury() -> list[str]:
    data = json.loads(
        fetch(
            "https://dewsburysalaahtimes.com/management/api/v1/prayers/"
            "monthly-timetable.php?mosque_id=100017&month=2026-12"
        ).decode()
    )
    isha = next(
        p
        for p in data["monthly_schedule"]["2026-12-29"]
        if p["prayer_name"] == "Isha"
    )
    want = hhmm(isha["start_time"])
    assert want == "17:44", want
    path, month = load_month("gb", "dewsbury", "masjid-uthman")
    changes: list[str] = []
    prayer = ensure_prayer_row(month, 29)
    set_field(
        prayer,
        "isha",
        want,
        "masjid-uthman 2026-12-29 adhan (Dewsbury feed)",
        changes,
    )
    if changes:
        save_month(path, month)
    return changes


def patch_mosqueprayerapp(
    *parts: str, api_slug: str, day: int, iqamah_fields: list[str]
) -> list[str]:
    data = json.loads(fetch(f"https://mosqueprayerapp.com/api/tv/{api_slug}").decode())
    row = next(d for d in data["days"] if d.get("date") == f"2026-12-{day:02d}")
    path, month = load_month(*parts)
    changes: list[str] = []
    slug = parts[-1]
    iq = ensure_daily_iqamah(month, day)
    mapping = {
        "fajr": "fajr_iqamah",
        "dhuhr": "dhuhur_iqamah",
        "asr": "asr_iqamah",
        "maghrib": "maghrib_iqamah",
        "isha": "isha_iqamah",
    }
    for field in iqamah_fields:
        want = hhmm(row[mapping[field]])
        set_field(
            iq,
            field,
            want,
            f"{slug} 2026-12-{day:02d} iqamah (MosquePrayerApp)",
            changes,
        )
    if changes:
        save_month(path, month)
    return changes


def main() -> None:
    # For rolling MasjidBox windows, sync all available widget days so Dec 29
    # and refreshed adjacent days stay aligned with the live embed.
    widgets = [
        (
            "aisha-mosque-and-islamic-centre",
            lambda: patch_widget_days(
                "gb",
                "walsall",
                "aisha-mosque-and-islamic-centre",
                widget="dWCUvPqdYySi7Xe7bkszV",
                referer="https://www.aishamosque.org.uk/",
                fields="both",
            ),
        ),
        (
            "bishopbriggs-islamic-community-centre",
            lambda: patch_widget_days(
                "gb",
                "glasgow",
                "bishopbriggs-islamic-community-centre",
                widget="CDIGoE28-UNnJ6rrpj09f",
                referer="https://www.bishopbriggsicc.org.uk/",
                fields="both",
            ),
        ),
        (
            "daar-hadeeth-masjid",
            lambda: patch_widget_days(
                "gb",
                "london",
                "daar-hadeeth-masjid",
                widget="s6cOczHPCKu4Wup8JSqCG",
                referer="https://www.daarhadeeth.org/",
                fields="both",
            ),
        ),
        (
            "dar-ul-isra",
            lambda: patch_widget_days(
                "gb",
                "cardiff",
                "dar-ul-isra",
                widget="PLUbjQBK0yDEf60gYvLpd",
                referer="https://darulisra.org.uk/",
                fields="both",
                update_jummah=True,
            ),
        ),
        (
            "faizan-e-madinah-derby",
            lambda: patch_widget_days(
                "gb",
                "derby",
                "faizan-e-madinah-derby",
                widget="zkXUrXojszEfoq1FiPoz5",
                referer="https://www.faizanemadinahderby.com/",
                fields="both",
                update_jummah=True,
            ),
        ),
        (
            "fatima-community-centre",
            lambda: patch_widget_days(
                "gb",
                "sheffield",
                "fatima-community-centre",
                widget="HPdVHtEGzR4rSCOX7ywiO",
                referer="https://fatimacentre.org.uk/",
                fields="both",
            ),
        ),
        (
            "madni-masjid-cardiff",
            lambda: patch_widget_days(
                "gb",
                "cardiff",
                "madni-masjid-cardiff",
                widget="VuziCYPhz4zBbJYSzcmJY",
                referer="https://madnicardiff.co.uk/",
                fields="both",
                update_jummah=True,
            ),
        ),
        (
            "masjid-as-sahabah",
            lambda: patch_widget_days(
                "gb",
                "london",
                "masjid-as-sahabah",
                widget="qr5YbXShClECg8qrrg9sa",
                referer="https://www.masjidassahabah.com/",
                fields="both",
            ),
        ),
        (
            "masjid-ibrahim",
            lambda: patch_widget_days(
                "gb",
                "slough",
                "masjid-ibrahim",
                widget="Lfb5XVKR0Zddo8f8v6FyK",
                referer="https://www.sloughummahtrust.org/",
                fields="both",
                update_jummah=True,
            ),
        ),
        (
            "masjid-umar-cardiff",
            lambda: patch_widget_days(
                "gb",
                "cardiff",
                "masjid-umar-cardiff",
                widget="32kxHPItT45e7xnq5TQtn",
                referer="https://masjidumarcardiff.org/",
                fields="both",
                update_jummah=True,
            ),
        ),
        (
            "masjid-uthman-cardiff",
            lambda: patch_widget_days(
                "gb",
                "cardiff",
                "masjid-uthman-cardiff",
                widget="8MuBiHc7N1rYNy1Hl3aGC",
                referer="https://uthmanmosque.co.uk/",
                fields="both",
                update_jummah=True,
            ),
        ),
        (
            "sheffield-grand-mosque",
            lambda: patch_widget_days(
                "gb",
                "sheffield",
                "sheffield-grand-mosque",
                widget="l1g5FF8RiE8IN5A584a8m",
                referer="https://sheffieldgrandmosque.co.uk/",
                fields="both",
            ),
        ),
        (
            "taybah-masjid",
            lambda: patch_widget_days(
                "gb",
                "nottingham",
                "taybah-masjid",
                widget="uE9lGWaGPZaRvWfz1EkLd",
                referer="https://taybahmasjid.com/",
                fields="both",
                update_jummah=True,
            ),
        ),
        (
            "ukim-madina-masjid-newbold",
            lambda: patch_widget_days(
                "gb",
                "rochdale",
                "ukim-madina-masjid-newbold",
                widget="PWBLrueLA4SvrYgZZ_B5q",
                referer="https://madinamasjidnewbold.co.uk/",
                fields="both",
                update_jummah=True,
            ),
        ),
    ]

    other = [
        ("al-madina-association", patch_al_madina),
        ("al-manar-centre", patch_al_manar),
        ("alfurqan-islamic-centre", patch_alfurqan),
        ("didsbury-mosque", patch_didsbury),
        ("south-wales-islamic-centre", patch_swic),
        ("madina-masjid", patch_batley_madina),
        ("masjid-uthman", patch_uthman_dewsbury),
        (
            "firth-park-cultural-centre",
            lambda: patch_mosqueprayerapp(
                "gb",
                "sheffield",
                "firth-park-cultural-centre",
                api_slug="fpcc",
                day=29,
                iqamah_fields=["maghrib", "isha"],
            ),
        ),
        (
            "masjid-quba-education-centre",
            lambda: patch_mosqueprayerapp(
                "gb",
                "sheffield",
                "masjid-quba-education-centre",
                api_slug="masjidquba",
                day=29,
                iqamah_fields=["isha"],
            ),
        ),
    ]

    all_changes: list[tuple[str, list[str]]] = []
    for name, runner in widgets + other:
        print(f"=== {name} ===")
        changes = runner()
        for line in changes:
            print(f"  {line}")
        if not changes:
            print("  (no changes)")
        all_changes.append((name, changes))

    total = sum(len(c) for _, c in all_changes)
    touched = sum(1 for _, c in all_changes if c)
    print(f"\nDone: {total} field changes across {touched} mosques")


if __name__ == "__main__":
    main()
