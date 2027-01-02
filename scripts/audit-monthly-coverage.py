#!/usr/bin/env python3
"""Read-only inventory of exact-year and historical fallback monthly prayer times.

Reads repository files, not the live database. A mosque is complete when every day
has all six start times and Fajr, Dhuhr, Asr and Isha iqamah (Maghrib is often
blank on purpose; Jumu'ah is not checked). City calendars need start times only.
"""
import argparse, calendar, collections, datetime, json, re
from pathlib import Path

TIME = re.compile(r"(?:[01]?\d|2[0-3]):[0-5]\d")
STARTS = ("fajr", "shurooq", "dhuhr", "asr", "maghrib", "isha")
CONGREGATIONS = ("fajr", "dhuhr", "asr", "maghrib", "isha", "jummah")
REQUIRED_IQAMAH = ("fajr", "dhuhr", "asr", "isha")
# Blanks and placeholders that give no time or rule to derive one.
UNPUBLISHED = re.compile(r"-?|not (?:published|specified|available)|dynamic|\d+", re.IGNORECASE)
RANGE = re.compile(r"(\d{1,2})(?:\s*-\s*(\d{1,2}))?")

def valid(value):
    return isinstance(value, str) and bool(TIME.fullmatch(value.strip()))

def published(value):
    # Wording such as "Entry time" is a published iqamah, not a gap.
    return isinstance(value, str) and not UNPUBLISHED.fullmatch(value.strip())

def friday(year, month, day):
    # Counts past the month end, as the app does for 29 February.
    return (datetime.date(year,month,1)+datetime.timedelta(day-1)).weekday() == calendar.FRIDAY

def move_fridays(by_day, jummah, source_year, year, month):
    """Port of remapRepeatedYearIqamah in src/lib/repeat-year-iqamah.ts."""
    fridays=sorted(d for d in by_day if friday(source_year,month,d))
    def nearest(field, day):
        if not fridays:
            return None
        return str(by_day[min(fridays,key=lambda f: abs(f-day))].get(field) or "").strip()
    moved={}
    for d,row in by_day.items():
        was,now=friday(source_year,month,d),friday(year,month,d)
        row=dict(row)
        if now and not was:
            row["dhuhr"]=nearest("dhuhr",d) or str(jummah or "").strip() or row.get("dhuhr")
            if nearest("jummah",d):
                row["jummah"]=nearest("jummah",d)
        elif was and not now:
            neighbour=by_day.get(d-1) or by_day.get(d+1)
            if neighbour:
                row["dhuhr"]=neighbour.get("dhuhr")
            row.pop("jummah",None)
        moved[d]=row
    return moved

def inspect(path, year, source_year, month, city):
    days = calendar.monthrange(year, month)[1]
    data = json.loads(path.read_text()) if path else {}
    starts = {}
    by_day = {}
    errors = []
    for row in data.get("prayer_times", []):
        d = row.get("date")
        if type(d) is not int or not 1 <= d <= days or d in starts:
            errors.append(f"invalid or duplicate date {d}")
            continue
        starts[d] = sum(valid(row.get(k)) for k in STARTS)
    for row in data.get("iqamah_times", []):
        match = RANGE.fullmatch(str(row.get("date_range","")))
        if match:
            # The first range covering a day wins, as in the app. "21-29" still
            # covers 21-28 in a shorter February.
            for d in range(max(int(match[1]),1),min(int(match[2] or match[1]),31)+1):
                by_day.setdefault(d,row)
    month_jummah=data.get("jummah_iqamah")
    # A repeated file keeps its own year's Fridays; the app moves them.
    if year>source_year:
        by_day=move_fridays(by_day,month_jummah,source_year,year,month)
    iqamah={}
    for d,row in by_day.items():
        fields={k for k in CONGREGATIONS if published(row.get(k))}
        if fields and d<=days:
            # On Fridays, Jumu'ah takes the place of the Dhuhr iqamah.
            if friday(year,month,d) and ("jummah" in fields or published(month_jummah)):
                fields.add("dhuhr")
            iqamah[d]=fields
    missing_start_dates=[d for d in range(1,days+1) if starts.get(d,0)<6]
    missing_iqamah_dates=[] if city else [d for d in range(1,days+1) if not iqamah.get(d, set()).issuperset(REQUIRED_IQAMAH)]
    complete_days=sum(v==6 for v in starts.values())
    start_days=sum(v>0 for v in starts.values())
    any_days=len({d for d,v in starts.items() if v>0}|set(iqamah))
    status="missing" if not any_days else "partial" if missing_start_dates or missing_iqamah_dates else "complete"
    return dict(status=status, complete_days=complete_days,start_days=start_days,any_days=any_days,
                missing_start_fields=days*6-sum(starts.values()),missing_start_dates=missing_start_dates,
                missing_iqamah_dates=missing_iqamah_dates,errors=errors)

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("repo",type=Path)
    p.add_argument("--year",type=int,required=True)
    p.add_argument("--month",type=int,choices=range(1,13),required=True)
    p.add_argument("--original-checklist",type=Path)
    p.add_argument("--output",type=Path,required=True)
    args=p.parse_args()
    root=args.repo/"public/data"
    registry=json.loads((root/"mosques.json").read_text())["mosques"]
    coverage=json.loads((root/"timetable-coverage.json").read_text())
    tracked=set(json.loads(args.original_checklist.read_text())) if args.original_checklist else set()
    month=calendar.month_name[args.month].lower()
    rows=[]
    for m in registry:
        if m.get("isHidden",False):continue
        base=root/"mosques"/m["countryCode"].lower()/m["citySlug"]/m["slug"]
        candidates={int(f.parent.name):f for f in base.glob("[0-9][0-9][0-9][0-9]/"+month+".json") if int(f.parent.name)<=args.year}
        old=base/(month+".json")
        if old.exists():
            for y in coverage.get("yearlessYears",[]):
                if y<=args.year:candidates.setdefault(y,old)
        # A yearless file is the exact file for the years listed in yearlessYears.
        exact=candidates.get(args.year)
        source_year=max(candidates,default=None)
        effective=candidates.get(source_year)
        city=m.get("kind")=="city"
        e=inspect(exact,args.year,args.year,args.month,city)
        f=inspect(effective,args.year,source_year or args.year,args.month,city)
        rows.append(dict(slug=m["slug"],name=m["name"],city=m["cityName"],country=m["countryCode"],
            kind=m.get("kind","mosque"),website=m.get("website",""),original_checklist=m["slug"] in tracked,
            exact_exists=exact is not None,exact=e,source_year=source_year,effective=f,
            file=str(effective.relative_to(args.repo)) if effective else None))
    def counts(selected):
        return dict(total=len(selected),
                    exact=dict(collections.Counter(r["exact"]["status"] for r in selected)),
                    effective=dict(collections.Counter(r["effective"]["status"] for r in selected)),
                    fallback=sum(r["source_year"] is not None and r["source_year"]<args.year for r in selected))
    result=dict(year=args.year,month=month,summary={k:counts([r for r in rows if r["kind"]==k]) for k in ["mosque","city"]},
        original_checklist=counts([r for r in rows if r["original_checklist"]]),rows=rows)
    args.output.write_text(json.dumps(result,indent=2)+"\n")
    print(json.dumps({k:v for k,v in result.items() if k!="rows"},indent=2))
if __name__=="__main__":main()
