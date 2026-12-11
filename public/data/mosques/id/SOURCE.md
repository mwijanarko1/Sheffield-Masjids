# Indonesia city prayer calendars

Synthetic per-city calendars (`kind: "city"`), not individual mosques.
Adhan only: `iqamah_times` is `[]` and `jummah_iqamah` is `""` in every
file, because the source publishes no iqamah.

- Source: Kemenag (Ministry of Religious Affairs) official schedule via
  the EQuran.id JSON API
  - API: https://equran.id/api/v2/shalat (POST `provinsi`, `kabkota`,
    `bulan`, `tahun`)
  - Official schedule: https://bimasislam.kemenag.go.id/jadwalshalat
- Generator: `scripts/fetch-indonesia-kemenag-times.mjs`

## Dec 2026 expansion batch

Added 16 cities, taking Indonesia from 15 to 31 entries: Banda Aceh,
Jambi, Bengkulu, Pangkal Pinang, Serang, Pontianak, Palangka Raya,
Banjarmasin, Balikpapan, Mataram, Kupang, Manado, Palu, Kendari, Ambon
and Jayapura — covering Sumatra's remaining capitals, all of Kalimantan
with an EQuran point, Sulawesi, Nusa Tenggara, Maluku and Papua.

Notes: EQuran spells Palangka Raya as `Kota Palangkaraya`; Tanjung Selor
(North Kalimantan) is not in the EQuran/Kemenag list and was omitted.
The API's POST method is deprecated (sunset 2027-01-31 per its response);
switch the generator to the GET form before then.
