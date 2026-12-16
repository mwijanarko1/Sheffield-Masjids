import type { ReactNode } from "react";
import { MASJIDLY_APP_STORE_URL, MASJIDLY_PLAY_STORE_URL, MASJIDLY_PUBLIC_WEB_APP_URL } from "@/lib/site";

export function ComparisonActions() {
  return (
    <>
      <p className="article-actions">
        <a className="article-action" href="/mosques">Check your mosque</a>
        <a className="article-action" href={MASJIDLY_APP_STORE_URL}>App Store</a>
        <a className="article-action" href={MASJIDLY_PLAY_STORE_URL}>Google Play</a>
        <a className="article-action" href={MASJIDLY_PUBLIC_WEB_APP_URL}>Open web app</a>
      </p>
      <p>
        If your mosque is missing, <a href="/#request-a-mosque">ask us to add it</a> and share its timetable.
      </p>
    </>
  );
}

export const eastLondonSource = {
  label: "East London Mosque’s published prayer timetable for December 2026",
  href: "https://www.eastlondonmosque.org.uk/prayer-times",
};

const timetableScreenshot = {
  src: "/masjidly/app-timetable.webp",
  alt: "Masjidly on iPhone showing the prayer, adhan and iqamah columns for Muslim Welfare House Sheffield",
  width: 720,
  height: 1566,
};
export function ComparisonTable({ competitor, rows }: {
  competitor: string;
  rows: readonly (readonly [label: string, competitorValue: ReactNode, masjidlyValue: ReactNode])[];
}) {
  return (
    <table className="article-comparison">
      <caption>{competitor} and Masjidly at a glance</caption>
      <thead>
        <tr>
          <th scope="col">Feature</th>
          <th scope="col">{competitor}</th>
          <th scope="col">Masjidly</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([label, competitorValue, masjidlyValue]) => (
          <tr key={label}>
            <th scope="row">{label}</th>
            <td>{competitorValue}</td>
            <td>{masjidlyValue}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** A plain data table (worked examples, counts, dates) in the comparison table style. */
export function ArticleTable({ headers, rows }: {
  headers: readonly string[];
  rows: readonly (readonly string[])[];
}) {
  return (
    <table className="article-comparison">
      <thead>
        <tr>
          {headers.map((header, index) => (
            <th scope="col" key={index}>{header}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, rowIndex) => (
          <tr key={rowIndex}>
            {row.map((cell, cellIndex) => (
              cellIndex === 0
                ? <th scope="row" key={cellIndex}>{cell}</th>
                : <td key={cellIndex}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function TimetableScreenshot() {
  return (
    <figure className="article-screenshot">
      <img {...timetableScreenshot} loading="lazy" />
      <figcaption>
        Muslim Welfare House Sheffield in Masjidly on iPhone, December 10th, 2026. Look across the Isha row
        to see the adhan at 17:57 and the iqamah at 19:30.
      </figcaption>
    </figure>
  );
}

export function WidgetScreenshot() {
  return (
    <figure className="article-screenshot">
      <img
        src="/masjidly/app-widget.png"
        alt="Masjidly Home Screen widget on an iPhone showing the next prayer and a list of prayer times"
        width={640}
        height={1386}
        loading="lazy"
      />
      <figcaption>
        Masjidly&apos;s iPhone Home Screen widget shows the next prayer and keeps the day&apos;s timetable in view.
      </figcaption>
    </figure>
  );
}

function WidgetShot({ src, alt, width, height, caption }: {
  src: string; alt: string; width: number; height: number; caption: string;
}) {
  return (
    <figure className="article-screenshot">
      <img src={src} alt={alt} width={width} height={height} loading="lazy" />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export function WidgetLargeScreenshot() {
  return (
    <WidgetShot
      src="/masjidly/widget-large.png"
      alt="Large Masjidly home screen widget counting down to Isha iqamah, with all five prayers, adhan and iqamah"
      width={1062}
      height={1095}
      caption="The countdown is for Isha iqamah. The day's prayer times appear underneath."
    />
  );
}

export function WidgetMediumSmallScreenshot() {
  return (
    <WidgetShot
      src="/masjidly/widget-medium-small.png"
      alt="Masjidly widgets: all five prayers in a strip with Isha picked out, above a small square widget showing the next prayer"
      width={1062}
      height={1016}
      caption="The strip version puts the five prayers in a row. The small square shows just the next prayer and its two times."
    />
  );
}

export function WidgetLockListsScreenshot() {
  return (
    <WidgetShot
      src="/masjidly/widget-lock-lists.png"
      alt="Masjidly lock screen lists splitting the day: Fajr, Sunrise and Dhuhr, then Asr, Maghrib and Isha, with adhan and iqamah"
      width={1040}
      height={234}
      caption="The day split in two: morning prayers on one, evening prayers on the other. A filled dot means that prayer has passed."
    />
  );
}
