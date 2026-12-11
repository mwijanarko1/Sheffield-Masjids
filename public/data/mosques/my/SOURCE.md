# Malaysia city prayer calendars

Per-zone timetables published by JAKIM (e-Solat) — adhan only. Zones are
by area, not municipality, so e.g. Kajang, Petaling Jaya, Subang Jaya and
Shah Alam all share zone SGR01; George Town/Seberang Perai share PNG01.
Entries use the 10 biggest cities that map to distinct zones:
Kuala Lumpur (WLY01), Kajang (SGR01), Klang (SGR03), Johor Bahru (JHR02),
George Town (PNG01), Ipoh (PRK02), Seremban (NGS03), Kuantan (PHG02),
Kota Kinabalu (SBH07), Kuching (SWK08).

- API: `https://www.e-solat.gov.my/index.php?r=esolatApi/takwimsolat`
  (POST `period=duration`, `zone`, `datestart`, `dateend`)
- Generator: `scripts/extract-malaysia-jakim-times.py`
