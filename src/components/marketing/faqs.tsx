import Link from "next/link";
import { Plus } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { splitByKind } from "@/lib/mosque-cities";
import { MASJIDLY_APP_STORE_URL, MASJIDLY_PLAY_STORE_URL, MASJIDLY_WEB_APP_URL } from "@/lib/site";
import type { Mosque } from "@/types/prayer-times";
import story from "./story.module.css";

export interface FaqLink {
  label: string;
  href: string;
}

/** Answers are plain text, so the page and its FAQPage markup say the same thing. */
export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  links?: FaqLink[];
}

export interface FaqGroup {
  id: string;
  title: string;
  items: FaqItem[];
}

export interface FaqStats {
  mosques: number;
  countries: number;
  cityCalendars: number;
  ukMosques: number;
  ukPlaces: number;
  sheffieldMosques: number;
}

/** The counts the answers quote, taken from the directory so they stay true. */
export function getFaqStats(mosques: Mosque[]): FaqStats {
  const { mosques: real, cityCalendars } = splitByKind(mosques);
  const uk = real.filter((mosque) => mosque.countryCode === "GB");
  return {
    mosques: real.length,
    countries: new Set(real.map((mosque) => mosque.countryCode)).size,
    cityCalendars: cityCalendars.length,
    ukMosques: uk.length,
    ukPlaces: new Set(uk.map((mosque) => mosque.citySlug)).size,
    sheffieldMosques: uk.filter((mosque) => mosque.citySlug === "sheffield").length,
  };
}

