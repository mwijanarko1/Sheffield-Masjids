# Oman city prayer calendars

Per-city monthly tables published by the Ministry of Endowments and
Religious Affairs (MERA) — adhan only (`iqamah_times: []`,
`jummah_iqamah: ""`). 13 cities included (governorate capitals and majors
of the 101 the ministry lists).

- Source: https://www.mara.gov.om/calendar_page2.asp
  (POST `CityID`/`month`/`year`; 12-hour table without AM/PM markers)
- Generator: `scripts/extract-oman-mara-times.py`
- Coordinates: official app-city points (`sources/mara/cities.json` in
  ragibkl/simplesolat-data, from the ministry app's assets)
