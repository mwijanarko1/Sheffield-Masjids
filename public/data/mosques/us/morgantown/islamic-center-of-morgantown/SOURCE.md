# Islamic Center of Morgantown

Source checked 29 December 2026.

Official mosque prayer page embeds the MAWAQIT screen at:
- https://www.icmorgantown.org/prayer-times/
- https://mawaqit.net/en/w/islamic-center-of-morgantown-icm-morgantown-26505-united-states?showOnly5PrayerTimes=0
- https://mawaqit.net/en/calendar/33766/choice shows 2026 selected.
- https://mawaqit.net/en/calendar/33766/download?format=csv&year=2026&iqama=1&month= (CSV adhan cross-check all dates, source has year-specific DST March 8 and November 1 2026).
The embedded calendar and separate iqamaCalendar are mosque-controlled data fields. Relative +minutes are evaluated against that day's exact source adhan. Iqamah rows with absent or earlier-than-adhan values are excluded. Jumu'ah 13:30 from confData. The CSV endpoint's 2027 parameter returned identical data (including 2026 DST shifts), so **no 2027 timetable is imported**. Mosque website lists 434 Harding Ave; US Census matched exact-address latitude/longitude; widget coordinate differs and was not used.
