#!/usr/bin/env python3
"""Extract Edinburgh Central Mosque December 2026 from the WP prayer-times page.

Source: https://edmosque.org/about-the-mosque/prayer-times/
API: https://edmosque.org/wp-json/wp/v2/pages/1979

Direct urllib often hits Cloudflare 403; fall back to r.jina.ai mirror of the same JSON.
Maghrib iqamah = adhan + 5 (published as +5). Sunrise is not on the table → "Not available".
Jama'ah bands labelled 1–3 / 6–12 / …; days 4–5 sit under the 1–3 block before the next
header (same as the rendered table / prior corroboration), so they use the 1–3 times.
"""
from __future__ import annotations

import json
import re
import urllib.request
from pathlib import Path

PAGE_URL = "https://edmosque.org/wp-json/wp/v2/pages/1979"
JINA_URL = "https://r.jina.ai/http://edmosque.org/wp-json/wp/v2/pages/1979"
OUT = Path("public/data/mosques/gb/edinburgh/edinburgh-central-mosque/december.json")
UA = {"User-Agent": "Mozilla/5.0 (compatible; sheffield-masjids/1.0)"}


def add_minutes(t: str, mins: int) -> str:
    h, m = map(int, t.split(":"))
    total = h * 60 + m + mins
    return f"{(total // 60) % 24:02d}:{total % 60:02d}"


def fetch_html() -> str:
    try:
        req = urllib.request.Request(PAGE_URL, headers={**UA, "Accept": "application/json"})
        with urllib.request.urlopen(req, timeout=45) as resp:
            payload = json.loads(resp.read().decode())
        return payload["content"]["rendered"]
    except Exception as direct_err:
        req = urllib.request.Request(JINA_URL, headers=UA)
        with urllib.request.urlopen(req, timeout=60) as resp:
            text = resp.read().decode()
        # jina wraps JSON in markdown; pull the object
        start = text.find('{"id":1979')
        if start < 0:
            start = text.find("{")
        if start < 0:
            raise SystemExit(f"jina mirror missing JSON (direct err: {direct_err})")
        # find matching end by brace depth from first {
        depth = 0
        end = None
        for i, ch in enumerate(text[start:], start):
            if ch == "{":
                depth += 1
            elif ch == "}":
                depth -= 1
                if depth == 0:
                    end = i + 1
                    break
        if end is None:
            raise SystemExit("incomplete JSON from jina")
        payload = json.loads(text[start:end])
        return payload["content"]["rendered"]


def parse_december(html: str) -> tuple[list[dict], list[dict], str]:
    # Isolate December section
    m = re.search(r"December\s+2026(.*?)(?:January\s+2027|</table>|$)", html, re.I | re.S)
    if not m:
        raise SystemExit("December 2026 section not found")
    section = m.group(1)

    band_re = re.compile(
        r"Jama(?:&#8217;|')ah\s*\((\d+)(?:&#8211;|–|-)(\d+)\s+December\).*?"
        r"<b><i>(\d{2}:\d{2})</i></b>\s*"
        r"<td[^>]*><b><i>(\d{2}:\d{2})</i></b>\s*"
        r"<td[^>]*><b><i>(\d{2}:\d{2})</i></b>\s*"
        r"<td[^>]*><b><i>\+5</i></b>\s*"
        r"<td[^>]*><b><i>(\d{2}:\d{2})</i></b>",
        re.I | re.S,
    )
    bands: list[tuple[int, int, dict[str, str]]] = []
    for bm in band_re.finditer(section):
        a, b = int(bm.group(1)), int(bm.group(2))
        bands.append(
            (
                a,
                b,
                {
                    "fajr": bm.group(3),
                    "dhuhr": bm.group(4),
                    "asr": bm.group(5),
                    "isha": bm.group(6),
                },
            )
        )
    if not bands:
        raise SystemExit("No December jamaah bands found")

    # Extend each band forward until the next band starts (covers 4–5 under 1–3, etc.)
    extended: list[tuple[int, int, dict[str, str]]] = []
    for i, (a, b, times) in enumerate(bands):
        end = bands[i + 1][0] - 1 if i + 1 < len(bands) else 31
        extended.append((a, max(b, end), times))

    day_re = re.compile(
        r"<td>\s*(\d+)\s*<td>(?:Thursday|Friday|Saturday|Sunday|Monday|Tuesday|Wednesday)"
        r"<td>(\d{2}:\d{2})<td>(\d{2}:\d{2})<td>(\d{2}:\d{2})"
        r"<td>(\d{2}:\d{2})<td>(\d{2}:\d{2})",
        re.I,
    )
    prayer_times: list[dict] = []
    iqamah_times: list[dict] = []
    for dm in day_re.finditer(section):
        day = int(dm.group(1))
        fajr, dhuhr, asr, maghrib, isha = (
            dm.group(2),
            dm.group(3),
            dm.group(4),
            dm.group(5),
            dm.group(6),
        )
        prayer_times.append(
            {
                "date": day,
                "fajr": fajr,
                "shurooq": "Not available",
                "dhuhr": dhuhr,
                "asr": asr,
                "maghrib": maghrib,
                "isha": isha,
            }
        )
        band = next((t for a, b, t in extended if a <= day <= b), None)
        if not band:
            raise SystemExit(f"No jamaah band for day {day}")
        iqamah_times.append(
            {
                "date_range": str(day),
                "fajr": band["fajr"],
                "dhuhr": band["dhuhr"],
                "asr": band["asr"],
                "maghrib": add_minutes(maghrib, 5),
                "isha": band["isha"],
            }
        )

    if len(prayer_times) != 31:
        raise SystemExit(f"Expected 31 days, got {len(prayer_times)}")

    # Friday Zuhr jamah from published bands is 13:00 throughout December
    jummah = bands[0][2]["dhuhr"]
    assert all(b[2]["dhuhr"] == jummah for b in bands), bands
    return prayer_times, iqamah_times, jummah


def main() -> None:
    html = fetch_html()
    if "December 2026" not in html and "December&nbsp;2026" not in html:
        # entity / markup variants still OK if section regex finds it
        pass
    prayer_times, iqamah_times, jummah = parse_december(html)
    out = {
        "month": "DECEMBER",
        "prayer_times": prayer_times,
        "iqamah_times": iqamah_times,
        "jummah_iqamah": jummah,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(out, indent=2) + "\n")

    # Spot checks vs official table
    assert prayer_times[0]["fajr"] == "06:01"
    assert prayer_times[0]["maghrib"] == "15:46"
    assert iqamah_times[0]["fajr"] == "06:16"
    assert iqamah_times[0]["maghrib"] == "15:51"
    assert iqamah_times[3]["fajr"] == "06:16"  # day 4 inherits 1–3 block
    assert iqamah_times[5]["fajr"] == "06:22"  # day 6
    assert iqamah_times[12]["fajr"] == "06:29"  # day 13
    assert iqamah_times[30]["fajr"] == "06:37"  # day 31
    assert prayer_times[30]["isha"] == "18:02"
    assert jummah == "13:00"
    print(f"wrote {OUT} days={len(prayer_times)} jummah={jummah}")


if __name__ == "__main__":
    main()
