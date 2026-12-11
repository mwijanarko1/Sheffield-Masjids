# Egypt city prayer calendars

Synthetic per-city calendars (`kind: "city"`), not individual mosques.
Adhan only: `iqamah_times` is `[]` and `jummah_iqamah` is `""` in every
file, because the source publishes no iqamah.

- Source: Egyptian General Authority of Survey (ESA) monthly timetable
  - Page: https://www.esa.gov.eg/monthlymwaket.aspx
  - Generator: `scripts/fetch-egypt-esa-times.mjs` (ASP.NET WebForms flow;
    `esaCity` strings must match the ESA dropdown options exactly)

## Dec 2026 expansion batch

Added 16 cities, taking Egypt from 10 to 26 entries: the remaining
governorate capitals ESA publishes (Zagazig, Assiut, Sohag, Beni Suef,
Minya, Qena, Faiyum, Damanhur, Kafr El Sheikh, Damietta, Hurghada,
Marsa Matrouh, Arish, Kharga, El Tor) plus Sharm El Sheikh. ESA has no
Giza, Banha or Shibin El Kom points — Cairo covers greater Cairo — so
those governorates have no separate entry.