/** Grouped by what someone is trying to find out. The home page shows the first two groups. */
export function getFaqGroups(stats: FaqStats): FaqGroup[] {
  return [
    {
      id: "about-masjidly",
      title: "About Masjidly",
      items: [
        {
          id: "what-is-masjidly",
          question: "What is Masjidly?",
          answer:
            "Masjidly is a free app and website that shows the adhan and iqamah times each mosque publishes. Use it at masjidly.com, as a web app at web.masjidly.com, or as \"Masjidly - Masjid Prayer Times\" on the App Store and Google Play. It began as Sheffield Masjids.",
          links: [
            { label: "Web app", href: MASJIDLY_WEB_APP_URL },
            { label: "App Store", href: MASJIDLY_APP_STORE_URL },
            { label: "Google Play", href: MASJIDLY_PLAY_STORE_URL },
          ],
        },
        {
          id: "cost-and-account",
          question: "How much does Masjidly cost? Do I need an account?",
          answer: "Masjidly is free. It has no ads and needs no account, on the web or in the app.",
        },
        {
          id: "same-as-masjidly-net-org-co-uk",
          question: "Is Masjidly the same as masjidly.net, masjidly.org or masjidly.co.uk?",
          answer:
            "No. Those are separate services. Masjidly.net is a mosque community platform, masjidly.org is a mosque finder, and masjidly.co.uk is a display for mosque TVs. Masjidly.com is different. It is a free website, with free apps for Android and iPhone, where you see the prayer times your local mosques publish, both adhan and iqamah. It has no ads and needs no account.",
          links: [
            { label: "Masjidly.com vs Masjidly.net", href: "/blog/masjidly-com-vs-masjidly-net" },
            { label: "Masjidly.com vs Masjidly.org", href: "/blog/masjidly-com-vs-masjidly-org" },
            { label: "Masjidly.com vs Masjidly.co.uk", href: "/blog/masjidly-com-vs-masjidly-co-uk" },
          ],
        },
        {
          id: "which-mosques-are-covered",
          question: "Which mosques does Masjidly cover?",
          answer: `Masjidly lists ${stats.mosques} mosques with published timetables, including ${stats.ukMosques} in ${stats.ukPlaces} UK towns and cities. It also lists ${stats.cityCalendars} city calendars that show adhan times only. Search the mosque directory to check yours.`,
          links: [{ label: "Mosque directory", href: "/mosques" }],
        },
        {
          id: "outside-the-uk",
          question: "Does Masjidly cover mosques outside the UK?",
          answer: `Yes. Masjidly lists mosques in ${stats.countries} countries. Most are in the UK, and the directory also covers places such as the United States and Canada. Search the mosque directory to check yours.`,
          links: [{ label: "Mosque directory", href: "/mosques" }],
        },
      ],
    },
    {
      id: "where-the-times-come-from",
      title: "Where the times come from",
      items: [
        {
          id: "where-do-times-come-from",
          question: "Where do the prayer times come from?",
          answer:
            "From the timetable each mosque publishes. They are not calculated from your location. When a mosque has not published a time, we do not guess one.",
        },
        {
          id: "is-the-time-from-the-mosque",
          question: "How can I tell a time comes from the mosque itself?",
          answer:
            "Masjidly copies times from the mosque's own timetable. Check any date against the mosque's website or notice board. If they differ, send us the published source and we will correct the listing.",
          links: [{ label: "Send a correction", href: "/contact" }],
        },
        {
          id: "adhan-and-iqamah",
          question: "What is the difference between adhan and iqamah?",
          answer:
            "The adhan is the call that marks the start of a prayer time. The iqamah, also called jamaat, is when the congregation stands to pray at that mosque. Plan your arrival around the iqamah.",
          links: [{ label: "Adhan and iqamah explained", href: "/blog/adhan-and-iqamah" }],
        },
        {
          id: "why-mosques-differ",
          question: "Why do two mosques in the same city show different times?",
          answer:
            "Each mosque sets its own iqamah times, and some use different methods for the adhan. Compare mosques in your city to see the differences.",
          links: [{ label: "Compare mosques", href: "/compare" }],
        },
        {
          id: "calculated-vs-published",
          question: "Why do mosque times differ from the calculated times in other apps?",
          answer:
            "Many apps calculate prayer times from your location. A mosque sets its own times and may use a different method, so its published timetable can differ. Masjidly shows the mosque's published adhan and iqamah times. It does not calculate or guess any.",
          links: [{ label: "Why prayer times differ", href: "/blog/why-prayer-times-differ" }],
        },
      ],
    },
    {
      id: "compare-mosques",
      title: "Compare mosques and timetables",
      items: [
        {
          id: "compare-jamaat-times",
          question: "Where can I compare jamaat times across mosques in my city?",
          answer: `Open Compare, choose your city and pick a date. The page lists each mosque's adhan and iqamah side by side, with no sign-in. For Sheffield, that is ${stats.sheffieldMosques} mosques on one page.`,
          links: [
            { label: "Compare mosques", href: "/compare" },
            { label: "Compare Sheffield mosques", href: "/compare/gb/sheffield" },
          ],
        },
        {
          id: "jummah-times-without-an-app",
          question: "Where can I check Jumu'ah times without an app?",
          answer:
            "Each city comparison has a Jummah table with every mosque's Friday sittings, earliest first. Some mosques hold more than one sitting, so check each time listed.",
          links: [{ label: "Sheffield Jummah times", href: "/compare/gb/sheffield" }],
        },
        {
          id: "latest-isha-earliest-fajr",
          question: "Which mosque has the latest Isha or the earliest Fajr jamaat?",
          answer:
            "Open your city's comparison and read the Fajr and Isha columns across mosques. These times change with the seasons, so check the date shown.",
          links: [{ label: "Compare mosques", href: "/compare" }],
        },
        {
          id: "monthly-timetable",
          question: "Can I see a mosque's full monthly timetable?",
          answer: "Yes. Each mosque page has a monthly table with adhan and iqamah for every day.",
          links: [{ label: "Example: Muslim Welfare House, Sheffield", href: "/mosques/muslim-welfare-house#timetable" }],
        },
        {
          id: "ramadan-timetables",
          question: "Where can I find a mosque's Ramadan timetable with jamaat times?",
          answer:
            "Open the Ramadan timetables page. It lists the mosques that have published a Ramadan timetable, with adhan and iqamah times for each day. If your mosque is not listed, it has not published one yet, so check the mosque's own announcements.",
          links: [{ label: "Ramadan timetables", href: "/ramadan/timetables" }],
        },
      ],
    },
    {
      id: "the-app",
      title: "The app",
      items: [
        {
          id: "use-without-the-app",
          question: "Can I use Masjidly without installing the app?",
          answer:
            "Yes. The web app and every mosque page work in a browser with no sign-in. The app adds reminders, widgets and offline access.",
          links: [
            { label: "Web app", href: MASJIDLY_WEB_APP_URL },
            { label: "Mosque directory", href: "/mosques" },
          ],
        },
        {
          id: "iphone-and-android",
          question: "Is Masjidly on both iPhone and Android?",
          answer:
            "Yes. Masjidly is on the App Store for iPhone and on Google Play for Android. Both are free, with no ads and no account.",
          links: [
            { label: "App Store", href: MASJIDLY_APP_STORE_URL },
            { label: "Google Play", href: MASJIDLY_PLAY_STORE_URL },
          ],
        },
        {
          id: "what-the-app-adds",
          question: "What does the app add to the website?",
          answer:
            "The free iPhone and Android app adds reminders before the adhan and the iqamah, home and lock screen widgets, offline access and a qibla pointer.",
          links: [
            { label: "App Store", href: MASJIDLY_APP_STORE_URL },
            { label: "Google Play", href: MASJIDLY_PLAY_STORE_URL },
          ],
        },
        {
          id: "iqamah-reminders",
          question: "Can I get a reminder before my mosque's iqamah?",
          answer:
            "Yes. The app can remind you before the adhan and before the iqamah of the mosque you choose. Home and lock screen widgets show your next prayer.",
          links: [{ label: "App Store", href: MASJIDLY_APP_STORE_URL }, { label: "Google Play", href: MASJIDLY_PLAY_STORE_URL }],
        },
        {
          id: "prayer-focus",
          question: "What is Prayer Focus?",
          answer:
            "Prayer Focus is an iPhone feature in the Masjidly app. It pauses the apps you choose when it is time to pray, and they come back when you tap \"I've prayed\".",
          links: [{ label: "About Prayer Focus", href: "/#prayer-focus" }],
        },
        {
          id: "apps-with-mosque-jamaat-times",
          question: "Which apps show the jamaat times mosques publish?",
          answer:
            "Several do, for the mosques they cover. They include Masjidly, Pillars, MAWAQIT and Masjid Times. Coverage differs between apps, so check that your mosque is listed before you install one.",
          links: [{ label: "Masjidly vs Pillars", href: "/blog/masjidly-vs-pillars" }],
        },
        {
          id: "is-my-mosque-included",
          question: "How do I check my mosque is covered before installing?",
          answer:
            "Search the mosque directory by name or city. If it is listed, you can read its times on the web first. If it is missing, send us its published timetable.",
          links: [
            { label: "Mosque directory", href: "/mosques" },
            { label: "Send a timetable", href: "/contact" },
          ],
        },
        {
          id: "wrong-time",
          question: "A time looks wrong. What should I do?",
          answer:
            "Contact us with the mosque, the date and a link or photo of the published timetable. If the prayer is about to begin, check with the mosque directly.",
          links: [{ label: "Contact us", href: "/contact" }],
        },
      ],
    },
  ];
}

