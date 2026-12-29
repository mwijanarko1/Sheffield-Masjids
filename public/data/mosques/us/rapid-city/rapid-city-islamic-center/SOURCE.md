# Rapid City Islamic Center / Masjid As-Salam

- Official mosque website: https://www.rcicm.org/
- Official homepage embeds Masjidal prayer widget. The same provider’s legacy monthly widget identifies this exact mosque/address/domain: https://timing.athanplus.com/masjid/widgets/monthly?theme=1&masjid_id=MA58gMLr&date=2027-01-01. The newer widget API returned 403 in this environment. Legacy date-specific Friday listing 12:15 PM differs from older homepage search snippet 1:15 PM; dated provider timetable used.
- Exact-date timetable feed: https://masjidal.com/api/v1/time/range?masjid_id=MA58gMLr&masjid_detail=yes&from_date=2026-12-01&to_date=2027-01-31
- Retrieved 2026-12-29. Dates are local Gregorian dates in America/Denver. Separate source `salah` and `iqamah` arrays are matched by exact date; source time strings converted to 24-hour without recalculation.
- Coverage: December 2026 (31 dates), January 2027 (31 dates).
- The explicit JSON iqamah values are retained, including Maghrib, rather than the older HTML widget’s generic “Sunset” caption.
- Jumu’ah as returned by the mosque’s provider.
- Address-verified coordinates: US Census Geocoder, Public Address Ranges - Current benchmark; 610 SAINT FRANCIS ST, RAPID CITY, SD, 57701.
