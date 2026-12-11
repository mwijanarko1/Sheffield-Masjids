#!/usr/bin/env python3
"""Compare Masjidi/Apptimist branded-app caches to repo monthly JSON."""
from __future__ import annotations

import argparse
import hashlib
import json
import plistlib
from calendar import monthrange
from datetime import date
from pathlib import Path

HOME = Path.home()
ROOT = Path(__file__).resolve().parents[4] # repo root from .agents/skills/.../scripts
DATA = ROOT / "public/data/mosques/gb"

# subdomain, bundle, citySlug, mosque slug, label
APPS = [
  ("fpcc", "net.Apptimist.FirthPark", "sheffield", "firth-park-cultural-centre", "Firth Park"),
  ("ummahcenter", "com.ummah.center", "sheffield", "sheffield-ummah-center", "Ummah Center"),
  ("awqat", "net.Apptimist.MosqueApp", "sheffield", "masjid-risalah", "Masjid Risalah"),
  ("emaantrust", "net.Apptimist.EmaanTrust", "sheffield", "sheffield-grand-mosque", "Grand Mosque"),
  ("alrahman", "net.apptimist.alrahman", "sheffield", "al-rahman-mosque", "Ar Rahman"),
  ("masjidquba", "net.apptimist.MasjidQubaSheffield", "sheffield", "masjid-quba-education-centre", "Masjid Quba"),
]

ADHAN = [
  ("fajr", "fajr"),
  ("sunrise", "shurooq"),
  ("dhuhur", "dhuhr"),
  ("asr", "asr"),
  ("maghrib", "maghrib"),
  ("isha", "isha"),
]
IQAMAH = [
  ("fajr_iqamah", "fajr"),
  ("dhuhur_iqamah", "dhuhr"),
  ("asr_iqamah", "asr"),
  ("maghrib_iqamah", "maghrib"),
  ("isha_iqamah", "isha"),
]
MONTHS = [
  "january", "february", "march", "april", "may", "june",
  "july", "august", "september", "october", "november", "december",
]


def store_dir(bundle_id: str) -> Path:
  return (
    HOME
    / "Library/Containers"
    / bundle_id
    / "Data/Library/Application Support"
    / bundle_id
    / "RCTAsyncLocalStorage_V1"
  )


def load_app_month(subdomain: str, bundle_id: str, month: str, year: int) -> dict[int, dict]:
  d = store_dir(bundle_id)
  if not (d / "manifest.json").exists():
    raise FileNotFoundError(f"{bundle_id}: open the app once to create AsyncStorage")
  key = f"prayer_times_{subdomain}"
  man = json.loads((d / "manifest.json").read_text())
  if isinstance(man.get(key), str):
    payload = json.loads(man[key])
  else:
    path = d / hashlib.md5(key.encode()).hexdigest()
    if not path.exists():
      raise FileNotFoundError(f"{bundle_id}: {key} missing - open the app")
    payload = json.loads(path.read_text())
  rows = payload.get("data", {}).get(month, [])
  suffix = f"/{year}"
  return {
    int(r["Date"][:2]): r
    for r in rows
    if isinstance(r, dict) and str(r.get("Date", "")).endswith(suffix)
  }


def load_widget(bundle_id: str) -> dict[date, dict]:
  g = (
    HOME
    / "Library/Group Containers"
    / f"group.{bundle_id}"
    / "Library/Preferences"
    / f"group.{bundle_id}.plist"
  )
  if not g.exists():
    return {}
  pl = plistlib.loads(g.read_bytes())
  raw = pl.get("widgetData")
  if not raw:
    return {}
  data = json.loads(raw) if isinstance(raw, str) else raw
  out: dict[date, dict] = {}
  for day in data.get("days", []):
    y, m, d = map(int, day["date"].split("-"))
    out[date(y, m, d)] = day
  return out


def repo_iqamah(doc: dict, day: int) -> dict | None:
  for row in doc.get("iqamah_times", []):
    span = str(row.get("date_range", ""))
    try:
      if "-" in span:
        lo, hi = map(int, span.split("-"))
        if lo <= day <= hi:
          return row
      elif int(span) == day:
        return row
    except ValueError:
      continue
  return None


