# Shajalal Mosque (Crewe)

- **Registry slug:** `shajalal-mosque-crewe`
- **Source (user-directed, #420):** https://prayersconnect.com/mosques/82697887-shajalal-mosque-crewe-england-united-kingdom
- **Address:** 28 Electricity Street, Crewe, CW2 7EW, UK
- **Coords:** 53.0939079, -2.4431197
- **Extracted:** 2026-12-01 .. 2026-12-31 (31 days)
- **Iqamah type mix in payload:** {'prediction': 124, 'record': 31}
  - `record` = mosque-confirmed on PrayersConnect
  - `prediction` = PrayersConnect estimate (often fixed offset / schedule)
- **Adhan (`time`):** PrayersConnect `MuslimWorldLeague` + Hanafi Asr (not mosque PDF)
- **Jumu'ah:** dual khutba times from `jummah1`/`jummah2` → `jummah_iqamah`
- **Re-run:** `python3 scripts/extract-crewe-shajalal-prayersconnect.py`
