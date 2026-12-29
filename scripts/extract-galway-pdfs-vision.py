#!/usr/bin/env python3
"""Galway Islamic Cultural Centre — vision transcription of printed monthly PDFs.

Source PDFs (downloaded 2026-12-29 with browser UA, 200 OK, 1 page each):
  https://gicc.ie/timetable/{January..August}.pdf
Each sheet: title "Prayer Times for Galway, Ireland / {Month}",
columns DATE | FAJR | SUNRISE | DHUHR | ASR | MAGHRIB | ISHA,
footer "Official Prayer Times for Galway by Galway Islamic Cultural Centre".
(Month title and footer verified visually per sheet during extraction; see
.tmp-new-cities/galway-pdfs/REPORT.md.)

Method: PyMuPDF render at 200 dpi -> PIL bands resized 2x -> vision read of
band PNGs. No pdftotext/OCR/text extraction was used. Values below are the
printed 12h times EXACTLY as read from the band images (no am/pm on sheets).

12h -> 24h conversion (printed without am/pm):
  FAJR, SUNRISE: morning, hour as printed (2-8).
  DHUHR: 12:xx stays 12:xx; 1:xx -> 13:xx.
  ASR, MAGHRIB, ISHA: afternoon/evening, hour + 12
    (e.g. ASR 2:14 -> 14:14, MAGHRIB 10:11 -> 22:11, ISHA 11:41 -> 23:41).

March summertime note (printed on the March sheet):
  "Summertime starts on the Sunday following the fourth Saturday in March.
   Add one hour to figures after summertime starts."
In 2026 that Sunday is 29 March. The March figures show no jump on the
29th (they remain on winter time), and April 1 is continuous with
March 31 + 1h, so stored times for 2026-03-29/30/31 = printed + 60 minutes.
(Mar 28 stored 04:40/06:19/12:44/16:09/19:05/20:37 ->
 Mar 29 stored 05:38/07:16/13:43/17:10/20:07/21:39.)

May/June/July sheets also print: "'Isha time is estimated at 1.5 hour
after Maghrib (or slightly more)" for the red-glow period. The printed
ISHA figures are transcribed as printed.

Storage: adhan-only (repo precedent: Bosnia vaktija / Whitehaven Mosque).
Writes january.json..august.json (2026 root files) with iqamah_times=[]
and jummah_iqamah="" — the sheets print no jamaat and no Jumu'ah time.
September-December 2026 files (mosque API rows, full iqamah) are NEVER
opened for writing; their SHA-256 hashes are checked before/after.
"""

import calendar
import hashlib
import json
from datetime import datetime, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MOSQUE_DIR = ROOT / "public/data/mosques/ie/galway/galway-islamic-cultural-centre"

COLUMNS = ["fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha"]
# Columns printed in the morning (no +12); the rest are PM (+12, 12 stays 12).
PM_COLUMNS = {"dhuhr", "asr", "maghrib", "isha"}

# DST spring-forward 2026 (Ireland): clocks go forward Sun 29 Mar 2026.
# The March sheet's printed figures stay on winter time, so Mar 29-31 are
# stored +60min (see docstring). Drift check exempts 2026-03-29.
DST_START = (3, 29)  # (month, day)
DST_END = (10, 25)   # not in Jan-Aug scope; documented for completeness

