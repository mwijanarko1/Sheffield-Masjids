import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { adminSecret, repo } from './local-stack.mjs';

export const readyMosque = 'manchester-central-mosque';
export const partialMosque = 'didsbury-mosque';
export const missingMosque = 'madina-masjid-sheffield';
export const historicalMosque = 'masjid-risalah';
export const cityCalendar = 'singapore-mosques';
export const creweMosque = 'shajalal-mosque-crewe';
export const friday = '2027-01-01';
export const saturday = '2027-01-02';

const early = {
  fajr: '06:12', shurooq: '08:13', dhuhr: '12:10', asr: '14:21', maghrib: '16:32', isha: '18:03',
};
const congregation = {
  fajr: '07:02', dhuhr: '12:40', asr: '14:30', maghrib: '16:32', isha: '18:35',
};

function seedMonthly(convex, mosqueSlug, year, month, prayerTimes, iqamahTimes = [], jummahIqamah = '') {
  return convex.mutation('seed:seedMonthly', {
    mosqueSlug, year, month, monthDisplay: month.toUpperCase(), prayerTimes, iqamahTimes, jummahIqamah, adminSecret,
  });
}

export async function seedFixtures(convex) {
  const { mosques } = JSON.parse(await readFile(join(repo, 'public/data/mosques.json'), 'utf8'));
  for (const slug of [readyMosque, partialMosque, missingMosque, historicalMosque, cityCalendar, creweMosque]) {
    const listing = mosques.find((mosque) => mosque.slug === slug && !mosque.isHidden);
    assert.ok(listing, `Fixture slug is absent or hidden in the bundled registry: ${slug}`);
    const { id, name, address, lat, lng, citySlug, cityName, countryCode, countryName, timezone, website, kind } = listing;
    await convex.mutation('mosques:upsert', {
      id, slug, name, address, lat, lng, citySlug, cityName, countryCode, countryName, timezone, website, kind, adminSecret,
    });
  }

  const month = (...args) => seedMonthly(convex, ...args);

  await month(readyMosque, 2027, 'january', [{ date: 1, ...early }, { date: 2, ...early }],
    [{ date_range: '1-2', ...congregation }], '13:15 & 15:30');
  await month(readyMosque, 2026, 'december', [{ date: 31, ...early, fajr: '06:11' }]);
  await month(partialMosque, 2027, 'january', [
    { date: 1, ...early }, { date: 2, ...early, fajr: '06:14' }, { date: 4, ...early },
  ], [{ date_range: '1', ...congregation, maghrib: 'After sunset', isha: '-' }]);
  await month(historicalMosque, 2026, 'january', [{ date: 6, ...early, fajr: '06:09' }]);
  await month(cityCalendar, 2027, 'january', [{ date: 1, ...early }]);

  await month(readyMosque, 2027, 'february', [{ date: 9, ...early }]);
  await month(readyMosque, 2027, 'march', [{ date: 1, ...early }]);

  // Use the published input in the regression for the old copied-adhan rows.
  const crewe = JSON.parse(await readFile(join(repo,
    'public/data/mosques/gb/crewe/shajalal-mosque-crewe/2027/january.json'), 'utf8'));
  await month(creweMosque, 2027, 'january', crewe.prayer_times, crewe.iqamah_times, crewe.jummah_iqamah);

  const seedRamadan = (gregorianStart, gregorianEnd, prayerTimes) => convex.mutation('seed:seedRamadan', {
    mosqueSlug: readyMosque,
    month: 'RAMADAN',
    gregorianStart,
    gregorianEnd,
    prayerTimes,
    iqamahTimes: [{ date_range: '1-2', ...congregation }],
    jummahIqamah: '',
    adminSecret,
  });
  // Seed the newer start first so creation order gives a different answer.
  await seedRamadan('2027-03-01', '2027-03-01', [
    { ramadan_day: 1, gregorian: '2027-03-01', ...early, fajr: '05:58' },
  ]);
  await seedRamadan('2027-02-08', '2027-02-09', [
    { ramadan_day: 1, gregorian: '2027-02-08', ...early, fajr: '06:01' },
    { ramadan_day: 2, gregorian: '2027-02-09', ...early, fajr: '06:02' },
  ]);
}
