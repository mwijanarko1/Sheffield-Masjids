# /// script
# requires-python = ">=3.11"
# dependencies = ["playwright==1.58.0"]
# ///
"""Run with uv run scripts/test-timetable-year.py (requires bun and Helium)."""

import os
import re
import signal
import socket
import subprocess
import tempfile
import time
import unittest
from datetime import datetime
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
TODAY = "2026-01-22T10:00:00Z"
MOSQUE = "kajang-mosques"
MOSQUE_PATH = f"/mosques/{MOSQUE}"
APP_PATH = "/timetable"
HELIUM = "/Applications/Helium.app/Contents/MacOS/Helium"


class TimetableYearTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        temp = Path(cls.enterClassContext(tempfile.TemporaryDirectory()))
        clock = temp / "clock.cjs"
        clock.write_text(
            "globalThis.Date = new Proxy(Date, {\n"
            "  construct(Date, args, target) {\n"
            f"    return Reflect.construct(Date, args.length ? args : ['{TODAY}'], target);\n"
            "  },\n"
            "});\n"
        )
        with socket.socket() as listener:
            listener.bind(("127.0.0.1", 0))
            port = listener.getsockname()[1]
        cls.base_url = f"http://localhost:{port}"

        log = temp / "next.log"
        node_options = f'{os.environ.get("NODE_OPTIONS", "")} --require="{clock}"'
        with log.open("w") as output:
            server = subprocess.Popen(
                ["bun", "run", "dev", "--port", str(port)],
                cwd=ROOT,
                env={**os.environ, "NODE_OPTIONS": node_options, "CONVEX_URL": ""},
                stdout=output,
                stderr=subprocess.STDOUT,
                start_new_session=True,
            )
        cls.addClassCleanup(cls.stop_server, server)
        for _ in range(100):
            if server.poll() is not None:
                break
            try:
                with socket.create_connection(("localhost", port), timeout=0.2):
                    break
            except OSError:
                time.sleep(0.1)
        else:
            raise RuntimeError(log.read_text()[-4000:])
        if server.poll() is not None:
            raise RuntimeError(log.read_text()[-4000:])

        playwright = cls.enterClassContext(sync_playwright())
        cls.browser = playwright.chromium.launch(executable_path=HELIUM)
        cls.addClassCleanup(cls.browser.close)
        cls.request = playwright.request.new_context(base_url=cls.base_url)
        cls.addClassCleanup(cls.request.dispose)

    @staticmethod
    def stop_server(server):
        try:
            os.killpg(server.pid, signal.SIGTERM)
        except ProcessLookupError:
            return
        try:
            server.wait(timeout=5)
        except subprocess.TimeoutExpired:
            os.killpg(server.pid, signal.SIGKILL)
            server.wait()

    def open_timetable(self, path):
        context = self.browser.new_context(permissions=["clipboard-read", "clipboard-write"])
        self.addCleanup(context.close)
        page = context.new_page()
        page.clock.set_fixed_time(datetime.fromisoformat(TODAY))
        page.add_init_script(
            f"localStorage.setItem('selected-mosque-id', '{MOSQUE}');"
            "localStorage.setItem('masjidly-uses-24h', '1');"
        )
        response = page.goto(f"{self.base_url}{path}")
        self.assertEqual(response.status, 200)
        timetable = (
            page.get_by_role("region", name="Monthly prayer timetable")
            if path == MOSQUE_PATH else page
        )
        expect(timetable.get_by_text("January 2026", exact=True)).to_be_visible()
        return page, timetable

    def test_next_month_uses_exact_then_latest_published_january(self):
        for path in (MOSQUE_PATH, APP_PATH):
            with self.subTest(path=path):
                page, timetable = self.open_timetable(path)
                today = (
                    timetable.locator('[aria-current="date"]') if path == MOSQUE_PATH
                    else page.locator('[data-day="22"][aria-pressed="true"]')
                )
                expect(today).to_be_visible()
                next_month = timetable.get_by_role("button", name="Next month")
                for _ in range(11):
                    next_month.click()
                expect(timetable.get_by_text("December 2026", exact=True)).to_be_visible()
                next_month.click()
                expect(timetable.get_by_text(re.compile(r"^January \d{4}$"))).to_have_text("January 2027")
                # Kajang's published 1 January Fajr is 06:03 in 2027 and 06:06 in 2026.
                if path == MOSQUE_PATH:
                    first_day = timetable.get_by_role("row", name=re.compile(r"^1 Jan\b"))
                    expect(first_day.get_by_text("6:03am", exact=True)).to_be_visible()
                else:
                    expect(page.locator('[data-day="1"][aria-pressed="true"]')).to_be_visible()
                    expect(page.get_by_text("06:03", exact=True)).to_be_visible()
                    page.get_by_role("button", name="Subscribe to prayer times").click()
                    page.get_by_role("button", name="Copy calendar link").click()
                    expect(page.get_by_role("button", name="Copied")).to_be_visible()
                    clipboard_url = urlsplit(page.evaluate("navigator.clipboard.readText()"))
                    self.assertEqual(clipboard_url.path, "/api/calendar-feed")
                    query = parse_qs(clipboard_url.query)
                    self.assertEqual((query["year"], query["month"]), (["2027"], ["1"]))
                    page.keyboard.press("Escape")
                expect(today).to_have_count(0)
                timetable.get_by_role("button", name="Previous month").click()
                expect(timetable.get_by_text("December 2026", exact=True)).to_be_visible()
                for _ in range(13):
                    next_month.click()
                expect(timetable.get_by_text("January 2028", exact=True)).to_be_visible()
                if path == MOSQUE_PATH:
                    expect(first_day.get_by_text("6:03am", exact=True)).to_be_visible()
                else:
                    expect(page.locator('[data-day="1"][aria-pressed="true"]')).to_be_visible()
                    expect(page.get_by_text("06:03", exact=True)).to_be_visible()

    def test_prayer_api_repeats_published_times_without_dst_adjustment(self):
        # 28 March falls before the UK clock change in 2026 and on it in 2027.
        response = self.request.get("/api/prayer-times?mosque=masjid-risalah&date=2027-03-28")
        self.assertEqual(response.status, 200, response.text()[:300])
        self.assertIn("application/json", response.headers["content-type"])
        prayer_times = response.json()
        self.assertEqual(prayer_times["date"], "2027-03-28")
        self.assertEqual(prayer_times["adhan"]["fajr"], "05:25")
        self.assertEqual(prayer_times["iqamah"]["fajr"], "05:45")

    def test_calendar_feed_uses_requested_year_and_published_clock_times(self):
        response = self.request.get(
            "/api/calendar-feed?mosque=masjid-risalah&range=month&month=3&year=2027&mode=both"
        )
        self.assertEqual(response.status, 200, response.text()[:300])
        self.assertIn("text/calendar", response.headers["content-type"])
        lines = response.text().splitlines()
        self.assertIn("DTSTART;TZID=Europe/London:20270328T052500", lines)
        self.assertIn("DTSTART;TZID=Europe/London:20270328T054500", lines)

    def test_previous_month_does_not_reuse_december_2026(self):
        for path in (MOSQUE_PATH, APP_PATH):
            with self.subTest(path=path):
                page, timetable = self.open_timetable(path)
                previous = timetable.get_by_role("button", name="Previous month")
                previous.click()
                expect(timetable.get_by_text(re.compile(r"^December \d{4}$"))).to_have_text("December 2025")
                expect(timetable.get_by_text("Monthly timetable is not available", exact=False)).to_be_visible()
                times = timetable.get_by_role("table") if path == MOSQUE_PATH else page.locator("[data-day]")
                expect(times).to_have_count(0)


if __name__ == "__main__":
    unittest.main()
