# Alnur Masjid

Source checked 29 December 2026.

Official website states the displayed large clock times are iqamah and small times are adhan.
- https://www.alnurmasjid.org/api/prayer-times (dated JSON)
- https://timing.athanplus.com/masjid/widgets/monthly?theme=1&masjid_id=oxdNXPLV&date=2027-01-01
- The monthly AthanPlus table says Maghrib congregation "Sunset", but the website's exact-day JSON shows a 5-minute difference; documented source discrepancy. Only the dated official website API's seven-day window (29 Dec 2026 to 4 Jan 2027) is imported to avoid assuming any other days' congregation offsets. January table also lists Asr iqamah 15:30 even when the adhan after mid-month is later, so no speculative monthly fill.
- Jumu'ah 13:40 is provided by that same exact-day API. The mosque address is on its website; coordinates from the US Census exact-address match.
