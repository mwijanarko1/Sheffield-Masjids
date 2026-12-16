import type { ReactNode } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { MASJIDLY_WEB_APP_URL } from "@/lib/site";
import story from "./story.module.css";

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

/** The questions that open one at a time. */
export function FaqList() {
  return (
    <Accordion type="single" collapsible>
      {FAQS.map(({ question, answer }) => (
        <AccordionItem key={question} value={question} className={story.faqItem}>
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
            </div>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