# Raw printed 12h values as read from the 200dpi band images:
# each line "date fajr sunrise dhuhr asr maghrib isha"
RAW = {
"JANUARY": """
1 6:54 8:48 12:41 2:14 4:31 6:18
2 6:54 8:48 12:42 2:15 4:32 6:19
3 6:54 8:48 12:42 2:16 4:33 6:20
4 6:54 8:47 12:43 2:17 4:34 6:21
5 6:54 8:47 12:43 2:18 4:35 6:22
6 6:54 8:47 12:44 2:19 4:37 6:23
7 6:53 8:46 12:44 2:20 4:38 6:24
8 6:53 8:46 12:45 2:21 4:39 6:26
9 6:53 8:45 12:45 2:22 4:41 6:27
10 6:52 8:45 12:45 2:23 4:42 6:28
11 6:52 8:44 12:46 2:25 4:44 6:29
12 6:51 8:43 12:46 2:26 4:45 6:30
13 6:51 8:42 12:46 2:27 4:47 6:32
14 6:50 8:42 12:47 2:28 4:48 6:33
15 6:50 8:41 12:47 2:30 4:50 6:34
16 6:49 8:40 12:47 2:31 4:51 6:36
17 6:48 8:39 12:48 2:32 4:53 6:37
18 6:48 8:38 12:48 2:34 4:55 6:38
19 6:47 8:37 12:48 2:35 4:56 6:40
20 6:46 8:35 12:49 2:36 4:58 6:41
21 6:45 8:34 12:49 2:38 5:00 6:43
22 6:44 8:33 12:49 2:39 5:02 6:44
23 6:43 8:32 12:50 2:41 5:03 6:46
24 6:42 8:31 12:50 2:42 5:05 6:47
25 6:41 8:29 12:50 2:44 5:07 6:49
26 6:40 8:28 12:50 2:45 5:09 6:50
27 6:39 8:26 12:51 2:47 5:11 6:52
28 6:38 8:25 12:51 2:48 5:13 6:54
29 6:37 8:23 12:51 2:50 5:14 6:55
30 6:35 8:22 12:51 2:51 5:16 6:57
31 6:34 8:20 12:51 2:53 5:18 6:58
""",
"FEBRUARY": """
1 6:33 8:19 12:51 2:54 5:20 7:00
2 6:31 8:17 12:52 2:56 5:22 7:02
3 6:30 8:15 12:52 2:57 5:24 7:03
4 6:29 8:14 12:52 2:59 5:26 7:05
5 6:27 8:12 12:52 3:01 5:28 7:07
6 6:26 8:10 12:52 3:02 5:30 7:08
7 6:24 8:08 12:52 3:04 5:32 7:10
8 6:23 8:06 12:52 3:05 5:34 7:12
9 6:21 8:05 12:52 3:07 5:36 7:13
10 6:20 8:03 12:52 3:08 5:38 7:15
11 6:18 8:01 12:52 3:10 5:40 7:17
12 6:16 7:59 12:52 3:11 5:42 7:19
13 6:15 7:57 12:52 3:13 5:44 7:20
14 6:13 7:55 12:52 3:14 5:46 7:22
15 6:11 7:53 12:52 3:16 5:48 7:24
16 6:09 7:51 12:52 3:17 5:50 7:25
17 6:07 7:49 12:52 3:19 5:52 7:27
18 6:06 7:47 12:52 3:20 5:54 7:29
19 6:04 7:45 12:52 3:22 5:56 7:31
20 6:02 7:43 12:52 3:23 5:58 7:32
21 6:00 7:40 12:52 3:25 6:00 7:34
22 5:58 7:38 12:52 3:26 6:01 7:36
23 5:56 7:36 12:52 3:28 6:03 7:38
24 5:54 7:34 12:52 3:29 6:05 7:39
25 5:52 7:32 12:52 3:31 6:07 7:41
26 5:50 7:30 12:51 3:32 6:09 7:43
27 5:48 7:27 12:51 3:34 6:11 7:45
28 5:46 7:25 12:51 3:35 6:13 7:46
""",
"MARCH": """
1 5:44 7:23 12:51 3:36 6:15 7:48
2 5:42 7:21 12:51 3:38 6:17 7:50
3 5:40 7:18 12:51 3:39 6:19 7:52
4 5:37 7:16 12:50 3:40 6:21 7:53
5 5:35 7:14 12:50 3:42 6:23 7:55
6 5:33 7:11 12:50 3:43 6:24 7:57
7 5:31 7:09 12:50 3:44 6:26 7:59
8 5:29 7:07 12:49 3:46 6:28 8:01
9 5:26 7:04 12:49 3:47 6:30 8:02
10 5:24 7:02 12:49 3:48 6:32 8:04
11 5:22 7:00 12:49 3:50 6:34 8:06
12 5:19 6:57 12:48 3:51 6:36 8:08
13 5:17 6:55 12:48 3:52 6:38 8:09
14 5:15 6:52 12:48 3:53 6:39 8:11
15 5:12 6:50 12:48 3:54 6:41 8:13
16 5:10 6:48 12:47 3:56 6:43 8:15
17 5:08 6:45 12:47 3:57 6:45 8:17
18 5:05 6:43 12:47 3:58 6:47 8:18
19 5:03 6:40 12:46 3:59 6:49 8:20
20 5:00 6:38 12:46 4:00 6:50 8:22
21 4:58 6:36 12:46 4:01 6:52 8:24
22 4:55 6:33 12:46 4:02 6:54 8:26
23 4:53 6:31 12:45 4:04 6:56 8:28
24 4:50 6:28 12:45 4:05 6:58 8:29
25 4:48 6:26 12:45 4:06 6:59 8:31
26 4:46 6:23 12:44 4:07 7:01 8:33
27 4:43 6:21 12:44 4:08 7:03 8:35
28 4:40 6:19 12:44 4:09 7:05 8:37
29 4:38 6:16 12:43 4:10 7:07 8:39
30 4:35 6:14 12:43 4:11 7:08 8:41
31 4:33 6:11 12:43 4:12 7:10 8:42
""",
"APRIL": """
1 5:30 7:09 1:42 5:13 8:12 9:44
2 5:28 7:06 1:42 5:14 8:14 9:46
3 5:25 7:04 1:42 5:15 8:16 9:48
4 5:23 7:02 1:41 5:16 8:17 9:50
5 5:20 6:59 1:41 5:17 8:19 9:52
6 5:18 6:57 1:41 5:18 8:21 9:54
7 5:15 6:54 1:41 5:19 8:23 9:56
8 5:12 6:52 1:40 5:19 8:25 9:58
9 5:10 6:50 1:40 5:20 8:26 10:00
10 5:07 6:47 1:40 5:21 8:28 10:02
11 5:05 6:45 1:39 5:22 8:30 10:04
12 5:02 6:43 1:39 5:23 8:32 10:06
13 4:59 6:40 1:39 5:24 8:33 10:08
14 4:57 6:38 1:39 5:25 8:35 10:10
15 4:54 6:36 1:38 5:26 8:37 10:12
16 4:52 6:33 1:38 5:27 8:39 10:14
17 4:49 6:31 1:38 5:27 8:41 10:16
18 4:47 6:29 1:38 5:28 8:42 10:18
19 4:44 6:26 1:37 5:29 8:44 10:20
20 4:41 6:24 1:37 5:30 8:46 10:22
21 4:39 6:22 1:37 5:31 8:48 10:24
22 4:36 6:20 1:37 5:31 8:50 10:26
23 4:34 6:17 1:36 5:32 8:51 10:28
24 4:31 6:15 1:36 5:33 8:53 10:30
25 4:29 6:13 1:36 5:34 8:55 10:32
26 4:26 6:11 1:36 5:35 8:57 10:35
27 4:24 6:09 1:36 5:35 8:59 10:37
28 4:21 6:07 1:36 5:36 9:00 10:39
29 4:19 6:05 1:35 5:37 9:02 10:41
30 4:16 6:03 1:35 5:38 9:04 10:43
""",
"MAY": """
1 4:14 6:00 1:35 5:39 9:06 10:45
2 4:11 5:58 1:35 5:39 9:08 10:47
3 4:09 5:56 1:35 5:40 9:09 10:49
4 4:07 5:54 1:35 5:41 9:11 10:52
5 4:04 5:53 1:35 5:41 9:13 10:54
6 4:02 5:51 1:35 5:42 9:15 10:56
7 4:00 5:49 1:35 5:43 9:16 10:58
8 3:57 5:47 1:35 5:44 9:18 11:00
9 3:55 5:45 1:34 5:44 9:20 11:02
10 3:53 5:43 1:34 5:45 9:22 11:04
11 3:50 5:41 1:34 5:46 9:23 11:06
12 3:48 5:40 1:34 5:46 9:25 11:09
13 3:46 5:38 1:34 5:47 9:27 11:11
14 3:44 5:36 1:34 5:48 9:29 11:13
15 3:42 5:35 1:34 5:49 9:30 11:15
16 3:40 5:33 1:34 5:49 9:32 11:17
17 3:38 5:31 1:34 5:50 9:34 11:19
18 3:36 5:30 1:35 5:51 9:35 11:21
19 3:34 5:28 1:35 5:51 9:37 11:21
20 3:32 5:27 1:35 5:52 9:38 11:21
21 3:30 5:25 1:35 5:52 9:40 11:22
22 3:28 5:24 1:35 5:53 9:42 11:22
23 3:26 5:23 1:35 5:54 9:43 11:22
24 3:24 5:21 1:35 5:54 9:45 11:23
25 3:22 5:20 1:35 5:55 9:46 11:23
26 3:21 5:19 1:35 5:55 9:47 11:23
27 3:19 5:18 1:35 5:56 9:49 11:24
28 3:17 5:17 1:35 5:57 9:50 11:24
29 3:16 5:16 1:36 5:57 9:52 11:24
30 3:14 5:14 1:36 5:58 9:53 11:25
31 3:13 5:13 1:36 5:58 9:54 11:25
""",
"JUNE": """
1 3:11 5:13 1:36 5:59 9:55 11:25
2 3:10 5:12 1:36 5:59 9:57 11:27
3 3:09 5:11 1:36 6:00 9:58 11:28
4 3:07 5:10 1:37 6:00 9:59 11:29
5 3:06 5:09 1:37 6:01 10:00 11:30
6 3:05 5:09 1:37 6:01 10:01 11:31
7 3:04 5:08 1:37 6:02 10:02 11:32
8 3:03 5:07 1:37 6:02 10:03 11:33
9 3:02 5:07 1:37 6:03 10:04 11:34
10 3:01 5:06 1:38 6:03 10:05 11:35
11 3:01 5:06 1:38 6:03 10:06 11:36
12 3:00 5:05 1:38 6:04 10:07 11:37
13 2:59 5:05 1:38 6:04 10:07 11:37
14 2:59 5:05 1:38 6:04 10:08 11:38
15 2:58 5:05 1:39 6:05 10:09 11:39
16 2:58 5:05 1:39 6:05 10:09 11:39
17 2:58 5:04 1:39 6:05 10:10 11:40
18 2:58 5:04 1:39 6:06 10:10 11:40
19 2:57 5:04 1:39 6:06 10:10 11:40
20 2:57 5:04 1:40 6:06 10:11 11:41
21 2:58 5:05 1:40 6:06 10:11 11:41
22 2:58 5:05 1:40 6:07 10:11 11:41
23 2:58 5:05 1:40 6:07 10:12 11:42
24 2:58 5:05 1:40 6:07 10:12 11:42
25 2:59 5:06 1:41 6:07 10:12 11:42
26 2:59 5:06 1:41 6:07 10:12 11:42
27 3:00 5:06 1:41 6:07 10:12 11:42
28 3:00 5:07 1:41 6:08 10:11 11:41
29 3:01 5:08 1:41 6:08 10:11 11:41
30 3:02 5:08 1:42 6:08 10:11 11:41
""",
"JULY": """
1 3:03 5:09 1:42 6:08 10:11 11:41
2 3:04 5:09 1:42 6:08 10:10 11:40
3 3:05 5:10 1:42 6:08 10:10 11:40
4 3:06 5:11 1:42 6:08 10:10 11:40
5 3:07 5:12 1:42 6:08 10:09 11:39
6 3:08 5:13 1:43 6:07 10:08 11:39
7 3:10 5:14 1:43 6:07 10:08 11:39
8 3:11 5:15 1:43 6:07 10:07 11:38
9 3:13 5:16 1:43 6:07 10:06 11:38
10 3:14 5:17 1:43 6:07 10:06 11:38
11 3:16 5:18 1:43 6:07 10:05 11:37
12 3:17 5:19 1:43 6:07 10:04 11:37
13 3:19 5:20 1:44 6:06 10:03 11:37
14 3:20 5:21 1:44 6:06 10:02 11:37
15 3:22 5:23 1:44 6:06 10:01 11:36
16 3:24 5:24 1:44 6:05 10:00 11:36
17 3:26 5:25 1:44 6:05 9:59 11:36
18 3:28 5:26 1:44 6:05 9:58 11:36
19 3:29 5:28 1:44 6:04 9:56 11:35
20 3:31 5:29 1:44 6:04 9:55 11:35
21 3:33 5:31 1:44 6:04 9:54 11:35
22 3:35 5:32 1:44 6:03 9:52 11:35
23 3:37 5:34 1:44 6:03 9:51 11:34
24 3:39 5:35 1:44 6:02 9:50 11:34
25 3:41 5:37 1:44 6:02 9:48 11:34
26 3:43 5:38 1:44 6:01 9:47 11:33
27 3:45 5:40 1:44 6:00 9:45 11:31
28 3:47 5:41 1:44 6:00 9:44 11:29
29 3:49 5:43 1:44 5:59 9:42 11:27
30 3:51 5:44 1:44 5:58 9:40 11:25
31 3:54 5:46 1:44 5:58 9:39 11:23
""",
"AUGUST": """
1 3:56 5:48 1:44 5:57 9:37 11:21
2 3:58 5:49 1:44 5:56 9:35 11:19
3 4:00 5:51 1:44 5:56 9:33 11:17
4 4:02 5:53 1:44 5:55 9:32 11:14
5 4:04 5:54 1:44 5:54 9:30 11:12
6 4:06 5:56 1:44 5:53 9:28 11:10
7 4:08 5:58 1:44 5:52 9:26 11:08
8 4:11 5:59 1:44 5:51 9:24 11:05
9 4:13 6:01 1:44 5:51 9:22 11:03
10 4:15 6:03 1:44 5:50 9:20 11:01
11 4:17 6:05 1:43 5:49 9:18 10:58
12 4:19 6:06 1:43 5:48 9:16 10:56
13 4:21 6:08 1:43 5:47 9:14 10:54
14 4:23 6:10 1:43 5:46 9:12 10:51
15 4:26 6:11 1:43 5:45 9:10 10:49
16 4:28 6:13 1:43 5:44 9:08 10:46
17 4:30 6:15 1:42 5:42 9:06 10:44
18 4:32 6:17 1:42 5:41 9:04 10:42
19 4:34 6:18 1:42 5:40 9:02 10:39
20 4:36 6:20 1:42 5:39 8:59 10:37
21 4:38 6:22 1:42 5:38 8:57 10:34
22 4:40 6:24 1:41 5:37 8:55 10:32
23 4:42 6:25 1:41 5:35 8:53 10:29
24 4:44 6:27 1:41 5:34 8:51 10:27
25 4:47 6:29 1:41 5:33 8:48 10:24
26 4:49 6:31 1:40 5:32 8:46 10:22
27 4:51 6:33 1:40 5:30 8:44 10:19
28 4:53 6:34 1:40 5:29 8:42 10:17
29 4:55 6:36 1:40 5:27 8:39 10:14
30 4:57 6:38 1:39 5:26 8:37 10:12
31 4:59 6:39 1:39 5:25 8:35 10:09
""",
}

