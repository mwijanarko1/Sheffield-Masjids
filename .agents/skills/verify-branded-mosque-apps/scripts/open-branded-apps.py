#!/usr/bin/env python3
"""Open installed branded mosque apps so caches/widgets refresh."""
from __future__ import annotations

import argparse
import subprocess
import time
from pathlib import Path

APPS = {
  "masjidi": [
    "Firth Park Sheffield",
    "Ummah Center Sheffield",
    "Masjid Risalah",
    "Sheffield Grand Mosque",
    "Masjid Ar Rahman",
    "Masjid Quba",
  ],
  "salaah": [
    "Batley Salaah Times",
    "Dewsbury Salaah Times",
    "Scunthorpe Central Mosque",
  ],
}


def main() -> None:
  ap = argparse.ArgumentParser()
  ap.add_argument(
    "--family",
    choices=("all", "masjidi", "salaah"),
    default="all",
  )
  ap.add_argument("--stagger", type=float, default=1.0, help="seconds between opens")
  args = ap.parse_args()

  names: list[str] = []
  if args.family in ("all", "masjidi"):
    names.extend(APPS["masjidi"])
  if args.family in ("all", "salaah"):
    names.extend(APPS["salaah"])

  opened, missing = [], []
  for name in names:
    path = Path(f"/Applications/{name}.app")
    if not path.exists():
      missing.append(name)
      print(f"MISSING {name}")
      continue
    subprocess.run(["open", "-a", str(path)], check=False)
    opened.append(name)
    print(f"opened  {name}")
    time.sleep(args.stagger)

  print(f"\nOpened {len(opened)}; missing {len(missing)}.")
  if missing:
    raise SystemExit(1)


if __name__ == "__main__":
  main()
