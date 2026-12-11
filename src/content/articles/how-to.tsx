import Link from "next/link";
import { MASJIDLY_WEB_APP_URL } from "@/lib/site";
import type { Article } from "./types";

export const HOW_TO_ARTICLES: Article[] = [
  {
    slug: "find-your-mosques-iqamah-times",
    title: "How to find your mosque's iqamah times",
    description: "Search for your mosque and read today's adhan and iqamah times, without installing anything.",
    published: "2026-12-11",
    body: (
      <>
        <p>
          Iqamah, also called jamaat time, is when the congregation stands to pray. Each mosque sets its own, so you
          need the timetable of the mosque you are going to.
        </p>
        <h2>Search for the mosque</h2>
        <ol>
          <li>
            Open the <Link href="/mosques">mosque directory</Link>.
          </li>
          <li>Type the mosque&apos;s name or its city.</li>
          <li>Open the mosque from the results.</li>
        </ol>
        <h2>Read today&apos;s times</h2>
        <p>
          The mosque&apos;s page shows the times it has published. Adhan is the start of the prayer time. Iqamah is
          when the congregation prays. If the mosque has not published a time, we leave it out rather than guess.
        </p>
        <h2>If your mosque is missing</h2>
        <p>
          <Link href="/contact">Send us its published timetable</Link> and we will check it.
        </p>
      </>
    ),
  },
  {
    slug: "add-prayer-times-to-your-calendar",
    title: "How to add prayer times to your calendar",
    description: "Subscribe to your mosque's times in Google Calendar, Apple Calendar or any app that accepts a feed.",
    published: "2026-12-11",
    body: (
      <>
        <p>You can subscribe to a mosque&apos;s times so they appear in the calendar you already use.</p>
        <ol>
          <li>
            Open the <a href={`${MASJIDLY_WEB_APP_URL}/timetable`}>monthly timetable</a>.
          </li>
          <li>
            Select <strong>Add to Calendar</strong>.
          </li>
          <li>Choose your city and mosque.</li>
          <li>Choose the current month or the full year.</li>
          <li>Choose iqamah times, adhan times, or both.</li>
          <li>
            Select <strong>Google</strong> or <strong>Apple</strong>. For another calendar app, select{" "}
            <strong>Copy URL</strong> and add it there as a subscribed calendar.
          </li>
        </ol>
        <p>The feed refreshes automatically. How often your calendar checks it depends on the calendar app.</p>
      </>
    ),
  },
  {
    slug: "find-the-qibla",
    title: "How to find the qibla direction",
    description: "Get your qibla bearing from your location, then line it up with a compass.",
    published: "2026-12-11",
    body: (
      <>
        <p>The qibla is the direction of the Kaabah in Makkah, which Muslims face in prayer.</p>
        <ol>
          <li>
            Open the <Link href="/qibla">qibla finder</Link>.
          </li>
          <li>
            Select <strong>Use my location</strong> and allow your browser to share it. It stays in your browser.
          </li>
          <li>Note the bearing, given in degrees from true north.</li>
          <li>Open a compass, set it to true north if it has that option, and turn until it reads that bearing.</li>
        </ol>
        <p>
          Metal and electronics can throw a phone compass off. If the reading jumps around, move away from them and
          try again. In a mosque, follow the direction the mosque prays.
        </p>
      </>
    ),
  },
  {
    slug: "report-a-wrong-prayer-time",
    title: "How to report a wrong prayer time",
    description: "What to send us so we can check a time against the mosque's own timetable and fix it.",
    published: "2026-12-11",
    body: (
      <>
        <p>Our times come from what each mosque publishes. If one looks wrong, tell us.</p>
        <h2>What to send</h2>
        <ul>
          <li>The name of the mosque.</li>
          <li>The date and the prayer.</li>
          <li>A link to the mosque&apos;s published timetable. We check the fix against it.</li>
        </ul>
        <p>
          Send it through the <Link href="/contact">contact form</Link>.
        </p>
        <h2>If the prayer is about to start</h2>
        <p>Check with the mosque directly. Their announcement is what counts.</p>
      </>
    ),
  },
];