MONTH_ORDER = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST"]
MONTH_NUM = {name: i + 1 for i, name in enumerate(MONTH_ORDER)}

# Parent-verified January samples (stored 24h values must match exactly).
JAN_SAMPLES = {
    1:  {"fajr": "06:54", "shurooq": "08:48", "dhuhr": "12:41", "asr": "14:14", "maghrib": "16:31", "isha": "18:18"},
    15: {"fajr": "06:50", "shurooq": "08:41", "dhuhr": "12:47", "asr": "14:30", "maghrib": "16:50", "isha": "18:34"},
    31: {"fajr": "06:34", "shurooq": "08:20", "dhuhr": "12:51", "asr": "14:53", "maghrib": "17:18", "isha": "18:58"},
}


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def to24(raw: str, column: str) -> str:
    h, m = (int(x) for x in raw.split(":"))
    if column in PM_COLUMNS and h < 12:
        h += 12
    return f"{h:02d}:{m:02d}"


def add_minutes(hhmm: str, minutes: int) -> str:
    dt = datetime.strptime(hhmm, "%H:%M") + timedelta(minutes=minutes)
    return dt.strftime("%H:%M")


def minutes(hhmm: str) -> int:
    h, m = (int(x) for x in hhmm.split(":"))
    return h * 60 + m


