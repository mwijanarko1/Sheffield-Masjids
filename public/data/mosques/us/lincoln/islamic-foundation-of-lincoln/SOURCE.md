# Islamic Foundation of Lincoln

- Official mosque website: https://ifol.org/
- Official prayer page https://ifol.org/prayer-times/ identifies Masjidal as its source and gives two Friday sessions at 12:30 and 1:45 PM. Provider identity and address match.
- Exact-date timetable feed: https://masjidal.com/api/v1/time/range?masjid_id=zKz0Y4AO&masjid_detail=yes&from_date=2026-12-01&to_date=2027-01-31
- Retrieved 2026-12-29. Dates are local Gregorian dates in America/Chicago. Separate source `salah` and `iqamah` arrays are matched by exact date; source time strings converted to 24-hour without recalculation.
- Coverage: December 2026 (31 dates), January 2027 (31 dates).
- The explicit JSON iqamah values are retained, including Maghrib, rather than the older HTML widget’s generic “Sunset” caption.
- Jumu’ah as returned by the mosque’s provider.
- Address-verified coordinates: US Census Geocoder, Public Address Ranges - Current benchmark; 129 W BELMONT AVE, LINCOLN, NE, 68521.
