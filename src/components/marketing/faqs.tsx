import type { ReactNode } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { MASJIDLY_WEB_APP_URL } from "@/lib/site";

/** Shown on the home page and on /faq. */
export const FAQS: { question: string; answer: ReactNode }[] = [
  {
    question: "Where do the prayer times come from?",
    answer:
      "From timetables that each mosque publishes. They are not calculated from your location. When a mosque has not published a time, we do not guess one.",
  },
  {
    question: "Why do some cities show one calendar instead of many mosques?",
    answer:
      "Some countries publish a single official timetable per city rather than per mosque. Those entries are labelled as city prayer times and list adhan times only, since no per-mosque congregation times are published.",
  },
  {
    question: "What is the difference between adhan and iqamah?",
    answer:
      "Adhan marks the start of the prayer time. Iqamah is when the congregation stands to pray.",
  },
  {
    question: "Why do two mosques in the same city show different times?",
    answer: (
      <>
        Each mosque sets its own congregation times, and some follow different methods for adhan times.{" "}
        <Link href="/compare">Compare Sheffield mosques</Link> to see the differences.
      </>
    ),
  },
  {
    question: "Do I need the app?",
    answer: (
      <>
        No. You can read <Link href={MASJIDLY_WEB_APP_URL}>today&apos;s prayer times</Link> on the web without installing
        anything or signing in. The app adds reminders, widgets and offline access.
      </>
    ),
  },
  {
    question: "Is Masjidly free?",
    answer: (
      <>
        Yes. It is free, has no ads and needs no account. <Link href="/#get-app">Get it for iPhone or Android</Link>.
      </>
    ),
  },
  {
    question: "Is my mosque included?",
    answer: (
      <>
        Search the <Link href="/mosques">mosque directory</Link> by name or city. If your mosque is missing,{" "}
        <Link href="/contact">send us its published timetable</Link>.
      </>
    ),
  },
  {
    question: "A time looks wrong. What should I do?",
    answer: (
      <>
        <Link href="/contact">Contact us</Link> with the mosque, the date and a link or photo of the published
        timetable. If the prayer is about to begin, check with the mosque directly.
      </>
    ),
  },
];

/** The open accordion. Style it with story.module.css `.faq` on an ancestor. */
export function FaqList() {
  return (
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
  );
}
