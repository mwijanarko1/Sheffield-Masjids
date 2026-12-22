import assert from "node:assert/strict";
import { test } from "node:test";
import {
  remapRepeatedYearIqamah,
  type RepeatYearIqamahRange,
} from "./repeat-year-iqamah.ts";

function row(day: number, dhuhr: string, extra: Partial<RepeatYearIqamahRange> = {}): RepeatYearIqamahRange {
  return {
    date_range: String(day),
    fajr: "07:00",
    dhuhr,
    asr: "14:00",
    maghrib: "16:00",
    isha: "19:00",
    ...extra,
  };
}

function weekday(year: number, month: number, day: number): number {
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

/** St Albans January 2026 shape: Friday Dhuhr iqamah 13:20, weekdays 13:00. */
function stAlbansJanuary(): RepeatYearIqamahRange[] {
  return Array.from({ length: 31 }, (_, i) => {
    const day = i + 1;
    return row(day, weekday(2026, 1, day) === 5 ? "13:20" : "13:00");
  });
}

test("repeated year moves the Friday Dhuhr iqamah onto requested Fridays", () => {
  const out = remapRepeatedYearIqamah(stAlbansJanuary(), "13:20", 2026, 2027, 1);
  const byDay = new Map(out.map((r) => [Number(r.date_range), r]));
  assert.equal(out.length, 31);
  // 2027: Jan 1 and Jan 8 are Fridays (source Thu rows); Jan 2 and Jan 9 are
  // Saturdays (source Friday rows must fall back to the weekday time).
  assert.equal(byDay.get(1)?.dhuhr, "13:20");
  assert.equal(byDay.get(8)?.dhuhr, "13:20");
  assert.equal(byDay.get(29)?.dhuhr, "13:20");
  assert.equal(byDay.get(2)?.dhuhr, "13:00");
  assert.equal(byDay.get(9)?.dhuhr, "13:00");
  assert.equal(byDay.get(30)?.dhuhr, "13:00");
  assert.equal(byDay.get(3)?.dhuhr, "13:00");
});

test("same year returns the original ranges untouched", () => {
  const input = stAlbansJanuary();
  assert.equal(remapRepeatedYearIqamah(input, "13:20", 2026, 2026, 1), input);
  assert.equal(remapRepeatedYearIqamah(input, "13:20", 2026, 2025, 1), input);
});

test("uniform Dhuhr iqamah needs no remap and keeps its ranges", () => {
  const input: RepeatYearIqamahRange[] = [
    { date_range: "1-31", fajr: "07:00", dhuhr: "12:45", asr: "14:00", maghrib: "16:00", isha: "19:00" },
  ];
  assert.equal(remapRepeatedYearIqamah(input, "12:45", 2026, 2027, 1), input);
});

test("range rows are expanded per day when a move is needed", () => {
  const input: RepeatYearIqamahRange[] = [
    row(1, "13:00"),
    row(2, "13:20"), // Friday 2026-01-02
    { date_range: "3-31", fajr: "07:00", dhuhr: "13:00", asr: "14:00", maghrib: "16:00", isha: "19:00" },
  ];
  const out = remapRepeatedYearIqamah(input, "13:20", 2026, 2027, 1);
  assert.equal(out.length, 31);
  const byDay = new Map(out.map((r) => [Number(r.date_range), r]));
  assert.equal(byDay.get(1)?.dhuhr, "13:20"); // Friday 2027-01-01 takes nearest source Friday (day 2)
  assert.equal(byDay.get(2)?.dhuhr, "13:00"); // Saturday 2027-01-02 takes weekday neighbour
});

test("jummah field moves with the Friday encoding (Zakaria shape)", () => {
  const input: RepeatYearIqamahRange[] = [
    row(3, "13:00"), // Thu 2026-12-03
    row(4, "12:15", { jummah: "12:15 / 13:30" }), // Fri 2026-12-04
    row(5, "13:00"),
    row(6, "13:00"),
    row(7, "13:00"),
  ];
  const out = remapRepeatedYearIqamah(input, "12:15 / 13:30", 2026, 2027, 12);
  const byDay = new Map(out.map((r) => [Number(r.date_range), r]));
  // Dec 3 2027 is a Friday: takes the source Friday encoding.
  assert.equal(byDay.get(3)?.dhuhr, "12:15");
  assert.equal(byDay.get(3)?.jummah, "12:15 / 13:30");
  // Dec 4 2027 is a Saturday: weekday time, no jummah field.
  assert.equal(byDay.get(4)?.dhuhr, "13:00");
  assert.equal(byDay.get(4)?.jummah, undefined);
});

test("empty iqamah list is returned as-is", () => {
  const input: RepeatYearIqamahRange[] = [];
  assert.equal(remapRepeatedYearIqamah(input, "", 2026, 2027, 1), input);
});
