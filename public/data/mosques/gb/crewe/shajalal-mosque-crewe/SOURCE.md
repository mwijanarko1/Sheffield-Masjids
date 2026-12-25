# Shajalal Mosque (Crewe)

- **Registry slug:** `shajalal-mosque-crewe`
- **Official timetable:** user-provided annual sheet images (Crewe Shahjalal Masjid, Electricity Street, CW2 7EW)
- **Inferred year on sheet:** **2028** (Feb `*29` leap day; UK clocks +1h on **26 Mar**; −1h on **29 Oct**)
- **Written:**
  - `2028/january.json` … `2028/december.json` (full year from sheet)
  - yearless `december.json` for **2026** (GMT December; replaces prior PrayersConnect extract which disagreed, e.g. Dec 1 Fajr sheet `06:21` vs PC `05:54`)
- **Iqamah:** sheet has beginning times only → iqamah = adhan for each prayer
- **Jumu'ah:** not printed on the sheet; kept `12:45 / 13:30` from prior PrayersConnect mosque `record` khutba fields
- **Do not** use this sheet’s Mar/Oct transition days for 2026/2027 yearless months (DST dates differ)
- Vision extract: `/tmp/crewe-vision-extract.json` via `scripts/extract-crewe-shajalal-official-vision.py`
