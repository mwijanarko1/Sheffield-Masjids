# Islamic Center of Johnson County

- Official mosque website: https://www.icjc.org/
- Official monthly prayer page https://www.icjc.org/pray-schedule/ loads /wp-content/themes/Divi/js/monthlyscript.js, which specifies the Masjidal ID and API used below.
- Exact-date timetable feed: https://masjidal.com/api/v1/time/range?masjid_id=M0dY0yA6&masjid_detail=yes&from_date=2026-12-01&to_date=2027-01-31
- Retrieved 2026-12-29. Dates are local Gregorian dates in America/Chicago. Separate source `salah` and `iqamah` arrays are matched by exact date; source time strings converted to 24-hour without recalculation.
- Coverage: December 2026 (31 dates), January 2027 (31 dates).
- The explicit JSON iqamah values are retained, including Maghrib, rather than the older HTML widget’s generic “Sunset” caption.
- Jumu’ah as returned by the mosque’s provider.
- Address-verified coordinates: US Census Geocoder, Public Address Ranges - Current benchmark; 9005 W 151ST ST, OVERLAND PARK, KS, 66221.
