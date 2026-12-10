import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import { FocusPhone, LockPhone, WidgetsPhone } from "@/components/marketing/AppMockups";
import { FAQS } from "@/components/marketing/faqs";
import HomeTimetable from "@/components/marketing/HomeTimetable";
import LiquidHero from "@/components/marketing/LiquidHero";
import MarketingShell, { SiteNav } from "@/components/marketing/MarketingShell";
import MosqueSearch from "@/components/marketing/MosqueSearch";
import Phone from "@/components/marketing/Phone";
import PrayerDemo, { type DemoMosque } from "@/components/marketing/PrayerDemo";
import SkyStage from "@/components/marketing/SkyStage";
import StoreLinks from "@/components/marketing/StoreLinks";
import type { ScreenCalendar } from "@/components/marketing/TimetableScreen";
import styles from "@/components/marketing/marketing.module.css";
import story from "@/components/marketing/story.module.css";
import WebsiteJsonLd from "@/components/WebsiteJsonLd";
import { displayIqamah } from "@/lib/display-iqamah";
import { getInitialHomePrayerWidgetData } from "@/lib/home-prayer-widget-data";
import { getMosqueCities } from "@/lib/mosque-cities";
import { getMosques } from "@/lib/mosques";
import {
  formatDateForDisplay,
  getDateInSheffield,
  formatTo12Hour,
  getIqamahTimesForSpecificDate,
  getPrayerTimesForDate,
} from "@/lib/prayer-times";
import type { Mosque } from "@/types/prayer-times";

const title = "Muslim Prayer Times App for Mosques | Masjidly";
const description =
  "Masjidly shows the adhan and iqamah times your mosque publishes. Find your mosque on the web, or get the free app for iPhone and Android.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", type: "website" },
  twitter: { card: "summary_large_image", title, description },
};

export const revalidate = 3600;

/** The mosques shown as tabs in the interactive demo. */
const DEMO_SLUGS = ["muslim-welfare-house", "masjid-risalah", "andalus-community-centre"];

function showTime(time: string | undefined) {
  return time && time !== "-" ? formatTo12Hour(time) : "Not listed";
}

function listed(time: string | undefined) {
  return time && time !== "-" ? formatTo12Hour(time) : null;
}

async function getDemoMosque(mosque: Mosque, date: Date): Promise<DemoMosque | null> {
  try {
    const [adhan, published] = await Promise.all([
      getPrayerTimesForDate(mosque.slug, date),
      getIqamahTimesForSpecificDate(mosque.slug, date),
    ]);
    const iqamah = displayIqamah(published, adhan);
    const row = (start: string, jamaat?: string) => ({
      adhan: showTime(start),
      iqamah: listed(jamaat),
    });
    return {
      slug: mosque.slug,
      name: mosque.name.replace(/ Sheffield$/, ""),
      times: {
        fajr: row(adhan.fajr, iqamah.fajr),
        sunrise: row(adhan.sunrise),
        dhuhr: row(adhan.dhuhr, iqamah.dhuhr),
        asr: row(adhan.asr, iqamah.asr),
        maghrib: row(adhan.maghrib, iqamah.maghrib),
        isha: row(adhan.isha, iqamah.isha),
      },
    };
  } catch (error) {
    console.error(`Could not load demo times for ${mosque.slug}:`, error);
    return null;
  }
}

const monthIntro = (
  <>
    <h2>The full month timetable, one tap away.</h2>
    <p>Adhan and iqamah for every day, with midnight and the last third of the night.</p>
  </>
);

/** Date labels for the phone's timetable screen, built on the server so they hydrate unchanged. */
function getScreenCalendar(date: Date): ScreenCalendar {
  const { year, month, day } = getDateInSheffield(date);
  const noon = new Date(Date.UTC(year, month - 1, day, 12));
  const format = (options: Intl.DateTimeFormatOptions, locale = "en-GB") =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(noon);
  const hijri = format({ day: "numeric", month: "long", year: "numeric" }, "en-GB-u-ca-islamic-umalqura");
  const sinceMonday = (noon.getUTCDay() + 6) % 7;

  return {
    title: `${format({ weekday: "long" })} · ${format({ day: "numeric", month: "long" })} · ${hijri.replace(/\s*AH$/, "")}`,
    month: format({ month: "short", year: "numeric" }),
    week: ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map((weekday, index) => ({
      weekday,
      day: new Date(Date.UTC(year, month - 1, day - sinceMonday + index)).getUTCDate(),
      selected: index === sinceMonday,
    })),
  };
}