def compare_day(
  label: str,
  day: int,
  pt: dict,
  iq: dict | None,
  app_row: dict | None,
  widget: dict | None,
  prayer: str | None,
) -> list[str]:
  problems: list[str] = []
  adhan_keys = ADHAN if prayer is None else [p for p in ADHAN if p[1] == prayer or (prayer == "fajr" and p[1] == "fajr")]
  iqamah_keys = IQAMAH if prayer is None else [p for p in IQAMAH if p[1] == prayer]

  if prayer == "fajr":
    adhan_keys = [("fajr", "fajr")]
    iqamah_keys = [("fajr_iqamah", "fajr")]

  for app_key, repo_key in adhan_keys:
    rv = pt.get(repo_key)
    if app_row is not None:
      av = app_row.get(app_key)
      if av is not None and av != rv:
        problems.append(f"{label} d{day} adhan.{repo_key} repo={rv} app={av}")
    if widget is not None and repo_key != "shurooq":
      times = widget.get("times", {}).get(repo_key)
      if times and times[0] != rv:
        problems.append(f"{label} d{day} adhan.{repo_key} repo={rv} widget={times[0]}")
    elif widget is not None and repo_key == "shurooq":
      wa = widget.get("sunrise")
      if wa and wa != rv:
        problems.append(f"{label} d{day} shurooq repo={rv} widget={wa}")

  if iq is None:
    problems.append(f"{label} d{day} missing repo iqamah row")
    return problems

  for app_key, repo_key in iqamah_keys:
    rv = iq.get(repo_key)
    if app_row is not None:
      av = app_row.get(app_key)
      if av is not None and av != rv:
        problems.append(f"{label} d{day} iqamah.{repo_key} repo={rv} app={av}")
    if widget is not None:
      times = widget.get("times", {}).get(repo_key)
      if times and len(times) > 1 and times[1] != rv:
        problems.append(f"{label} d{day} iqamah.{repo_key} repo={rv} widget={times[1]}")
  return problems


def main() -> None:
  today = date.today()
  ap = argparse.ArgumentParser()
  ap.add_argument("--year", type=int, default=today.year)
  ap.add_argument("--month", action="store_true", help="full current calendar month")
  ap.add_argument("--from-today", action="store_true", help="today through month end")
  ap.add_argument("--prayer", choices=("fajr",), default=None)
  ap.add_argument("--day", type=int, default=None, help="single day of current month")
  args = ap.parse_args()

  month_idx = today.month
  month_name = MONTHS[month_idx - 1]
  last = monthrange(args.year, month_idx)[1]

  if args.day is not None:
    days = [args.day]
  elif args.month:
    days = list(range(1, last + 1))
  elif args.from_today or args.prayer:
    days = list(range(today.day, last + 1))
  else:
    days = [today.day]

  print(f"Checking {month_name} {args.year} days={days[0]}-{days[-1]}"
     + (f" prayer={args.prayer}" if args.prayer else ""))

  all_problems: list[str] = []
  for subdomain, bundle, city, slug, label in APPS:
    path = DATA / city / slug / f"{month_name}.json"
    if not path.exists():
      msg = f"{label}: missing {path.relative_to(ROOT)}"
      print(f" ERROR {msg}")
      all_problems.append(msg)
      continue
    doc = json.loads(path.read_text())
    try:
      app_by_day = load_app_month(subdomain, bundle, month_name, args.year)
    except FileNotFoundError as err:
      print(f" ERROR {label}: {err}")
      all_problems.append(f"{label}: {err}")
      continue
    widget = load_widget(bundle)
    mosque_problems: list[str] = []
    for day in days:
      pt = next((r for r in doc["prayer_times"] if r["date"] == day), None)
      if pt is None:
        mosque_problems.append(f"{label} d{day} missing repo prayer row")
        continue
      iq = repo_iqamah(doc, day)
      app_row = app_by_day.get(day)
      wday = widget.get(date(args.year, month_idx, day))
      mosque_problems.extend(
        compare_day(label, day, pt, iq, app_row, wday, args.prayer)
      )
    if mosque_problems:
      print(f" DIFF {label}: {len(mosque_problems)} issue(s)")
      for p in mosque_problems[:8]:
        print(f"    {p}")
      if len(mosque_problems) > 8:
        print(f"    … +{len(mosque_problems) - 8} more")
      all_problems.extend(mosque_problems)
    else:
      print(f" OK  {label}")

  print("\n===== SUMMARY =====")
  if all_problems:
    print(f"{len(all_problems)} problem(s) across Masjidi apps.")
    raise SystemExit(1)
  print("All Masjidi apps match the repo for the requested window.")


if __name__ == "__main__":
  main()
