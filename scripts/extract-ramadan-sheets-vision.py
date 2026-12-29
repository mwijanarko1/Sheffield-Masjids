#!/usr/bin/env python3
"""Vision-extract two Ramadan 2026 adhan-only timetable sheets (29 Dec 2026).

Sources (mosque-published PDFs, vision-read via PyMuPDF renders + PIL bands;
no pdftotext/OCR):
- Jamia Masjid Al-Mustafa (Islamic Centre of Ireland), 8 Coolmine Industrial
  Estate, Dublin 15: https://www.islamiccentre.ie/wp-content/uploads/Ramadan-Timetable-2026.pdf
  Ramadan 1–30 = 18 Feb–19 Mar 2026. Adhan only (no jamaat columns);
  footer prints Jumu'ah: 1st khutbah 12:30 / prayer 13:00, 2nd 13:30 / 14:00
  -> jummah_iqamah "13:00" (first prayer).
- NIMFA (Northern Ireland Muslim Family Association), 7 Rugby Road,
  Belfast BT7 1PS: https://nimfa.co.uk/downloads/ramadan-timetable.pdf
  Ramadan sheet 18 Feb–20 Mar 2026 (rows labelled –/1 … 30). Adhan only;
  no Jumu'ah time printed -> jummah_iqamah "".

Storage follows the repo adhan-only precedent (Bosnia vaktija, Whitehaven
Mosque): iqamah_times [] — no jamaat is printed on either sheet and none is
invented. Only the Ramadan span is published, so month files are partial
(Feb 18–28, Mar 1–19 / Mar 1–20).
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

# (month_file, [(date, fajr, shurooq, dhuhr, asr, maghrib, isha), ...])
MUSTAFA = {
    "february": [
        (18, "05:54", "07:35", "12:40", "15:10", "17:43", "19:18"),
        (19, "05:53", "07:34", "12:41", "15:11", "17:44", "19:19"),
        (20, "05:51", "07:32", "12:41", "15:12", "17:46", "19:21"),
        (21, "05:49", "07:29", "12:41", "15:14", "17:48", "19:23"),
        (22, "05:47", "07:27", "12:41", "15:15", "17:50", "19:25"),
        (23, "05:45", "07:25", "12:41", "15:17", "17:52", "19:26"),
        (24, "05:43", "07:23", "12:40", "15:18", "17:54", "19:28"),
        (25, "05:41", "07:21", "12:40", "15:19", "17:56", "19:30"),
        (26, "05:39", "07:18", "12:40", "15:21", "17:58", "19:32"),
        (27, "05:37", "07:16", "12:40", "15:22", "18:00", "19:33"),
        (28, "05:35", "07:14", "12:40", "15:24", "18:02", "19:35"),
    ],
    "march": [
        (1, "05:33", "07:12", "12:40", "15:25", "18:04", "19:37"),
        (2, "05:31", "07:09", "12:40", "15:26", "18:06", "19:39"),
        (3, "05:28", "07:07", "12:39", "15:28", "18:08", "19:40"),
        (4, "05:26", "07:05", "12:39", "15:29", "18:09", "19:42"),
        (5, "05:24", "07:03", "12:39", "15:30", "18:11", "19:44"),
        (6, "05:22", "07:00", "12:39", "15:32", "18:13", "19:46"),
        (7, "05:20", "06:58", "12:39", "15:33", "18:15", "19:48"),
        (8, "05:17", "06:56", "12:38", "15:34", "18:17", "19:49"),
        (9, "05:15", "06:53", "12:38", "15:36", "18:19", "19:51"),
        (10, "05:13", "06:51", "12:38", "15:37", "18:21", "19:53"),
        (11, "05:11", "06:48", "12:38", "15:38", "18:23", "19:55"),
        (12, "05:08", "06:46", "12:37", "15:39", "18:24", "19:56"),
        (13, "05:06", "06:44", "12:37", "15:41", "18:26", "19:58"),
        (14, "05:04", "06:41", "12:37", "15:42", "18:28", "20:00"),
        (15, "05:01", "06:39", "12:36", "15:43", "18:30", "20:02"),
        (16, "04:59", "06:37", "12:36", "15:44", "18:32", "20:04"),
        (17, "04:56", "06:34", "12:36", "15:45", "18:34", "20:05"),
        (18, "04:54", "06:32", "12:36", "15:47", "18:36", "20:07"),
        (19, "04:52", "06:29", "12:35", "15:48", "18:37", "20:09"),
    ],
}

NIMFA = {
    "february": [
        (18, "05:55", "07:37", "12:39", "15:05", "17:39", "19:15"),
        (19, "05:53", "07:34", "12:39", "15:06", "17:41", "19:17"),
        (20, "05:51", "07:32", "12:39", "15:08", "17:43", "19:19"),
        (21, "05:49", "07:30", "12:39", "15:09", "17:46", "19:21"),
        (22, "05:47", "07:28", "12:39", "15:11", "17:48", "19:22"),
        (23, "05:45", "07:25", "12:38", "15:13", "17:50", "19:24"),
        (24, "05:43", "07:23", "12:38", "15:14", "17:52", "19:26"),
        (25, "05:41", "07:21", "12:38", "15:16", "17:54", "19:28"),
        (26, "05:39", "07:18", "12:38", "15:19", "17:56", "19:30"),
        (27, "05:36", "07:16", "12:38", "15:19", "17:58", "19:32"),
        (28, "05:34", "07:14", "12:38", "15:20", "18:00", "19:33"),
    ],
    "march": [
        (1, "05:32", "07:11", "12:38", "15:21", "18:02", "19:35"),
        (2, "05:30", "07:09", "12:37", "15:23", "18:04", "19:37"),
        (3, "05:28", "07:07", "12:37", "15:24", "18:06", "19:39"),
        (4, "05:25", "07:04", "12:37", "15:26", "18:08", "19:41"),
        (5, "05:23", "07:02", "12:37", "15:27", "18:10", "19:43"),
        (6, "05:21", "06:59", "12:36", "15:29", "18:12", "19:45"),
        (7, "05:18", "06:57", "12:36", "15:30", "18:14", "19:46"),
        (8, "05:16", "06:54", "12:36", "15:31", "18:16", "19:48"),
        (9, "05:14", "06:52", "12:36", "15:33", "18:18", "19:50"),
        (10, "05:11", "06:49", "12:36", "15:34", "18:20", "19:52"),
        (11, "05:09", "06:47", "12:35", "15:35", "18:22", "19:54"),
        (12, "05:07", "06:44", "12:35", "15:37", "18:24", "19:56"),
        (13, "05:04", "06:42", "12:35", "15:38", "18:26", "19:58"),
        (14, "05:02", "06:39", "12:34", "15:39", "18:28", "20:00"),
        (15, "04:59", "06:37", "12:34", "15:40", "18:29", "20:01"),
        (16, "04:57", "06:34", "12:33", "15:42", "18:31", "20:03"),
        (17, "04:54", "06:32", "12:33", "15:43", "18:33", "20:05"),
        (18, "04:52", "06:29", "12:33", "15:44", "18:35", "20:07"),
        (19, "04:49", "06:27", "12:32", "15:45", "18:37", "20:09"),
        (20, "04:47", "06:24", "12:32", "15:46", "18:39", "20:11"),
    ],
}


def mins(t: str) -> int:
    h, m = t.split(":")
    return int(h) * 60 + int(m)


def write_series(slug: str, cc: str, city: str, data: dict, jummah: str) -> None:
    base = ROOT / "public/data/mosques" / cc / city / slug
    base.mkdir(parents=True, exist_ok=True)
    prev = None
    for month_file, rows in data.items():
        prayer = []
        for (d, fajr, shurooq, dhuhr, asr, maghrib, isha) in rows:
            vals = [fajr, shurooq, dhuhr, asr, maghrib, isha]
            assert vals == sorted(vals), f"{slug} {month_file} d{d}: out of order {vals}"
            assert "10:00" <= dhuhr <= "15:00", f"{slug} {month_file} d{d}: dhuhr {dhuhr}"
            if prev is not None:
                for a, b in zip(prev, [mins(v) for v in vals]):
                    assert abs(b - a) <= 4, f"{slug} drift violation at {month_file} d{d}: {prev} -> {vals}"
            prev = [mins(v) for v in vals]
            prayer.append({"date": d, "fajr": fajr, "shurooq": shurooq, "dhuhr": dhuhr,
                           "asr": asr, "maghrib": maghrib, "isha": isha})
        doc = {"month": month_file.upper(), "prayer_times": prayer,
               "iqamah_times": [], "jummah_iqamah": jummah}
        path = base / f"{month_file}.json"
        path.write_text(json.dumps(doc, indent=2) + "\n")
        print(f"  wrote {path.relative_to(ROOT)} ({len(prayer)}d, adhan-only, jummah={jummah!r})")


def main() -> None:
    print("=== jamia-masjid-al-mustafa (Islamic Centre of Ireland Ramadan sheet) ===")
    write_series("jamia-masjid-al-mustafa", "ie", "dublin", MUSTAFA, "13:00")
    print("=== nimfa-mosque-belfast (NIMFA Ramadan sheet) ===")
    write_series("nimfa-mosque-belfast", "gb", "belfast", NIMFA, "")
    print("Done. (Registry NOT touched — see .tmp-new-cities/ramadan-sheets/registry.json)")


if __name__ == "__main__":
    main()