export default async function HomePage() {
  const mosques = await getMosques();
  const cities = getMosqueCities(mosques);
  const countries = [...new Set(mosques.map((mosque) => mosque.countryName))];
  const today = await getInitialHomePrayerWidgetData(mosques);
  // Every country, biggest first, with its busiest cities.
  const byCountry = countries
    .map((name) => ({
      name,
      total: mosques.filter((mosque) => mosque.countryName === name).length,
      cities: cities
        .filter((city) => city.countryName === name)
        .sort((a, b) => b.mosques.length - a.mosques.length)
        .slice(0, 4),
    }))
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
  const date = today ? new Date(today.selectedDate) : new Date();
  const shortDate = date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  const demo = (
    await Promise.all(
      DEMO_SLUGS.flatMap((slug) => mosques.filter((mosque) => mosque.slug === slug)).map((mosque) =>
        getDemoMosque(mosque, date),
      ),
    )
  ).filter((mosque) => mosque !== null);

  // A spread of real mosque names for the two drifting rows.
  const names = mosques.filter((_, index) => index % Math.ceil(mosques.length / 24) === 0).map((m) => m.name);
  const nameRows = [names.slice(0, names.length / 2), names.slice(names.length / 2)];

  const mosqueOptions = mosques
    .map(({ slug, name, cityName }) => ({
      id: slug,
      // The city is part of the label so that searching for it finds the mosque.
      name: !cityName || name.includes(cityName) ? name : `${name}, ${cityName}`,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return (
    <MarketingShell header={false}>
      <WebsiteJsonLd countries={countries} />

      <SkyStage>
        <section data-sky="fajr" className={styles.hero}>
          <SiteNav />
          <LiquidHero className={styles.heroSplit}>
            <div className={styles.heroCopy}>
              <h1>Know when your mosque actually prays.</h1>
              <p className={styles.lead}>
                Masjidly shows the adhan and iqamah times your mosque publishes, so you arrive for the jamaat.
              </p>
            </div>
            <StoreLinks variant="glass" />
            <div className={styles.heroFind}>
              <MosqueSearch />
              <p className={styles.webLink}>
                No install needed. <Link href="/prayer-times">See today&apos;s prayer times</Link>
              </p>
            </div>
            <div className={styles.heroPhone}>
              <div className={styles.phone}>
                <Image
                  src="/masjidly/app-home.webp"
                  alt="Masjidly home screen showing Dhuhr adhan at 11:59 AM and iqamah at 1:10 PM"
                  width={720}
                  height={1565}
                  unoptimized
                  priority
                />
              </div>
            </div>
          </LiquidHero>
          <div className={styles.heroFade} />
        </section>

        <section data-sky="fajr" className={story.proof}>
          <h2>Real timetables from real mosques</h2>
          <dl className={story.counts}>
            <div>
              <dt>mosques</dt>
              <dd>{mosques.length}</dd>
            </div>
            <div>
              <dt>cities</dt>
              <dd>{cities.length}</dd>
            </div>
            <div>
              <dt>countries</dt>
              <dd>{countries.length}</dd>
            </div>
          </dl>
          <div className={story.ticker} aria-hidden>
            {nameRows.map((row, index) => (
              <div key={index}>
                {row.map((name, position) => (
                  <span key={position}>{name}</span>
                ))}
              </div>
            ))}
          </div>
          <Link href="/mosques" className={`liquid-glass ${story.button}`}>
            Find your mosque
          </Link>
        </section>

        {demo.length > 0 ? <PrayerDemo mosques={demo} date={shortDate} /> : null}

        <section data-sky="dhuhr" className={`${story.section} ${story.month}`}>
          {today ? (
            <HomeTimetable
              mosques={mosqueOptions}
              initialSlug={today.mosque.slug}
              initialDay={{ prayerTimes: today.prayerTimes, iqamahTimes: today.iqamahTimes }}
              date={today.selectedDate}
              dateLabel={formatDateForDisplay(date)}
              calendar={getScreenCalendar(date)}
            >
              {monthIntro}
            </HomeTimetable>
          ) : (
            <>
              <div className={story.monthCopy}>
                {monthIntro}
                <p>
                  Today&apos;s example is unavailable. <Link href="/mosques">Choose a mosque</Link> to see its times.
                </p>
              </div>
              <div className={story.tilt}>
                <div className={story.rise}>
                  <Phone>
                    <Image
                      className={story.shot}
                      src="/masjidly/app-timetable.webp"
                      alt="Masjidly monthly timetable for Muslim Welfare House Sheffield"
                      width={720}
                      height={1565}
                      unoptimized
                    />
                  </Phone>
                </div>
              </div>
            </>
          )}
        </section>

        {demo.length > 0 ? (
          <section data-sky="asr" className={`${story.section} ${story.widgets}`}>
            <h2>Widgets show your next prayer without opening the app.</h2>
            <div className={story.duo}>
              <figure>
                <WidgetsPhone mosque={demo[0]} date={shortDate} />
                <figcaption>Home screen widgets</figcaption>
              </figure>
              <figure>
                <LockPhone mosque={demo[0]} date={shortDate} />
                <figcaption>Lock screen widgets</figcaption>
              </figure>
            </div>
          </section>
        ) : null}

        <section data-sky="maghrib" className={`${story.section} ${story.focus}`}>
          <div>
            <h2>
              <span>Pray first.</span> <span>Scroll later.</span>
            </h2>
            <p>
              Prayer Focus pauses the apps you choose when it is time to pray. Tap &ldquo;I&apos;ve prayed&rdquo;
              and they come back.
            </p>
            <p>On iPhone.</p>
          </div>
          <div className={story.rise}>
            <FocusPhone />
          </div>
        </section>

        <section data-sky="maghrib" className={`${story.section} ${story.find}`}>
          <h2>Mosque prayer times around the world</h2>
          <p className={story.reach}>
            {mosques.length} mosques in {cities.length} cities across {countries.length} countries.
          </p>
          <ol className={story.steps}>
            <li>
              <h3>Pick your city</h3>
              <p>Find it under your country below, or browse them all.</p>
            </li>
            <li>
              <h3>Choose your mosque</h3>
              <p>Open its page for the timetable it publishes.</p>
            </li>
            <li>
              <h3>Arrive for the jamaat</h3>
              <p>Check today&apos;s adhan and iqamah before you leave.</p>
            </li>
          </ol>
          <ul className={story.countries}>
            {byCountry.map((country) => (
              <li key={country.name}>
                <h3>{country.name}</h3>
                <p>
                  {country.total} {country.total === 1 ? "mosque" : "mosques"}
                </p>
                <ul>
                  {country.cities.map((city) => (
                    <li key={city.href}>
                      <Link href={city.href} prefetch={false}>
                        {city.name}
                        <span className="sr-only"> prayer times</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <Link href="/mosques" className={`liquid-glass ${story.button}`}>
            Browse all {mosques.length} mosques
          </Link>
        </section>

        <section data-sky="isha" className={`${story.section} ${story.faq}`}>
          <h2>Frequently asked questions</h2>
          <div>
            {FAQS.map(({ question, answer }) => (
              <details key={question} name="faq">
                <summary>
                  <h3>{question}</h3>
                  <span className="liquid-glass" aria-hidden>
                    <Plus size={20} />
                  </span>
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="get-app" data-sky="isha" className={story.closing}>
          <h2>Be there for the jamaat.</h2>
          <p>
            Download Masjidly. It is free, with no ads and no account, and includes a countdown, reminders and a{" "}
            <Link href="/qibla">qibla pointer</Link>.
          </p>
          <StoreLinks variant="solid" />
          <p className={styles.webLink}>
            Or <Link href="/prayer-times">keep using prayer times on the web</Link>
          </p>
          <div className={`${story.fan} ${story.rise}`} aria-hidden>
            <Phone>
              <Image className={story.shot} src="/masjidly/app-timetable.webp" alt="" width={720} height={1565} unoptimized />
            </Phone>
            <Phone>
              <Image className={story.shot} src="/masjidly/app-home.webp" alt="" width={720} height={1565} unoptimized />
            </Phone>
            {demo.length > 0 ? <LockPhone mosque={demo[0]} date={shortDate} /> : null}
          </div>
        </section>
      </SkyStage>
    </MarketingShell>
  );
}
