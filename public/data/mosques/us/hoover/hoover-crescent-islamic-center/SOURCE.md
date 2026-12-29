# Hoover Crescent Islamic Center

Source checked 29 December 2026.

Birmingham Islamic Society's own prayer calendar (December 2026):
- https://birminghamislamicsociety.my.salesforce-sites.com/PrintablePrayerTimes
- January 2027: https://birminghamislamicsociety.my.salesforce-sites.com/PrintablePrayerTimes/apex/PrintablePrayers?title=January%202027&startDate=1%2F1%2F2027&endDate=1%2F31%2F2027
- The embedded mobileData JSON contains explicit daily adhan and branch-specific iqamah values; the original formatted tables confirm the December values. January prayer starts are from the dated printable calendar. Iqamahs are taken only from explicit date responses in the official website's frontend endpoint https://www.bisweb.org/wp-json/bis/v1/iqamahs?date=2027-01-01 (and subsequent dates where present), not copied from December. API times ending in Z are local wall-clock values as displayed by the same official site's interface, checked against the December table.
- Friday timetable lists two sittings 12:00 and 13:00.
- Exact address is listed on the BIS page; coordinates use the US Census address match. America/Chicago.
- Only complete rows where the published iqamah follows the published prayer start are included.
