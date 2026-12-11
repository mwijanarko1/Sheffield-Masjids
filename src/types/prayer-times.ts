export interface PrayerTime {
  date: number;
  fajr: string;
  shurooq: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
}

export interface IqamahTimeRange {
  date_range: string;
  fajr: string;
  dhuhr: string;
  asr: string;
  maghrib?: string;
  isha: string;
  /** When set, overrides `jummah_iqamah` for this date band (e.g. a mid-month change). */
  jummah?: string;
}

export interface MonthlyPrayerTimes {
  month: string;
  prayer_times: PrayerTime[];
  iqamah_times: IqamahTimeRange[];
  jummah_iqamah: string;
}

export interface DailyPrayerTimes {
  date: string;
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
}

export interface DailyIqamahTimes {
  fajr: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  jummah: string;
}

export interface Mosque {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  slug: string;
  citySlug: string;
  cityName: string;
  countryCode: string;
  countryName: string;
  timezone: string;
  website?: string;
  isHidden?: boolean;
  /**
   * "city" = the entry holds a city-wide published calendar (e.g. Indonesia, Egypt,
   * Saudi Arabia, UAE), not a single mosque. Absent/"mosque" = a specific mosque.
   */
  kind?: "mosque" | "city";
}
