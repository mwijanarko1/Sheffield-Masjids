# Bosnia and Herzegovina city prayer calendars

Per-location timetables published by the Islamic Community in BiH
(IZ BiH) via Vaktija — adhan only. 10 biggest cities
(Sarajevo 77, Banja Luka 1, Tuzla 93, Zenica 102, Bijeljina 3, Mostar 61,
Prijedor 71, Doboj 26, Bihać 2, Travnik 90; ids are Vaktija location ids,
77 = Sarajevo reference).

- API: `https://api.vaktija.ba/vaktija/v1/<locationId>/2026-01-01`
  (full year in one response; browser UA required, 503s happen)
- Generator: `scripts/extract-bosnia-vaktija-times.py`