def build_month(name: str):
    month_num = MONTH_NUM[name]
    expected_days = calendar.monthrange(2026, month_num)[1]
    rows = []
    for line in RAW[name].strip().splitlines():
        parts = line.split()
        assert len(parts) == 7, (name, line)
        date = int(parts[0])
        row = {"date": date}
        for col, raw in zip(COLUMNS, parts[1:]):
            row[col] = to24(raw, col)
        # March sheet: figures stay on winter time; add 1h from 29 Mar
        # (summertime start, per the printed note) onwards.
        if name == "MARCH" and date >= DST_START[1]:
            for col in COLUMNS:
                row[col] = add_minutes(row[col], 60)
        rows.append(row)
    assert len(rows) == expected_days, (name, len(rows), expected_days)
    assert [r["date"] for r in rows] == list(range(1, expected_days + 1)), name
    return rows


def validate(all_rows):
    errors = []
    flat = []  # (month_name, row) in chronological order Jan-Aug
    for name in MONTH_ORDER:
        for row in all_rows[name]:
            flat.append((name, row))
            vals = [minutes(row[c]) for c in COLUMNS]
            if vals != sorted(vals) or len(set(vals)) != len(vals):
                errors.append(f"{name} day {row['date']}: ordering violated {row}")
            if not (10 * 60 <= minutes(row["dhuhr"]) <= 15 * 60):
                errors.append(f"{name} day {row['date']}: dhuhr out of 10:00-15:00: {row['dhuhr']}")
    # Drift: <=3 min/day/column, except the DST jump into 2026-03-29.
    for (name_a, a), (name_b, b) in zip(flat, flat[1:]):
        if name_b == "MARCH" and b["date"] == DST_START[1]:
            # Expect ~+60min (58-62 allowing seasonal drift) after conversion.
            for c in COLUMNS:
                d = minutes(b[c]) - minutes(a[c])
                if not (55 <= d <= 65):
                    errors.append(f"DST jump into 2026-03-29 {c}: {d} min (expected ~60)")
            continue
        for c in COLUMNS:
            d = abs(minutes(b[c]) - minutes(a[c]))
            if d > 3:
                errors.append(
                    f"drift {name_a} {a['date']} -> {name_b} {b['date']} {c}: "
                    f"{a[c]} -> {b[c]} = {d} min (>3)"
                )
    # January samples asserted exactly.
    jan = {r["date"]: r for r in all_rows["JANUARY"]}
    for day, expected in JAN_SAMPLES.items():
        got = {c: jan[day][c] for c in COLUMNS}
        if got != expected:
            errors.append(f"JANUARY day {day} sample mismatch: got {got}, expected {expected}")
    return errors


