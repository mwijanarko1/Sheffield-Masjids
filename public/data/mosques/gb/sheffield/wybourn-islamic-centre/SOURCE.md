# Wybourn Islamic Centre

Official source: <https://wybournislamiccentre.org/>.

## Daily corrections, November 2026

The homepage publishes begins and iqamah for the current day. Read the visible
prayer cards, not a default WordPress timetable. Convert their explicit AM/PM
values to 24-hour time.

| Date | Dhuhr begins | Dhuhr iqamah | Maghrib iqamah | Isha iqamah |
| --- | --- | --- | --- | --- |
| 17 November | 11:51 | 12:45 | 16:15 | 19:15 |
| 18 November | 11:51 | 12:45 | 16:13 | 19:15 |
| 25 November | 11:53 | 12:45 | 16:05 | (unchanged) |
| 26 November | 11:53 | 12:45 | 16:04 | (unchanged) |
| 28 November | 11:54 | 12:45 | 16:02 | (unchanged) |
| 29 November | 11:54 | 12:45 | 16:01 | (unchanged) |
| 30 November | 11:55 | 12:45 | 16:00 | (unchanged) |
| 1 December | 11:55 | 12:45 | 16:00 | 18:45 |
| 3 December | 11:56 | 12:45 | 15:58 | 18:45 |
| 7 December | 11:57 | 12:45 | 15:56 | 18:45 |
| 8 December | 11:58 | 12:45 | 15:56 | 18:45 |
| 9 December | 11:58 | 12:45 | 15:56 | 18:45 |
| 10 December | 11:59 | 12:45 | 15:55 | 18:45 |
| 11 December | 11:59 | 12:45 | 15:55 | 18:45 |
| 12 December | 12:00 | 12:45 | 15:55 | 18:45 |
| 14 December | 12:01 | 12:45 | 15:55 | 18:45 |
| 15 December | 12:01 | 12:45 | 15:55 | 18:45 |
| 16 December | 12:01 | 12:45 | 15:55 | 18:45 |
| 17 December | 12:02 | 12:45 | 15:56 | 18:45 |
| 22 December | 12:04 | 12:45 | 15:58 | 18:45 |
| 23 December | 12:05 | 12:45 | 15:58 | 18:45 |

The 17 November correction was merged in PR #209. The 18 November page was
fetched at 07:04 UTC on that date. Its Fajr, Asr and Maghrib begins also match
the dated 18 November record in the mosque's API.

## Conflicting API values

The official site's `/js/wybourn.2.js` links this dated endpoint:

<https://wic.itbrainsolutions.co.uk/PrayerTimes/GetPrayerTimesByDate?from=18%2F11%2F2026&to=18%2F11%2F2026>

It is a real monthly/yearly feed, but it disagrees with the visible homepage
on Dhuhr, Maghrib and Isha iqamah for both checked days. For 18 November the
API gives 13:00, 16:08 and 18:45; the homepage gives 12:45, 16:13 and 19:15.
Use the published homepage values for the observed day. Do not copy those
iqamah values to unobserved dates or blindly replace the year from this feed.

The homepage does not publish sunrise. Sunrise, all other dates and the
remaining monthly files were not reverified by these daily corrections.

As of 11 December 2026 the dated API returns HTTP 404, so unobserved December days cannot be bulk-corrected from that feed. Keep applying homepage cards day by day.

## Isha jamaat correction, 31 December 2026

Two fresh homepage reads at 22:08:56 and 22:09:08 GMT on 31 December
published Isha begins **18:15** and iqamah **18:45**, versus 18:30 iqamah in
production. These are current-day cards with no explicit calendar label;
Fajr 06:11, Asr 13:42 and Maghrib 16:00 begins matched the existing December
31 row (rather than January 1's Asr 13:43 and Maghrib 16:01). This follows
the same daily-observation method recorded above. Corrected only December
31 Isha iqamah. No future dates, other fields or sunrise inferred. The
separate dated API returned HTTP 404 for December 31 and January 2027.
The older MasjidBox directory is not a reliable current source.
