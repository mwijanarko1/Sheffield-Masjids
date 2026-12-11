# Qatar city prayer calendars

One national timetable published by the Ministry of Awqaf and Islamic
Affairs — a single Doha entry (`kind: "city"`), adhan only
(`iqamah_times: []`, `jummah_iqamah: ""`).

- API: `https://meiaservicesext.islam.gov.qa/ServicesBrokerGatewayAPI/api/PrayerTimes?date=DD-MM-YYYY`
  (one day per call; Fridays list Jummah in place of Dhuhr)
- Page: https://www.islam.gov.qa
- Generator: `scripts/fetch-qatar-awqaf-times.mjs` (retry/backoff included;
  the API rate-limits)