def main():
    protected = {m: MOSQUE_DIR / f"{m}.json" for m in
                 ["september", "october", "november", "december"]}
    hashes_before = {m: sha256(p) for m, p in protected.items()}

    all_rows = {name: build_month(name) for name in MONTH_ORDER}
    errors = validate(all_rows)
    if errors:
        for e in errors:
            print("ERROR:", e)
        raise SystemExit(f"validation failed with {len(errors)} error(s) — nothing written")

    for name in MONTH_ORDER:
        out = MOSQUE_DIR / f"{name.lower()}.json"
        payload = {
            "month": name,
            "prayer_times": all_rows[name],
            "iqamah_times": [],
            "jummah_iqamah": "",
        }
        out.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
        d1 = all_rows[name][0]
        d15 = all_rows[name][14]
        print(f"{name.lower()}.json: {len(all_rows[name])} days | "
              f"day1 {d1['fajr']}/{d1['shurooq']}/{d1['dhuhr']}/{d1['asr']}/{d1['maghrib']}/{d1['isha']} | "
              f"day15 {d15['fajr']}/{d15['shurooq']}/{d15['dhuhr']}/{d15['asr']}/{d15['maghrib']}/{d15['isha']}")

    hashes_after = {m: sha256(p) for m, p in protected.items()}
    assert hashes_before == hashes_after, "Sep-Dec files changed! Refusing to claim success."
    print("Sep-Dec hashes unchanged:", hashes_before == hashes_after)
    print("Validation passed: day counts, ordering, dhuhr 10:00-15:00, "
          "drift <=3min/day/column (DST 2026-03-29 exempted), "
          "Jan 1/15/31 samples exact.")


if __name__ == "__main__":
    main()
