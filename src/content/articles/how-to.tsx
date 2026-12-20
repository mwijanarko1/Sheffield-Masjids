import Link from "next/link";
import { MASJIDLY_WEB_APP_URL } from "@/lib/site";
import { Cite } from "./source-reference";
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
          Iqamah is when the congregation stands to pray. Each mosque sets its own, so you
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
  {
    slug: "first-salah",
    title: "How do I pray my first salah?",
    description:
      "A first salah checklist for new Muslims: when to pray, how to follow one rak'ah, what to say and how to start learning Al-Fatihah.",
    published: "2026-12-20",
    body: (
      <>
        <p>To pray your first salah, make wudu, check which prayer is due, and face the qiblah, the direction of the Ka'bah in Makkah. Decide which prayer you're about to pray. Start with “Allahu akbar”. Then follow its pattern of standing, bowing and prostration until you finish with “Assalamu alaykum”. This guide shows the basic pattern using Fajr, the two-unit dawn prayer. It follows the Maliki school. <Cite n={1} /> <Cite n={2} /> <Cite n={3} /> <Cite n={4} /></p>
        <h2>What do I check before I start?</h2>
        <p>Check the time for where you are today. If you're praying at home, look for the start time, often called “begins” or “adhan” on the timetable. You don't have to wait for the “jamaat” time. That's when the group at the mosque starts. If you're heading to the mosque, check both the mosque name and its jamaat time. <Cite n={1} /> <Cite n={2} /></p>
        <p>Make <Link href="/blog/wudu-steps">wudu</Link>, the wash you do for prayer, if you don't already have it. Use a clean spot and clean clothes that cover what you need to cover for prayer. Face the qiblah. At a mosque, the carpet rows often line up in that direction. At home, ask someone you trust to check the direction with you once and note a point in the room you can face next time. <Cite n={1} /></p>
        <p>Decide which prayer you're about to pray. For example, know that you're praying the obligatory Fajr prayer before you start it. You don't need to announce that out loud. Put your phone on silent and leave yourself room to bow and lower your forehead. If a health condition makes it hard to stand or get down to the floor, ask a qualified teacher to show you how to adapt the prayer to what you can do. <Cite n={1} /> <Cite n={3} /></p>
        <h2>What does one rak'ah look like?</h2>
        <p>A rak'ah is one unit of salah. Before the first one, stand if you can, decide which prayer you're praying and say “Allahu akbar” while standing. That's the opening takbir. The words mean that Allah تبارك وتعالى is greater. Here is the basic movement pattern that comes next: <Cite n={3} /> <Cite n={4} /></p>
        <ol>
          <li><strong>Stand and recite.</strong> Al-Fatihah is the opening chapter of the Qur'an. In the first rak'ah of Fajr, recite it and then another passage of the Qur'an, as your teacher shows you.</li>
          <li><strong>Bow.</strong> Lower your upper body and put your hands on your knees. This bow is called ruku'.</li>
          <li><strong>Stand up again.</strong> Straighten fully. Don't go straight from the bow down to the floor.</li>
          <li><strong>Prostrate.</strong> Lower yourself and place your forehead and nose on the floor. This is sujud.</li>
          <li><strong>Sit briefly and prostrate again.</strong> Raise your head and sit between the two prostrations. Then do the second one. <Cite n={4} /></li>
        </ol>
        <p>Stand up again for the second unit of Fajr and repeat the movement pattern. After the second prostration of the second unit, stay seated. That's where you recite the tashahhud, the words of the final sitting. To finish the prayer when praying alone in the Maliki way, say “Assalamu alaykum” with a slight turn to the right. The next time someone shows you the prayer, ask them to point out the difference between the short sit between prostrations and this final sit. <Cite n={4} /> <Cite n={5} /></p>
        <h2>What if I'm still learning Arabic?</h2>
        <p>Start with the opening “Allahu akbar”, then learn Al-Fatihah with someone who can listen to you and help you pronounce it. Pick a short part to practise out loud and repeat it with the same person next time. Ask them to teach you the final sitting and salam too, so you know how to finish as well as how to begin. <Cite n={3} /> <Cite n={4} /> <Cite n={6} /></p>
        <p>You don't have to be fluent in Arabic to learn salah. If you haven't learnt Al-Fatihah yet, ask a teacher what to do for your next prayer, not just what to memorise by next week. The Maliki books discuss praying behind an imam who can recite it if you can't yet learn it in time. They also discuss what to do if neither learning it in time nor finding an imam is possible. Don't assume you have to put off praying until you've memorised everything. <Cite n={6} /></p>
        <h2>How would I use all this for Fajr?</h2>
        <p>For example, on December 22nd, 2026, East London Mosque listed Fajr beginning at <strong>06:21</strong>, jamaat at <strong>06:41</strong> and sunrise at <strong>08:01</strong>, all London local time. If you were heading to the mosque, 06:41 was the time to arrive before. If praying at home, you could start soon after 06:21. Use these numbers only to practise reading the table. Check your own mosque and date for your actual prayer. <Cite n={2} /> <Cite n={7} /></p>
        <p>Set your alarm with time for wudu and use the same spot at home while you're learning. Before you start, say the movement pattern to yourself: stand, bow, stand, prostrate, sit, prostrate. In Fajr you go through it twice, then stay seated to finish. <Link href="/blog/how-many-rakats-in-each-prayer">See the rak'ah count for all five prayers</Link> when you're ready to learn the other patterns. <Cite n={4} /> <Cite n={5} /></p>
        <h2>What can I do before my next prayer?</h2>
        <p><Link href="/mosques">Find your mosque's timetable</Link>. If you can, ask someone at the mosque to show you one prayer from start to finish and listen to what you've learnt. You can ask for one thing to work on before you come back.</p>
        <p>Read more: <Link href="/blog/first-mosque-visit">What should I expect on my first visit to a mosque?</Link></p>
      </>
    ),
    sources: [
      {
        label: "Al-Dardir and al-Dasuqi, Al-Sharh al-Kabir with Hashiyat al-Dasuqi, vol. 1, p. 178, prayer time, purity, covering and direction",
        href: "https://turath.io/book/21604?page=177",
      },
      {
        label: "Ibn Abi Zayd al-Qayrawani, Al-Risala, vol. 1, p. 23, when Fajr begins and its preferred time",
        href: "https://turath.io/book/11373?page=25",
      },
      {
        label: "Al-Dardir and al-Dasuqi, Al-Sharh al-Kabir with Hashiyat al-Dasuqi, vol. 1, pp. 231 to 233, opening the prayer, standing and intention",
        href: "https://turath.io/book/21604?page=230",
      },
      {
        label: "Ibn Abi Zayd al-Qayrawani, Al-Risala, vol. 1, pp. 26 to 31, the sequence and words of Fajr, from opening takbir to salam",
        href: "https://turath.io/book/11373?page=30",
      },
      {
        label: "Ibn Abi Zayd al-Qayrawani, Al-Risala, vol. 1, p. 29, the second rak'ah and final sitting of Fajr",
        href: "https://turath.io/book/11373?page=33",
      },
      {
        label: "Al-Dardir and al-Dasuqi, Al-Sharh al-Kabir with Hashiyat al-Dasuqi, vol. 1, pp. 236 to 237, learning Al-Fatihah and what to do when you cannot recite it",
        href: "https://turath.io/book/21604?page=236",
      },
      {
        label: "East London Mosque, December 22nd, 2026 timetable, Fajr begins and Jamā‘ah columns",
        href: "https://www.eastlondonmosque.org.uk/prayer-times?Title=prayer-times",
      },
    ],
  },
  {
    slug: "join-prayer-already-started",
    title: "How do I join a prayer that's already started?",
    description:
      "A Maliki beginner's guide to joining the imam late, knowing if a rak'ah counts and finishing the part you missed.",
    published: "2026-12-20",
    body: (
      <>
        <p>If you arrive during a daily group prayer, join the row, say “Allahu akbar” while standing if you're able, then follow the imam in the position they're in. In the Maliki school, a rak'ah counts if you catch its bow in time and go on to do its prostrations with the imam. When the imam finishes with salam, stand and pray what you missed. This guide is for the daily prayers, not Friday Jumu'ah. <Cite n={1} /> <Cite n={2} /> <Cite n={3} /></p>
        <h2>How do I join the row without rushing?</h2>
        <p>Walk in calmly. Find a place in the row and face the same direction as everyone else. Decide which prayer you're joining and intend to follow the imam. Say the opening “Allahu akbar” standing upright before you move, if you can stand. That's your start even if you hear the imam say “Allahu akbar” at the same time for a different movement. <Cite n={1} /> <Cite n={2} /> <Cite n={4} /></p>
        <p>If the imam is already bowed, bow after your opening words. If they're down in prostration, go down after your opening words. If they're sitting, sit after opening your prayer. You don't have to stand outside the row and wait for the next rak'ah. The point of joining the position they're in is to follow the prayer from where it is, not to catch it up on your own while everyone else carries on. <Cite n={1} /> <Cite n={3} /></p>
        <h2>How do I know if that rak'ah counted?</h2>
        <p>A rak'ah is one unit of prayer. <strong>If you're sure you reached the bow, with your hands on your knees before the imam raised their head, count that rak'ah once you go on to complete its prostrations with them.</strong> If the imam was already coming up when you reached the bow, or you joined in prostration instead, don't count that unit. You can still follow the imam from that point. <Cite n={3} /></p>
        <p>If you're unsure whether you reached the bow in time, don't count that unit. Keep following the imam. There's no need to work out their unit number before you join. Instead, keep track of the full units you caught from the bow onwards. The number you have left is the full count for that prayer minus the number of units you caught. <Cite n={2} /> <Cite n={3} /></p>
        <p>Here are two ways this can look at the door: <Cite n={1} /> <Cite n={3} /></p>
        <ul>
          <li><strong>You reached the row while everyone was still bowing.</strong> Open your prayer while standing, then bow. If you're sure you caught the imam's bow in time, count the unit after completing its prostrations.</li>
          <li><strong>You reached the row while everyone was already on the floor.</strong> Open your prayer while standing, then follow them down. Don't count that unit because you didn't catch its bow.</li>
        </ul>
        <h2>What do I do when the imam finishes?</h2>
        <p>Wait for the imam's salam, the greeting that ends the prayer. If you missed any units, don't finish your own prayer at that point. Stand up and complete them. If you joined the final sitting and didn't catch a single full unit, you still pray the full count after the imam finishes. <Cite n={2} /> <Cite n={3} /> <Cite n={5} /></p>
        <p>When you finish what you missed, the Maliki rule treats the movements and the recitation in different ways. <strong>For standing and sitting, count the units you caught as your first units. For recitation, read the part you missed.</strong> That can seem odd when you're new. The example below shows how it works without needing to learn every possible case on your first visit. <Cite n={3} /> <Cite n={5} /></p>
        <h2>What if I caught two rak'ahs of Isha?</h2>
        <p>Isha, the night prayer, normally has four obligatory rak'ahs. Say you arrived late, caught the last two and completed both with the imam. You have two more to pray after the imam's salam. <Cite n={2} /> <Cite n={5} /> <Cite n={6} /></p>
        <p>For your movements, the two you caught count as your first two. The next one you pray on your own is your third for standing and sitting, so stand again after its two prostrations rather than adding a sitting there. After the next unit, sit to finish your prayer. For recitation, you're making up what you missed from the start of Isha, so read Al-Fatihah and a further passage in each of those two units. <Cite n={5} /> <Cite n={6} /></p>
        <p>If you're still learning, practise this example with someone after a prayer. Ask them to show you when to stand and sit, then ask what you'd recite. You can ask your imam for guidance if you follow a different school or if your case isn't like the example. For instance, if you're arriving for Friday prayer, use the <Link href="/blog/jummah-prayer-time">Jumu'ah guide</Link> instead of applying the daily prayer example to it.</p>
        <h2>How can I give myself more time next time?</h2>
        <p><Link href="/how-to/find-your-mosques-iqamah-times">Find your mosque's iqamah time</Link> before you leave. Plan to arrive with time to put your shoes away, find a place and make wudu if you need it. If you didn't understand one part of today's prayer, ask about that one part after the imam finishes rather than trying to guess next time.</p>
        <p>Read more: <Link href="/blog/first-mosque-visit">What should I expect on my first visit to a mosque?</Link></p>
      </>
    ),
    sources: [
      {
        label: "Al-Dardir and al-Dasuqi, Al-Sharh al-Kabir with Hashiyat al-Dasuqi, vol. 1, pp. 231 to 232, opening takbir while standing when joining late",
        href: "https://turath.io/book/21604?page=230",
      },
      {
        label: "Ibn Abi Zayd al-Qayrawani, Al-Risala, vol. 1, pp. 35 to 36, following the imam and completing what you missed",
        href: "https://turath.io/book/11373?page=40",
      },
      {
        label: "Al-Nafrawi, Al-Fawakih al-Dawani, vol. 1, p. 207, joining the current position, catching the bow, and what to do if unsure",
        href: "https://turath.io/book/21589?page=205",
      },
      {
        label: "Al-Dardir and al-Dasuqi, Al-Sharh al-Kabir with Hashiyat al-Dasuqi, vol. 1, p. 235, the follower's intention",
        href: "https://turath.io/book/21604?page=234",
      },
      {
        label: "Al-Nafrawi, Al-Fawakih al-Dawani, vol. 1, pp. 207 to 208, reading the missed part and counting the movements after the imam's salam",
        href: "https://turath.io/book/21589?page=206",
      },
      {
        label: "Ibn Abi Zayd al-Qayrawani, Al-Risala, vol. 1, pp. 32 to 33, the four units of Isha and recitation in its first two units",
        href: "https://turath.io/book/11373?page=37",
      },
    ],
  },
];
