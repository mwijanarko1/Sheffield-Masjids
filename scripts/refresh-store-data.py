#!/usr/bin/env python3
"""Refresh the iPhone half of src/content/store.json.

Release notes, reviews and ratings come from App Store Connect (`asc`). Release
dates come from the public App Store page, because App Store Connect only gives
the date a version was created. The "android" half has no API here: copy it from
Play Console by hand. This script keeps it as it is.

Usage: python3 scripts/refresh-store-data.py
"""

import json
import re
import subprocess
import urllib.request
from datetime import date, datetime
from pathlib import Path

APP_ID = "6767841833"
PATH = Path(__file__).resolve().parent.parent / "src/content/store.json"


def asc(*args):
    return json.loads(subprocess.check_output(["asc", *args, "--output", "json"]))


def release_dates():
    """Version to release date, from the version history on the public page."""
    request = urllib.request.Request(
        f"https://apps.apple.com/gb/app/id{APP_ID}", headers={"User-Agent": "Mozilla/5.0"}
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        page = response.read().decode()
    found = re.findall(r'"primarySubtitle":"([\d.]+)","secondarySubtitle":"(\w{3} \w{3} \d{2} \d{4})', page)
    return {version: datetime.strptime(day, "%a %b %d %Y").date().isoformat() for version, day in found}


def tidy(notes):
    """Store release notes as a list of lines, without bullets or section headings."""
    lines = []
    for raw in (notes or "").splitlines():
        line = re.sub(r"^[•\-\s]+", "", raw).strip()
        if not line or line.endswith(":") or re.fullmatch(r"Version [\d.]+", line):
            continue
        if lines and line[0].islower():
            lines[-1] += f" {line}"
        else:
            lines.append(line)
    return lines or ["First release."]


def main():
    dates = release_dates()
    releases = []
    for version in asc("versions", "list", "--app", APP_ID, "--paginate")["data"]:
        attributes = version["attributes"]
        number = attributes["versionString"]
        # A version with no date on the public page is not released yet.
        if number not in dates:
            continue
        locales = asc("localizations", "list", "--version", version["id"], "--paginate")["data"]
        notes = {item["attributes"]["locale"]: item["attributes"].get("whatsNew") for item in locales}
        releases.append({"version": number, "date": dates[number], "notes": tidy(notes.get("en-GB"))})
    if not releases:
        raise SystemExit("No released versions found. The App Store page layout may have changed.")

    reviews = []
    for review in asc("reviews", "list", "--app", APP_ID, "--paginate")["data"]:
        a = review["attributes"]
        reviews.append(
            {
                "author": a["reviewerNickname"],
                "date": a["createdDate"][:10],
                "stars": a["rating"],
                "title": a["title"],
                "text": a["body"],
            }
        )
    ratings = asc("reviews", "ratings", "--app", APP_ID, "--all")

    data = json.loads(PATH.read_text())
    data["asOf"] = date.today().isoformat()
    data["ios"] = {
        "rating": {"average": round(ratings["averageRating"], 3), "count": ratings["totalCount"]},
        "releases": sorted(releases, key=lambda item: item["date"], reverse=True),
        "reviews": sorted(reviews, key=lambda item: item["date"], reverse=True),
    }
    PATH.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
    print(f"iPhone: {len(releases)} releases, {len(reviews)} reviews, {ratings['totalCount']} ratings")


if __name__ == "__main__":
    main()
