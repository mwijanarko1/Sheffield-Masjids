import Link from "next/link";
import {
  ComparisonActions, ComparisonTable, eastLondonSource, TimetableScreenshot, WidgetScreenshot,
} from "./comparison";
import { Cite } from "./source-reference";
import type { Article } from "./types";

/*
 * Fiqh sources link to the exact Turath page, with the printed location in the
 * label. Translations are our own unless credited in the article.
 */
const turath = (label: string, book: number, page: number) => ({
  label,
  href: `https://app.turath.io/book/${book}?page=${page}`,
});

export const BLOG_ARTICLES: Article[] = [
  {
    slug: "how-to-prepare-for-ramadan",
    title: "How to prepare for Ramadan",
    description: "What to sort out in the weeks before the fast begins.",
    published: "2026-12-11",
    ramadan: true,
    body: (
      <>
        <p>
          You don&apos;t need a complete overhaul before Ramadan starts. You do need a few decisions made in good
          time, so that the first week doesn&apos;t catch you out. Four decisions matter: when the month starts, what
          to do with missed days from last Ramadan, whether to fast the day or two before, and how to think about your
          intention. We&apos;ll work through a plan for Ramadan 2027 and use Muslim Welfare House Sheffield&apos;s
          published timetables to show how fasting hours change from winter to Ramadan.
        </p>
        <h2>How do we know when Ramadan begins?</h2>
        <p>
          In the Maliki school, Ramadan begins when the crescent is seen or a reliable sighting is confirmed.
          If there&apos;s no confirmed sighting, Shaʿban is counted as thirty days.<Cite n={1} />
        </p>
        <p>
          Find out where your mosque announces the start. See the <Link href="/ramadan">Ramadan hub</Link> for
          an overview and check the <Link href="/mosques">mosque directory</Link> for your local timetable.
        </p>
        <h2>What do you do about last Ramadan&apos;s missed days?</h2>
        <p>
          Make up each missed fast on another day when you&apos;re able. In the Maliki school, if you could
          have made the days up and put them off until the next Ramadan, you also owe fidya (feeding someone
          in need).<Cite n={2} />
        </p>
        <p>
          Suppose you owe five days from last Ramadan. The first fast of{" "}
          <Link href="/blog/when-is-ramadan-2027">Ramadan 2027</Link> is expected around February 8th. You could set
          aside January 25th to February 1st, 2027. That gives you seven days in January and one in February, so
          7 + 1 = 8 days. Five makeup days fit with three to spare, since 8 − 5 = 3. If you wait until February
          6th and Ramadan starts on February 8th, you&apos;ll have just February 6th and 7th for all five fasts.
          Count the days you owe and give yourself some room before the expected start. If illness or travel is part
          of your situation, read{" "}
          <Link href="/blog/who-does-not-have-to-fast">who is excused from fasting</Link> before you plan.
        </p>
        <h2>Should you fast on the day of doubt?</h2>
        <p>
          If you&apos;re unsure whether Ramadan has begun, don&apos;t fast that day just in case. You can
          still keep a regular voluntary fast that happens to fall on that day.<Cite n={3} />
        </p>
        <h2>How often do you need to intend the fast?</h2>
        <p>
          In the Maliki school, you can intend to fast the whole month on the first night. If you keep
          fasting during an excuse such as illness or travel, make a separate intention each night. Renew
          your intention when you return to fasting on consecutive days, and make a separate intention for
          each makeup fast.<Cite n={4} />
        </p>
        <h2>What practical things should you sort out early?</h2>
        <p>
          Decide now whether you&apos;ll need medical advice about fasting. Move your sleep earlier by small steps, so
          getting up for suhoor isn&apos;t a shock. Work out what you&apos;ll actually eat before dawn and after
          sunset, so you&apos;re not improvising at 5 a.m. on Day 1. And put your mosque&apos;s prayer times somewhere
          you&apos;ll see them every day. Look at Muslim
          Welfare House Sheffield&apos;s December 2026 timetable: on December 11th, 2026, Fajr is at 06:01 and
          Maghrib is at 15:50, a fast of nine hours and forty-nine minutes. Last Ramadan began on February 18th, 2026
          with Fajr at 05:27 and Maghrib at 17:25, a fast of eleven hours and fifty-eight minutes. Fajr gets earlier,
          Maghrib gets later, and the fast gets longer by about two hours between mid-December and the start of
          Ramadan. Start from your own mosque&apos;s dates for any such plan, not from a generic calendar. You can add
          them straight to your phone calendar using{" "}
          <Link href="/how-to/add-prayer-times-to-your-calendar">how to add prayer times to your calendar</Link>.
        </p>
        <p>
          Read more: <Link href="/blog/who-does-not-have-to-fast">Who does not have to fast in Ramadan?</Link>
        </p>
        <p>
          Settle your intention on the first night, once the start of Ramadan has been announced.
        </p>
        <h2>What should you do next?</h2>
        <p>
          Open <Link href="/ramadan">the Ramadan hub</Link>, find your mosque on the{" "}
          <Link href="/mosques">mosques page</Link>, and check its timetable. Then count your makeup days, if any,
          and put them in your calendar before Sha&apos;ban runs out. That&apos;s preparation you can finish this week.
        </p>
      </>
    ),
    sources: [
      turath("al-Lakhmi, al-Tabsira, vol. 2, p. 724 (establishing Ramadan and Eid)", 14591, 822),
      turath("Meyara, al-Durr al-Thamin, vol. 1, p. 481 (feeding and delayed makeup fasts)", 14249, 475),
      turath("al-Kashnawi, As-hal al-Madarik, vol. 1, p. 416 (the day of doubt)", 17682, 415),
      turath("al-Dardir with al-Dasuqi, al-Sharh al-Kabir, vol. 1, p. 521 (fasting intentions)", 21604, 520),
    ],
  },
  {
    slug: "why-muslims-fast",
    title: "Why do Muslims fast in Ramadan?",
    description: "The Qur'anic command, the five pillars, and what the fast is actually for.",
    published: "2026-12-11",
    ramadan: true,
    body: (
      <>
        <p>
          The short answer is in the Qur&apos;an itself. Allah تبارك وتعالى commands the fast in Surah al-Baqarah, and
          tells you why: so that you become mindful of Him تبارك وتعالى. The Prophet Muhammad (peace be upon him) placed fasting among the five foundations of Islam. One real Sheffield
          timetable, Muslim Welfare House Sheffield&apos;s Ramadan 2026 file, shows what that abstinence adds up to in
          hours across a month.
        </p>
        <h2>What does the Qur&apos;an actually command?</h2>
        <blockquote>
          <p lang="ar" dir="rtl">
            يَا أَيُّهَا الَّذِينَ آمَنُوا كُتِبَ عَلَيْكُمُ الصِّيَامُ كَمَا كُتِبَ عَلَى الَّذِينَ مِنْ قَبْلِكُمْ لَعَلَّكُمْ تَتَّقُونَ
          </p>
        </blockquote>
        <p>
          &ldquo;O you who have believed, decreed upon you is fasting as it was decreed upon those before you that you may become righteous&rdquo; (Qur&apos;an 2:183)<Cite n={1} />
        </p>
        <p>
          The verse links fasting to becoming mindful of Allah تبارك وتعالى in daily life.
        </p>
        <h2>How does the Qur&apos;an describe the month?</h2>
        <blockquote>
          <p lang="ar" dir="rtl">
            فَمَنْ شَهِدَ مِنْكُمُ الشَّهْرَ فَلْيَصُمْهُ
          </p>
        </blockquote>
        <p>
          &ldquo;So whoever among you witnesses the month, let them fast it.&rdquo; (Qur&apos;an 2:185)<Cite n={2} />
        </p>
        <p>
          There are allowances for illness and travel. See <Link href="/blog/who-does-not-have-to-fast">who
          is excused from fasting</Link> for what to do if you miss a day.
        </p>
        <h2>How did the Prophet Muhammad (peace be upon him) describe fasting?</h2>
        <p>
          In a hadith narrated by Ibn Umar, the Prophet Muhammad (peace be upon him) counted fasting Ramadan
          among the five pillars of Islam:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;بُنِيَ الْإِسْلَامُ عَلَى خَمْسٍ ... وَصَوْمِ رَمَضَانَ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;Islam is built upon five … and fasting Ramadan.&rdquo; (Sahih al-Bukhari 8, excerpt)<Cite n={2} />
        </p>
        <p>
          Fasting isn&apos;t treated as an optional extra, because the Prophet Muhammad (peace be upon him) counted it
          among the five foundations. You don&apos;t build on four pillars and call the house finished.
        </p>
        <h2>What does fasting in Ramadan promise?</h2>
        <p>
          Abu Huraira narrated this hadith from the Prophet Muhammad (peace be upon him):
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;مَنْ صَامَ رَمَضَانَ إِيمَانًا وَاحْتِسَابًا، غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;Whoever fasts Ramadan out of faith and seeking reward, his previous sins will be forgiven.&rdquo;
          (Sahih al-Bukhari 38)<Cite n={3} />
        </p>
        <p>
          Notice the two conditions in that wording: faith, and seeking reward. The promise isn&apos;t attached to
          hunger alone, but to fasting as an act of belief, which matches the Qur&apos;an&apos;s stated purpose.
        </p>
        <h2>What exactly does the fast involve?</h2>
        <p>
          To fast, intend to give up food, drink and sexual relations from true dawn until
          sunset.<Cite n={4} /> You can eat and drink again after sunset.
        </p>
        <h2>How long does that abstinence last in Sheffield?</h2>
        <p>
          Here&apos;s the worked example, using Muslim Welfare House Sheffield&apos;s published Ramadan 2026 timetable.
          On Day 1, February 18th, 2026, Fajr is at 05:27 and Maghrib is at 17:25. From 05:27 to 17:25 is eleven hours
          and fifty-eight minutes. That&apos;s the first day&apos;s fast. By Day 30, March 19th, 2026, Fajr is at 04:41
          and Maghrib is at 18:20. From 04:41 to 18:20 is thirteen hours and thirty-nine minutes. The fast has grown
          by one hour and forty-one minutes across the month: 13 hours 39 minutes minus 11 hours 58 minutes equals 1
          hour 41 minutes. Across all thirty days, the total fasting time in that timetable adds up to 23,024
          minutes, which is 383 hours and 44 minutes. Divide 23,024 by 30 and you get an average of about 768
          minutes a day, or twelve hours and forty-eight minutes. Those aren&apos;t symbolic numbers. They&apos;re
          the actual hours during which, on that mosque&apos;s timetable, food, drink and marital relations are
          refrained from. Check your own mosque&apos;s dates on the <Link href="/mosques">mosques page</Link> before
          you plan around them, because the exact times vary by mosque.
        </p>
        <p>
          Read more: <Link href="/blog/suhoor-and-iftar">What is suhoor and iftar?</Link>
        </p>
        <p>
          That daily window is why the first two times to find on a Ramadan timetable are true dawn and
          sunset.
        </p>
        <h2>What should you do next?</h2>
        <p>
          Read the <Link href="/ramadan">Ramadan hub</Link> for the month at a glance, then look up your mosque&apos;s
          timetable on the <Link href="/mosques">mosques page</Link>. If you&apos;re building your practice calendar
          now, <Link href="/how-to/add-prayer-times-to-your-calendar">add your prayer times to your calendar</Link>{" "}
          while last Ramadan&apos;s dates are still in front of you.
        </p>
      </>
    ),
    sources: [
      turath("Ibn al-ʿArabi, Ahkam al-Qurʾan, vol. 1, p. 106 (Qurʾan 2:183)", 1464, 104),
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 303 (the obligation to fast and the five pillars)", 21589, 301),
      turath("al-Lakhmi, al-Tabsira, vol. 2, p. 761 (fasting with faith and hope of reward)", 14591, 859),
      turath("al-Dardir with al-Dasuqi, al-Sharh al-Kabir, vol. 1, p. 509 (what constitutes fasting)", 21604, 508),
    ],
  },
  {
    slug: "suhoor-and-iftar",
    title: "What is suhoor and iftar?",
    description: "When to eat before dawn, when to break the fast, and what the sources actually say.",
    published: "2026-12-11",
    ramadan: true,
    body: (
      <>
        <p>
          Suhoor is the meal before dawn. Iftar is when you break the fast at sunset. In the Maliki school,
          taking suhoor close to dawn and breaking the fast promptly after sunset are both recommended.<Cite n={1} />
        </p>
        <h2>What is suhoor?</h2>
        <p>
          Anas ibn Malik narrated this hadith from the Prophet Muhammad (peace be upon him):
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;تَسَحَّرُوا فَإِنَّ السُّحُورَ بَرَكَةٌ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;Take suhoor, for suhoor is a blessing.&rdquo; (Sahih al-Bukhari 1923)<Cite n={2} />
        </p>
        <p>
          Eating before dawn can give you strength for the fast.
        </p>
        <h2>How late can you eat?</h2>
        <p>
          Finish eating and drinking by true dawn, when the fast begins.<Cite n={1} /> Check which time on
          your timetable marks true dawn if your mosque gives a separate pre-dawn call.
        </p>
        <h2>What is iftar?</h2>
        <p>
          Break your fast promptly after sunset, before you pray Maghrib.<Cite n={3} /> You can start with
          something small and eat your main meal after the prayer.
        </p>
        <h2>What should you break the fast with?</h2>
        <p>
          Fresh dates are recommended. If you don&apos;t have any, have dried dates or a few sips of
          water.<Cite n={3} />
        </p>
        <h2>How does this look in a real Sheffield timetable?</h2>
        <p>
          Here&apos;s the worked example, using Muslim Welfare House Sheffield&apos;s published Ramadan 2026 timetable.
          On Day 30, March 19th, 2026, Fajr is at 04:41 and Maghrib is at 18:20. So your suhoor window ends at 04:41,
          and your iftar begins at 18:20. The fast that day runs from 04:41 to 18:20, which is thirteen hours and
          thirty-nine minutes: 18:20 minus 04:41 equals 13 hours 39 minutes. After Maghrib at 18:20, Isha follows at
          19:48. The gap between Maghrib and Isha is one hour and twenty-eight minutes: 19:48 minus 18:20 equals 1
          hour 28 minutes. That gap is your iftar window before Isha prayer, long enough to break the fast promptly
          and eat properly. On Day 1, February 18th, 2026, the same timetable gives Fajr at 05:27, Maghrib at 17:25
          and Isha at 19:14. The Maghrib to Isha gap there is one hour and forty-nine minutes. So across Ramadan
          2026 at that mosque, you have between about an hour and a half and just under two hours between breaking
          the fast and Isha. Use your own mosque&apos;s{" "}
          <Link href="/ramadan/timetables">Ramadan timetables</Link> for your exact times.
        </p>
        <h2>How can you plan suhoor and iftar?</h2>
        <p>
          Set your alarm early enough to eat and drink before true dawn, and check Maghrib each day as sunset
          shifts. If you&apos;re going to the mosque for Maghrib, check its iqamah as well so you know how
          much time you have between sunset and the congregation.
        </p>
        <p>
          Read more: <Link href="/blog/why-muslims-fast">Why do Muslims fast in Ramadan?</Link>
        </p>
        <p>
          Keep both times within reach if you&apos;re arranging meals around work or school.
        </p>
        <h2>What should you do next?</h2>
        <p>
          Find your mosque&apos;s Fajr and Maghrib times on the <Link href="/mosques">mosques page</Link>, set your
          suhoor alarm from Fajr, and keep dates or water ready for Maghrib. If you want the full month in one view,
          open the <Link href="/ramadan/timetables">Ramadan timetables</Link> page.
        </p>
      </>
    ),
    sources: [
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 304 (timing suhoor and iftar)", 21589, 302),
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 305 (the blessing of suhoor)", 21589, 303),
      turath("al-Dardir with al-Dasuqi, al-Sharh al-Kabir, vol. 1, p. 515 (the recommendations for both meals)", 21604, 514),
    ],
  },
  {
    slug: "who-does-not-have-to-fast",
    title: "Who does not have to fast in Ramadan?",
    description:
      "When to skip a Ramadan fast and what to do afterwards, including illness, travel, menstruation, postnatal bleeding, pregnancy, nursing and age.",
    published: "2026-12-11",
    ramadan: true,
    body: (
      <>
        <p>
          Not everyone fasts every day of Ramadan. The sick and the traveller make up missed days later. Anyone
          who&apos;s menstruating or experiencing postnatal bleeding skips the fast and makes it up afterwards.
          Pregnancy, nursing, old age and childhood have their own rules.
        </p>
        <h2>When is someone excused from fasting?</h2>
        <p>
          In the Maliki school, the obligation to fast begins at puberty and depends on being able to
          fast.<Cite n={1} /> Illness and certain journeys allow you to postpone the fast.<Cite n={2} />
        </p>
        <h2>Who makes up the days later?</h2>
        <p>
          If you miss fasts because of illness or qualifying travel, make them up day for day when
          you&apos;re able.<Cite n={2} /> If you could have made them up but put them off until the next
          Ramadan, you still owe the missed days and also give fidya (feeding someone in need).<Cite n={3} />
        </p>
        <h2>What about menstruation and postnatal bleeding?</h2>
        <p>
          During menstruation or postnatal bleeding, skip the fast and make up the days afterwards. The missed
          daily prayers aren&apos;t made up.<Cite n={4} /><Cite n={5} />
        </p>
        <h2>What about pregnancy and nursing?</h2>
        <p>
          In the well-known Maliki position, a pregnant woman who breaks the fast out of concern for herself
          or her baby makes up the days without fidya. A nursing woman who breaks the fast out of concern for
          the child, when suitable alternative nursing is unavailable, makes up the days and gives
          fidya.<Cite n={6} /> Another Maliki view requires makeup alone.<Cite n={7} /> If you&apos;re pregnant
          or nursing and worried, talk to your doctor and a scholar you trust.
        </p>
        <h2>What about elderly people who cannot manage?</h2>
        <p>
          If an elderly person can&apos;t fast, the well-known Maliki position recommends feeding someone in
          need for each missed day.<Cite n={3} /> The amount is one mudd, a traditional measure of food, per
          day.<Cite n={6} />
        </p>
        <h2>Do children fast?</h2>
        <p>
          Children who haven&apos;t reached puberty aren&apos;t required to fast Ramadan.<Cite n={1} />
        </p>
        <h2>What does a month of recommended feeding look like?</h2>
        <p>
          Muslim Welfare House Sheffield&apos;s Ramadan 2026 timetable ran for thirty days, from February 18th
          to March 19th. An elderly person who couldn&apos;t fast that month and chose to give the recommended
          feeding would give one mudd per day. Thirty days × one mudd makes thirty mudds of food.
        </p>
        <p>
          Read more: <Link href="/blog/zakat-al-fitr">What is Zakat al-Fitr?</Link>
        </p>
        <p>
          You can make up missed Ramadan fasts on separate days.<Cite n={8} />
        </p>
        <p>
          If you owe makeup fasts, you can fit them around work or travel while keeping track of how many days
          remain.
        </p>
        <h2>What should you do next?</h2>
        <p>
          If you think you may be excused this Ramadan, speak to your doctor and to a scholar before the month starts,
          not during it. Check your mosque&apos;s timetable on the <Link href="/mosques">mosques page</Link> so the
          conversation uses real Fajr and Maghrib times, and read the{" "}
          <Link href="/ramadan">Ramadan hub</Link> for the month as a whole.
        </p>
      </>
    ),
    sources: [
      turath("al-Dardir with al-Dasuqi, al-Sharh al-Kabir, vol. 1, p. 509 (conditions of fasting)", 21604, 508),
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 313 (illness and travel)", 21589, 311),
      turath("Meyara, al-Durr al-Thamin, vol. 1, p. 481 (feeding and delayed makeup fasts)", 14249, 475),
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 119 (menstruation, fasting and prayer)", 21589, 117),
      turath("al-Dardir with al-Dasuqi, al-Sharh al-Kabir, vol. 1, p. 544 (missed fasts during postnatal bleeding)", 21604, 543),
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 309 (pregnancy, nursing and feeding)", 21589, 307),
      turath("Ibn Hanifa al-Abidin, al-ʿAjala fi Sharh al-Risala, vol. 2, p. 318 (nursing)", 30008, 940),
      turath("al-Dardir with al-Dasuqi, al-Sharh al-Kabir, vol. 1, p. 521 (makeup fasts)", 21604, 520),
    ],
  },
  {
    slug: "what-is-tarawih",
    title: "How are Tarawih prayers performed?",
    description: "When Tarawih starts, how many rak'ahs scholars count, and how it came to be prayed behind one imam.",
    published: "2026-12-11",
    ramadan: true,
    body: (
      <>
        <p>
          Tarawih is the voluntary night prayer of Ramadan. It begins after Isha and runs until true
          dawn.<Cite n={1} /><Cite n={2} />
        </p>
        <h2>What did the Prophet Muhammad (peace be upon him) promise about Ramadan nights?</h2>
        <p>
          Abu Huraira narrated this hadith from the Prophet Muhammad (peace be upon him):
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;مَنْ قَامَ رَمَضَانَ، إِيمَانًا وَاحْتِسَابًا، غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;Whoever stands in prayer in Ramadan out of faith and seeking reward, his previous sins will be
          forgiven.&rdquo; (Sahih al-Bukhari 2009)<Cite n={3} />
        </p>
        <p>
          Seeking reward means praying sincerely in the hope of reward from Allah تبارك وتعالى.<Cite n={3} />
        </p>
        <h2>When does Tarawih begin?</h2>
        <p>
          Pray Tarawih after you&apos;ve prayed Isha and before true dawn.<Cite n={2} /> Check when your
          mosque prays Isha if you plan to join its Tarawih.
        </p>
        <h2>How did Tarawih come to be prayed behind one imam?</h2>
        <p>
          During his caliphate, ʿUmar ibn al-Khattab found people praying separately in Ramadan and gathered
          worshippers behind reciters, including Ubayy ibn Kaʿb.<Cite n={2} /> You can also pray at home. In
          the Maliki school, praying at home can be preferable if you&apos;ll keep it up, the mosque
          congregation will continue, and you aren&apos;t visiting the holy sanctuaries in Makkah or
          Madinah.<Cite n={4} />
        </p>
        <h2>How many rak&apos;ahs is Tarawih?</h2>
        <p>
          One Maliki practice is twenty rakʿahs, saying salam after each pair and praying shafʿ and witr
          separately.<Cite n={4} /> Twenty rakʿahs were prayed in ʿUmar&apos;s time. A later practice in
          Madinah was thirty-six before shafʿ and witr.<Cite n={2} />
        </p>
        <h2>How does Tarawih fit around Isha in a real timetable?</h2>
        <p>
          Here&apos;s the worked example, using Muslim Welfare House Sheffield&apos;s published Ramadan 2026 timetable.
          On Day 1, February 18th, 2026, Isha is at 19:14 and Maghrib is at 17:25. The gap from Maghrib to Isha is one
          hour and forty-nine minutes: 19:14 minus 17:25 equals 1 hour 49 minutes. Tarawih begins after Isha, so on
          that night it begins after 19:14. By Day 30, March 19th, 2026, Isha is at 19:48 and Maghrib is at 18:20.
          The gap is one hour and twenty-eight minutes: 19:48 minus 18:20 equals 1 hour 28 minutes. Tarawih on that
          night begins after 19:48. So across Ramadan 2026 at that mosque, Tarawih starts a little later each night, as Isha moves from 19:14 to 19:48. If your mosque follows the twenty
          rak&apos;ah practice, that&apos;s twenty rak&apos;ahs before witr. If it follows the later Medinan practice of thirty-six,
          that&apos;s sixteen more than twenty. Check your mosque&apos;s
          Isha time on the{" "}
          <Link href="/ramadan/timetables">Ramadan timetables</Link> page and plan from there.
        </p>
        <p>
          Read more: <Link href="/blog/laylat-al-qadr">When is Laylat al-Qadr?</Link>
        </p>
        <h2>What should you do next?</h2>
        <p>
          Check your mosque&apos;s Isha time for Ramadan on the{" "}
          <Link href="/ramadan/timetables">Ramadan timetables</Link> page, decide whether you&apos;ll pray Tarawih at
          the mosque or at home, and arrive in time for Isha. If you&apos;re following the last ten nights closely,
          read <Link href="/blog/laylat-al-qadr">when Laylat al-Qadr is sought</Link> next.
        </p>
      </>
    ),
    sources: [
      turath("al-Adawi, Hashiyat Kifayat al-Talib al-Rabbani, vol. 1, p. 461 (Ramadan night prayer)", 21597, 459),
      turath("al-Adawi, Hashiyat Kifayat al-Talib al-Rabbani, vol. 1, p. 462 (the congregation, the prayer window and Malik’s preference for thirty-six rakʿahs)", 21597, 460),
      turath("al-Adawi, Hashiyat Kifayat al-Talib al-Rabbani, vol. 1, p. 460 (the merit of Ramadan night prayer)", 21597, 458),
      turath("al-Sawi, Hashiyat al-Sharh al-Saghir, vol. 1, p. 146 (twenty rakʿahs and praying at home)", 150969, 145),
    ],
  },
  {
    slug: "laylat-al-qadr",
    title: "When is Laylat al-Qadr?",
    description: "Better than a thousand months: which nights to seek, and what scholars do and do not fix.",
    published: "2026-12-11",
    ramadan: true,
    body: (
      <>
        <p>
          Laylat al-Qadr is the Night of Decree. Seek it in the last ten nights of Ramadan, especially the
          odd nights.<Cite n={1} /> In the Maliki school, the night can fall on different dates in different
          years.<Cite n={2} />
        </p>
        <h2>What does the Qur&apos;an say about Laylat al-Qadr?</h2>
        <blockquote>
          <p lang="ar" dir="rtl">
            إِنَّا أَنْزَلْنَاهُ فِي لَيْلَةِ الْقَدْرِ
          </p>
        </blockquote>
        <p>
          &ldquo;Indeed, We sent it [i.e., the Qur’ān] down during the Night of Decree.&rdquo; (Qur&apos;an 97:1)<Cite n={3} />
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            وَمَا أَدْرَاكَ مَا لَيْلَةُ الْقَدْرِ
          </p>
        </blockquote>
        <p>
          &ldquo;And what can make you know what is the Night of Decree?&rdquo; (Qur&apos;an 97:2)<Cite n={4} />
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            لَيْلَةُ الْقَدْرِ خَيْرٌ مِنْ أَلْفِ شَهْرٍ
          </p>
        </blockquote>
        <p>
          &ldquo;The Night of Decree is better than a thousand months.&rdquo; (Qur&apos;an 97:3)<Cite n={4} />
        </p>
        <p>
          A thousand months is eighty-three years and four months: eighty-three times twelve equals nine hundred and
          ninety-six, plus four months equals one thousand months. That&apos;s the scale of the comparison. One night
          outweighs a lifetime of ordinary months.
        </p>
        <h2>Which nights do the hadiths point to?</h2>
        <p>
          One hadith encourages seeking Laylat al-Qadr on the odd nights of the last ten.<Cite n={1} /> Another
          points to the last seven nights:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;تَحَرَّوْا لَيْلَةَ الْقَدْرِ فِي السَّبْعِ الْأَوَاخِرِ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;Seek Laylat al-Qadr in the last seven nights.&rdquo;<Cite n={5} />
        </p>
        <p>
          The last ten nights are an especially recommended time for iʿtikaf, a retreat for worship in the
          mosque.<Cite n={2} /> Plan time to pray across those nights if you can.
        </p>
        <h2>What dua can you make on Laylat al-Qadr?</h2>
        <p>
          You can make this dua to ask for pardon:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;O Allah, You are Pardoning and You love pardon, so pardon me.&rdquo;<Cite n={6} />
        </p>
        <p>
          It&apos;s short enough to learn and repeat during the last ten nights.
        </p>
        <h2>Which dates did those nights fall on in Ramadan 2026?</h2>
        <p>
          Here&apos;s the worked example, using Muslim Welfare House Sheffield&apos;s published Ramadan 2026 timetable.
          Day 1 was February 18th, 2026, and Day 30 was March 19th, 2026. In the Islamic calendar the night comes
          before the day, so each night begins at Maghrib on the evening before. Day 21 was March 10th, which means
          the 21st night began on the evening of March 9th. The last ten nights are the 21st to the 30th, because
          thirty minus twenty equals ten. They ran from the evening of March 9th to the evening of March 18th. The
          five odd nights began on the evenings of March 9th (21st), March 11th (23rd), March 13th (25th), March
          15th (27th) and March 17th (29th). The last seven nights are the 24th to the 30th, because thirty minus
          twenty-three equals seven. They started on the evening of March 12th. On March 17th, the evening that
          opened the 29th night, that timetable gives Maghrib at 18:16 and Isha at 19:46, with Fajr at 04:44 the
          next morning. From 18:16 to 04:44 is ten hours and twenty-eight minutes, and that&apos;s the whole night
          you have to work with. Plan your sleep around it, and check your own mosque on the{" "}
          <Link href="/ramadan/timetables">Ramadan timetables</Link> page, because dates can differ by mosque.
        </p>
        <h2>How do scholars explain the Qur&apos;an being sent down that night?</h2>
        <p>
          One Maliki explanation is that the Qur&apos;an descended as a whole to the lowest heaven on Laylat
          al-Qadr, then was revealed to the Prophet Muhammad (peace be upon him) in stages. On that reading,
          worship on this night is better than worship for a thousand months without it.<Cite n={2} />
        </p>
        <p>
          You can make time for worship on several evenings, even if work or family commitments limit how long
          you can stay up.
        </p>
        <p>
          Read more: <Link href="/blog/zakat-al-fitr">What is Zakat al-Fitr?</Link>
        </p>
        <h2>What should you do next?</h2>
        <p>
          Put the last ten nights in your calendar now using the{" "}
          <Link href="/ramadan/timetables">Ramadan timetables</Link> page for your mosque, plan your sleep around them,
          and pray Tarawih and beyond through those nights.
        </p>
      </>
    ),
    sources: [
      turath("Malik, al-Muwattaʾ, vol. 1, p. 319 (the last ten nights)", 1699, 927),
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 324 (Laylat al-Qadr and iʿtikaf)", 21589, 322),
      turath("Ibn al-ʿArabi, Ahkam al-Qurʾan, vol. 4, p. 426 (Qurʾan 97:1)", 1464, 2314),
      turath("al-Qurtubi, al-Jamiʿ li-Ahkam al-Qurʾan, vol. 20, p. 131 (Qurʾan 97:2 and 97:3)", 20855, 7320),
      turath("Malik, al-Muwattaʾ, vol. 1, p. 320 (the last seven nights)", 1699, 929),
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 325 (the supplication)", 21589, 323),
    ],
  },
  {
    slug: "zakat-al-fitr",
    title: "What is Zakat al-Fitr?",
    description: "Who pays Zakat al-Fitr, what to give, why to give before Eid prayer and how schools differ on later payment.",
    published: "2026-12-11",
    ramadan: true,
    body: (
      <>
        <p>
          Zakat al-Fitr is given at the end of Ramadan. In the Maliki school, the preferred time is after dawn
          on Eid day before leaving for prayer. The amount is one saʿ of an eligible staple food for each
          person you owe fitr for.
        </p>
        <h2>What is Zakat al-Fitr for?</h2>
        <p>
          Zakat al-Fitr helps make up for idle or indecent speech during the fast and provides food for
          people in need at Eid.<Cite n={1} />
        </p>
        <h2>What exactly is due, and for whom?</h2>
        <p>
          A saʿ is a traditional measure of food. In the Maliki school, give one saʿ of the main eligible
          staple where you live for each person you owe fitr for. If you have enough beyond your household&apos;s
          needs on Eid day, count yourself and the Muslim dependants you&apos;re obliged to support and owe fitr
          for.<Cite n={2} /><Cite n={3} />
        </p>
        <h2>When should you give Zakat al-Fitr?</h2>
        <p>
          The preferred time to give fitr is after dawn on Eid day and before leaving for prayer. You can
          still give fitr after the prayer that day.<Cite n={4} /> Deliberately delaying it past Eid day when
          you could have given it is sinful, and you still owe it.<Cite n={5} />
        </p>
        <p>
          You can give fitr one or two days before Eid.<Cite n={5} /> If you appoint a mosque or charity to
          give it for you, check when the food will reach recipients as well as when the collection closes.
        </p>
        <h2>Can you give cash instead of food?</h2>
        <p>
          On the Maliki position followed here, give the recipient food. The school also records a view
          allowing cash.<Cite n={6} /> You can pay a mosque or charity to buy eligible food and distribute it
          for you.
        </p>
        <h2>How much is due for a household?</h2>
        <p>
          If fitr is due for two adults and two children, four people at one saʿ each means four saʿ. Choose
          an eligible staple commonly eaten where you live. Maliki jurists discuss exceptions for places that
          rely on a different staple.<Cite n={3} /><Cite n={6} />
        </p>
        <h2>Where should Zakat al-Fitr go?</h2>
        <p>
          In the Maliki school, give fitr to an eligible poor Muslim.<Cite n={5} /> One eligible person can
          receive the fitr due for your whole household.<Cite n={7} />
        </p>
        <p>
          Read more: <Link href="/blog/who-does-not-have-to-fast">Who does not have to fast in Ramadan?</Link>
        </p>
        <p>
          Check what your collector plans to distribute if you&apos;re appointing a mosque or charity to give
          fitr for you.
        </p>
        <h2>What should you do next?</h2>
        <p>
          Work out who you owe fitr for before Eid. If you&apos;re giving food, buy it early. If your mosque
          collects fitr, ask when its distribution happens. Check your mosque&apos;s Eid arrangements on the{" "}
          <Link href="/mosques">mosques page</Link> and keep the{" "}
          <Link href="/ramadan/timetables">Ramadan timetables</Link> page open for the last days of the month.
        </p>
      </>
    ),
    sources: [
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 347 (purpose of Zakat al-Fitr)", 21589, 345),
      turath("al-Dardir with al-Dasuqi, al-Sharh al-Kabir, vol. 1, p. 505 (means and staples)", 21604, 504),
      turath("al-Dardir with al-Dasuqi, al-Sharh al-Kabir, vol. 1, p. 506 (eligible foods and dependants)", 21604, 505),
      turath("Sahnun, al-Mudawwana, vol. 1, p. 385 (payment before or after Eid prayer)", 587, 273),
      turath("al-Dardir with al-Dasuqi, al-Sharh al-Kabir, vol. 1, p. 508 (timing and recipients)", 21604, 507),
      turath("Ibn Abi Zayd al-Qayrawani, al-Nawadir wa-l-Ziyadat, vol. 2, p. 303 (the local staple, Malik’s food ruling and a more permissive report from Ibn al-Qasim)", 96257, 960),
      turath("Sahnun, al-Mudawwana, vol. 1, p. 392 (giving to one recipient)", 587, 280),
    ],
  },
  {
    slug: "adhan-and-iqamah",
    title: "Adhan and iqamah: what's the difference?",
    description:
      "The adhan calls people to prayer. The iqamah signals that prayer is about to begin. Learn how to read both times and recognise the pre-dawn Fajr call.",
    published: "2026-12-11",
    body: (
      <>
        <p>
          The <strong>adhan</strong> is the call to prayer, usually made when its time begins. The{" "}
          <strong>iqamah</strong> signals that prayer is about to start. On a mosque timetable, the iqamah or
          jamaat time tells you when the congregation will pray.
        </p>
        <h2>What is the adhan?</h2>
        <p>
          The adhan usually announces that the prayer time has begun. The Maliki school allows an early call
          for Fajr.<Cite n={1} /> If your mosque gives two calls, check which one marks true dawn. Pray Fajr
          once true dawn has arrived.<Cite n={2} />
        </p>
        <p>
          ʿAbdullah ibn Mughaffal narrated this hadith from the Prophet Muhammad (peace be upon him):
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;بَيْنَ كُلِّ أَذَانَيْنِ صَلَاةٌ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;Between every two calls there is a prayer.&rdquo; (Sahih Muslim 838, excerpt)<Cite n={3} />
        </p>
        <p>
          The two calls here are the adhan and iqamah. The Maliki commentary treats Maghrib as an exception.
          For other prayers, the gap can give you time for voluntary prayer when appropriate.<Cite n={3} />
        </p>
        <h2>What is iqamah?</h2>
        <p>
          The iqamah is the shorter call made inside the mosque shortly before the congregation prays together. It
          uses many of the same words as the adhan, but it isn&apos;t announcing that a prayer time has begun. It&apos;s
          announcing that the prayer is about to happen, here, now. Because of that, it isn&apos;t set by the sun at
          all. Each mosque decides its own iqamah times, which is why two mosques in the same street can pray
          noticeably apart.
        </p>
        <h2>How far apart can adhan and iqamah be?</h2>
        <p>
          It depends on the prayer and the mosque. Here&apos;s a worked example from Friday, December 11th, 2026,
          using timetables published by three Sheffield mosques:
        </p>
        <ul>
          <li>
            <strong>Muslim Welfare House Sheffield:</strong> Fajr adhan 06:01, Fajr iqamah 07:00. Subtract: 07:00
            minus 06:01 equals 59 minutes between the calls.
          </li>
          <li>
            <strong>Al Huda Academy:</strong> Fajr adhan 06:29, Fajr iqamah 07:30. That&apos;s 07:30 minus 06:29,
            which equals 61 minutes.
          </li>          <li>
            <strong>At Taqwa Masjid:</strong> its published weekday row copies each adhan time into the iqamah column,
            so the gap on that row is zero minutes. Its Friday Jumu&apos;ah time is listed separately that day, at
            13:45. Check the Friday line for the congregation time that day.
          </li>
        </ul>
        <p>
          Maghrib is normally prayed soon after sunset. Some mosques publish &ldquo;adhan + 5&rdquo; or list
          the same time for both calls. A mosque may leave a longer gap between dawn and the Fajr iqamah.
          Fajr&apos;s window ends at sunrise.<Cite n={4} /> Check your mosque&apos;s published iqamah to see
          how much time you have.
        </p>
        <h2>Which time should you aim for?</h2>
        <p>
          If you&apos;re praying in a mosque, arrive before the iqamah so you&apos;re ready when the
          congregation stands. Arriving exactly at iqamah usually means joining the rows late or missing the
          opening takbir. If you&apos;re praying alone or at home, check that the prayer time has entered. On
          Fridays, mosques publish a separate <Link href="/blog/jummah-prayer-time">Jumu&apos;ah time</Link>{" "}
          instead of a normal Dhuhr iqamah.
        </p>
        <h2>Does praying alone still have an iqamah?</h2>
        <p>
          In the Maliki school, the iqamah is recommended even when you pray alone.<Cite n={1} /> You can pray
          once the prayer time has entered without waiting for the mosque&apos;s scheduled iqamah.
        </p>
        <h2>Why is Maghrib&apos;s iqamah almost the same as its adhan?</h2>
        <p>
          In the well-known Maliki position, Maghrib&apos;s preferred time begins at sunset and lasts long
          enough to prepare and pray. The school distinguishes this from the later window for someone with a
          valid excuse.<Cite n={5} /> That helps explain why mosques often schedule Maghrib soon after sunset.
        </p>
        <p>
          Read more: <Link href="/blog/why-prayer-times-differ">Why do prayer times differ between mosques and apps?</Link>
        </p>
        <h2>What should you do next?</h2>
        <p>
          Find your mosque in the <Link href="/mosques">mosque directory</Link> and read today&apos;s adhan and iqamah
          side by side, or follow{" "}
          <Link href="/how-to/find-your-mosques-iqamah-times">how to find your mosque&apos;s iqamah times</Link> step
          by step. If you&apos;re comparing mosques, the <Link href="/compare">compare page</Link> puts their
          published times next to each other.
        </p>
      </>
    ),
    sources: [
      turath("Ibn al-Jallab, al-Tafriʿ, vol. 1, p. 60 (the calls to prayer)", 14590, 46),
      turath("al-Sawi, Hashiyat al-Sharh al-Saghir, vol. 1, p. 84 (true dawn and the Fajr window)", 150969, 83),
      turath("al-Sawi, Hashiyat al-Sharh al-Saghir, vol. 1, p. 145 (voluntary prayer between the two calls)", 150969, 144),
      turath("Sharh al-Tafriʿ, vol. 1, p. 496 (Fajr and sunrise)", 30159, 480),
      turath("al-Sawi, Hashiyat al-Sharh al-Saghir, vol. 1, p. 83 (the preferred time for Maghrib)", 150969, 82),
    ],
  },
  {
    slug: "why-prayer-times-differ",
    title: "Why do prayer times differ between mosques and apps?",
    description:
      "Calculated apps, mosque timetables and neighbouring mosques can differ by minutes or more. Here is why, and which time to follow.",
    published: "2026-12-11",
    body: (
      <>
        <p>
          Short answer: an app that calculates times from your coordinates is using one set of conventions. A
          mosque publishes its own timetable, following the conventions its community uses, and then sets its
          own iqamah (congregation) times on top. The two sources answer different questions. A calculator
          estimates when each prayer time begins. A mosque timetable tells you when that mosque is actually
          praying.
        </p>
        <h2>How big is the difference in one city?</h2>
        <p>
          Take Sheffield on Friday, December 11th, 2026, using timetables published by local mosques. That day,
          Fajr adhan ranged from 05:53 at At Taqwa Masjid to 06:43 at Firth Park Cultural Centre and Masjid
          Sunnah. Do the subtraction: 06:43 minus 05:53 equals 50 minutes. Isha adhan ranged from 17:14 at
          Masjid Sunnah to 18:15 at Wybourn Islamic Centre, a gap of 61 minutes (18:15 minus 17:14). And Fajr
          iqamah ranged from 05:53 at At Taqwa (its published row lists iqamah at the adhan time) to 07:30 at Al
          Huda Academy: 07:30 minus 05:53 equals 97 minutes.
        </p>
        <p>
          Location can&apos;t explain that. These mosques are a few miles apart, and a few miles of latitude shifts
          dawn by much less than the spread shown here. To find out why one mosque publishes a particular time,
          check its timetable notes or ask the mosque.
        </p>
        <h2>Do mosques follow different conventions for the adhan?</h2>
        <p>
          In the Maliki school, Fajr begins at true dawn and Isha begins when the red twilight
          disappears.<Cite n={1} /> The start of Asr is around the point when an object&apos;s shadow has
          grown by its own length beyond its shadow at solar noon.<Cite n={2} /><Cite n={3} /> Timetable
          publishers can use different conventions to turn those markers into clock times, and schools differ
          on some markers, including Asr.
        </p>
        <h2>Is iqamah part of the difference too?</h2>
        <p>
          Yes. The iqamah is when this congregation stands to pray within the prayer time. Mosques set it around
          local circumstances such as work, school and travel to the mosque.
        </p>
        <h2>So why doesn&apos;t the app just match the mosque?</h2>
        <p>
          Because a calculator knows your coordinates, not your mosque. Many prayer apps calculate times from latitude
          and longitude alone, using one fixed set of conventions for everybody. That&apos;s useful if you&apos;re
          somewhere with no published timetable, but the result won&apos;t match a specific mosque whose congregation
          prays to its own timetable. Use the mosque&apos;s posted iqamah to plan when to join its congregation.
        </p>
        <h2>Can a difference ever mean somebody made a mistake?</h2>
        <p>
          Yes, and it&apos;s worth knowing how to tell. A difference of a few minutes between two mosques is
          usually conventions and iqamah choices, as the Sheffield example above shows. Check the mosque&apos;s
          own timetable if a time differs by an hour or more from nearby mosques or changes unexpectedly during
          the month. We don&apos;t calculate our way out of disagreements: if a time looks wrong, we check it
          against what the mosque publishes and fix it from there. You can do the same check yourself before you
          rely on any source, including us.
        </p>
        <h2>What does Masjidly do when mosques disagree?</h2>
        <p>
          Each mosque&apos;s page shows that mosque&apos;s published adhan and iqamah, exactly as published,
          even when the mosque across town differs by 50 minutes at Fajr. The <Link href="/compare">compare
          page</Link> exists precisely so you can see those differences side by side instead of wondering
          whether your app is broken. Where a mosque hasn&apos;t published a time, we leave the gap empty rather
          than filling it with a calculation dressed up as a mosque time. An honest gap tells you more than a
          confident guess.
        </p>
        <p>
          The Maliki school permits an early adhan for Fajr.<Cite n={4} /> Ask your mosque which time marks
          true dawn if it gives two calls.
        </p>
        <p>
          Read more: <Link href="/blog/adhan-and-iqamah">Adhan and iqamah: what&apos;s the difference?</Link>
        </p>
        <h2>Does travelling change which times you follow?</h2>
        <p>
          It changes the timetable, not the principle. At home, your mosque&apos;s published iqamah is the
          congregation time you plan around. Travelling, the mosque nearest wherever you actually are becomes
          the timetable to check for the local iqamah. That&apos;s why the directory is organised by mosque
          rather than by one calculation for a whole city: open the mosque you&apos;ll pray in, read its adhan
          and iqamah for that day, and plan to the iqamah. If you&apos;re praying alone on the journey, look up
          the prayer window for your destination. At Fajr, check whether the local mosque calls adhan before
          true dawn.
        </p>
        <h2>Which time should you follow?</h2>
        <ul>
          <li>
            <strong>Praying in a mosque:</strong> plan to arrive before the published iqamah. On Fridays, check
            when the khutbah begins.
          </li>
          <li>
            <strong>Praying alone:</strong> check that the prayer&apos;s time has entered and pray within its window.
          </li>
          <li>
            <strong>Comparing mosques:</strong> use published timetables, not estimates. Our{" "}
            <Link href="/compare">compare page</Link> puts mosques in the same city side by side from their own
            timetables.
          </li>
        </ul>
        <p>
          If you&apos;re unsure whether the prayer time has started, check and wait until you&apos;re sure or
          reasonably confident that it has.<Cite n={5} />
        </p>
        <p>
          If a listed time surprises you, check it with the mosque before relying on it.
        </p>
        <h2>What should you do next?</h2>
        <p>
          Check the published times on <Link href="/mosques">your mosque&apos;s page</Link>, or use the <Link
          href="/compare">compare page</Link> to see nearby congregations and their times.
        </p>
      </>
    ),
    sources: [
      turath("al-Sawi, Hashiyat al-Sharh al-Saghir, vol. 1, p. 84 (true dawn and red twilight)", 150969, 83),
      turath("al-Sawi, Hashiyat al-Sharh al-Saghir, vol. 1, p. 82 (Dhuhr and Asr)", 150969, 81),
      turath("al-Sawi, Hashiyat al-Sharh al-Saghir, vol. 1, p. 83 (the Dhuhr and Asr boundary)", 150969, 82),
      turath("Ibn al-Jallab, al-Tafriʿ, vol. 1, p. 60 (the calls to prayer)", 14590, 46),
      turath("al-Hattab, Mawahib al-Jalil, vol. 1, p. 405 (prayer time and Jumuʿah)", 569, 404),
    ],
  },
  {
    slug: "jummah-prayer-time",
    title: "What time is Jumu'ah prayer?",
    description:
      "Each mosque sets its own Jumu'ah time. Find out whether the timetable shows the khutbah or prayer start and when to arrive.",
    published: "2026-12-11",
    body: (
      <>
        <p>
          Short answer: Each mosque schedules Jumu&apos;ah within the prayer&apos;s legal window. In Sheffield
          on Friday, December 11th, 2026, published Jumu&apos;ah iqamah times ranged from 12:15 at Al Rahman
          Mosque to 14:00 at Darululoom Siddiqia Masjid and Jamia Masjid Ghausia. Subtract the earliest from the
          latest: 14:00 minus 12:15 equals 105 minutes. Some mosques hold more than one sitting. Baitul Mukarram
          Sheffield listed two that day, at 12:45 and 13:30, which is 45 minutes apart. Check the schedule for
          the mosque and sitting you plan to attend.
        </p>
        <h2>What does the Qur&apos;an say about Friday?</h2>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;يَا أَيُّهَا الَّذِينَ آمَنُوا إِذَا نُودِيَ لِلصَّلَاةِ مِن يَوْمِ الْجُمُعَةِ فَاسْعَوْا إِلَىٰ ذِكْرِ
            اللَّهِ وَذَرُوا الْبَيْعَ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;O you who believe, when the call to prayer is made on Friday, hasten to the remembrance of Allah
          تبارك وتعالى and leave commerce.&rdquo; (Qur&apos;an 62:9)<Cite n={1} /><Cite n={2} />
        </p>
        <p>
          In the Maliki school, Jumuʿah begins after the sun passes its highest point. Praying early in that
          window is preferred.<Cite n={3} />
        </p>
        <h2>Is the listed time the khutbah or the prayer?</h2>
        <p>
          In the Maliki school, two sermons, or khutbahs, come before the Friday prayer.<Cite n={4} /> A
          published Jumuʿah time may mean the start of the sermon or the start of the prayer. East London
          Mosque lists both separately. Zakariya Masjid&apos;s winter schedule from October 30th, 2026 gives
          sermon starts of 12:20 and 13:15. Check how your mosque labels its time and aim to arrive before
          the first sermon begins.
        </p>
        <h2>Why do mosques start at different times?</h2>
        <p>
          Mosques choose Friday times around their community: nearby workplaces and schools, how much room they have,
          and whether they run one sitting or several. A large mosque may need two sittings so everyone fits. That
          arithmetic is visible in the December 11th, 2026 Sheffield figures: the earliest mosque (12:15) and the
          latest (14:00) are 105 minutes apart, and Baitul Mukarram spreads its congregation across two sittings 45
          minutes apart rather than squeezing everyone into one. Guessing from a neighbouring mosque, or from a
          generic &ldquo;Friday prayer time&rdquo; online, gets you there late.
        </p>
        <h2>How do you find your mosque&apos;s Jumu&apos;ah time?</h2>
        <ol>
          <li>
            Search the <Link href="/mosques">mosque directory</Link> for the mosque you plan to attend.
          </li>
          <li>Open its page and look for the Jumu&apos;ah time shown with that week&apos;s timetable.</li>
          <li>
            Travelling and need any mosque for Friday prayer? The directory lists mosques by city. Pick the nearest
            one and check its time before you set off.
          </li>
        </ol>
        <h2>Can you rely on last week&apos;s Jumu&apos;ah time?</h2>
        <p>
          Usually, but it takes just a minute to check. Mosques adjust Friday times seasonally and for Ramadan,
          and a time that worked in December may not be the time kept in spring or during the fasting month,
          when the whole timetable shifts. The Jumu&apos;ah time sits inside the mosque&apos;s weekly timetable,
          so the habit to build is simple: when you check the week&apos;s times, check Friday&apos;s
          Jumu&apos;ah line with them rather than carrying last week&apos;s number in your head. Thursday night
          is soon enough, and it turns Friday morning into an ordinary journey instead of a negotiation with a
          clock you half-remember.
        </p>
        <h2>How early should you actually arrive?</h2>
        <p>
          Use the khutbah start as your target. Allow time to park, get inside and find a seat before it begins.
          Give yourself a little longer if you&apos;re going to an unfamiliar mosque.
        </p>
        <h2>What if you&apos;re travelling on a Friday?</h2>
        <p>
          In the Maliki school, a traveller who qualifies for the travel exemption can pray Dhuhr instead of
          attending Jumuʿah. If you join a valid Jumuʿah, it fulfils your Dhuhr obligation.<Cite n={5} /> If
          you&apos;re planning to attend, check the destination mosque&apos;s time before you set off.
        </p>
        <p>
          Read more: <Link href="/blog/adhan-and-iqamah">Adhan and iqamah: what&apos;s the difference?</Link>
        </p>
        <p>
          If the mosque lists just one time, ask whether it marks the start of the khutbah or the prayer.
        </p>
        <h2>What should you do next?</h2>
        <p>
          Check <Link href="/mosques">your mosque&apos;s timetable</Link> on Thursday night, set off early
          enough to hear the khutbah, and see <Link href="/compare">how mosque times compare in your city</Link> if
          you&apos;re choosing between mosques.
        </p>
      </>
    ),
    sources: [
      turath("Ibn al-ʿArabi, Ahkam al-Qurʾan, vol. 4, p. 245 (Qurʾan 62:9)", 1464, 2133),
      turath("Ibn al-ʿArabi, Ahkam al-Qurʾan, vol. 4, pp. 251 to 252 (responding to the call and leaving trade)", 1464, 2139),
      turath("al-Hattab, Mawahib al-Jalil, vol. 1, p. 405 (prayer time and Jumuʿah)", 569, 404),
      turath("al-Sawi, Hashiyat al-Sharh al-Saghir, vol. 1, p. 178 (the two khutbahs)", 150969, 177),
      turath("al-Sawi, Hashiyat al-Sharh al-Saghir, vol. 1, p. 177 (travellers and the Dhuhr obligation)", 150969, 176),
      {
        label: "East London Mosque, prayer times (khutbah and jamaat listed separately)",
        href: "https://www.eastlondonmosque.org.uk/prayers",
      },
      {
        label: "Zakariya Masjid, Jumuʿah (sittings labelled by khutbah start)",
        href: "https://zakariyamasjid.org.uk/jumua/",
      },
    ],
  },
  {
    slug: "when-is-ramadan-2027",
    title: "When is Ramadan 2027?",
    description:
      "Ramadan 2027 is expected to begin with the first fast on Monday, February 8th, 2027, subject to the sighting of the moon. The expected dates, the maths behind the two possible endings, and how to get your local timetable.",
    published: "2026-12-11",
    ramadan: true,
    body: (
      <>
        <p>
          Short answer: Ramadan 2027 is expected to begin on the evening of Sunday, February 7th, 2027, with the
          first day of fasting on Monday, February 8th, 2027. It will run for 29 or 30 days, so the last fast
          falls around March 8th or March 9th, 2027, and Eid al-Fitr is expected on Tuesday, March 9th or
          Wednesday, March 10th, 2027. These dates depend on the moon sighting. Check your mosque&apos;s
          announcement for the confirmed dates.
        </p>
        <h2>How do we work out the expected ending?</h2>
        <p>
          With the count itself. If the first fast is Monday, February 8th, 2027, then February has 28 days in
          2027, so February 8th to February 28th inclusive is 21 days (28 minus 8, plus 1, equals 21). A 29-day
          Ramadan would end 8 days into March: day 22 is March 1st, so day 29 is March 8th. Eid would follow on
          March 9th. A 30-day Ramadan ends one day later, on March 9th, with Eid on March 10th. The two possible
          month lengths account for the two expected Eid dates.
        </p>
        <h2>Why &ldquo;expected&rdquo;?</h2>
        <p>
          Islamic months begin with the new crescent moon. Calendar predictions can tell us when the crescent is
          likely to be visible, but communities that wait for a sighting may begin a day later than a calculated
          calendar. The practical rule is the one in{" "}
          <Link href="/blog/how-to-prepare-for-ramadan">preparing for Ramadan</Link>: find out where your mosque
          announces the start, and follow that.
        </p>
        <p>
          A hadith on moon sighting gives the rule for when the crescent isn&apos;t seen:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;صُومُوا لِرُؤْيَتِهِ ... فَإِنْ غُمَّ عَلَيْكُمْ فَأَكْمِلُوا الْعِدَّةَ ثَلَاثِينَ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;Fast when you see it … If it is obscured from you, complete the count at thirty.&rdquo;<Cite n={1} />
        </p>
        <p>
          This is the report recorded in Sahih al-Bukhari and Sahih Muslim. The dates below are for planning
          until the month is confirmed.
        </p>
        <h2>What are the expected key dates?</h2>
        <ul>
          <li>
            <strong>First Taraweeh:</strong> evening of Sunday, February 7th, 2027 (the night of the first day).
          </li>
          <li>
            <strong>First fast:</strong> Monday, February 8th, 2027.
          </li>
          <li>
            <strong>Last fast:</strong> around Monday, March 8th (29-day month) or Tuesday, March 9th, 2027 (30-day
            month).
          </li>
          <li>
            <strong>Eid al-Fitr:</strong> expected Tuesday, March 9th or Wednesday, March 10th, 2027. See{" "}
            <Link href="/blog/eid-al-fitr-2027">Eid al-Fitr 2027</Link> for how the date is confirmed.
          </li>          <li>
            <strong>The last ten nights:</strong> expected to begin around the evening of February 27th, 2027. If the
            first fast is February 8th, Ramadan day 21 is February 28th (8 plus 20 days), and its night begins at
            sunset on February 27th, so the last ten nights start that evening.
          </li>
        </ul>
        <h2>What if your mosque starts a day later than the calendar?</h2>
        <p>
          Then every date in this post shifts by one, and that&apos;s normal. Work the count from your
          mosque&apos;s announcement instead: if your first fast is Tuesday, February 9th, 2027 rather than
          Monday, February 8th, then a 29-day month ends on March 9th (February 9th to February 28th inclusive
          is 20 days, so day 29 is March 9th), and Eid follows on March 10th. A 30-day month pushes both by one
          more day. Use the same count from the new starting day. That&apos;s why we publish timetables mosque
          by mosque rather than one national Ramadan calendar: the announcement your community actually follows
          is the one that counts.
        </p>
        <h2>How do the expected dates affect makeup fasts?</h2>
        <p>
          If you can make up your missed fasts before Ramadan, plan from the expected first day. In the Maliki
          school, neglecting to make them up when able until the next Ramadan adds fidya, and the fasts remain
          due.<Cite n={2} /> Suppose you missed five days last Ramadan and still owe five makeup fasts. Shaʿban
          ends when Ramadan begins, so if the first fast is February 8th, 2027, your makeup days have to fit
          before then. The days immediately before are the worst time to discover that: by February 6th
          you&apos;d have February 6th and February 7th left, which leaves room for only two of the five fasts.
          Count what you owe in December or January instead, while the arithmetic still has room in it, and pace
          the makeup days through Shaʿban. <Link href="/blog/how-to-prepare-for-ramadan">How to prepare for
          Ramadan</Link> works through a full example with a real Sheffield timetable.
        </p>
        <h2>When will Ramadan timetables be published?</h2>
        <p>
          Mosques publish their timetables at different points in the weeks before Ramadan. Some mosques publish
          a full Ramadan timetable months ahead; others confirm their arrangements closer to Shaʿban, once the
          month&apos;s congregational times are settled. That&apos;s why this page gives you expected dates to
          plan around, while the actual suhoor and iftar times come from your mosque&apos;s own Ramadan file. As
          mosques publish theirs for 2027, they&apos;ll appear on the <Link href="/ramadan/timetables">Ramadan
          timetables page</Link>. If your mosque publishes a timetable we don&apos;t have yet, sending it to us
          through the contact page gets it listed for everyone else in your city too.
        </p>
        <p>
          Read more: <Link href="/blog/how-to-prepare-for-ramadan">How to prepare for Ramadan</Link>
        </p>
        <p>
          That&apos;s why a date that looks likely on a calendar can still move by a day.
        </p>
        <h2>What should you do next?</h2>
        <p>
          Ramadan timetables are published mosque by mosque, and suhoor and iftar times depend on the adhan
          times your mosque uses. When mosques publish their Ramadan 2027 timetables, we list them on the{" "}
          <Link href="/ramadan/timetables">Ramadan timetables page</Link>. Until then, read{" "}
          <Link href="/blog/suhoor-and-iftar">what is suhoor and iftar?</Link> and check your{" "}
          <Link href="/mosques">local mosque&apos;s page</Link>. Still owe makeup fasts from Ramadan 2026? Count them
          now, while Sha&apos;ban still has room. The guide to <Link
          href="/blog/how-to-prepare-for-ramadan">preparing for Ramadan</Link> works through the maths with a
          real timetable.
        </p>
      </>
    ),
    sources: [
      turath("al-Lakhmi, al-Tabsira, vol. 2, p. 724 (establishing Ramadan and Eid)", 14591, 822),
      turath("Meyara, al-Durr al-Thamin, vol. 1, p. 481 (feeding and delayed makeup fasts)", 14249, 475),
      {
        label: "Human Appeal UK, “When is Ramadan 2027?”",
        href: "https://humanappeal.org.uk/news/blogs/when-is-ramadan-2027",
      },
      {
        label: "IslamicFinder, “Ramadan 2027”",
        href: "https://www.islamicfinder.org/special-islamic-days/ramadan-2027/",
      },
      {
        label: "timeanddate, “Ramadan Begins” (UK)",
        href: "https://www.timeanddate.com/holidays/uk/ramadan-begins",
      },
    ],
  },
  {
    slug: "eid-al-fitr-2027",
    title: "Eid al-Fitr 2027: expected date and Eid prayer time",
    description:
      "Eid al-Fitr 2027 is expected on March 9th or 10th if Ramadan starts on February 8th. Check your mosque's announcement after the crescent check on the 29th day of Ramadan.",
    published: "2026-12-11",
    ramadan: true,
    body: (
      <>
        <p>
          Short answer: Eid al-Fitr 2027 is expected to fall on <strong>Tuesday, March 9th, 2027</strong> or{" "}
          <strong>Wednesday, March 10th, 2027</strong> if Ramadan begins on February 8th. For communities that follow
          moon sighting, the date is determined after the crescent check on the evening of the 29th day of Ramadan.
          Your mosque announces its own Eid prayer time, in the morning after sunrise.
        </p>
        <h2>Why are there two possible dates?</h2>
        <p>
          Do the count from the expected start. If the first fast is Monday, February 8th, 2027, and February
          2027 has 28 days, then February 8th to February 28th inclusive is 21 days (28 minus 8, plus 1, equals
          21). The 29th day of Ramadan is therefore March 8th: day 22 is March 1st, so day 29 is March 8th. If
          the crescent is sighted that evening, Eid is March 9th. If Ramadan completes thirty days, its last day
          is March 9th and Eid is March 10th. Calculation-based calendars (such as Umm al-Qura) place Eid on
          Tuesday, March 9th, 2027. Communities that wait for the sighting of the Shawwal crescent may complete
          the month and celebrate on Wednesday, March 10th, 2027. The two dates reflect the different ways
          communities establish the start of Shawwal.
        </p>
        <h2>When is it confirmed?</h2>
        <p>
          The crescent check is on the evening of the 29th of Ramadan. That&apos;s March 8th, 2027 if your
          first fast is February 8th. In the Maliki school, a sighting of the Shawwal crescent can be
          confirmed in person or by reliable testimony. Without a confirmed sighting, Ramadan completes
          thirty days.<Cite n={1} />
        </p>
        <p>
          If that evening&apos;s sighting is confirmed, Eid is the following day. Otherwise, Ramadan completes
          thirty days and Eid follows. Check your mosque&apos;s announcement after the crescent check.
        </p>
        <h2>What time is Eid prayer?</h2>
        <p>
          Eid prayer is held in the morning, once the sun has risen far enough for voluntary prayer. The mosque
          or prayer ground announces its start time. Many mosques hold more than one sitting on Eid morning
          because of numbers. Check the announcement for the mosque you&apos;ll attend:
        </p>
        <ol>
          <li>
            Find your mosque in the <Link href="/mosques">mosque directory</Link> and check its page and announcements
            in the days before Eid.
          </li>
          <li>
            Visiting family elsewhere? Search the directory by their city and check that mosque&apos;s Eid
            arrangements before you travel.
          </li>
          <li>Arrive early: Eid sittings fill up, and parking near large mosques is tightest on Eid morning.</li>
        </ol>
        <h2>When does the Eid prayer window open?</h2>
        <p>
          In the Maliki school, the window opens once the sun has risen far enough for voluntary prayer, and
          closes when the sun passes its highest point.<Cite n={2} /> Shurooq on a timetable gives sunrise
          itself. Check the mosque&apos;s announcement for its prayer time.
        </p>
        <h2>What if your mosque announces the other date?</h2>
        <p>
          If a calculated calendar lists Eid on Tuesday, March 9th, 2027 and your mosque announces after the
          crescent check that Ramadan will complete thirty days, Tuesday is your last fast and Wednesday,
          March 10th is your Eid. Check your mosque&apos;s announcement before making plans with family who may
          follow a different calendar or sighting method.
        </p>
        <h2>What should you sort out before Eid morning?</h2>
        <p>
          Aim to give Zakat al-Fitr after dawn and before leaving for the Eid prayer. You can also give it
          one or two days early. Maliki sources give two views on when the obligation begins: sunset at the
          start of Eid night, or dawn on Eid day.<Cite n={3} /> If you give after the prayer, it still
          counts.<Cite n={4} /> Deliberately delaying past Eid day when you could have paid is sinful, and you
          still owe it.<Cite n={5} />
        </p>
        <p>
          Read more: <Link href="/blog/zakat-al-fitr">What is Zakat al-Fitr?</Link>
        </p>
        <p>
          If you&apos;re giving through a collector, ask when the food will reach the recipient.
        </p>
        <h2>What should you do next?</h2>
        <p>
          Check <Link href="/mosques">your mosque&apos;s page</Link> for its Eid announcement and prayer times.
          For the expected start of the month and the dates that follow from it, see{" "}
          <Link href="/blog/when-is-ramadan-2027">When is Ramadan 2027?</Link>
        </p>
      </>
    ),
    sources: [
      turath("al-Lakhmi, al-Tabsira, vol. 2, p. 724 (establishing Ramadan and Eid)", 14591, 822),
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 271 (the Eid prayer window)", 21589, 269),
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 349 (preferred timing and early payment)", 21589, 347),
      turath("Sahnun, al-Mudawwana, vol. 1, p. 385 (payment after Eid prayer)", 587, 273),
      turath("al-Dardir with al-Dasuqi, al-Sharh al-Kabir, vol. 1, p. 508 (the obligation after Eid day)", 21604, 507),
      {
        label: "Human Appeal UK, “When is Ramadan 2027?”",
        href: "https://humanappeal.org.uk/news/blogs/when-is-ramadan-2027",
      },
      {
        label: "timeanddate, “Ramadan Begins” (UK)",
        href: "https://www.timeanddate.com/holidays/uk/ramadan-begins",
      },
    ],
  },
  {
    slug: "hijri-date-today",
    title: "What is the Hijri date today?",
    description:
      "Hijri calendars can differ by a day. Learn why the date changes at sunset and how to convert dates using December 11th, 2026 as an example.",
    published: "2026-12-11",
    body: (
      <>
        <p>
          Your Hijri date depends on the calendar or sighting method you follow. During daylight on Friday, December
          11th, 2026, Umm al-Qura showed 2 Rajab 1448 AH and the civil tabular calendar showed 1 Rajab. For
          communities following Moon Sighting UK&apos;s local report, it was still 29 Jumada al-Akhirah. The
          crescent sighting that evening marked the start of Rajab. For today&apos;s calculated date, check the Hijri
          date alongside the prayer times on our <Link href="/">home page</Link>.
        </p>
        <h2>What is the Hijri calendar?</h2>
        <p>
          It&apos;s a lunar calendar with twelve months of 29 or 30 days: about 354 days in a usual year.
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;إِنَّ عِدَّةَ الشُّهُورِ عِندَ اللَّهِ اثْنَا عَشَرَ شَهْرًا فِي كِتَابِ اللَّهِ يَوْمَ خَلَقَ
            السَّمَاوَاتِ وَالْأَرْضَ مِنْهَا أَرْبَعَةٌ حُرُمٌ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;Indeed, the number of months with Allah تبارك وتعالى is twelve, in the register of Allah تبارك
          وتعالى on the day He تبارك وتعالى created the heavens and the earth; of them, four are sacred.&rdquo;
          (Qur&apos;an 9:36)<Cite n={1} />
        </p>
        <p>
          Because a lunar year is about eleven days shorter than the solar year, Hijri months work
          their way through the seasons: Ramadan falls in February in 2027, then keeps drifting earlier year by year.
        </p>
        <h2>Why do websites disagree by a day?</h2>
        <p>
          The civil tabular calendar uses a fixed pattern of month lengths. Umm al-Qura uses astronomical criteria.
          A local sighting calendar follows reports from observers in the area it covers. Moon Sighting UK recorded
          a sighting in Morocco on December 10th and in the UK on December 11th. The same Gregorian date can also
          cover two Hijri dates because the Islamic day begins at sunset.
        </p>
        <h2>When does your Hijri date change?</h2>
        <p>
          The Hijri date changes at sunset. For example, the first night of Eid begins at sunset on the last
          day of Ramadan.<Cite n={2} /> On December 11th, 2026, sunset began <strong>1 Rajab</strong> under
          UK-only sighting, <strong>2 Rajab</strong> if you follow the civil tabular dates and apply the
          sunset rule, and <strong>3 Rajab</strong> if you do the same with Umm al-Qura. A converter normally
          shows the Hijri date for the daylight hours of the date you enter.
        </p>
        <h2>How do you convert a date?</h2>
        <p>
          Start from a known date and use the month lengths from the same calendar. In Umm al-Qura, 1 Rajab 1448 AH
          falls on December 10th, 2026. Rajab and Shaʿban each last 30 days, so it&apos;s 30 + 30 = 60 days from 1
          Rajab to 1 Ramadan on February 8th, 2027. December 11th is 59 days before February 8th (20 days in
          December + 31 in January + 8 in February = 59). It&apos;s one day after the start of Rajab, so counting
          from day one gives 1 + (60 − 59) = 2 Rajab. The civil tabular calendar has a 30-day Rajab and a 29-day
          Shaʿban. Counting back 59 days from the same February 8th Ramadan date gives December 11th as 1 Rajab
          in that calendar.
        </p>
        <h2>Which Hijri months should you know?</h2>
        <p>
          Twelve, in order: Muharram, Safar, Rabiʿ al-Awwal, Rabiʿ al-Thani, Jumada al-Ula, Jumada al-Akhirah,
          Rajab, Shaʿban, Ramadan, Shawwal, Dhul Qaʿdah, Dhul Hijjah. Count Rajab&apos;s position: it&apos;s the
          7th month, which is why Rajab dates are written 1448/7 (month 7 of year 1448). The three months people
          check most are Shaʿban, because its end decides Ramadan; Ramadan itself, the fasting month; and Dhul
          Hijjah, whose 9th day is Arafah and whose 10th is Eid al-Adha. Rajab comes two months before Ramadan,
          so it&apos;s a good time to <Link href="/blog/how-to-prepare-for-ramadan">start preparing for
          Ramadan</Link>.
        </p>
        <h2>Which calendar does your mosque use?</h2>
        <p>
          Some UK mosques follow sighting reports, and some follow calculated calendars. Their Ramadan and
          Eid announcements can differ by a day. In the Maliki school, Ramadan and Eid are confirmed by
          sighting, reliable testimony or completing thirty days if there&apos;s no confirmed
          sighting.<Cite n={3} /> Masjidly shows the calculated Umm al-Qura date on its home page. Check your
          mosque&apos;s announcement for the dates your community observes.
        </p>
        <p>
          Check which calendar an app uses before you compare it with your mosque&apos;s date. Even a day&apos;s
          difference can change when you start fasting or go to Eid prayer, so use your mosque&apos;s announcement
          for those dates.
        </p>
        <p>
          Read more: <Link href="/blog/when-is-ramadan-2027">When is Ramadan 2027?</Link>
        </p>
        <p>
          If you&apos;re using a converter on the evening before Eid, check which day the converter is
          displaying.
        </p>
        <h2>What should you do next?</h2>
        <p>
          Masjidly shows the Hijri date alongside the Gregorian date on the <Link href="/">home page</Link>,
          using the Umm al-Qura calendar for that Gregorian date. Other calendars can show a different date.
          (Our home display ticks over at midnight on the Gregorian date; Islamically, your date changes at
          sunset.) For fasting, Eid and mosque appointments, follow your mosque&apos;s announcement and check
          today&apos;s adhan and iqamah on <Link href="/mosques">your mosque&apos;s page</Link>.
        </p>
      </>
    ),
    sources: [
      turath("Ibn al-ʿArabi, Ahkam al-Qurʾan, vol. 2, p. 496 (Qurʾan 9:36)", 1464, 1146),
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 349 (start of Eid night)", 21589, 347),
      turath("al-Lakhmi, al-Tabsira, vol. 2, p. 724 (establishing Ramadan and Eid)", 14591, 822),
      {
        label: "Moon Sighting UK, observation report and announcement for Rajab 1448 AH",
        href: "https://www.moonsighting.org.uk/moon/sighting-reports/report-1448-07.html",
      },
      {
        label: "ImanAtlas, Islamic Calendar 1448 AH (civil tabular and Umm al-Qura dates)",
        href: "https://imanatlas.com/tools/islamic-calendar-1448/",
      },
    ],
  },
  {
    slug: "eid-al-adha-2027",
    title: "Eid al-Adha 2027: expected date and Eid prayer time",
    description:
      "Eid al-Adha 2027 is expected on Sunday, May 16th on calculated calendars, or Monday, May 17th where the month is confirmed by sighting. The maths, the Arafah date, and how to find your mosque's Eid prayer time.",
    published: "2026-12-11",
    body: (
      <>
        <p>
          Short answer: Eid al-Adha 2027 is expected on <strong>Sunday, May 16th, 2027</strong> on calculated
          calendars (10 Dhul Hijjah 1448 AH), or <strong>Monday, May 17th, 2027</strong> where the new month is
          confirmed by sighting. The Day of Arafah falls the day
          before, on May 15th or 16th. Both dates are provisional until the crescent of Dhul Hijjah is confirmed, and
          Eid prayer time is announced by your mosque, not calculated.
        </p>
        <h2>What is Eid al-Adha?</h2>
        <p>
          Eid al-Adha falls on the 10th of Dhul Hijjah, the last month of the Hijri year, during
          Hajj.<Cite n={1} />
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">&ldquo;فَصَلِّ لِرَبِّكَ وَانْحَرْ&rdquo;</p>
        </blockquote>
        <p>
          &ldquo;So pray to your Lord تبارك وتعالى and sacrifice.&rdquo; (Qur&apos;an 108:2)<Cite n={2} />
        </p>
        <p>
          One interpretation connects this verse with the Eid prayer and qurbani, the Eid
          sacrifice.<Cite n={2} />
        </p>
        <h2>How do the two possible dates arise?</h2>
        <p>
          Count forward from Ramadan. If the first fast of Ramadan 1448 AH is Monday, February 8th, 2027, then
          three lunar months follow: Ramadan, Shawwal, and Dhul Qaʿdah. Shortest case: 29 + 29 + 29 = 87 days,
          putting 1 Dhul Hijjah on May 6th (February 8th + 87 days), and Eid, on the 10th of Dhul Hijjah, nine
          days later on May 15th. Longest case: 30 + 30 + 30 = 90 days, putting 1 Dhul Hijjah on May 9th and Eid
          on May 18th. Calculated calendars settle inside that range: the Umm al-Qura calculation lands on
          Sunday, May 16th, 2027 as 10 Dhul Hijjah, while the ICU arithmetic (civil) calendar puts 10 Dhul
          Hijjah on May 17th, the same date Moon Sighting UK forecasts from a projected May 8th start to the
          month. As with Eid al-Fitr, check which date your mosque announces.
        </p>
        <h2>When is the Day of Arafah?</h2>
        <p>
          The Day of Arafah is the 9th of Dhul Hijjah, the day before Eid: Saturday, May 15th, 2027 on the
          calculated calendar, or Sunday, May 16th if the month starts a day later. Pilgrims gather at Arafat
          that day. In the Maliki school, fasting on Arafah is recommended for people who aren&apos;t
          performing Hajj.<Cite n={3} /> If you plan to fast, check the date with your mosque.
        </p>
        <h2>What time is Eid al-Adha prayer?</h2>
        <p>
          Your mosque announces the time. In the Maliki school, the prayer window opens once the sun has
          risen far enough for voluntary prayer and closes when it passes its highest point.<Cite n={4} /> At
          Eid, the sermons follow the prayer.<Cite n={5} />
        </p>
        <h2>Who goes to Eid al-Adha prayer?</h2>
        <p>
          In practice, whole households: men, women and children, in numbers big enough that many mosques
          overflow into halls and grounds and run repeat sittings. That scale is the Eid al-Adha difference from
          an ordinary Friday and affects your morning. Arrive early enough to park, expect the prayer area to
          fill, and agree a meeting point with family in case you get separated in the crowd. If your mosque
          asks people to bring their own prayer mat for an outdoor Eid ground, its announcement will say so.
          Check the mosque&apos;s page that week.
        </p>
        <p>
          Two sermons after the prayer are recommended in the Maliki school.<Cite n={5} /> Check the
          announced prayer time so you can join from the start.
        </p>
        <h2>What happens on Eid al-Adha morning?</h2>
        <p>
          The prayer comes after sunrise, at the time your mosque announces. The khutbah follows the prayer.
          Large mosques often run several sittings, so check whether yours needs booking or an early arrival.
          After the prayer, the qurbani arrangements begin: animals slaughtered on behalf of households, meat
          shared with family, friends and people in need. If you booked through a charity, distribution may
          happen the same day or over the following days. Check your booking confirmation for the details.
        </p>
        <h2>How long does Eid al-Adha last?</h2>
        <p>
          Eid falls on the 10th of Dhul Hijjah. The 11th to the 13th are the days of Tashriq, which are part of
          the Eid period.<Cite n={6} /> In the Maliki school, the sacrifice can be made during daylight on the
          10th, 11th and 12th, ending at sunset on the 12th.<Cite n={7} /> On Eid day, those following the imam
          wait until after the imam&apos;s sacrifice, or allow time for it if it cannot be confirmed.<Cite n={8}
          /> Check how your mosque or charity schedules this. In the UK that makes it a short working-week
          disruption rather than a single morning: if Eid falls on Sunday, May 16th or Monday, May 17th, 2027,
          expect family and mosque plans to spread across the weekend and into the first days of the week. If
          you need time off work, ask early and give both possible dates. Explain that the moon sighting will
          confirm the date.
        </p>
        <p>
          Read more: <Link href="/blog/eid-al-fitr-2027">Eid al-Fitr 2027: expected date and Eid prayer
          time</Link>
        </p>
        <p>
          Check when your collector expects the sacrifice to take place.
        </p>
        <h2>What should you do next?</h2>
        <p>
          If you&apos;re arranging qurbani, book it with your mosque or charity once the expected dates are
          published. The sacrifice follows the Eid prayer, so the confirmed date determines the schedule. Find
          your mosque in the <Link href="/mosques">mosque directory</Link> and check its Eid arrangements in the
          days before, and see <Link href="/blog/hijri-date-today">what the Hijri date today is</Link> if the
          Dhul Hijjah dates on different calendars are confusing you.
        </p>
      </>
    ),
    sources: [
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 270 (the two Eids)", 21589, 268),
      turath("Ibn al-ʿArabi, Ahkam al-Qurʾan, vol. 4, p. 457 (interpretations of Qurʾan 108:2)", 1464, 2345),
      turath("al-Sawi, Hashiyat al-Sharh al-Saghir, vol. 1, p. 243 (fasting on Arafah)", 150969, 242),
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 271 (the Eid prayer window)", 21589, 269),
      turath("al-Sawi, Hashiyat al-Sharh al-Saghir, vol. 1, p. 189 (the Eid khutbahs)", 150969, 188),
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 273 (Days of Tashriq)", 21589, 271),
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 381 (the end of the sacrifice window)", 21589, 379),
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 380 (the start of the sacrifice window)", 21589, 378),
      {
        label: "Muslim Aid UK, “Celebrating Eid ul Adha 2027 in the UK” (17 May)",
        href: "https://www.muslimaid.org/media-centre/blog/celebrating-eid-ul-adha-2027-in-the-uk/",
      },
      {
        label: "Human Development Fund, “Eid al-Adha 2027” (16 May, calculated)",
        href: "https://hdfund.org/resources/islamic-calendar/eid-al-adha/",
      },
    ],
  },
  {
    slug: "how-many-rakats-in-each-prayer",
    title: "How many rak'ahs in each prayer?",
    description:
      "Fajr 2, Dhuhr 4, Asr 4, Maghrib 3, Isha 4. That makes 17 obligatory rak'ahs a day. See how Friday and travel affect the count and which voluntary prayers the Maliki school emphasises.",
    published: "2026-12-11",
    body: (
      <>
        <p>
          On an ordinary day as a resident, the five obligatory prayers add up to 17 rakʿahs. The Maliki
          school also gives special emphasis to two rakʿahs before Fajr and to voluntary prayer around several
          other daily prayers.
        </p>
        <h2>What are the obligatory counts?</h2>
        <p>
          A rakʿah is one unit of prayer that includes standing, bowing and two prostrations. Fajr has 2
          obligatory rakʿahs,<Cite n={1} /> Dhuhr, Asr and Isha have 4 each,<Cite n={2} /> and Maghrib has
          3.<Cite n={3} /> That adds up to 2 + 4 + 4 + 3 + 4 = 17. Eligible travellers can shorten Dhuhr, Asr
          and Isha to two each.<Cite n={4} />
        </p>
        <h2>Which voluntary prayers does the Maliki school emphasise?</h2>
        <p>
          The Maliki school gives special emphasis to the two voluntary rakʿahs before the obligatory Fajr.
          This practice is called <em>raghība</em>.<Cite n={5} /> Pray them after true dawn.<Cite n={6} /> Some
          mosques give an early adhan before you can pray them.<Cite n={7} />
        </p>
        <p>
          The Maliki school also emphasises voluntary prayer before and after Dhuhr, before Asr, and after
          Maghrib and Isha. The number at those times is flexible.<Cite n={8} />
        </p>
        <h2>Where does the twelve-rakʿah pattern come from?</h2>
        <p>
          A hadith encourages praying twelve voluntary rakʿahs a day. One reported pattern is two before
          Fajr, four before and two after Dhuhr, two after Maghrib and two after Isha.<Cite n={9} /> In the
          Maliki school, the recommended voluntary prayers around Dhuhr, Asr, Maghrib and Isha can be prayed
          in flexible numbers.<Cite n={8} />
        </p>
        <h2>What changes on Fridays?</h2>
        <p>
          Jumuʿah is two rakʿahs<Cite n={10} /> and fulfils the Dhuhr obligation.<Cite n={11} /> That makes
          2 + 2 + 4 + 3 + 4 = 15 obligatory rakʿahs on a Friday when you pray Jumuʿah. See the{" "}
          <Link href="/blog/jummah-prayer-time">Jumuʿah time guide</Link> to check when to arrive.
        </p>
        <h2>How do you remember the counts?</h2>
        <p>
          Keep the obligatory sequence in mind as 2, 4, 4, 3, 4. At Maghrib, for example, three rakʿahs are
          obligatory. If you then pray a voluntary pair, you&apos;ve prayed five in total.
        </p>
        <p>
          Read more: <Link href="/blog/adhan-and-iqamah">Adhan and iqamah: what&apos;s the difference?</Link>
        </p>
        <h2>How does this connect to the timetable?</h2>
        <p>
          Pray the two before Fajr after true dawn. A pre-dawn call can come before their time. If you pray
          voluntary rakʿahs before Dhuhr, the gap between its adhan and iqamah gives you time to pray them.
        </p>
        <p>
          Two rakʿahs suffice for the recommended voluntary prayers around Dhuhr, Asr, Maghrib and
          Isha.<Cite n={8} />
        </p>
        <h2>What should you do next?</h2>
        <p>
          Find the daily prayer times on <Link href="/mosques">your mosque&apos;s page</Link>. If you plan to
          pray with the congregation, check its <Link href="/how-to/find-your-mosques-iqamah-times">published
          iqamah times</Link> as well.
        </p>
      </>
    ),
    sources: [
      turath("Ibn ʿAbd al-Barr, al-Kafi fi Fiqh Ahl al-Madina, vol. 1, p. 202 (two rakʿahs of obligatory Fajr)", 7367, 76),
      turath("Ibn Rushd al-Jadd, al-Bayan wa-l-Tahsil, vol. 16, p. 437 (four-rakʿah prayers)", 21751, 7865),
      turath("Sharh al-Tafriʿ, vol. 1, p. 505 (three rakʿahs of Maghrib)", 30159, 489),
      turath("Ibn al-Jallab, al-Tafriʿ, vol. 1, p. 112 (shortening on journeys)", 14590, 98),
      turath("al-Zurqani, Sharh Mukhtasar Khalil, vol. 1, p. 490 (the Fajr raghība)", 14297, 490),
      turath("Khalil, Mukhtasar Khalil, p. 39 (the start of Fajr raghība)", 11355, 50),
      turath("Ibn al-Jallab, al-Tafriʿ, vol. 1, p. 60 (the calls to prayer)", 14590, 46),
      turath("al-Sawi, Hashiyat al-Sharh al-Saghir, vol. 1, p. 145 (emphasised voluntary prayers)", 150969, 144),
      turath("al-Hattab, Mawahib al-Jalil, vol. 2, p. 67 (reports on voluntary prayers)", 569, 617),
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 261 (the two rakʿahs of Jumuʿah)", 21589, 259),
      turath("al-Sawi, Hashiyat al-Sharh al-Saghir, vol. 1, p. 177 (Jumuʿah fulfils Dhuhr)", 150969, 176),
    ],
  },
  {
    slug: "wudu-steps",
    title: "How to perform wudu, step by step",
    description:
      "A step-by-step guide to wudu, including the Maliki obligations, what breaks wudu and when you can wipe over leather footwear.",
    published: "2026-12-11",
    body: (
      <>
        <p>
          To perform wudu, form your intention, wash your hands, rinse your mouth and nose, wash your face and arms,
          wipe your head and wash your feet. This is the usual teaching sequence. In the Maliki school, the order of
          the obligatory limbs is sunnah. Rubbing the washed limbs and keeping the acts of wudu close together are
          part of the obligatory core.<Cite n={1} />
        </p>
        <h2>What does the Qur&apos;an specify?</h2>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;يَا أَيُّهَا الَّذِينَ آمَنُوا إِذَا قُمْتُمْ إِلَى الصَّلَاةِ فَاغْسِلُوا وُجُوهَكُمْ وَأَيْدِيَكُمْ
            إِلَى الْمَرَافِقِ وَامْسَحُوا بِرُءُوسِكُمْ وَأَرْجُلَكُمْ إِلَى الْكَعْبَيْنِ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;O you who believe, when you stand for prayer, wash your faces and your hands to the elbows, wipe your
          heads, and wash your feet to the ankles.&rdquo; (Qur&apos;an 5:6)<Cite n={2} />
        </p>
        <h2>What are the steps, in order?</h2>
        <ol>
          <li>
            <strong>Form the intention</strong> as you begin washing the face, or at the start of the preceding
            sunnah acts. Intention is obligatory in the Maliki school.
          </li>
          <li><strong>Wash both hands first.</strong> This preliminary wash is sunnah.</li>
          <li><strong>Rinse the mouth and nose.</strong> Both are sunnah in the Maliki school.</li>
          <li><strong>Wash the entire face.</strong> This is obligatory.<Cite n={3} /></li>
          <li><strong>Wash both arms, including the elbows.</strong> This is obligatory.</li>
          <li>
            <strong>Wipe the whole head once with wet hands.</strong> Covering the whole head is obligatory in the
            Maliki school. Returning your hands to the front and wiping the ears are sunnah.<Cite n={4} />
          </li>
          <li><strong>Wash both feet, including the ankles.</strong> This is obligatory.<Cite n={5} /></li>
        </ol>
        <p>
          One complete wash of each required limb is enough. A second and third wash are recommended. Rub the
          limbs you wash and do the steps in succession when you remember and are able to.<Cite n={1} />
        </p>
        <h2>What breaks wudu?</h2>
        <p>
          Urinating, passing stool or wind, fainting and intoxication all break wudu. In the Maliki school,
          heavy sleep breaks wudu and light sleep leaves it intact. Sitting up alone doesn&apos;t tell you
          whether sleep was heavy or light.<Cite n={6} /> Blood or pus from a wound doesn&apos;t itself break
          wudu.<Cite n={7} />
        </p>
        <h2>Can you wipe over socks?</h2>
        <p>
          The Maliki school allows wiping over qualifying leather footwear, including cloth socks covered
          with leather above and below, if you put them on in complete ritual purity.<Cite n={8} /> The school
          sets no fixed time limit for residents or travellers. You can continue until you remove the
          footwear or need ghusl, a full ritual wash.<Cite n={9} />
        </p>
        <h2>Do you need fresh wudu for every prayer?</h2>
        <p>
          You can pray several prayers with one valid wudu.<Cite n={10} /> Renewing it for a later prayer is
          recommended once you&apos;ve prayed with the earlier wudu.<Cite n={11} /> If you were sure you had
          wudu and genuinely doubt whether it broke, renew it. If the doubt keeps recurring and is intrusive,
          disregard it.<Cite n={12} />
        </p>
        <p>
          Read more: <Link href="/blog/adhan-and-iqamah">Adhan and iqamah: what&apos;s the difference?</Link>
        </p>
        <h2>What should you do next?</h2>
        <p>
          If your wudu has lapsed, renew it before you set out so you&apos;re ready to pray when you arrive.
          Check today&apos;s prayer times on <Link href="/mosques">your mosque&apos;s page</Link>, and if
          you&apos;re learning the rope, ask about wudu at the mosque itself: the ablution area is where
          it&apos;s taught best.
        </p>
      </>
    ),
    sources: [
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 135 (the obligations and recommended acts of wudu)", 21589, 133),
      turath("Ibn al-ʿArabi, Ahkam al-Qurʾan, vol. 2, p. 46 (Qurʾan 5:6)", 1464, 696),
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 138 (washing the face)", 21589, 136),
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 141 (wiping the head and ears)", 21589, 139),
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 142 (washing the feet)", 21589, 140),
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 114 (heavy and light sleep)", 21589, 112),
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 111 (bleeding)", 21589, 109),
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 161 (qualifying leather footwear)", 21589, 159),
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 162 (conditions and duration of wiping)", 21589, 160),
      turath("al-Qurtubi, al-Jamiʿ li-Ahkam al-Qurʾan, vol. 6, p. 81 (several prayers with one wudu)", 20855, 2178),
      turath("al-Mawwaq, al-Taj wa-l-Iklil, vol. 1, p. 440 (renewing after prayer and ʿIyad’s objection to renewing before an obligatory prayer)", 21611, 229),
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 116 (doubt about wudu)", 21589, 114),
    ],
  },
  {
    slug: "tahajjud-time",
    title: "What time is Tahajjud prayer?",
    description:
      "Tahajjud is voluntary night prayer after Isha and before Fajr. Learn why the last third is preferred and when to pray witr.",
    published: "2026-12-11",
    body: (
      <>
        <p>
          Tahajjud is voluntary night prayer after Isha and before true dawn. The last third of the night is
          the preferred time.<Cite n={1} /> Check when Fajr begins so you know how much time you have.
        </p>
        <h2>What does the hadith say?</h2>
        <p>
          Abu Huraira narrated this hadith from the Prophet Muhammad (peace be upon him):
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;يَنْزِلُ رَبُّنَا كُلَّ لَيْلَةٍ إِلَى سَمَاءِ الدُّنْيَا حَيْثُ يَبْقَى ثُلُثُ اللَّيْلِ الْأَخِيرُ،
            فَيَقُولُ: مَنْ يَدْعُونِي فَأَسْتَجِيبَ لَهُ، مَنْ يَسْأَلُنِي فَأُعْطِيَهُ، مَنْ يَسْتَغْفِرُنِي فَأَغْفِرَ
            لَهُ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;Our Lord تبارك وتعالى descends every night to the lowest heaven when the last third of the night
          remains, and says: Who calls on Me, that I may answer him? Who asks Me, that I may give him? Who seeks My
          forgiveness, that I may forgive him?&rdquo; (Sahih al-Bukhari 1145; Sahih Muslim 758)<Cite n={2} />
        </p>
        <p>
          One Maliki commentary understands the descent in this hadith as that of Allah&apos;s command and
          mercy.<Cite n={2} /> You can also pray earlier in the night, after Isha.
        </p>
        <h2>How do you work out the last third?</h2>
        <p>
          For a planning estimate, split the span from sunset to the following true dawn into thirds. Muslim
          Welfare House Sheffield listed Maghrib at 15:50 on December 11th, 2026 and Fajr at 06:02 the next
          morning. The span is 14 hours 12 minutes. Divide it by three to get 4 hours 44 minutes, then
          subtract that from 06:02. The last third in this example starts at 01:18. If there is a separate
          pre-dawn adhan, use the time for true dawn.<Cite n={3} />
        </p>
        <h2>How many rakʿahs is Tahajjud?</h2>
        <p>
          Tahajjud has no fixed maximum.<Cite n={1} /> If you&apos;re starting out, you can pray two rakʿahs.
          You can add more in pairs.<Cite n={2} />
        </p>
        <h2>What if you can&apos;t trust yourself to wake?</h2>
        <p>
          If you usually sleep through the night, pray witr before bed. If you expect to wake, you can leave
          it until later. If you prayed witr early and then wake up, you can pray more voluntary rakʿahs in
          pairs without repeating witr.<Cite n={2} />
        </p>
        <h2>Do you need adhan or iqamah for Tahajjud?</h2>
        <p>
          You can pray Tahajjud on your own without an adhan or iqamah.<Cite n={4} /><Cite n={5} />
        </p>
        <p>
          Read more: <Link href="/blog/what-is-tarawih">How are Tarawih prayers performed?</Link>
        </p>
        <p>
          If you&apos;ll be able to wake, give yourself time to pray before Fajr.
        </p>
        <h2>What should you do next?</h2>
        <p>
          Open <Link href="/mosques">your mosque&apos;s timetable</Link>, take today&apos;s Maghrib and
          tomorrow&apos;s true-dawn Fajr time, and do the division above for your city to work out when to set
          your alarm. If you expect to sleep through, you can pray witr before bed.
        </p>
      </>
    ),
    sources: [
      turath("al-Sawi, Hashiyat al-Sharh al-Saghir, vol. 1, p. 146 (preferred time and number of rakʿahs)", 150969, 145),
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 201 (night prayer, the last third and witr)", 21589, 199),
      turath("al-Nafrawi, al-Fawakih al-Dawani, vol. 1, p. 381 (sunset and dawn as the boundaries of the night)", 21589, 379),
      turath("Ibn al-Jallab, al-Tafriʿ, vol. 1, p. 60 (the calls to prayer)", 14590, 46),
      turath("Qadi ʿAbd al-Wahhab, al-Talqin, vol. 1, p. 41 (adhan for obligatory prayer)", 7262, 34),
    ],
  },
  {
    slug: "masjidly-vs-muslim-pro",
    title: "Masjidly vs Muslim Pro for mosque prayer times",
    description:
      "Muslim Pro usually calculates prayer start times. Masjidly shows the times your mosque publishes, including when the congregation prays.",
    published: "2026-12-12",
    body: (
      <>
        <p>
          On December 12th, 2026, the Isha start time on Muslim Pro&apos;s Sheffield page was more than two
          hours before the group prayed at Muslim Welfare House. Muslim Pro usually
          calculates when prayer starts based on where you are. In Masjidly, you can see the mosque&apos;s
          own adhan, or call to prayer, next to its jamaat, when the group prays. That&apos;s the time
          you need if you&apos;re meeting someone at the mosque.
        </p>
        <p>
          We started Masjidly in Sheffield and we&apos;re adding mosque timetables in more countries as we
          get their published schedules. You can <Link href="/mosques">look up your mosque</Link> by name
          or city and check which dates it has published.
        </p>
        <h2>Why might Muslim Pro give you a different time?</h2>
        <p>
          Muslim Pro can work out a start time wherever you are. Its calculation settings can change the
          result. Fajr, for instance, can move if you pick a different point before sunrise to mark dawn.
          In Masjidly, you pick the mosque and date. You get the time the mosque follows without having to
          work out which settings it uses or adjust each prayer time yourself.
        </p>
        <p>
          Muslim Pro gives some city times a <a href="https://support.muslimpro.com/help/en/articles/verified-prayer-times-in-muslim-pro">Verified</a>{" "}
          badge. It says those times are checked with local mosques or religious authorities. Masjidly shows
          the timetable for the individual mosque, so you can see when its group prays even when several
          mosques in the city use the same start time.
        </p>
        <h2>What happened when we checked Sheffield?</h2>
        <p>
          We looked at <a href="https://app.muslimpro.com/prayer-times/united-kingdom/prayer-times-sheffield/2638077">Muslim Pro&apos;s Sheffield page</a>{" "}
          and the <Link href="/mosques/muslim-welfare-house">Muslim Welfare House Sheffield timetable</Link> for
          December 12th, 2026. We used the public city page, so the times below are the ones we saw there. They
          can differ from what you see with your own settings.
        </p>
        <p>
          The city page gave 17:25 for Isha. The mosque put its adhan at 17:57, which was 32 minutes later.
          Then there was another wait before the group prayed at 19:30. If you&apos;d turned up at 17:25, you
          would have been 2 hours and 5 minutes early for jamaat (19:30 minus 17:25).
        </p>
        <p>
          The gap went the other way for Asr. The city page gave 14:03, 31 minutes after the mosque&apos;s
          13:32 adhan. For Fajr, the city page gave 06:10 and the mosque listed 06:02, with jamaat at 07:00.
          A fixed adjustment would have moved some of those times further away from the mosque&apos;s timetable.
        </p>
        <p>
          How long you wait after the call can also vary by mosque. On that same Saturday,{" "}
          <Link href="/mosques/east-london-mosque">East London Mosque</Link> listed Fajr at 06:12 and jamaat
          at 06:32. That was a 20-minute gap. At Muslim Welfare House, it was 58 minutes.
        </p>
        <h2>Where can you look up the time the mosque prays?</h2>
        <p>
          Muslim Pro&apos;s map can help you find a mosque. Masjidly gives you the mosque&apos;s address
          and lets you check its adhan and jamaat on the same page. On December 12th, 2026, we looked for
          individual mosque jamaat schedules in Muslim Pro&apos;s <a href="https://apps.apple.com/gb/app/id388389451">UK App Store listing</a>{" "}
          and its help pages on verified times and{" "}
          <a href="https://support.muslimpro.com/help/en/articles/manual-adjustment-of-prayer-times-for-more-accurate-times-using-advanced-settings">manual adjustments</a>.
          We didn&apos;t find one in those sources. If you&apos;ve found a schedule we missed,{" "}
          <Link href="/contact">send it to us</Link>.
        </p>
        <p>
          When you open Muslim Welfare House in Masjidly, the two times are on the same row. Look at the
          Iqamah column in the screenshot if you&apos;re working out when to leave. We compare the entries
          against the mosque&apos;s published schedule when we add or update it. If the mosque posts a
          last-minute change, follow its announcement. Here&apos;s{" "}
          <Link href="/about">how we check timetables and handle corrections</Link>.
        </p>
        <TimetableScreenshot />
        <ComparisonTable competitor="Muslim Pro" rows={[
          ["Start times", "Usually calculated from your location, with verified times in some cities", "Published by the mosque you follow"],
          ["Group prayer", "We didn’t find individual mosque schedules in the sources above", "Jamaat beside the adhan on the same row"],
          ["Cost", "Free with ads, or paid Premium", "Free without ads or an account"],
        ]} />
        <h2>What do you get with Masjidly for free?</h2>
        <p>
          Masjidly gives you the full month on the web and reminders in the app, free without ads or an
          account. Muslim Pro&apos;s free app has ads and its Premium plan removes them. The{" "}
          <a href="https://apps.apple.com/gb/app/id388389451">UK App Store listing</a> showed several legacy
          subscriptions when we checked on December 13th, 2026.
        </p>
        <p>
          If you&apos;re going to pray with the group, start with your mosque&apos;s page in Masjidly.
          Save it for next time or send the link to the friend you&apos;re meeting.
        </p>
        <p>
          Read more: <Link href="/blog/adhan-and-iqamah">What is the difference between adhan and iqamah?</Link>
        </p>
        <ComparisonActions />
      </>
    ),
    sources: [
      {
        label: "Muslim Pro UK App Store listing, pricing checked December 13th, 2026",
        href: "https://apps.apple.com/gb/app/id388389451",
      },
      {
        label: "Muslim Pro prayer times for Sheffield on December 12th, 2026",
        href: "https://app.muslimpro.com/prayer-times/united-kingdom/prayer-times-sheffield/2638077",
      },
      {
        label: "Muslim Pro help page on verified city prayer times",
        href: "https://support.muslimpro.com/help/en/articles/verified-prayer-times-in-muslim-pro",
      },
      {
        label: "Muslim Pro help page on how to change prayer times",
        href: "https://support.muslimpro.com/help/en/articles/manual-adjustment-of-prayer-times-for-more-accurate-times-using-advanced-settings",
      },
      {
        label: "Muslim Welfare House Sheffield timetable for December 2026",
        href: "/mosques/muslim-welfare-house",
      },
      {
        label: "IslamicFinder lists the rules apps use for Fajr and Isha",
        href: "https://www.islamicfinder.org/prayer-times/",
      },
      eastLondonSource,
      {
        label: "How Masjidly shows prayer times",
        href: "https://masjidly.com/about",
      },
    ],
  },
  {
    slug: "masjidly-vs-pillars",
    title: "Masjidly vs Pillars for mosque prayer times",
    description:
      "Both apps show mosque timetables. Masjidly makes it easy to check the full month on the web, iPhone or Android and share it with someone who's going with you.",
    published: "2026-12-12",
    body: (
      <>
        <p>
          Pillars and Masjidly can both show the time a mosque prays together, known as jamaat or iqamah.
          The first thing to check is whether they have the timetable for the mosque you go to.
          On December 12th, 2026, we could open the Muslim Welfare House Sheffield timetable in Masjidly.
          Pillars&apos; Sheffield page showed a start time for the city and listed several other mosques.
        </p>
        <p>
          If you&apos;re making plans for next week,{" "}
          <Link href="/mosques">look up your mosque in Masjidly</Link>. You can open the full month in your
          browser and send the page to whoever&apos;s coming. The iPhone and Android apps also show the
          mosque&apos;s adhan, or call to prayer, beside its jamaat.
        </p>
        <h2>Which timetable are you looking at in Pillars?</h2>
        <p>
          Pillars can work out start times from your location. Its UK city timetable uses the Moonsighting
          Committee method. A mosque can use a different method, so the start times can differ. In Masjidly,
          you open the mosque&apos;s own schedule, with the start and the jamaat on the same row. There&apos;s
          no method to set to match that mosque.
        </p>
        <p>
          Pillars can also show the published timetable for a mosque that takes part. Its{" "}
          <a href="https://thepillarsapp.com/mosque-prayer-times">mosque feature page</a> described that
          as an iPhone beta on December 13th, 2026. In Masjidly, you can check a listed mosque&apos;s timetable
          in your browser too. That&apos;s useful when someone sends you a link and you just need the time.
        </p>
        <h2>What if your mosque is missing from the list?</h2>
        <p>
          On December 12th, 2026, the <a href="https://thepillarsapp.com/prayer-times/uk/sheffield/">Pillars Sheffield page</a>{" "}
          listed seven local mosques. Muslim Welfare House Sheffield was outside that list when we checked.
          The public page still gave a start time for Isha in the city, 17:24. That tells you when you can
          pray using the city timetable.
        </p>
        <p>
          For the same evening, <Link href="/mosques/muslim-welfare-house">Muslim Welfare House</Link> put
          Isha adhan at 17:57 and jamaat at 19:30. The wait from the Pillars city time to the group prayer was
          2 hours and 6 minutes (19:30 minus 17:24). In the morning, the city page had Fajr at 06:30. The
          mosque had adhan at 06:02 and jamaat at 07:00. The first two times were 28 minutes apart.
        </p>
        <p>
          That was a check of the public Sheffield page on one day. The page can show both times for
          participating mosques, and the{" "}
          <a href="https://thepillarsapp.com/prayer-times/uk/sheffield/">current list</a> can change. For Muslim
          Welfare House that Saturday, Masjidly had the two times together, so you could see when the
          group would pray.
        </p>
        <p>
          It&apos;s also worth checking the mosque itself when you go somewhere new. Over in London on
          December 12th, <Link href="/mosques/east-london-mosque">East London Mosque</Link> listed Fajr at
          06:12 and jamaat at 06:32, just 20 minutes later. That morning at Muslim Welfare House, the gap
          was 58 minutes.
        </p>
        <h2>What do you see in Masjidly?</h2>
        <p>
          Open a mosque and pick the day you plan to go. The Adhan and Iqamah columns give you the two times
          on one row. On the web you can open the full month, which comes in handy if you&apos;re making
          plans for the following week. We check the mosque&apos;s schedule when we add or revise a timetable.
          If the mosque announces a change, its announcement is the one to follow. See{" "}
          <Link href="/about">how we check and correct timetables</Link>.
        </p>
        <TimetableScreenshot />
        <ComparisonTable competitor="Pillars" rows={[
          ["Local prayer starts", "Calculated for your location or shown for a participating mosque", "Published by the mosque you follow"],
          ["Group prayer", "Shown for participating mosques in the iPhone beta", "Daily jamaat and Friday times on the web, iPhone and Android where published"],
          ["Cost", "Free without ads, with optional Premium", "Free without ads or an account"],
        ]} />
        <h2>Is Masjidly worth trying if you already use Pillars?</h2>
        <p>
          Yes, if you want to look up the full month, compare two mosques in town, or share a link that
          opens in a browser. Pillars has a free app and an optional Premium plan. Its{" "}
          <a href="https://apps.apple.com/gb/app/id1559086853">UK App Store listing</a> on December 13th, 2026
          showed Premium at £9.99 a month, with annual plans from £39.99. Masjidly&apos;s mosque timetables,{" "}
          <Link href="/compare">mosque comparison</Link> and mobile reminders are free.
        </p>
        <p>
          Start with the mosque you&apos;re visiting next. Open it on the web and check the date you need.
          Get the app if you want to keep its timetable on your phone.
        </p>
        <p>
          Read more: <Link href="/blog/adhan-and-iqamah">What is the difference between adhan and iqamah?</Link>
        </p>
        <ComparisonActions />
      </>
    ),
    sources: [
      {
        label: "Pillars Sheffield city timetable and mosque listings for December 2026",
        href: "https://thepillarsapp.com/prayer-times/uk/sheffield/",
      },
      {
        label: "Pillars map of mosques that share their times",
        href: "https://thepillarsapp.com/mosque-prayer-times",
      },
      {
        label: "Pillars help page on prayer settings and paid plans",
        href: "https://thepillarsapp.com/faqs",
      },
      {
        label: "Pillars UK App Store prices, checked December 13th, 2026",
        href: "https://apps.apple.com/gb/app/id1559086853",
      },
      eastLondonSource,
      {
        label: "Muslim Welfare House Sheffield timetable for December 2026",
        href: "/mosques/muslim-welfare-house",
      },
      {
        label: "How Masjidly shows prayer times",
        href: "https://masjidly.com/about",
      },
    ],
  },
  {
    slug: "masjidly-vs-athan",
    title: "Masjidly vs Athan for mosque prayer times",
    description:
      "Athan calculates prayer start times for your location. Masjidly shows your mosque's published daily and Friday prayer times so you know when to arrive.",
    published: "2026-12-12",
    body: (
      <>
        <p>
          Athan can remind you when Dhuhr, the midday prayer, starts. If you&apos;re meeting someone for
          Friday prayer, the time to share is the Jumu&apos;ah time your mosque has published. You&apos;ll
          find that on its timetable in Masjidly if the mosque is listed. At Muslim Welfare House Sheffield
          on December 11th, 2026, the group prayed 46 minutes after Dhuhr began.
        </p>
        <p>
          There may be another time to check if you want to hear the khutbah, or sermon.{" "}
          <Link href="/mosques">Find your mosque in Masjidly</Link> and open its Friday timetable.
          If the mosque gives a separate time for the sermon, use that to plan when to arrive.
        </p>
        <h2>Which time do you need on a Friday?</h2>
        <p>
          Take Muslim Welfare House Sheffield on Friday, December 11th, 2026. Its{" "}
          <Link href="/mosques/muslim-welfare-house">December timetable</Link> gave 11:59 for Dhuhr and
          12:45 for Friday jamaat. Jamaat, also called iqamah, is when the group prays. The group prayer
          was 46 minutes after the first time on the timetable (12:45 minus 11:59).
        </p>
        <p>
          If you want to hear the sermon, plan to arrive before the prayer time. Ask the mosque for the sermon
          time if it&apos;s missing from the schedule. <a href="https://www.eastlondonmosque.org.uk/prayer-times">East London Mosque</a>,
          for example, showed Friday prayer at 13:00 that day. Its timetable page says the khutbah starts about
          half an hour before the prayer. Check what the mosque you&apos;re going to says about its own schedule.
        </p>
        <h2>What does an alert in Athan tell you?</h2>
        <p>
          Athan bases its alert on the start time it works out for your location and settings. Masjidly can
          remind you before the adhan or the jamaat using the mosque&apos;s timetable. Pick the jamaat
          reminder if you want time to get to the mosque for the group prayer.
        </p>
        <p>
          A mosque&apos;s timetable adds the time its group actually prays. In Sheffield the next day, Saturday,
          December 12th, Muslim Welfare House listed adhan at 17:57 for Isha and jamaat at 19:30. Adhan is
          the call to prayer. An alert that happened to match that adhan would still have come 1 hour and
          33 minutes before the group prayed.
        </p>
        <p>
          We checked <a href="https://www.islamicfinder.org/athan/">IslamicFinder&apos;s Athan page</a> and
          the <a href="https://apps.apple.com/gb/app/id505858403">UK App Store listing</a> on December 12th,
          2026. We didn&apos;t find individual mosque jamaat times in those sources. In Masjidly, you can
          look up that time for each mosque that publishes it.
        </p>
        <h2>Where should you look when you&apos;re going to the mosque?</h2>
        <p>
          In Masjidly, open the mosque and pick the day. The daily prayer row shows the start time beside the
          time the congregation prays. Look for the mosque&apos;s Friday entry if you&apos;re going to
          Jumu&apos;ah. If you have a choice of places, you can{" "}
          <Link href="/compare">compare mosques in the same city</Link>.
        </p>
        <p>
          Masjidly uses the times the mosque publishes. We check the source when we add or revise a timetable,
          and review reports when readers send them. If you&apos;re going to a mosque for Friday prayer, check
          its own announcements for last-minute changes. More on{" "}
          <Link href="/about">how we maintain mosque timetables</Link>.
        </p>
        <TimetableScreenshot />
        <ComparisonTable competitor="Athan" rows={[
          ["Prayer reminders", "Calculated start times for your location and settings", "Reminders before the mosque’s adhan or jamaat"],
          ["Going to a mosque", "We didn’t find mosque-by-mosque jamaat schedules in the sources above", "Daily and Friday times when the mosque publishes them"],
          ["Cost", "Free with ads, or paid Premium and remove-ads options", "Free without ads or an account"],
        ]} />
        <h2>Do you need to pay to check mosque times?</h2>
        <p>
          Masjidly includes mosque times and reminders for free and without ads. Athan&apos;s free app has ads.
          Its <a href="https://apps.apple.com/gb/app/id505858403">UK App Store listing</a>{" "}
          showed Premium at £2.99 a month or £17.99 a year and a £3.99 option to remove ads when we checked
          on December 13th, 2026.
        </p>
        <p>
          If you&apos;re meeting someone for Friday prayer, send them the mosque page from Masjidly. They can
          open it without an account or an app. Check what the mosque has announced if you need the sermon time.
        </p>
        <p>
          Read more: <Link href="/blog/jummah-prayer-time">What time is Jumu&apos;ah prayer?</Link>
        </p>
        <ComparisonActions />
      </>
    ),
    sources: [
      {
        label: "IslamicFinder prayer times and how it works them out, checked December 12th, 2026",
        href: "https://www.islamicfinder.org/prayer-times/",
      },
      {
        label: "Athan app page on IslamicFinder",
        href: "https://www.islamicfinder.org/athan/",
      },
      {
        label: "Athan UK App Store listing, pricing checked December 13th, 2026",
        href: "https://apps.apple.com/gb/app/id505858403",
      },
      eastLondonSource,
      {
        label: "Muslim Welfare House Sheffield timetable for December 2026, including Friday jamaat",
        href: "/mosques/muslim-welfare-house",
      },
      {
        label: "How Masjidly shows prayer times",
        href: "https://masjidly.com/about",
      },
    ],
  },
  {
    slug: "masjidly-vs-muslim-helper",
    title: "Masjidly vs Muslim Helper for mosque prayer times",
    description:
      "Muslim Helper Pro can help you find nearby mosques. Masjidly puts a listed mosque's address and the times it publishes on the same page.",
    published: "2026-12-12",
    body: (
      <>
        <p>
          If you&apos;re trying to catch the group prayer at a mosque you haven&apos;t visited, you need
          its address and the time the group prays. Muslim Helper Pro can show nearby mosques and calculate
          local prayer start times. Masjidly puts a listed mosque&apos;s address and its published jamaat
          on the same page, so you can see if you have time to get there.
        </p>
        <p>
          We used the <a href="https://apps.apple.com/gb/app/id6759055840">UK iPhone listing for Muslim Helper Pro</a>{" "}
          for this comparison. You can <Link href="/mosques">look up a mosque in Masjidly</Link> by name
          or city, then check the date you&apos;re planning to go.
        </p>
        <h2>Can you go by the time in your prayer alert?</h2>
        <p>
          Muslim Helper Pro can work out the start of prayer from your phone&apos;s location and the method
          you pick. In Masjidly, the reminder follows the timetable of the mosque you choose. You can set
          it for before the time the group prays to give yourself a chance to get there.
        </p>
        <p>
          Once you pick a mosque, look for its jamaat time. That&apos;s also called iqamah, and it tells you
          when people will pray together. The time for adhan, the call to prayer, usually appears beside it on
          the mosque&apos;s timetable. On December 12th, 2026, we looked for mosque-by-mosque schedules on
          the <a href="https://www.muslimhelper.pro/">Muslim Helper Pro site</a> and in its UK App Store
          listing. We didn&apos;t find a daily or Friday jamaat list in either source. Masjidly shows these
          times on the mosque&apos;s own page when it publishes them.
        </p>
        <h2>How much difference can the two times make?</h2>
        <p>
          On December 12th, 2026, <Link href="/mosques/muslim-welfare-house">Muslim Welfare House Sheffield</Link>{" "}
          put the Isha adhan at 17:57 and jamaat at 19:30. If your alert matched the adhan and you left right
          away, there would still be 1 hour and 33 minutes until the group prayer (19:30 minus 17:57).
          We didn&apos;t find a time from Muslim Helper Pro for that mosque and date. Both figures are
          from the mosque&apos;s timetable.
        </p>
        <p>
          In the morning, that mosque put Fajr adhan at 06:02 and jamaat at 07:00, 58 minutes later. On the
          same day, <Link href="/mosques/east-london-mosque">East London Mosque</Link> listed 06:12 and 06:32
          for Fajr, a gap of 20 minutes. With either mosque, the time you need for praying with the group is
          the mosque&apos;s jamaat time. For Friday, look for the Jumu&apos;ah entry, which is the Friday
          congregational prayer. Muslim Welfare House listed it at 12:45 on December 11th, 2026.
        </p>
        <h2>What does it look like to check in Masjidly?</h2>
        <p>
          Open your mosque and look across the row for the prayer you&apos;re going to. On the screenshot,
          the Iqamah column is on the right. We check the published timetable when we add or revise the
          schedule. If something looks off, you can{" "}
          <Link href="/about">see how we check updates and send us a correction</Link>.
        </p>
        <TimetableScreenshot />
        <p>
          If you check the time often, you can put a Masjidly widget on your Home Screen on iPhone or Android.
          Here&apos;s what that looks like on iPhone. On iPhone there&apos;s also{" "}
          <Link href="/#prayer-focus">Prayer Focus</Link>, which can pause the apps you pick around prayer time.
        </p>
        <WidgetScreenshot />
        <ComparisonTable competitor="Muslim Helper Pro" rows={[
          ["Local prayer starts", "Calculated from location and settings", "Published by the mosque you follow"],
          ["Going to a mosque", "Nearby mosque map. We didn’t find jamaat schedules in the sources above", "The mosque address and published group prayer times on one page"],
          ["Cost", "Free with ads on iPhone, or paid Premium", "Free without ads or an account"],
        ]} />
        <h2>Why put Masjidly on your phone?</h2>
        <p>
          Muslim Helper Pro has ads in its free iPhone app. The{" "}
          <a href="https://apps.apple.com/gb/app/id6759055840">UK App Store listing</a> showed Premium at
          £4.99 a month or £29.99 a year when we checked on December 13th, 2026. Masjidly&apos;s widgets
          and reminders are free without ads. If your mosque is listed, you can put its next prayer time
          on your Home Screen or get a reminder before jamaat.
        </p>
        <p>
          Start on the web and check that Masjidly has the dates you need. If you find yourself opening
          the same timetable every day, add the mosque to the app for the reminders and Home Screen widget.
        </p>
        <p>
          Read more: <Link href="/blog/adhan-and-iqamah">What is the difference between adhan and iqamah?</Link>
        </p>
        <ComparisonActions />
      </>
    ),
    sources: [
      {
        label: "Muslim Helper Pro site and its prayer alerts",
        href: "https://www.muslimhelper.pro/",
      },
      {
        label: "Muslim Helper Pro UK iPhone listing, pricing checked December 13th, 2026",
        href: "https://apps.apple.com/gb/app/id6759055840",
      },
      eastLondonSource,
      {
        label: "Muslim Welfare House Sheffield timetable for December 2026, including Friday jamaat",
        href: "/mosques/muslim-welfare-house",
      },
      {
        label: "Masjidly for iPhone, including widget and Prayer Focus release notes",
        href: "https://apps.apple.com/gb/app/masjidly-masjid-prayer-times/id6767841833?platform=ipad",
      },
      {
        label: "Masjidly for Android, including Home Screen widgets",
        href: "https://play.google.com/store/apps/details?id=com.mikhailspeaks.masjidly",
      },
    ],
  },
];
