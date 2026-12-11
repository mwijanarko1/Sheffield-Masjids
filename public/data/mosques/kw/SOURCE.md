# Kuwait city prayer calendars

One Kuwait City entry (`kind: "city"`) from the official Ministry of
Awqaf 2026 calendar sheets (Al-Ajairy basis), published as monthly
images. Adhan only.

- Source images: https://awgatalsalat.com/calendar.php
  (`/calendar/01.jpg` … `/calendar/12.jpg` — "المواقيت الدائمة للصلاة حسب
  التوقيت المحلي لمدينة الكويت وضواحيها")
- Generator: `scripts/extract-kuwait-city-vision.py` (vision transcription
  of the sheets, smoothness-checked; February's perpetual-calendar 29th
  row omitted for non-leap 2026)
- The sheets' footer lists minute differences for other areas
  (Ahmadi 0, Wafra −20, Salmi +60, …) which are not applied — single
  Kuwait City entry only.
