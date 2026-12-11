import Link from "next/link";
import type { Article } from "./types";

/*
 * Every religious claim here was checked against the page it cites. Qur'an verses
 * link to quran.com; Arabic sources link to the exact page on Turath, with the
 * printed volume and page given in each label. Hadith numbers follow the standard
 * numbering; the linked Bukhari edition prints its own numbers. Translations are our own.
 */
const turath = (label: string, book: number, page: number) => ({
  label,
  href: `https://app.turath.io/book/${book}?page=${page}`,
});
const bukhari = (number: number, page: number) => turath(`Sahih al-Bukhari ${number}`, 735, page);
const muslim = (number: number, page: number) => turath(`Sahih Muslim ${number}`, 1727, page);
const abuDawud = (number: number, page: number) => turath(`Sunan Abi Dawud ${number}`, 1726, page);
const tirmidhi = (number: number, page: number) => turath(`Sunan al-Tirmidhi ${number}`, 7895, page);
const quran = (reference: string) => ({
  label: `Qur'an ${reference} (Saheeh International)`,
  href: `https://quran.com/${reference.replace(":", "/")}`,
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
          intention. We&apos;ll use one real Sheffield timetable, Muslim Welfare House Sheffield, for December 2026
          and for Ramadan 2026, so you can see how the numbers work in practice.
        </p>
        <h2>How do we know when Ramadan begins?</h2>
        <p>
          Imam al-Bukhari reported in his Sahih, on the authority of Abu Huraira, that the Prophet Muhammad (peace be
          upon him) said:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;صُومُوا لِرُؤْيَتِهِ وَأَفْطِرُوا لِرُؤْيَتِهِ، فَإِنْ غُبِّيَ عَلَيْكُمْ فَأَكْمِلُوا عِدَّةَ شَعْبَانَ ثَلَاثِينَ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;Fast when you see it and break the fast when you see it. If it isn&apos;t clear to you, complete the
          count of Sha&apos;ban at thirty.&rdquo; (Sahih al-Bukhari 1909)
        </p>
        <p>
          That hadith is why your mosque&apos;s announcement matters more than any calendar prediction. A printed
          timetable can only estimate the crescent; the fast itself begins when the month is established. If you
          don&apos;t know where your mosque announces the start, find out now. See the{" "}
          <Link href="/ramadan">Ramadan hub</Link> for how the site handles the start of the month, and check your
          mosque&apos;s own <Link href="/mosques">timetable</Link> once it publishes its Ramadan dates.
        </p>
        <h2>What do you do about last Ramadan&apos;s missed days?</h2>
        <p>
          If you still owe fasts from last Ramadan, Sha&apos;ban is not the time to discover that. You make those days
          up one for one on other days, and you need enough spare days before the next Ramadan begins to fit them in
          without rushing. The practical question is how many you owe, and whether the days left are enough to cover
          them.
        </p>
        <p>
          Here&apos;s a worked example using Muslim Welfare House Sheffield&apos;s published timetable. Its Ramadan
          2026 file runs for thirty days, from February 18th, 2026 to March 19th, 2026. That Ramadan is now past; the
          next one is expected around February 8th, 2027. Suppose you missed five days last Ramadan: you still owe
          five makeup days. From February 10th to February
          17th, 2026 there are eight days before Ramadan Day 1 on February 18th. Five makeup days fit inside eight
          days with three days to spare: 8 minus 5 equals 3. If you&apos;d left it until February 16th, you&apos;d
          have had only two days, February 16th and February 17th, for five days of makeup, which doesn&apos;t work.
          So count your missed days in December or January, count the days left before Sha&apos;ban ends, and start
          while the numbers still favour you. If illness or travel is part of your situation, read{" "}
          <Link href="/blog/who-does-not-have-to-fast">who is excused from fasting</Link> before you plan.
        </p>
        <h2>Should you fast the day or two before Ramadan?</h2>
        <p>
          Imam Muslim reported in his Sahih, on the authority of Abu Huraira, that the Prophet Muhammad (peace be
          upon him) said:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;لَا تَقَدَّمُوا رَمَضَانَ بِصَوْمِ يَوْمٍ وَلَا يَوْمَيْنِ. إِلَّا رَجُلٌ كان يصوم صوما، فليصمه&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;Don&apos;t go ahead of Ramadan by fasting a day or two before it, unless it&apos;s a fast you keep
          regularly. If it&apos;s your regular fast, keep it.&rdquo; (Sahih Muslim 1082)
        </p>
        <p>
          So don&apos;t add an extra day or two of fasting just to feel ready. If you keep regular voluntary fasts,
          like Mondays and Thursdays, keep that routine. If you don&apos;t, don&apos;t start one in the last day or two.
        </p>
        <h2>How often do you need to intend the fast?</h2>
        <p>
          Imam al-Bukhari reported in his Sahih, on the authority of Umar ibn al-Khattab, that the Prophet Muhammad
          (peace be upon him) said:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;Actions are only by intentions, and every person shall have only that which he intended.&rdquo;
          (Sahih al-Bukhari 1)
        </p>
        <p>
          Scholars differ on how that intention works across a month of fasting, and al-Nawawi sets out the positions
          in al-Majmu&apos;. Al-Nawawi, in al-Majmu&apos;, vol. 6, p. 302, writes:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            مَذْهَبُنَا أَنَّ كُلَّ يَوْمٍ يَفْتَقِرُ إلَى نِيَّةٍ سَوَاءٌ نِيَّةُ صَوْمِ رَمَضَانَ وَالْقَضَاءِ وَالْكَفَّارَةِ وَالنَّذْرِ وَالتَّطَوُّعِ وَبِهِ قَالَ أَبُو حنيفة واسحق بن راهوايه وَدَاوُد وَابْنُ الْمُنْذِرِ وَالْجُمْهُورُ وَقَالَ مَالِكٌ إذَا نَوَى فِي أَوَّلِ لَيْلَةٍ مِنْ رَمَضَانَ صَوْمَ جَمِيعِهِ كَفَاهُ لِجَمِيعِهِ وَلَا يَحْتَاجُ إلَى النِّيَّةِ لكل يوم
          </p>
        </blockquote>
        <p>
          &ldquo;Our school&apos;s position is that each day needs an intention, whether it&apos;s a Ramadan fast, a
          makeup fast, an expiation fast, a vow fast or a voluntary fast. Abu Hanifa, Ishaq ibn Rahwayh, Dawud,
          Ibn al-Mundhir and the majority said the same. Malik said that if a person intends at the start of the
          first night of Ramadan to fast the whole month, that suffices for the whole month, and he doesn&apos;t need
          an intention for each day.&rdquo;
        </p>
        <p>
          Intend once at the start of the month on Malik&apos;s position, or each night with the majority al-Nawawi
          lists. Either way, don&apos;t turn a school difference into anxiety. Intend to fast, and mean it.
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
           You&apos;re ready when you know your mosque&apos;s start announcement, you&apos;ve counted any makeup days,
          you&apos;ve decided not to add extra fasts in the last day or two, and you&apos;ve settled your
          intention. You need a plan that fits the days you actually have, not a feeling of being perfect.
        </p>
        <p>Read more: <Link href="/blog/who-does-not-have-to-fast">Who does not have to fast in Ramadan?</Link></p>
        <blockquote>
          <p lang="ar" dir="rtl">
            مَحَلُّ النِّيَّةِ الْقَلْبُ وَلَا يُشْتَرَطُ نُطْقُ اللِّسَانِ
          </p>
        </blockquote>
        <p>
          &ldquo;The place of the intention is the heart, and pronouncing it with the tongue is not required.&rdquo;
          Al-Nawawi, al-Majmu&apos;, vol. 6, p. 289.
        </p>
        <p>
          These are small preparations, and they are all doable now, while there is still time to choose the days
          yourself.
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
      bukhari(1909, 3062),
      muslim(1082, 2450),
      bukhari(1, 13),
      turath("al-Nawawi, al-Majmu', vol. 6, p. 302", 2186, 3208),
      turath("al-Nawawi, al-Majmu', vol. 6, p. 289", 2186, 3195),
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
        <p>
          Allah تبارك وتعالى says in Surah al-Baqarah:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            يَـٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ كُتِبَ عَلَيْكُمُ ٱلصِّيَامُ كَمَا كُتِبَ عَلَى ٱلَّذِينَ مِن قَبْلِكُمْ لَعَلَّكُمْ تَتَّقُونَ
          </p>
        </blockquote>
        <p>
          &ldquo;O you who have believed, decreed upon you is fasting as it was decreed upon those before you that you may become righteous&rdquo; (Qur&apos;an 2:183)
        </p>
        <p>
          You can read the verse yourself on{" "}
          <a href="https://quran.com/2/183" target="_blank" rel="noopener noreferrer">quran.com</a>. The command is
          addressed to those who believe, and it links fasting to becoming righteous, meaning mindful and
          God-conscious in daily life. Fasting isn&apos;t presented as a health routine or a cultural custom. It&apos;s
          presented as worship with a purpose.
        </p>
        <h2>How does the Qur&apos;an describe the month?</h2>
        <p>
          Two verses later, the Qur&apos;an names the month in which the fast is kept:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            شَهْرُ رَمَضَانَ ٱلَّذِىٓ أُنزِلَ فِيهِ ٱلْقُرْءَانُ هُدًى لِّلنَّاسِ وَبَيِّنَـٰتٍ مِّنَ ٱلْهُدَىٰ وَٱلْفُرْقَانِ ۚ فَمَن شَهِدَ مِنكُمُ ٱلشَّهْرَ فَلْيَصُمْهُ ۖ وَمَن كَانَ مَرِيضًا أَوْ عَلَىٰ سَفَرٍ فَعِدَّةٌ مِّنْ أَيَّامٍ أُخَرَ ۗ يُرِيدُ ٱللَّهُ بِكُمُ ٱلْيُسْرَ وَلَا يُرِيدُ بِكُمُ ٱلْعُسْرَ وَلِتُكْمِلُوا۟ ٱلْعِدَّةَ وَلِتُكَبِّرُوا۟ ٱللَّهَ عَلَىٰ مَا هَدَىٰكُمْ وَلَعَلَّكُمْ تَشْكُرُونَ
          </p>
        </blockquote>
        <p>
          &ldquo;The month of Ramaḍān [is that] in which was revealed the Qur’ān, a guidance for the people and clear proofs of guidance and criterion. So whoever sights [the crescent of] the month, let him fast it; and whoever is ill or on a journey - then an equal number of other days. Allāh intends for you ease and does not intend for you hardship and [wants] for you to complete the period and to glorify Allāh for that [to] which He has guided you; and perhaps you will be grateful.&rdquo; (Qur&apos;an 2:185)
        </p>
        <p>
          Read it on <a href="https://quran.com/2/185" target="_blank" rel="noopener noreferrer">quran.com</a>. Three
          things stand out. First, Ramadan is the month in which the Qur&apos;an was revealed, so the fast is tied to
          revelation, not just to self-discipline. Second, whoever witnesses the month should fast it, with illness
          and travel covered by makeup days. Third, Allah تبارك وتعالى states the intent plainly: ease, not hardship,
          and completion of the count. If you want the practical side of illness and travel, that&apos;s covered in{" "}
          <Link href="/blog/who-does-not-have-to-fast">who is excused from fasting</Link>. If you want to know where
          fasting sits in the wider faith, read on.
        </p>
        <h2>How did the Prophet Muhammad (peace be upon him) describe fasting?</h2>
        <p>
          Imam al-Bukhari reported in his Sahih, on the authority of Ibn Umar, that the Prophet Muhammad (peace be
          upon him) said:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;بُنِيَ الْإِسْلَامُ عَلَى خَمْسٍ: شَهَادَةِ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَنَّ مُحَمَّدًا رَسُولُ اللَّهِ، وَإِقَامِ الصَّلَاةِ، وَإِيتَاءِ الزَّكَاةِ، وَالْحَجِّ، وَصَوْمِ رَمَضَانَ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;Islam is built upon five: the testimony that there is no god but Allah and that Muhammad
          is the Messenger of Allah, establishing prayer, giving zakat, Hajj, and fasting Ramadan.&rdquo;
          (Sahih al-Bukhari 8)
        </p>
        <p>
          Fasting isn&apos;t treated as an optional extra, because the Prophet Muhammad (peace be upon him) counted it
          among the five foundations. You don&apos;t build on four pillars and call the house finished.
        </p>
        <h2>What does fasting in Ramadan promise?</h2>
        <p>
          Imam al-Bukhari reported in his Sahih, on the authority of Abu Huraira, that the Prophet Muhammad (peace be
          upon him) said:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;مَنْ صَامَ رَمَضَانَ إِيمَانًا وَاحْتِسَابًا، غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;Whoever fasts Ramadan out of faith and seeking reward, his previous sins will be forgiven.&rdquo;
          (Sahih al-Bukhari 38)
        </p>
        <p>
          Notice the two conditions in that wording: faith, and seeking reward. The promise isn&apos;t attached to
          hunger alone, but to fasting as an act of belief, which matches the Qur&apos;an&apos;s stated purpose.
        </p>
        <h2>What exactly does the fast involve?</h2>
        <p>
          Ibn Kathir, commenting on the prescribed fast, glosses the fast as abstinence from food, drink and marital
          relations with a sincere intention for Allah تبارك وتعالى. In his Tafsir, vol. 1, p. 497, he writes:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            الإمساك عن الطعام والشراب والوقاع بنية خالصة لله
          </p>
        </blockquote>
        <p>
          &ldquo;Abstinence from food, drink and marital relations with a sincere intention for Allah.&rdquo;
        </p>
        <p>
          That gloss matters because it names three things, not one. Fasting isn&apos;t only about food. It&apos;s
          about food, drink and intimacy, all refrained from with intention. During the daylight hours of Ramadan,
          that&apos;s the discipline. At night, eating and drinking resume.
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
        <h2>Why fast, then, if the hours are demanding?</h2>
        <p>
          Because the sources don&apos;t present the fast as mere endurance. The Qur&apos;an gives it a purpose,
          righteousness. The Prophet Muhammad (peace be upon him) places it among the five foundations and attaches
          forgiveness to fasting with faith and hope of reward. Ibn Kathir&apos;s gloss ties abstinence to sincere
          intention. You refrain from food, drink and intimacy during the day, you intend it for Allah تبارك وتعالى,
          and you do it inside a month defined by revelation. That&apos;s why Muslims fast in Ramadan.
        </p>
        <p>Read more: <Link href="/blog/suhoor-and-iftar">What is suhoor and iftar?</Link></p>
        <blockquote>
          <p lang="ar" dir="rtl">
            لما فيه زكاة النفس وطهارتها وتنقيتها من الأخلاط الرديئة والأخلاق الرذيلة
          </p>
        </blockquote>
        <p>
          &ldquo;Because in it there is purification of the soul and its cleansing and refining from corrupt humours
          and base traits.&rdquo; Ibn Kathir, Tafsir al-Qur&apos;an al-Azim, vol. 1, p. 497.
        </p>
        <p>
          The fast is abstinence with a purpose attached, not a test of endurance for its own sake. Last Ramadan&apos;s
          hours at Muslim Welfare House Sheffield came to an average of about twelve hours and forty-eight minutes a
          day, and the month was still described by the Qur&apos;an in terms of ease.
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
      quran("2:183"),
      quran("2:185"),
      bukhari(8, 23),
      bukhari(38, 79),
      turath("Ibn Kathir, Tafsir al-Qur'an al-Azim, vol. 1, p. 497", 8473, 546),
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
          Suhoor is the meal before dawn. Iftar is the meal that breaks the fast at sunset. The sources treat both
          seriously: suhoor carries a blessing the Prophet Muhammad (peace be upon him) named explicitly, and iftar
          should be hastened, not delayed. Al-Nawawi explains the blessing, and one real Sheffield timetable shows the
          gap between Maghrib and Isha on a fasting day.
        </p>
        <h2>What is suhoor?</h2>
        <p>
          Imam al-Bukhari reported in his Sahih, on the authority of Anas ibn Malik, that the Prophet Muhammad
          (peace be upon him) said:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;تَسَحَّرُوا، فَإِنَّ فِي السَّحُورِ بَرَكَةً&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;Take suhoor, for in suhoor there is blessing.&rdquo; (Sahih al-Bukhari 1923)
        </p>
        <p>
          So suhoor is more than a snack if you happen to wake up. It&apos;s a meal the Prophet Muhammad (peace be upon him) encouraged believers to take, because of the blessing in it. Al-Nawawi records what that
          blessing consists of, and then states the ruling plainly. In al-Majmu&apos;, vol. 6, p. 360, he writes:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            وَسَبَبُ الْبَرَكَةِ فِيهِ تَقْوِيَتُهُ الصَّائِمَ عَلَى الصَّوْمِ وَتَنْشِيطُهُ لَهُ وَفَرَحُهُ بِهِ وَتَهْوِينُهُ عَلَيْهِ وَذَلِكَ سَبَبٌ لِكَثْرَةِ الصَّوْمِ (أَمَّا) حُكْمُ الْمَسْأَلَةِ فَاتَّفَقَ أَصْحَابُنَا وَغَيْرُهُمْ مِنْ الْعُلَمَاءِ عَلَى أَنَّ السَّحُورَ سُنَّةٌ وَأَنَّ تَأْخِيرَهُ أَفْضَلُ وَعَلَى أَنَّ تَعْجِيلَ الْفِطْرِ سُنَّةٌ بَعْدَ تَحَقُّقِ غُرُوبِ الشَّمْسِ
          </p>
        </blockquote>
        <p>
          &ldquo;The reason for the blessing in it is that it strengthens the fasting person for the fast, energises
          him for it, cheers him toward it and makes it easier for him. That is a reason for frequent fasting. As for
          the ruling of the matter, our companions and others besides them among the scholars agreed that suhoor is a
          sunnah and that delaying it is better, and that hastening iftar is a sunnah once sunset is certain.&rdquo;
        </p>
        <p>
          Even a light suhoor counts as taking it. The point is to eat something before Fajr, not to skip the meal
          entirely. And delaying suhoor toward Fajr is the practice the sources describe, as long as you finish before
          Fajr begins.
        </p>
        <h2>How late can you eat?</h2>
        <p>
          The limit is Fajr. That&apos;s the boundary between eating before the fast and eating during it. One narration shows how close suhoor was to dawn. Imam Muslim reported in his Sahih, on the authority of Anas, that Zayd ibn Thabit said they ate suhoor with the Prophet Muhammad (peace be upon him) and then stood for the prayer. Anas asked about the gap between the two:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;قُلْتُ: كَمْ كَانَ قَدْرُ مَا بَيْنَهُمَا؟ قَالَ: خَمْسِينَ آية&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;I said: How much time was between them? He said: Fifty verses.&rdquo; (Sahih Muslim 1097)
        </p>
        <p>
          You don&apos;t need to time fifty verses yourself. The practical point is that suhoor is eaten close to dawn,
          not at midnight. Check your mosque&apos;s Fajr time on the <Link href="/mosques">mosques page</Link> and
          work backwards from it.
        </p>
        <h2>What is iftar?</h2>
        <p>
          Iftar is breaking the fast at Maghrib. Imam Muslim reported in his Sahih, on the authority of Sahl ibn
          Sa&apos;d, that the Prophet (peace be upon him) said:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;لا يَزَالُ النَّاسُ بِخَيْرٍ مَا عَجَّلُوا الْفِطْرَ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;People will remain well so long as they hasten iftar.&rdquo; (Sahih Muslim 1098)
        </p>
        <p>
          Hastening iftar means breaking the fast promptly when Maghrib begins, rather than delaying for no reason.
          You don&apos;t need to wait for Isha, and you don&apos;t need a full meal before you&apos;ve technically
          broken the fast. Something small at Maghrib is enough to hasten it. The full meal can follow.
        </p>
        <h2>What should you break the fast with?</h2>
        <p>
          Imam Abu Dawud reported in his Sunan, on the authority of Anas ibn Malik, that Anas described how the
          Prophet Muhammad (peace be upon him) broke his fast:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;كَانَ رَسُولُ اللَّهِ ﷺ يُفْطِرُ عَلَى رُطَبَاتٍ قَبْلَ أَنْ يُصَلِّيَ، فَإِنْ لَمْ تَكُنْ رُطَبَاتٌ، فَعَلَى تَمَرَاتٍ، فَإِنْ لَمْ تَكُنْ حَسَا حَسَوَاتٍ مِنْ مَاءٍ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;The Messenger of Allah used to break his fast with fresh dates before praying. If there
          were no fresh dates, he&apos;d use dry dates. If there were no dry dates, he&apos;d take sips of water.&rdquo;
          (Sunan Abi Dawud 2356)
        </p>
        <p>
          That gives you a simple ladder. Fresh dates if you have them. Dry dates if you don&apos;t. Sips of water if
          you have neither. You don&apos;t need to hunt for a particular food to break the fast correctly. Water alone
          works when that&apos;s what you have. 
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
        <h2>So what should you actually do each day?</h2>
        <p>
          Eat suhoor before Fajr, as close to dawn as you comfortably can, so you have strength for the day. Break
          the fast promptly at Maghrib, with dates, water, or whatever simple food you have. Then eat properly
          before Isha if you&apos;re praying at the mosque. That&apos;s the whole rhythm, and it&apos;s exactly what
          the sources describe: suhoor for blessing and strength, hastened iftar, and a simple ladder for breaking
          the fast.
        </p>
        <p>Read more: <Link href="/blog/what-is-tarawih">How are Tarawih prayers performed?</Link></p>
        <blockquote>
          <p lang="ar" dir="rtl">
            يَحْصُلُ السَّحُورُ بِكَثِيرِ الْمَأْكُولِ وَقَلِيلِهِ وَيَحْصُلُ بِالْمَاءِ أَيْضًا
          </p>
        </blockquote>
        <p>
          &ldquo;Suhoor is attained with much food and with little of it, and it is also attained with water.&rdquo;
          Al-Nawawi, al-Majmu&apos;, vol. 6, p. 360.
        </p>
        <p>
          A glass of water before dawn counts. The alarm and the timing do the work, not the size of the meal.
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
      bukhari(1923, 3084),
      turath("al-Nawawi, al-Majmu', vol. 6, p. 360", 2186, 3266),
      muslim(1097, 2483),
      muslim(1098, 2485),
      abuDawud(2356, 3157),
    ],
  },
  {
    slug: "who-does-not-have-to-fast",
    title: "Who does not have to fast in Ramadan?",
    description: "Illness, travel, pregnancy, nursing, age, and what each situation actually requires.",
    published: "2026-12-11",
    ramadan: true,
    body: (
      <>
        <p>
          Not everyone fasts every day of Ramadan. The sick and the traveller make up missed days later. The pregnant
          and nursing woman, the elderly person who cannot manage the fast, and the child before puberty are treated
          differently.
        </p>
        <h2>What does the Qur&apos;an say about being excused?</h2>
        <p>
          The passage after the command to fast reads:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            أَيَّامًا مَّعْدُودَٰتٍ ۚ فَمَن كَانَ مِنكُم مَّرِيضًا أَوْ عَلَىٰ سَفَرٍ فَعِدَّةٌ مِّنْ أَيَّامٍ أُخَرَ ۚ وَعَلَى ٱلَّذِينَ يُطِيقُونَهُۥ فِدْيَةٌ طَعَامُ مِسْكِينٍ ۖ فَمَن تَطَوَّعَ خَيْرًا فَهُوَ خَيْرٌ لَّهُۥ ۚ وَأَن تَصُومُوا۟ خَيْرٌ لَّكُمْ ۖ إِن كُنتُمْ تَعْلَمُونَ
          </p>
        </blockquote>
        <p>
          &ldquo;[Fasting for] a limited number of days. So whoever among you is ill or on a journey [during them] - then an equal number of other days [are to be made up]. And upon those who are able [to fast, but with hardship] - a ransom [as substitute] of feeding a poor person [each day]. And whoever volunteers good [i.e., excess] - it is better for him. But to fast is best for you, if you only knew.&rdquo; (Qur&apos;an 2:184)
        </p>
        <p>
          Read it on <a href="https://quran.com/2/184" target="_blank" rel="noopener noreferrer">quran.com</a>. The
          verse contains two distinct provisions: makeup days for illness and travel, and a feeding ransom for those
          who fast only with hardship. Different cases, different remedies.
        </p>
        <h2>Who makes up the days later?</h2>
        <p>
          The sick person and the traveller. Ibn Kathir, in his Tafsir, vol. 1, p. 503, writes:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            إنما رخَّصَ لكم في الفطر في حال المرض وفي السفر، مع تحتمه في حق المقيم الصحيح، تيسيرًا عليكم ورحمة بكم
          </p>
        </blockquote>
        <p>
          &ldquo;He only permitted you to break the fast in illness and travel, while it remains obligatory
          for the resident who is healthy, as a facilitation for you and mercy toward you.&rdquo;
        </p>
        <p>
          If you&apos;re ill or travelling, you make the days up afterwards, day for day, before the next Ramadan.
          No feeding option replaces missed days someone can still fast later.
        </p>
        <h2>What about pregnancy and nursing?</h2>
        <p>
          Here scholars differ, and Ibn Kathir names the disagreement. In his Tafsir, vol. 1, p. 501, on the pregnant
          and nursing woman who fears for herself or her child, he writes:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            الحامل والمرضع، إذا خافتا على أنفسهما أو ولديهما، ففيهما خلاف كثير بين العلماء، فمنهم من قال: يفطران ويفديان ويقضيان. وقيل: يفديان فقط، ولا قضاء. وقيل: يجب القضاء بلا فدية. وقيل: يفطران، ولا فدية ولا قضاء
          </p>
        </blockquote>
        <p>
          &ldquo;The pregnant woman and the nursing woman, if they fear for themselves or their children, there is
          much disagreement among the scholars about them. Some said they break the fast, feed a poor person, and make
          up the fasts. It was said they feed a poor person only, with no makeup. It was said makeup alone is required,
          with no feeding. And it was said they break the fast with neither feeding nor makeup.&rdquo;
        </p>
        <p>
          Al-Nawawi records his own school&apos;s position on the same case, and extends it to fear for herself or for
          both herself and her child. In al-Majmu&apos;, vol. 6, p. 267, he writes:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            الْحَامِلُ وَالْمُرْضِعُ إنْ خَافَتَا مِنْ الصَّوْمِ عَلَى أَنْفُسِهِمَا أَفْطَرَتَا وَقَضَتَا وَلَا فِدْيَةَ عَلَيْهِمَا كَالْمَرِيضِ وَهَذَا كُلُّهُ لَا خِلَافَ فِيهِ وَإِنْ خَافَتَا عَلَى أَنْفُسِهِمَا وَوَلَدَيْهِمَا فَكَذَلِكَ بِلَا خِلَافٍ صَرَّحَ بِهِ الدَّارِمِيُّ وَالسَّرَخْسِيُّ وَغَيْرُهُمَا وَإِنْ خَافَتَا عَلَى وَلَدَيْهِمَا لَا عَلَى أَنْفُسِهِمَا أَفْطَرَتَا وَقَضَتَا بِلَا خِلَافٍ وَفِي الْفِدْيَةِ هَذِهِ الْأَقْوَالُ الَّتِي ذَكَرَهَا الْمُصَنِّفُ (أَصَحُّهَا) بِاتِّفَاقِ الْأَصْحَابِ وُجُوبُهَا
          </p>
        </blockquote>
        <p>
          &ldquo;The pregnant woman and the nursing woman: if they fear from fasting for themselves, they break the
          fast and make it up, with no fidya upon them, like the sick person. And this whole matter has no
          disagreement. And if they fear for themselves and their children, it is likewise, without disagreement, as
          al-Darimi, al-Sarakhsi and others stated. And if they fear for their children and not for themselves, they
          break the fast and make it up, without disagreement, and regarding the fidya, these are the positions the
          author mentioned, the soundest of which, by agreement of our school&apos;s scholars, is that it is obligatory.&rdquo;
        </p>
        <p>
          So in al-Nawawi&apos;s school, fear for herself, or for herself and her child, means making the days up with no fidya. Fear for the child alone still means making them up, and the soundest view in the school adds fidya. If you&apos;re pregnant or nursing
          and worried, talk to your doctor and to a scholar you trust.
        </p>
        <h2>What about elderly people who cannot manage?</h2>
        <p>
          Al-Qurtubi records agreement on the elderly case, then disagreement about what follows. In his al-Jami&apos;
          li-Ahkam al-Qur&apos;an, vol. 2, p. 289, he writes:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            وَأَجْمَعُوا عَلَى أَنَّ الْمَشَايِخَ وَالْعَجَائِزَ الَّذِينَ لَا يُطِيقُونَ الصِّيَامَ أَوْ يُطِيقُونَهُ عَلَى مَشَقَّةٍ شَدِيدَةٍ أَنْ يُفْطِرُوا. وَاخْتَلَفُوا فِيمَا عَلَيْهِمْ، فَقَالَ رَبِيعَةُ ومالك: لا شي عَلَيْهِمْ، غَيْرَ أَنَّ مَالِكًا قَالَ: لَوْ أَطْعَمُوا عَنْ كُلِّ يَوْمٍ مِسْكِينًا كَانَ أَحَبَّ إِلَيَّ. وَقَالَ أَنَسٌ وَابْنُ عَبَّاسٍ وَقَيْسُ بْنُ السَّائِبِ وَأَبُو هُرَيْرَةَ: عَلَيْهِمُ الْفِدْيَةُ. وَهُوَ قَوْلُ الشَّافِعِيِّ وَأَصْحَابِ الرَّأْيِ وَأَحْمَدَ وَإِسْحَاقَ
          </p>
        </blockquote>
        <p>
          &ldquo;They agreed that elderly men and women who cannot fast, or can fast only with severe hardship, may
          break the fast. They differed over what is upon them. Rabi&apos;a and Malik said nothing is upon them, except
          that Malik said if they feed a poor person for each day, that would be dearer to me. Anas, Ibn Abbas, Qays
          ibn al-Sa&apos;ib and Abu Huraira said the fidya is upon them, and it is the position of al-Shafi&apos;i,
          the people of opinion, Ahmad and Ishaq.&rdquo;
        </p>
        <p>
          On the same page, al-Qurtubi says that those who require fidya differ over the amount:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            فَقَالَ مَالِكٌ: مُدَّ بِمُدِّ النَّبِيَّ ﷺ عَنْ كُلِّ يَوْمٍ أَفْطَرَهُ، وَبِهِ قَالَ الشَّافِعِيُّ. وَقَالَ أَبُو حَنِيفَةَ: كَفَّارَةُ كُلِّ يَوْمٍ صَاعُ تَمْرٍ أَوْ نِصْفُ صَاعِ بُرٍّ
          </p>
        </blockquote>
        <p>
          &ldquo;Malik said: a mudd, by the Prophet&apos;s mudd, for each day missed, and al-Shafi&apos;i said the same.
          Abu Hanifa said: expiation for each day is a sa&apos; of dates or half a sa&apos; of wheat.&rdquo;
        </p>
        <p>
          Malik and al-Shafi&apos;i set a mudd a day. Abu Hanifa sets a sa&apos; of dates or half a sa&apos; of wheat. Remember from the passage above that Malik doesn&apos;t require fidya from the elderly, though Malik preferred it. Follow your school&apos;s position.
        </p>
        <h2>Do children fast?</h2>
        <p>
          Imam Abu Dawud reported in his Sunan, on the authority of Ali ibn Abi Talib, that the Prophet (peace be upon him) said:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;رُفِعَ الْقَلَمُ عَنْ ثَلَاثَةٍ، عَنِ الصَّبِيِّ حَتَّى يَبْلُغَ، وَعَنِ النَّائِمِ حَتَّى يَسْتَيْقِظَ، وَعَنِ المَعْتُوهِ حَتَّى يَبْرَأَ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;The pen is lifted from three: from the child until he reaches puberty, from the one asleep until he
          wakes, and from the afflicted person until he recovers.&rdquo; (Sunan Abi Dawud 4402)
        </p>
        <h2>How did the early community handle the feeding option?</h2>
        <p>
          Imam Muslim reported in his Sahih, on the authority of Salama ibn al-Akwa&apos;, that Salama said:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;لَمَّا نَزَلَتْ هَذِهِ الْآيَةُ: وَعَلَى الَّذِينَ يُطِيقُونَهُ فِدْيَةٌ طَعَامُ مسكين كَانَ مَنْ أَرَادَ أَنْ يُفْطِرَ وَيَفْتَدِيَ. حَتَّى نزلت الآية التي بعدها فنسختها&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;When this verse was revealed, &lsquo;and upon those who are able, a ransom of feeding a poor
          person,&rsquo; whoever wished used to break the fast and pay the ransom, until the verse after it was
          revealed and abrogated it.&rdquo; (Sahih Muslim 1145)
        </p>
        <p>
          So the feeding ransom is not a general alternative for healthy people. Healthy residents fast.
        </p>
        <h2>What does a day of fidya look like in practice?</h2>
        <p>
          Here&apos;s the worked example, using Muslim Welfare House Sheffield&apos;s Ramadan 2026 timetable and
          al-Qurtubi&apos;s amounts. Suppose an elderly person cannot fast at all during Ramadan 2026 there, thirty days
          from February 18th, 2026 to March 19th, 2026. On al-Shafi&apos;i&apos;s position, one mudd a day for thirty days equals thirty mudds. On Abu Hanifa&apos;s position, one sa&apos; of dates a day equals
          thirty sa&apos;, and half a sa&apos; of wheat a day equals fifteen sa&apos;. The sources specify food, so
          ask your scholar how your school handles the feeding in Sheffield, and arrange the food.
        </p>
        <h2>So who, in one list, does not have to fast?</h2>
        <p>
          The sick and the traveller make up the days. The pregnant or nursing woman who fears for herself or her child may break the fast, and scholars differ over what she owes afterwards. The elderly person
          who cannot fast may break it, with scholars differing over fidya. The child before puberty is not accountable.
          If none describes you and you&apos;re a healthy resident, you fast.
        </p>
        <p>Read more: <Link href="/blog/zakat-al-fitr">What is Zakat al-Fitr?</Link></p>
        <blockquote>
          <p lang="ar" dir="rtl">
            لا يجب التتابع، بل إن شاء فَرّق، وإن شاء تابع. وهذا قول جُمهور السلف والخلف
          </p>
        </blockquote>
        <p>
            &ldquo;Making the days up consecutively is not required. A person may separate them if they wish, or fast them consecutively if they wish. This is the position of the majority of the earlier and later scholars.&rdquo; Ibn Kathir, Tafsir
          al-Qur&apos;an al-Azim, vol. 1, p. 504.
        </p>
        <p>
          That gives you room to fit missed days around work, health and travel. The one thing to keep hold of is the count.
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
      quran("2:184"),
      turath("Ibn Kathir, Tafsir al-Qur'an al-Azim, vol. 1, p. 503", 8473, 552),
      turath("Ibn Kathir, Tafsir al-Qur'an al-Azim, vol. 1, p. 501", 8473, 550),
      turath("al-Nawawi, al-Majmu', vol. 6, p. 267", 2186, 3173),
      turath("al-Qurtubi, al-Jami' li-Ahkam al-Qur'an, vol. 2, p. 289", 20855, 761),
      abuDawud(4402, 6061),
      muslim(1145, 2613),
      turath("Ibn Kathir, Tafsir al-Qur'an al-Azim, vol. 1, p. 504", 8473, 553),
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
          Tarawih is the voluntary night prayer of Ramadan. Two questions come up every year: when does it start, and
          how many rak&apos;ahs is it? The sources answer both, and they record real disagreement on the number.
          Al-Nawawi and Ibn Qudama both state the position of their own schools in the Tarawih chapters themselves,
          and one real Sheffield timetable shows when Tarawih begins after Isha on a Ramadan night.
        </p>
        <h2>What did the Prophet Muhammad (peace be upon him) promise about Ramadan nights?</h2>
        <p>
          Imam al-Bukhari reported in his Sahih, on the authority of Abu Huraira, that the Prophet Muhammad (peace be
          upon him) said:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;مَنْ قَامَ رَمَضَانَ، إِيمَانًا وَاحْتِسَابًا، غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;Whoever stands in prayer in Ramadan out of faith and seeking reward, his previous sins will be
          forgiven.&rdquo; (Sahih al-Bukhari 2009)
        </p>
        <p>
          Tarawih sits inside that promise. It&apos;s Ramadan night prayer offered with faith and hope of reward. That
          framing matters, because it tells you Tarawih is about standing in prayer at night during Ramadan, not about
          hitting a particular number like a target to beat.
        </p>
        <h2>When does Tarawih begin?</h2>
        <p>
          Al-Nawawi states the start time plainly. In al-Majmu&apos;, vol. 4, p. 32, he writes:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            يَدْخُلُ وَقْتُ التَّرَاوِيحِ بِالْفَرَاغِ مِنْ صَلَاةِ الْعِشَاءِ
          </p>
        </blockquote>
        <p>
          &ldquo;The time of Tarawih begins after finishing Isha prayer.&rdquo;
        </p>
        <p>
          So Tarawih follows Isha. You don&apos;t pray it before Isha, and you don&apos;t need a separate signal to
          start. Once Isha is finished, Tarawih time has begun, and it continues through the night. At the mosque,
          that usually means Tarawih follows Isha directly, sometimes with a short break between them.
        </p>
        <h2>How did Tarawih come to be prayed behind one imam?</h2>
        <p>
          Imam al-Bukhari reported in his Sahih, on the authority of Abd al-Rahman ibn &apos;Abd al-Qari, that Umar ibn
          al-Khattab went out one night in Ramadan and found people praying in separate groups. Umar said:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;إِنِّي أَرَى لَوْ جَمَعْتُ هَؤُلَاءِ عَلَى قَارِئٍ وَاحِدٍ لَكَانَ أَمْثَلَ، ثُمَّ عَزَمَ فَجَمَعَهُمْ عَلَى أُبَيِّ بْنِ كَعْبٍ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;I think if I gathered these people behind one reciter, it would be best.&rdquo; Then he gathered them
          behind Ubayy ibn Ka&apos;b. (Sahih al-Bukhari 2010)
        </p>
        <p>
          Umar saw scattered groups and brought them
          behind one imam. When mosques pray Tarawih in congregation behind an imam today, they&apos;re following that
          arrangement. You can also pray it on your own.
        </p>
        <h2>How many rak&apos;ahs is Tarawih?</h2>
        <p>
          Here scholars differ, and you should hear each position from the page that states it. Al-Nawawi states his
          school&apos;s position first. In al-Majmu&apos;, vol. 4, p. 32, he writes:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            مَذْهَبُنَا أَنَّهَا عِشْرُونَ رَكْعَةً بِعَشْرِ تَسْلِيمَاتٍ غَيْرَ الْوِتْرِ وَذَلِكَ خَمْسُ تَرْوِيحَاتٍ وَالتَّرْوِيحَةُ أَرْبَعُ رَكَعَاتٍ بِتَسْلِيمَتَيْنِ هَذَا مَذْهَبُنَا وَبِهِ قَالَ أَبُو حَنِيفَةَ وَأَصْحَابُهُ وَأَحْمَدُ وَدَاوُد وَغَيْرُهُمْ وَنَقَلَهُ الْقَاضِي عِيَاضٌ عَنْ جُمْهُورِ الْعُلَمَاءِ وَحُكِيَ أن الاسود بن مزيد كَانَ يَقُومُ بِأَرْبَعِينَ رَكْعَةً وَيُوتِرُ بِسَبْعٍ وَقَالَ مالك التراويح تسع ترويحات وهى ستة وَثَلَاثُونَ رَكْعَةً غَيْرَ الْوِتْرِ
          </p>
        </blockquote>
        <p>
          &ldquo;Our school&apos;s position is that it is twenty rak&apos;ahs in ten taslims, excluding witr. That is
          five tarwihas, a tarwiha being four rak&apos;ahs with two taslims. This is our school&apos;s position, and
          Abu Hanifa, his companions, Ahmad, Dawud and others said the same. Al-Qadi &apos;Iyad transmitted it from
          the majority of scholars. It is related that al-Aswad ibn Yazid used to pray forty rak&apos;ahs and pray
          witr with seven, and Malik said Tarawih is nine tarwihas, thirty-six rak&apos;ahs excluding witr.&rdquo;
        </p>
        <p>
          Ibn Qudama&apos;s Tarawih chapter in al-Mughni, mas&apos;ala 247, holds the same number for Ahmad&apos;s
          school. In al-Mughni, vol. 2, p. 601, he states the mas&apos;ala, and in vol. 2, p. 604, he gives the chosen
          position:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            والمُخْتَارُ عند أبى عبدِ اللهِ، فيها عِشْرُونَ رَكْعَةً. وبهذا قال الثَّوْرِىّ، وأبو حنيفة، والشَّافِعِىُّ. وقال مالِكٌ: سِتَّةٌ وثَلَاثُونَ
          </p>
        </blockquote>
        <p>
          &ldquo;The chosen position with Abu Abdullah [Ahmad] regarding it is twenty rak&apos;ahs. Al-Thawri, Abu
          Hanifa and al-Shafi&apos;i said the same. Malik said thirty-six.&rdquo;
        </p>
        <p>
          Al-Nawawi&apos;s twenty doesn&apos;t include witr. The narration about eleven rak&apos;ahs is also worth
          knowing. Imam al-Bukhari reported in his Sahih, on the authority of Aisha, that Aisha said about the
          night prayer of the Prophet Muhammad (peace be upon him):
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;مَا كَانَ يَزِيدُ فِي رَمَضَانَ وَلَا فِي غَيْرِهِ عَلَى إِحْدَى عَشْرَةَ رَكْعَةً&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;He did not exceed eleven rak&apos;ahs, in Ramadan or outside it.&rdquo; (Sahih al-Bukhari 2013)
        </p>
        <p>
          Pray according to the practice of your mosque or your school.
        </p>
        <h2>How does Tarawih fit around Isha in a real timetable?</h2>
        <p>
          Here&apos;s the worked example, using Muslim Welfare House Sheffield&apos;s published Ramadan 2026 timetable.
          On Day 1, February 18th, 2026, Isha is at 19:14 and Maghrib is at 17:25. The gap from Maghrib to Isha is one
          hour and forty-nine minutes: 19:14 minus 17:25 equals 1 hour 49 minutes. Tarawih begins after Isha, so on
          that night it begins after 19:14. By Day 30, March 19th, 2026, Isha is at 19:48 and Maghrib is at 18:20.
          The gap is one hour and twenty-eight minutes: 19:48 minus 18:20 equals 1 hour 28 minutes. Tarawih on that
          night begins after 19:48. So across Ramadan 2026 at that mosque, Tarawih starts a little later each night, as Isha moves from 19:14 to 19:48. If your mosque follows the twenty
          rak&apos;ah practice, that&apos;s twenty rak&apos;ahs before witr. If it follows Malik&apos;s thirty-six,
          that&apos;s sixteen more than twenty. Check your mosque&apos;s
          Isha time on the{" "}
          <Link href="/ramadan/timetables">Ramadan timetables</Link> page and plan from there.
        </p>
        <h2>What if you can only stay for part of Tarawih?</h2>
        <p>
          Pray what you can and leave when you need to leave. If you arrive late, join the prayer where it is. Not being able to stay for all of it is no reason to skip it entirely.
        </p>
        <p>Read more: <Link href="/blog/laylat-al-qadr">When is Laylat al-Qadr?</Link></p>
        <blockquote>
          <p lang="ar" dir="rtl">
            فَصَلَاةُ التَّرَاوِيحِ سُنَّةٌ بِإِجْمَاعِ الْعُلَمَاءِ
          </p>
        </blockquote>
        <p>
          &ldquo;Tarawih prayer is a sunnah by consensus of the scholars.&rdquo; Al-Nawawi, al-Majmu&apos;, vol. 4, p. 31.
        </p>
        <p>
          The number is debated. The prayer itself isn&apos;t, so you can join your mosque&apos;s practice with an easy heart and learn the finer points as you go.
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
      bukhari(2009, 3217),
      bukhari(2010, 3218),
      bukhari(2013, 3221),
      turath("al-Nawawi, al-Majmu', vol. 4, p. 31", 2186, 1688),
      turath("al-Nawawi, al-Majmu', vol. 4, p. 32", 2186, 1689),
      turath("Ibn Qudama, al-Mughni, mas'ala 247, vol. 2, p. 601", 6910, 1107),
      turath("Ibn Qudama, al-Mughni, vol. 2, p. 604", 6910, 1110),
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
          Laylat al-Qadr is the night the Qur&apos;an describes as better than a thousand months. The hadiths narrow it
          to the last ten nights of Ramadan, and one narration narrows the search further to the last seven. No hadith
          fixes it to a single calendar date for every year, and pretending otherwise would be dishonest. One real Sheffield timetable shows how to turn those nights into dates.
        </p>
        <h2>What does the Qur&apos;an say about Laylat al-Qadr?</h2>
        <p>
          Surah al-Qadr, verses 1 to 3, read:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            إِنَّآ أَنزَلْنَـٰهُ فِى لَيْلَةِ ٱلْقَدْرِ
          </p>
        </blockquote>
        <p>
          &ldquo;Indeed, We sent it [i.e., the Qur’ān] down during the Night of Decree.&rdquo; (Qur&apos;an 97:1)
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            وَمَآ أَدْرَىٰكَ مَا لَيْلَةُ ٱلْقَدْرِ
          </p>
        </blockquote>
        <p>
          &ldquo;And what can make you know what is the Night of Decree?&rdquo; (Qur&apos;an 97:2)
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            لَيْلَةُ ٱلْقَدْرِ خَيْرٌ مِّنْ أَلْفِ شَهْرٍ
          </p>
        </blockquote>
        <p>
          &ldquo;The Night of Decree is better than a thousand months.&rdquo; (Qur&apos;an 97:3)
        </p>
        <p>
          Read the surah on <a href="https://quran.com/97" target="_blank" rel="noopener noreferrer">quran.com</a>.
          A thousand months is eighty-three years and four months: eighty-three times twelve equals nine hundred and
          ninety-six, plus four months equals one thousand months. That&apos;s the scale of the comparison. One night
          outweighs a lifetime of ordinary months.
        </p>
        <h2>Which nights do the hadiths point to?</h2>
        <p>
          Imam al-Bukhari reported in his Sahih, on the authority of Aisha, that the Prophet Muhammad (peace be upon
          him) said:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;تَحَرَّوْا لَيْلَةَ الْقَدْرِ فِي الْوِتْرِ، مِنَ الْعَشْرِ الْأَوَاخِرِ مِنْ رَمَضَانَ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;Seek Laylat al-Qadr in the odd nights among the last ten nights of Ramadan.&rdquo; (Sahih al-Bukhari
          2017)
        </p>
        <p>
          Imam Muslim reported in his Sahih, on the authority of Ibn Umar, that the Prophet Muhammad (peace be upon
          him) said:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;أَرَى رُؤْيَاكُمْ قَدْ تَوَاطَأَتْ فِي السَّبْعِ الْأَوَاخِرِ. فَمَنْ كَانَ مُتَحَرِّيَهَا، فَلْيَتَحَرَّهَا فِي السَّبْعِ الْأَوَاخِرِ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;I see your dreams have coincided in the last seven nights. Whoever seeks it, let him seek it in the
          last seven nights.&rdquo; (Sahih Muslim 1165)
        </p>
        <p>
          Those two wordings give you a search window, not a date: odd nights in the last ten, and the last seven.
          Neither narration fixes the 27th every year.
        </p>
        <h2>What happens if you stand in prayer that night?</h2>
        <p>
          Imam al-Bukhari reported in his Sahih, on the authority of Abu Huraira, that the Prophet Muhammad (peace be
          upon him) said:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;مَنْ قَامَ لَيْلَةَ الْقَدْرِ إِيمَانًا وَاحْتِسَابًا، غُفِرَ لَهُ مَا تَقَدَّمَ مِنْ ذَنْبِهِ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;Whoever stands in prayer on Laylat al-Qadr out of faith and seeking reward, his previous sins will be
          forgiven.&rdquo; (Sahih al-Bukhari 1901)
        </p>
        <p>
          That&apos;s the same faith-and-reward condition as the Ramadan fasting and Tarawih hadiths. Standing in
          prayer that night, believing and hoping for reward, brings forgiveness of previous sins. The practical
          response is to pray through the last ten nights, not to gamble on one night and neglect the rest.
        </p>
        <h2>What did the Prophet Muhammad (peace be upon him) do in the last ten nights?</h2>
        <p>
          Imam al-Bukhari reported in his Sahih, on the authority of Aisha, that Aisha described the Prophet
          Muhammad&apos;s practice (peace be upon him):
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;أَنَّ النَّبِيَّ ﷺ كَانَ يَعْتَكِفُ الْعَشْرَ الْأَوَاخِرَ مِنْ رَمَضَانَ حَتَّى تَوَفَّاهُ اللَّهُ، ثُمَّ اعْتَكَفَ أَزْوَاجُهُ مِنْ بَعْدِهِ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;The Prophet Muhammad (peace be upon him) used to perform i&apos;tikaf in the last ten nights of
          Ramadan until Allah took him, then his wives performed i&apos;tikaf after him.&rdquo; (Sahih
          al-Bukhari 2026)
        </p>
        <p>
          I&apos;tikaf means staying in the mosque for worship during those nights. You don&apos;t need full
          i&apos;tikaf to seek Laylat al-Qadr: Tarawih, prayer after Tarawih, Qur&apos;an reading and dua in the
          last ten nights are seeking it. I&apos;tikaf is the fuller form for those who can do it.
        </p>
        <h2>What dua did the Prophet Muhammad (peace be upon him) teach for that night?</h2>
        <p>
          Imam al-Tirmidhi reported in his Sunan, on the authority of Aisha, that Aisha asked what to say on Laylat
          al-Qadr if she recognised it, and the Prophet (peace be upon him) said:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;قُولِي: اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;Say: O Allah, You are Pardoning and You love pardon, so pardon me.&rdquo; (Sunan al-Tirmidhi
          3513)
        </p>
        <p>
          Make that dua through the last ten nights, in your own words as well. It is short enough to repeat while
          you pray.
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
          Ibn Kathir explains the descent in his Tafsir, vol. 8, p. 441, reporting the words of Ibn Abbas and others.
          He writes:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            قال ابن عباس وغيره: أنزل الله القرآن جملة واحدة من اللوح المحفوظ إلى بيت العِزّة من السماء الدنيا، ثم نزل مفصلا بحسب الوقائع في ثلاث وعشرين سنة على رسول الله ﷺ
          </p>
        </blockquote>
        <p>
          &ldquo;Ibn Abbas and others said: Allah sent the Qur&apos;an down all at once from the Preserved Tablet to
          the House of Might in the lowest heaven, then sent it down in detail according to events over twenty-three
          years upon the Messenger of Allah.&rdquo;
        </p>
        <p>
          The Qur&apos;an was sent down all at once that night, then revealed in stages over twenty-three years.
        </p>
        <p>Read more: <Link href="/blog/zakat-al-fitr">What is Zakat al-Fitr?</Link></p>
        <blockquote>
          <p lang="ar" dir="rtl">
            يُرْوَى أنَّ جِبْرِيلَ نَزَلَ به من بَيْتِ العِزَّةِ إلى السَّمَاءِ الدُّنْيَا فى لَيْلَةِ القَدْرِ، ثم نَزَل به على النَّبىِّ -ﷺ- نُجُومًا فى ثَلَاثٍ وعِشْرِينَ سَنَةً
          </p>
        </blockquote>
        <p>
          &ldquo;It is related that Gabriel descended with it from the House of Might to the lowest heaven on
          Laylat al-Qadr, then descended with it upon the Prophet (peace be upon him) in stages over twenty-three
          years.&rdquo; Ibn Qudama, al-Mughni, vol. 4, p. 448.
        </p>
        <p>
          Two descriptions, one all-at-once descent and then staged revelation, both placed in this month. That is
          why the search stays inside Ramadan, and why the last ten nights are prayed through rather than marked on a
          single date.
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
      quran("97:1"),
      quran("97:2"),
      quran("97:3"),
      bukhari(2017, 3228),
      muslim(1165, 2686),
      bukhari(1901, 3049),
      bukhari(2026, 3242),
      tirmidhi(3513, 5955),
      turath("Ibn Kathir, Tafsir al-Qur'an al-Azim, vol. 8, p. 441", 8473, 4487),
      turath("Ibn Qudama, al-Mughni, vol. 4, p. 448", 6910, 2094),
    ],
  },
  {
    slug: "zakat-al-fitr",
    title: "What is Zakat al-Fitr?",
    description: "The food due at the end of Ramadan: who pays, what is due, and when it must be given.",
    published: "2026-12-11",
    ramadan: true,
    body: (
      <>
        <p>
          Zakat al-Fitr is the food given at the end of Ramadan. A narration in Sunan Abi Dawud gives its purpose in one line: purification for the fasting person and food for the needy. The hadiths below fix what is due and when, the
          disagreement over giving cash instead of food is reported with the scholars named on each side, and the
          quantity for a household is worked through using the measures the sources themselves give.
        </p>
        <h2>What is Zakat al-Fitr for?</h2>
        <p>
          Imam Abu Dawud reported in his Sunan, on the authority of Ibn Abbas, that Ibn Abbas described the obligation:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;فَرَضَ رَسُولُ اللَّهِ ﷺ زَكَاةَ الْفِطْرِ طُهْرَةً لِلصَّائِمِ مِنَ اللَّغْوِ وَالرَّفَثِ، وَطُعْمَةً لِلْمَسَاكِينِ، مَنْ أَدَّاهَا قَبْلَ الصَّلَاةِ، فَهِيَ زَكَاةٌ مَقْبُولَةٌ، وَمَنْ أَدَّاهَا بَعْدَ الصَّلَاةِ، فَهِيَ صَدَقَةٌ مِنَ الصَّدَقَاتِ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;The Messenger of Allah obligated Zakat al-Fitr as purification for the fasting person from
          idle and obscene talk, and as food for the needy. Whoever gives it before the prayer, it is an accepted
          zakat. Whoever gives it after the prayer, it is just a charity among charities.&rdquo; (Sunan Abi Dawud
          1609)
        </p>
        <p>
          Two purposes, stated together. Purification for the fasting person, cleansing the month&apos;s shortcomings
          in speech, and food for the needy. If you&apos;ve spoken carelessly during Ramadan, this
          is the remedy the Prophet Muhammad (peace be upon him) attached to the end of the month.
        </p>
        <h2>What exactly is due, and for whom?</h2>
        <p>
          Imam al-Bukhari reported in his Sahih, on the authority of Ibn Umar, that Ibn Umar described the obligation:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;فَرَضَ رَسُولُ اللَّهِ ﷺ زَكَاةَ الْفِطْرِ، صَاعًا مِنْ تَمْرٍ أَوْ صَاعًا مِنْ شَعِيرٍ، عَلَى الْعَبْدِ وَالْحُرِّ، وَالذَّكَرِ وَالْأُنْثَى، وَالصَّغِيرِ وَالْكَبِيرِ، مِنَ الْمُسْلِمِينَ، وَأَمَرَ بِهَا أَنْ تُؤَدَّى قَبْلَ خُرُوجِ النَّاسِ إِلَى الصَّلَاةِ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;The Messenger of Allah obligated Zakat al-Fitr: a sa&apos; of dates or a sa&apos; of barley,
          upon the slave and the free, the male and the female, the young and the old among the Muslims. And he
          commanded that it be given before the people go out to the prayer.&rdquo; (Sahih al-Bukhari 1503)
        </p>
        <p>
          A sa&apos; per person. Slave and free, male and female, young and old. The measure is food, dates or barley
          in the hadith&apos;s wording, given before the Eid prayer.
        </p>
        <h2>When must it be given?</h2>
        <p>
          Before the Eid prayer. Both hadiths above say so. Give it before the Eid prayer and it counts as the
          obligatory Zakat al-Fitr. Give it after, and on Abu Dawud&apos;s wording it&apos;s ordinary charity. Arrange
          it in the last days of Ramadan, and confirm your mosque&apos;s collection timing if it collects fitr centrally.
        </p>
        <h2>Can you give cash instead of food?</h2>
        <p>
          Here scholars differ, and al-Nawawi names the sides. In al-Majmu&apos;, vol. 6, p. 144, he writes:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            لَا تُجْزِئُ الْقِيمَةُ فِي الْفِطْرَةِ عِنْدَنَا وَبِهِ قَالَ مَالِكٌ وَأَحْمَدُ وَابْنُ الْمُنْذِرِ
          </p>
        </blockquote>
        <p>
          &ldquo;Cash value does not suffice for fitr in our school. Malik, Ahmad and Ibn al-Mundhir said the same.&rdquo;
        </p>
        <p>
          Al-Nawawi then records the other positions on the same page:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            وقال أبو حنيفة يجوز وحكاه ابْنُ الْمُنْذِرِ عَنْ الْحَسَنِ الْبَصْرِيِّ وَعُمَرَ بْنِ عبد العزيز والثوري قال وقال اسحق وَأَبُو ثَوْرٍ لَا تُجْزِئُ إلَّا عِنْدَ الضَّرُورَةِ
          </p>
        </blockquote>
        <p>
          &ldquo;Abu Hanifa said it is permissible, and Ibn al-Mundhir transmitted it from al-Hasan al-Basri, Umar ibn
          Abd al-Aziz and al-Thawri. Ishaq and Abu Thawr said it does not suffice except at necessity.&rdquo;
        </p>
        <p>
          So al-Nawawi&apos;s school, with Malik and Ahmad, requires food. Abu Hanifa permits cash value, with the
          position transmitted from al-Hasan al-Basri, Umar ibn Abd al-Aziz and al-Thawri. Ishaq and Abu Thawr permit
          it only at necessity. Give according to the school you follow.
        </p>
        <h2>How much is due for a household?</h2>
        <p>
          Here&apos;s the worked example. The hadith fixes one sa&apos; per person. Suppose a household has four people
          who must be given for: two adults and two children. One sa&apos; per person times four people equals four
          sa&apos;. So the household owes four sa&apos; in total. If each person receives a sa&apos; of dates, that&apos;s
          four sa&apos; of dates. If each receives a sa&apos; of barley, that&apos;s four sa&apos; of barley. Four
          times one sa&apos; equals four sa&apos;, however you split it between dates and barley. Now suppose the
          household has five people. Five times one sa&apos; equals five sa&apos;. The arithmetic is deliberately
          simple because the obligation is per person. Count the people, multiply by one sa&apos;, and that&apos;s
          your total. If you follow Abu Hanifa&apos;s permission to give value instead, your local scholar or charity
          will tell you the cash equivalent your school uses in Sheffield. Give the food, or give the value your
          scholar confirms.
        </p>
        <h2>Where should Zakat al-Fitr go?</h2>
        <p>
          Al-Nawawi states his school&apos;s position on distribution, and records the others beside it. In
          al-Majmu&apos;, vol. 6, p. 144, he writes:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            الْمَشْهُورُ فِي مَذْهَبِنَا أَنَّهُ يَجِبُ صَرْفُ الْفِطْرَةِ إلَى الْأَصْنَافِ الَّذِينَ تُصْرَفُ إلَيْهِمْ زَكَاةُ الْمَالِ وَجَوَّزَهَا مَالِكٌ وَأَبُو حَنِيفَةَ وَأَحْمَدُ وَابْنُ الْمُنْذِرِ إلَى وَاحِدٍ فَقَطْ قَالُوا وَيَجُوزُ صَرْفُ فِطْرَةِ جَمَاعَةٍ إلَى مِسْكِينٍ وَاحِدٍ
          </p>
        </blockquote>
        <p>
          &ldquo;The well-known position in our school is that fitr must be distributed to the same categories to whom
          zakat al-mal is distributed. Malik, Abu Hanifa, Ahmad and Ibn al-Mundhir permitted giving it to a single
          person, saying the fitr of a group may be given to one needy person.&rdquo;
        </p>
        <p>
          So on al-Nawawi&apos;s own school&apos;s well-known position, fitr is distributed across the zakat categories,
          while Malik, Abu Hanifa, Ahmad and Ibn al-Mundhir permit giving to one person. Follow the position of the
          school you follow, and give it before Eid prayer either way. What doesn&apos;t work is leaving it until
          after Eid prayer and calling it fitr. Timing is part of the obligation, not an administrative detail.
        </p>
        <p>Read more: <Link href="/blog/who-does-not-have-to-fast">Who does not have to fast in Ramadan?</Link></p>
        <blockquote>
          <p lang="ar" dir="rtl">
            ذَكَرْنَا أَنَّ الْأَصَحَّ عِنْدَنَا وُجُوبُ الْفِطْرَةِ مِنْ غَالِبِ قُوتِ الْبَلَدِ وَبِهِ قَالَ مَالِكٌ
          </p>
        </blockquote>
        <p>
          &ldquo;We mentioned that the soundest position in our school is that fitr is obligatory from the predominant
          food of the country, and Malik said the same.&rdquo; Al-Nawawi, al-Majmu&apos;, vol. 6, p. 144.
        </p>
        <p>
          On that view, the right food is the one people around you actually eat. It&apos;s worth buying early, so it can reach someone before the Eid prayer.
        </p>
        <h2>What should you do next?</h2>
        <p>
          Count your household before the last ten nights end. If you&apos;re giving food, buy it early. If your mosque
          collects fitr, ask when its distribution happens. Check your mosque&apos;s Eid arrangements on the{" "}
          <Link href="/mosques">mosques page</Link> and keep the{" "}
          <Link href="/ramadan/timetables">Ramadan timetables</Link> page open for the last days of the month.
        </p>
      </>
    ),
    sources: [
      abuDawud(1609, 2153),
      bukhari(1503, 2436),
      turath("al-Nawawi, al-Majmu', vol. 6, p. 144", 2186, 3050),
    ],
  },
];