/** Related links under an answer. Pages on this site use client navigation. */
export function FaqLinks({ links }: { links?: FaqLink[] }) {
  if (!links?.length) return null;
  return (
    <p>
      {links.map(({ label, href }, index) => (
        <span key={href + label}>
          {index > 0 ? " · " : ""}
          {href.startsWith("/") ? <Link href={href}>{label}</Link> : <a href={href}>{label}</a>}
        </span>
      ))}
    </p>
  );
}

/** The home page shows these, in this order. /faq has them all. */
const HOME_FAQ_IDS = [
  "what-is-masjidly",
  "cost-and-account",
  "use-without-the-app",
  "iphone-and-android",
  "same-as-masjidly-net-org-co-uk",
  "which-mosques-are-covered",
  "outside-the-uk",
  "where-do-times-come-from",
  "compare-jamaat-times",
  "what-the-app-adds",
  "is-my-mosque-included",
];

export function getHomeFaqs(groups: FaqGroup[]): FaqItem[] {
  const items = new Map(groups.flatMap((group) => group.items).map((item) => [item.id, item]));
  return HOME_FAQ_IDS.flatMap((id) => items.get(id) ?? []);
}

/** The questions that open one at a time. */
export function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <Accordion type="single" collapsible>
      {items.map(({ id, question, answer, links }) => (
        <AccordionItem key={id} value={id} className={story.faqItem}>
          <AccordionTrigger className={story.faqTrigger}>
            {question}
            <span className="liquid-glass" aria-hidden>
              <Plus size={20} />
            </span>
          </AccordionTrigger>
          {/* Kept in the page while closed, so search engines can read every answer. */}
          <AccordionContent forceMount className={story.faqAnswer}>
            <div>
              <p>{answer}</p>
              <FaqLinks links={links} />
            </div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
