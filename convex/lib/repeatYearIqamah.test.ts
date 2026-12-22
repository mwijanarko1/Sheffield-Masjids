import assert from "node:assert/strict";
import { test } from "node:test";
import {
  remapRepeatedYearIqamah,
  type RepeatYearIqamahRange,
} from "./repeatYearIqamah.ts";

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

test("repeated year moves the Friday Dhuhr iqamah onto requested Fridays", () => {
  const input: RepeatYearIqamahRange[] = Array.from({ length: 31 }, (_, i) => {
    const day = i + 1;
    return row(day, weekday(2026, 1, day) === 5 ? "13:20" : "13:00");
  });
  const out = remapRepeatedYearIqamah(input, "13:20", 2026, 2027, 1);
  const byDay = new Map(out.map((r) => [Number(r.date_range), r]));
  assert.equal(byDay.get(1)?.dhuhr, "13:20"); // Fri 2027-01-01
  assert.equal(byDay.get(8)?.dhuhr, "13:20"); // Fri 2027-01-08
  assert.equal(byDay.get(2)?.dhuhr, "13:00"); // Sat 2027-01-02 (source Friday)
  assert.equal(byDay.get(9)?.dhuhr, "13:00"); // Sat 2027-01-09 (source Friday)
});

test("same year and uniform ranges return the original array", () => {
  const perDay = [row(1, "13:00"), row(2, "13:20")];
  assert.equal(remapRepeatedYearIqamah(perDay, "13:20", 2026, 2026, 1), perDay);
  const uniform: RepeatYearIqamahRange[] = [
    { date_range: "1-31", fajr: "07:00", dhuhr: "12:45", asr: "14:00", maghrib: "16:00", isha: "19:00" },
  ];
  assert.equal(remapRepeatedYearIqamah(uniform, "12:45", 2026, 2027, 1), uniform);
});

test("jummah field moves with the Friday encoding", () => {
  const input: RepeatYearIqamahRange[] = [
    row(3, "13:00"), // Thu 2026-12-03
    row(4, "12:15", { jummah: "12:15 / 13:30" }), // Fri 2026-12-04
    row(5, "13:00"),
  ];
  const out = remapRepeatedYearIqamah(input, "12:15 / 13:30", 2026, 2027, 12);
  const byDay = new Map(out.map((r) => [Number(r.date_range), r]));
  assert.equal(byDay.get(3)?.dhuhr, "12:15"); // Fri 2027-12-03
  assert.equal(byDay.get(3)?.jummah, "12:15 / 13:30");
  assert.equal(byDay.get(4)?.dhuhr, "13:00"); // Sat 2027-12-04
  assert.equal(byDay.get(4)?.jummah, undefined);
});
