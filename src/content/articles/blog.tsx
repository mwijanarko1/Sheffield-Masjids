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
  label: `Qur'an ${reference}`,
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
  {
    slug: "adhan-and-iqamah",
    title: "Adhan and iqamah: what's the difference?",
    description:
      "Adhan marks the start of the prayer time. Iqamah is when the congregation stands to pray. Why mosques list both, which one to aim for, and how far apart they can be.",
    published: "2026-12-11",
    body: (
      <>
        <p>
          Short answer: the <strong>adhan</strong> is the call that marks the start of a prayer&apos;s time. The{" "}
          <strong>iqamah</strong>, also called jamaat time, is the second call given when the congregation is about to
          stand and pray. If you&apos;re praying with a congregation, aim for the iqamah. If you&apos;re praying on
          your own, the adhan is when the prayer time has begun. Everything else in this post is about why mosques
          publish both times, and why the gap between them changes from mosque to mosque and from prayer to prayer.
        </p>
        <h2>What is the adhan?</h2>
        <p>
          The adhan is the public call to prayer. Hearing it tells you the time for that prayer has started: Fajr at
          dawn, Dhuhr after midday, Maghrib just after sunset, and so on. Mosque timetables list an adhan time for
          every prayer, every day of the year. Those times follow the sun, so they drift slowly through the year —
          Fajr gets earlier in summer and later in winter, while Maghrib does the opposite.
        </p>        <p>
          Imam Muslim reported in his Sahih, on the authority of Abdullah ibn Mughaffal, that Prophet Muhammad
          (peace be upon him) said:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;بَيْنَ كُلِّ أَذَانَيْنِ صَلَاةٌ لِمَنْ شَاءَ&rdquo;
          </p>
        </blockquote>        <p>
          &ldquo;Between every two adhans there is a prayer, for whoever wishes.&rdquo; (Sahih Muslim 838)
        </p>
        <p>
          Scholars explain that the &ldquo;two adhans&rdquo; here means the adhan and the iqamah — the two calls that
          bracket the congregational prayer. So the space between the calls isn&apos;t dead time. It&apos;s part of
          the prayer time, and praying voluntarily inside it is something Prophet Muhammad (peace be upon him)
          encouraged.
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
            13:45 — a reminder to read the Friday line rather than assuming the weekday pattern carries over.
          </li>
        </ul>
        <p>
          Maghrib works the other way round. Because Maghrib is prayed soon after sunset, its iqamah is usually only
          a few minutes after the adhan — some mosques publish &ldquo;adhan + 5&rdquo; or simply use the adhan time
          itself. Fajr sits at the opposite extreme: the adhan comes at dawn, but many mosques set the iqamah well
          after sunrise so people can travel to the mosque in daylight. So there&apos;s no single &ldquo;normal&rdquo;
          gap to learn. There&apos;s only your mosque&apos;s published gap.
        </p>
        <h2>Which time should you aim for?</h2>
        <p>
          If you&apos;re praying in a mosque, aim for the iqamah — and get there before it, so you&apos;re ready when
          the congregation stands. Arriving exactly at iqamah usually means joining the rows late or missing the
          opening takbir. If you&apos;re praying alone or at home, any time inside the window that starts at the adhan
          is the prayer time itself. On Fridays the midday prayer is replaced by Jumu&apos;ah, so mosques publish a
          separate <Link href="/blog/jummah-prayer-time">Jumu&apos;ah time</Link> instead of a normal Dhuhr iqamah.
        </p>
        <h2>Does praying alone still have an iqamah?</h2>
        <p>
          Not in the same way. The iqamah announces a congregation, so when you&apos;re praying on your own the
          practical question changes: has the prayer time started, yes or no?           That&apos;s the adhan&apos;s job. The schools discuss whether iqamah is recommended for a lone
          worshipper, but nobody needs to wait for anybody else&apos;s iqamah to pray at home. What most people actually need from a timetable on a normal day is both
          pieces of information at once — the adhan, so they know the window has opened, and the iqamah, so they know
          when their mosque is praying if they want to join it. That&apos;s why mosque pages here show the two side by
          side instead of picking one.
        </p>
        <h2>Why is Maghrib&apos;s iqamah almost the same as its adhan?</h2>
        <p>
          Because Maghrib&apos;s window is the shortest of the five prayers: it runs from sunset until the twilight
          fades, and mosques don&apos;t leave much of that window unused. So you&apos;ll often see Maghrib iqamah at
          the adhan plus a few minutes, or exactly at the adhan. Fajr is the mirror image. Its adhan comes at first light, and many mosques set the iqamah considerably later — still inside Fajr&apos;s time, which ends at sunrise (shurooq on the timetable) — so people can travel in daylight. Neither
          pattern is a mistake. They&apos;re the same logic — start the congregation as early as your community can
          actually gather — applied to two very different mornings and evenings.
        </p>
        <p>
          Read more: <Link href="/blog/why-prayer-times-differ">Why do prayer times differ between mosques and apps?</Link>
        </p>
        <p>
          ʿIzz ibn ʿAbd al-Salam, in <em>al-Ghāya fī Ikhtiṣār al-Nihāya</em>, vol. 2, p. 17, writes:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;الغرض من الأذان: الإعلام بدخول الوقت، والدعاء إلى الصلاة، ومن الإقامة: إعلام من حضر أو قرب مكانه
            بقيام الصلاة&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;The purpose of the adhan is to announce the entry of the time and to call to the prayer; and of the
          iqamah, to inform whoever is present, or nearby, that the prayer is being stood for.&rdquo;
        </p>
        <p>          That&apos;s the definition in one line: the adhan announces a time, the iqamah announces a
          congregation. Once you see it that way, the timetable stops looking like two competing answers and starts
          looking like two different pieces of information — both of which you need, depending on how you&apos;re
          praying.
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
      turath("Sahih Muslim 838, vol. 1, p. 573", 1727, 1870),
      turath("ʿIzz ibn ʿAbd al-Salam, al-Ghaya fi Ikhtisar al-Nihaya, vol. 2, p. 17", 127703, 413),
    ],
  },
  {
    slug: "why-prayer-times-differ",
    title: "Why do prayer times differ between mosques and apps?",
    description:
      "Calculated apps, mosque timetables and neighbouring mosques often disagree by minutes — sometimes by much more. Here is why, and which time to follow.",
    published: "2026-12-11",
    body: (
      <>
        <p>
          Short answer: an app that calculates times from your coordinates is using one set of conventions. A mosque
          publishes its own timetable, following the conventions its community uses, and then sets its own iqamah
          (congregation) times on top. Neither is automatically &ldquo;wrong&rdquo; — they&apos;re answering different
          questions. A calculator estimates when each prayer time begins. A mosque timetable tells you when that
          mosque is actually praying.
        </p>
        <h2>How big is the difference in one city?</h2>
        <p>
          Take Sheffield on Friday, December 11th, 2026, using timetables published by local mosques. That day, Fajr
          adhan ranged from 05:53 at At Taqwa Masjid to 06:43 at Firth Park Cultural Centre and Masjid Sunnah. Do the
          subtraction: 06:43 minus 05:53 equals 50 minutes. Isha adhan ranged from 17:14 at Masjid Sunnah to 18:15 at
          Wybourn Islamic Centre — 18:15 minus 17:14 equals 61 minutes. And Fajr iqamah ranged from 05:53 at At
          Taqwa (its published row lists iqamah at the adhan time) to 07:30 at Al Huda Academy: 07:30 minus 05:53 equals 97 minutes.
        </p>
        <p>
          Location can&apos;t explain that. These mosques are a few miles apart, and a few miles of latitude shifts
          dawn by minutes, not by an hour and a half. The spread comes from choices, not geography.
        </p>
        <h2>Do mosques follow different conventions for the adhan?</h2>
        <p>
          Yes. Fajr begins at dawn and Isha begins when the twilight disappears, and there&apos;s no single universally used definition of dawn or the end of twilight. Mosques and timetable publishers choose their own conventions, and schools of law
          differ on some calculations, such as the afternoon Asr time. Two honest timetables for the same city can
          therefore disagree by tens of minutes at Fajr — exactly what the Sheffield numbers show.
        </p>
        <h2>Is iqamah part of the difference too?</h2>
        <p>          It&apos;s much of the remaining difference. The adhan gets you into the prayer time; the iqamah is when
          this congregation stands. Mosques set iqamah around their community: work and school hours, travel in the dark
          for Fajr, room size, and how many people attend. Many mosques also delay Fajr and Isha a little beyond the
          earliest possible start of the prayer window, as a precaution. That&apos;s a deliberate choice by the
          mosque, not an error in anyone&apos;s maths.
        </p>
        <h2>So why doesn&apos;t the app just match the mosque?</h2>
        <p>
          Because a calculator knows your coordinates, not your mosque. Many prayer apps calculate times from latitude
          and longitude alone, using one fixed set of conventions for everybody. That&apos;s useful if you&apos;re
          somewhere with no published timetable, but the result won&apos;t match a specific mosque whose congregation
          prays to its own timetable. If an app and your mosque disagree, the mosque you&apos;re praying at is the one
          that counts for praying with them.
        </p>
        <h2>Can a difference ever mean somebody made a mistake?</h2>
        <p>
          Yes, and it&apos;s worth knowing how to tell. A difference of a few minutes between two mosques is usually
          conventions and iqamah choices, as the Sheffield example above shows. But if one timetable is wildly out —
          an hour or more from every mosque around it, or a time that doesn&apos;t move sensibly through the month —
          that&apos;s when you check it against the mosque&apos;s own published timetable. We don&apos;t calculate our
          way out of disagreements: if a time looks wrong, we check it against what the mosque publishes and fix it
          from there. You can do the same check yourself before you rely on any source, including us.
        </p>
        <h2>What does Masjidly do when mosques disagree?</h2>
        <p>
          Nothing to reconcile — because there&apos;s nothing to reconcile. Each mosque&apos;s page shows that
          mosque&apos;s published adhan and iqamah, exactly as published, even when the mosque across town differs by
          50 minutes at Fajr. The <Link href="/compare">compare page</Link> exists precisely so you can see those
          differences side by side instead of wondering whether your app is broken. Where a mosque hasn&apos;t
          published a time, we leave the gap empty rather than filling it with a calculation dressed up as a mosque
          time. An honest gap tells you more than a confident guess.
        </p>
        <p>
          ʿIzz ibn ʿAbd al-Salam, in <em>al-Ghāya fī Ikhtiṣār al-Nihāya</em>, vol. 2, p. 17, writes:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;الغرض من الأذان: الإعلام بدخول الوقت، والدعاء إلى الصلاة&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;The purpose of the adhan is to announce the entry of the time and to call to the prayer.&rdquo; An
          announcement serves the people who hear it. A timetable published by your mosque is that announcement,
          written down in advance — which is why it beats a generic calculation whenever the two disagree.
        </p>
        <p>
          Read more: <Link href="/blog/adhan-and-iqamah">Adhan and iqamah: what&apos;s the difference?</Link>
        </p>
        <h2>Does travelling change which times you follow?</h2>
        <p>
          It changes the timetable, not the principle. At home, your mosque&apos;s published iqamah is the
          congregation time you plan around. Travelling, the mosque nearest wherever you actually are becomes the
          relevant timetable — and its iqamah is set by that community, not by the one you left. That&apos;s why the
          directory is organised by mosque rather than by one calculation for a whole city: open the mosque
          you&apos;ll pray in, read its adhan and iqamah for that day, and plan to the iqamah. If you&apos;re praying
          alone on the journey, the adhan of that place still marks your window. Either way, you&apos;re following a
          published timetable for a real place, not an estimate for a pair of coordinates.
        </p>
        <h2>Which time should you follow?</h2>
        <ul>
          <li>
            <strong>Praying in a mosque:</strong> follow that mosque&apos;s iqamah. Arrive before it — the khutbah on
            Fridays and the rows forming up aren&apos;t in a calculator either.
          </li>
          <li>
            <strong>Praying alone:</strong> any time inside the window that starts at the adhan is the prayer time.
            Use one timetable consistently, whether it&apos;s a mosque&apos;s or a calculator&apos;s.
          </li>
          <li>
            <strong>Comparing mosques:</strong> use published timetables, not estimates. Our{" "}
            <Link href="/compare">compare page</Link> puts mosques in the same city side by side from their own
            timetables.
          </li>
        </ul>
        <h2>What should you do next?</h2>
        <p>
          Masjidly never calculates prayer times, so there&apos;s nothing to reconcile: every adhan and iqamah here
          comes from a timetable a mosque publishes, and where a mosque hasn&apos;t published a time we leave it out
          rather than guess. See our <Link href="/faq">FAQs</Link> for how the times are sourced, or check{" "}
          <Link href="/mosques">your mosque&apos;s page</Link> before your next prayer.
        </p>
      </>
    ),
    sources: [turath("ʿIzz ibn ʿAbd al-Salam, al-Ghaya fi Ikhtisar al-Nihaya, vol. 2, p. 17", 127703, 413)],
  },
  {
    slug: "jummah-prayer-time",
    title: "What time is Jumu'ah prayer?",
    description:
      "There is no single UK Jumu'ah time — each mosque sets its own khutbah and prayer times, sometimes holding two sittings. How to find yours, and why the listed time isn't when the khutbah starts.",
    published: "2026-12-11",
    body: (
      <>
        <p>
          Short answer: Jumu&apos;ah time is set by each mosque, not calculated like the weekday prayers. In Sheffield
          on Friday, December 11th, 2026, published Jumu&apos;ah iqamah times ranged from 12:15 at Al Rahman Mosque to
          14:00 at Darululoom Siddiqia Masjid and Jamia Masjid Ghausia. Subtract the earliest from the latest: 14:00
          minus 12:15 equals 105 minutes. Some mosques hold more than one sitting — Baitul Mukarram Sheffield listed
          two that day, at 12:45 and 13:30, which is 45 minutes apart. So if you&apos;re asking &ldquo;what time is
          Jumu&apos;ah?&rdquo;, the honest answer is: at your mosque, whenever your mosque says so.
        </p>
        <h2>What does the Qur&apos;an say about Friday?</h2>
        <p>Allah تبارك وتعالى says:</p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;يَا أَيُّهَا الَّذِينَ آمَنُوا إِذَا نُودِيَ لِلصَّلَاةِ مِن يَوْمِ الْجُمُعَةِ فَاسْعَوْا إِلَىٰ ذِكْرِ
            اللَّهِ وَذَرُوا الْبَيْعَ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;O you who believe, when the call to prayer is made on Friday, hasten to the remembrance of Allah
          تبارك وتعالى and leave commerce.&rdquo; (Qur&apos;an 62:9) Notice what the verse fixes and what it
          doesn&apos;t: it fixes that there&apos;s a call, a gathering, and a remembrance to hasten to on Friday. It          doesn&apos;t fix a clock time — so mosques set the hour themselves, within the legal window for
          Jumu&apos;ah (which schools define differently, including on starting before midday), around their
          communities.
        </p>
        <h2>Is the listed time the khutbah or the prayer?</h2>
        <p>          Two things happen on Friday. The khutbah (sermon) comes first, then the congregation prays. But mosques
          don&apos;t all label the single published time the same way: some publish the time the prayer (jamaat)
          starts, others publish when the khutbah begins — East London Mosque, for example, lists khutbah and jamaat
          times separately, while Zakariya Masjid labels its sittings by their khutbah start. So don&apos;t assume
          the listed time is either one until you&apos;ve checked how your mosque labels it. The safe habit either
          way: arrive early enough to be seated before the earlier of the two.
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
            Travelling and need any mosque for Friday prayer? The directory lists mosques by city — pick the nearest
            one and check its time before you set off.
          </li>
        </ol>
        <h2>Can you rely on last week&apos;s Jumu&apos;ah time?</h2>
        <p>
          Usually, but check anyway — it costs a minute. Mosques adjust Friday times seasonally and for Ramadan, and
          a time that worked in December may not be the time kept in spring or during the fasting month, when the
          whole timetable shifts. The Jumu&apos;ah time sits inside the mosque&apos;s weekly timetable, so the habit
          to build is simple: when you check the week&apos;s times, check Friday&apos;s Jumu&apos;ah line with them
          rather than carrying last week&apos;s number in your head. Thursday night is soon enough, and it turns
          Friday morning into an ordinary journey instead of a negotiation with a clock you half-remember.
        </p>
        <p>          Al-Shirazi&apos;s text in <em>al-Majmūʿ</em>, vol. 4, p. 513 — which al-Nawawi endorses for his school —
          states that Jumu&apos;ah is not valid until two khutbahs precede it. Al-Nawawi immediately records that Abu
          Hanifa held one khutbah sufficient, so the count itself is a school matter:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;ولا تصح الجمعة حتى يتقدمها خطبتان&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;Jumu&apos;ah does not stand valid until two khutbahs have preceded it.&rdquo; Al-Nawawi also records
          the distinction his school draws: the khutbah of Jumu&apos;ah comes before its prayer, while the khutbah of
          Eid comes after its prayer.
        </p>
        <p>
          That ordering is exactly why the published time matters. The clock time a mosque lists is built around a
          khutbah that must happen first — so the time on the timetable is the end of the arrangement, not the start
          of it. Plan to be in your seat well before it, and the whole Friday works.
        </p>
        <h2>How early should you actually arrive?</h2>        <p>
          Work backwards from whatever your mosque publishes. If its listed time is the prayer (jamaat) start, the
          khutbah has already begun before it — so you need to be seated before the listed time, not arriving at it.
          If its listed time is the khutbah start, you have the khutbah&apos;s length as your buffer. Either way, add
          time to find a seat and park on a Friday, and add more at an unfamiliar mosque: an unfamiliar car park at
          Friday lunchtime eats minutes you&apos;ve already spent in your head.
        </p>
        <h2>What if you&apos;re travelling on a Friday?</h2>
        <p>
          Then your mosque&apos;s time doesn&apos;t travel with you — the destination mosque&apos;s time does. Search
          the directory for mosques in the city you&apos;ll be in, open one near where you&apos;ll be at lunchtime,
          and check its Jumu&apos;ah time before you set off, not when you arrive. Remember the Sheffield spread:
          12:15 in one place, 14:00 in another, two sittings at a third. A traveller who assumes the first time they
          heard that morning still has an hour and three-quarters between those extremes to get wrong. Two minutes in
          the directory on Thursday night removes the guesswork entirely.
        </p>
        <p>
          Read more: <Link href="/blog/adhan-and-iqamah">Adhan and iqamah: what&apos;s the difference?</Link>
        </p>
        <h2>What should you do next?</h2>
        <p>          For those obliged to attend, Jumu&apos;ah replaces the weekday Dhuhr prayer on Fridays, so don&apos;t rely
          on the ordinary Dhuhr iqamah that day. Check <Link href="/mosques">your mosque&apos;s timetable</Link> on Thursday night, set off early
          enough to hear the khutbah, and see <Link href="/compare">how mosque times compare in your city</Link> if
          you&apos;re choosing between mosques.
        </p>
      </>
    ),    sources: [
      quran("62:9"),
      turath("al-Nawawi, al-Majmuʿ, vol. 4, pp. 513-514", 2186, 2170),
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
          Short answer: Ramadan 2027 is expected to begin on the evening of Sunday, February 7th, 2027, with the first
          day of fasting on Monday, February 8th, 2027. It will run for 29 or 30 days, so the last fast falls around
          March 8th or March 9th, 2027, and Eid al-Fitr is expected on Tuesday, March 9th or Wednesday, March 10th,
          2027. All of these dates are subject to the sighting of the moon — your mosque&apos;s announcement is what
          counts, not any calendar, including this one.
        </p>
        <h2>How do we work out the expected ending?</h2>
        <p>
          With the count itself. If the first fast is Monday, February 8th, 2027, then February has 28 days in 2027,
          so February 8th to February 28th inclusive is 21 days (28 minus 8, plus 1, equals 21). A 29-day Ramadan
          would end 8 days into March: day 22 is March 1st, so day 29 is March 8th. Eid would follow on March 9th.
          A 30-day Ramadan ends one day later, on March 9th, with Eid on March 10th. That single day of difference —
          29 or 30 — is the whole reason two Eid dates circulate every year.
        </p>
        <h2>Why &ldquo;expected&rdquo;?</h2>
        <p>
          Islamic months begin with the new crescent moon. Calendar predictions can tell us when the crescent is
          likely to be visible, but communities that wait for sighting — and mosques that announce the start locally —
          may begin a day later than a calculated calendar. The practical rule is the one in{" "}
          <Link href="/blog/how-to-prepare-for-ramadan">preparing for Ramadan</Link>: find out where your mosque
          announces the start, and follow that.
        </p>
        <p>
          Imam al-Bukhari reported in his Sahih, on the authority of Abu Huraira, that Prophet Muhammad (peace be upon him) said:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;صُومُوا لِرُؤْيَتِهِ وَأَفْطِرُوا لِرُؤْيَتِهِ، فَإِنْ غُبِّيَ عَلَيْكُمْ فَأَكْمِلُوا عِدَّةَ شَعْبَانَ
            ثَلَاثِينَ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;Fast when you see it and break the fast when you see it. If it isn&apos;t clear to you, complete the
          count of Sha&apos;ban at thirty.&rdquo; (Sahih al-Bukhari 1909)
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
            sunset on February 27th — so the last ten nights start that evening.
          </li>
        </ul>
        <h2>What if your mosque starts a day later than the calendar?</h2>
        <p>
          Then every date in this post shifts by one, and that&apos;s normal. Work the count from your mosque&apos;s
          announcement instead: if your first fast is Tuesday, February 9th, 2027 rather than Monday, February 8th,
          then a 29-day month ends on March 9th (February 9th to February 28th inclusive is 20 days, so day 29 is
          March 9th), and Eid follows on March 10th. A 30-day month pushes both by one more day. The method
          doesn&apos;t change — only the starting day does. That&apos;s why we publish timetables mosque by mosque
          rather than one national Ramadan calendar: the announcement your community actually follows is the one that
          counts.
        </p>
        <h2>How do the expected dates affect makeup fasts?</h2>
        <p>
          They set your deadline. Suppose you missed five days last Ramadan and still owe five makeup fasts. Shaʿban
          ends when Ramadan begins, so if the first fast is February 8th, 2027, your makeup days have to fit before
          then. The days immediately before are the worst time to discover that: by February 6th you&apos;d have
          February 6th and February 7th left — two days for five fasts, which doesn&apos;t work. Count what you owe
          in December or January instead, while the arithmetic still has room in it, and pace the makeup days through
          Shaʿban. <Link href="/blog/how-to-prepare-for-ramadan">How to prepare for Ramadan</Link> works through a
          full example with a real Sheffield timetable.
        </p>
        <h2>When will Ramadan timetables be published?</h2>
        <p>
          Mosque by mosque, in the weeks before the month begins — and not all at once. Some mosques publish a full
          Ramadan timetable months ahead; others confirm their arrangements closer to Shaʿban, once the month&apos;s
          congregational times are settled. That&apos;s why this page gives you expected dates to plan around, while
          the actual suhoor and iftar times come from your mosque&apos;s own Ramadan file. As mosques publish theirs
          for 2027, they&apos;ll appear on the <Link href="/ramadan/timetables">Ramadan timetables page</Link>. If
          your mosque publishes a timetable we don&apos;t have yet, sending it to us through the contact page gets it
          listed for everyone else in your city too.
        </p>
        <p>          Al-Babarti, commenting on al-Marghinani&apos;s <em>al-Hidāya</em> in <em>al-ʿInāya ʿalā al-Hidāya</em>,
          vol. 2, p. 313, states the ruling for the doubtful case:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;وينبغي للناس أن يلتمسوا الهلال في اليوم التاسع والعشرين من شعبان، فإن رأوه صاموا، وإن غم عليهم أكملوا
            عدة شعبان ثلاثين يومًا ثم صاموا&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;People should seek the crescent on the twenty-ninth day of Shaʿban. If they see it, they fast. If it
          is obscured from them, they complete the count of Shaʿban at thirty days, then fast.&rdquo; His reason is
          worth holding onto: the original state is that the month continues, and it isn&apos;t left except on
          evidence.
        </p>
        <p>
          Read more: <Link href="/blog/how-to-prepare-for-ramadan">How to prepare for Ramadan</Link>
        </p>
        <h2>What should you do next?</h2>
        <p>
          Ramadan timetables are published mosque by mosque, and suhoor and iftar times depend on the adhan times your
          mosque uses. When mosques publish their Ramadan 2027 timetables, we list them on the{" "}
          <Link href="/ramadan/timetables">Ramadan timetables page</Link>. Until then, read{" "}
          <Link href="/blog/suhoor-and-iftar">what is suhoor and iftar?</Link> and check your{" "}
          <Link href="/mosques">local mosque&apos;s page</Link>. Still owe makeup fasts from Ramadan 2026? Count them
          now, while Sha&apos;ban still has room — <Link href="/blog/how-to-prepare-for-ramadan">preparing for
          Ramadan</Link> works through the maths with a real timetable.
        </p>
      </>
    ),    sources: [
      bukhari(1909, 3062),
      turath("al-Babarti, al-ʿInaya ʿala al-Hidaya (commenting on al-Marghinani), vol. 2, p. 313", 9403, 831),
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
      "Eid al-Fitr 2027 is expected on Tuesday, March 9th or Wednesday, March 10th, 2027, confirmed the night before. Eid prayer time is set by your mosque after sunrise — here's how to find yours.",
    published: "2026-12-11",
    ramadan: true,
    body: (
      <>
        <p>
          Short answer: Eid al-Fitr 2027 is expected to fall on <strong>Tuesday, March 9th, 2027</strong> or{" "}
          <strong>Wednesday, March 10th, 2027</strong>, depending on whether Ramadan runs to 29 or 30 days and on how
          the new month is confirmed. There&apos;s no single confirmed date until the evening before, and Eid prayer
          time isn&apos;t calculated at all — each mosque announces its own Eid prayer, in the morning after sunrise.
        </p>
        <h2>Why are there two possible dates?</h2>
        <p>
          Do the count from the expected start. If the first fast is Monday, February 8th, 2027, and February 2027
          has 28 days, then February 8th to February 28th inclusive is 21 days (28 minus 8, plus 1, equals 21). The
          29th day of Ramadan is therefore March 8th: day 22 is March 1st, so day 29 is March 8th. If the crescent is
          sighted that evening, Eid is March 9th. If Ramadan completes thirty days, its last day is March 9th and Eid
          is March 10th. Calculation-based calendars (such as Umm al-Qura) place Eid on Tuesday, March 9th,
          2027. Communities that wait for the sighting of the Shawwal crescent may complete the month and celebrate on
          Wednesday, March 10th, 2027. Both dates circulate because they come from different, well-established methods
          — not because one side has made a mistake.
        </p>
        <h2>When is it confirmed?</h2>
        <p>          On the evening of the 29th day of Ramadan — expected to be Monday, March 8th, 2027 if your community&apos;s
          first fast is February 8th. The sighting report itself is quoted in{" "}
          <Link href="/blog/when-is-ramadan-2027">When is Ramadan 2027?</Link> Allah تبارك وتعالى describes the end
          of the fasting prescription in these words:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;وَلِتُكْمِلُوا الْعِدَّةَ وَلِتُكَبِّرُوا اللَّهَ عَلَىٰ مَا هَدَاكُمْ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;…so that you complete the count, and magnify Allah تبارك وتعالى for having guided you.&rdquo;
          (Qur&apos;an 2:185) &ldquo;Completing the count&rdquo; is the phrase in the verse; how the count is completed in a doubtful
          case is what the sighting report governs — 29 days seen, or 30 completed. If the crescent is sighted, the next day is 1 Shawwal and Eid. If not, Ramadan completes
          thirty days and Eid follows a day later. This is why Eid plans are often confirmed at short notice: check
          with your mosque that evening rather than assuming from a calendar printed months earlier.
        </p>
        <h2>What time is Eid prayer?</h2>
        <p>
          Eid prayer is prayed in the morning, after sunrise, and the time is set by the mosque or prayer ground
          hosting it. Many mosques hold more than one sitting on Eid morning because of numbers. There&apos;s no
          reliable national &ldquo;Eid prayer time&rdquo; to look up — the time for you is the time at the mosque
          you&apos;ll attend:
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
        <p>
          Ibn Hajar al-Haytami, in <em>al-Minhāj al-Qawīm</em>, vol. 1, p. 190, writes:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;ووقتها بعد طلوع الشمس إلى الزوال، ويسن تأخيرها إلى الارتفاع&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;Its time is after the rising of the sun until the sun passes its meridian, and it is recommended to
          delay it until the sun has risen [a spear&apos;s length].&rdquo;
        </p>        <h2>What does &ldquo;after sunrise&rdquo; mean in clock time?</h2>
        <p>
          It means the window opens at sunrise. Ibn Hajar al-Haytami&apos;s text (quoted near the end of this post)
          opens Eid prayer&apos;s time at sunrise and recommends delaying it until the sun has risen further — a
          spear&apos;s length, in the classical description — while recording stricter views that don&apos;t reopen
          it until that rise. No minute conversion is given in the text, and none should be invented: a spear&apos;s
          length isn&apos;t fifteen minutes in any source we&apos;re citing. What you can do with a timetable is find
          shurooq (sunrise) — Muslim Welfare House Sheffield lists it at 08:08 on December 11th, 2026 — and know the
          window opens there. The actual Eid time is your mosque&apos;s announcement, closer to the date.
        </p>
        <h2>What if your mosque announces the other date?</h2>
        <p>
          Then follow your mosque. If a calculation-based calendar says Tuesday, March 9th, 2027 and your mosque
          announces Wednesday, March 10th, 2027 after completing the month to thirty days, your Eid is the Wednesday
          — and the Tuesday is simply a normal day for your community. Families sometimes split across this, with
          relatives in different cities celebrating on different days. It isn&apos;t anybody&apos;s maths you&apos;ve
          got wrong; it&apos;s two established methods reaching two different evenings. The practical move is the one
          from the confirmation section above: check your mosque&apos;s announcement on the evening of March 8th,
          2027, and plan the morning around that.
        </p>
        <h2>What should you sort out before Eid morning?</h2>
        <p>
          Three things, and none of them benefit from being left until the day. First, Zakat al-Fitr, which is due
          before the Eid prayer — if you&apos;re giving food, it needs to reach people before you leave for the
          mosque, not after you get home. Second, the mosque itself: which sitting you&apos;re aiming for, how
          you&apos;re getting there, and where you&apos;ll park when half the neighbourhood has the same idea at the
          same time. Third, the announcement check on the evening of March 8th, 2027, because until that evening
          &ldquo;March 9th or March 10th&rdquo; is a prediction, not a plan. Sort those three on March 7th and Eid
          morning becomes what it should be: a walk to prayer, not a sequence of discoveries.
        </p>        <p>
          Read more: <Link href="/blog/zakat-al-fitr">What is Zakat al-Fitr?</Link>
        </p>
        <h2>What should you do next?</h2>
        <p>          Zakat al-Fitr is due before the Eid prayer (Sahih al-Bukhari 1503), so settle it before you leave for the
          mosque — giving it afterwards still counts as charity, but it no longer carries the fitr timing.{" "}
          <Link href="/blog/zakat-al-fitr">what is Zakat al-Fitr?</Link> covers who pays, what is due, and when it
          must be given. For the expected start of the month itself, see{" "}
          <Link href="/blog/when-is-ramadan-2027">When is Ramadan 2027?</Link> And on the evening of March 8th, 2027,
          check your mosque&apos;s announcement before you plan the morning.
        </p>
      </>
    ),
    sources: [
      quran("2:185"),
      turath("Ibn Hajar al-Haytami, al-Minhaj al-Qawim, vol. 1, p. 190", 9973, 193),
      turath("al-Nawawi, al-Majmuʿ, vol. 4, p. 513", 2186, 2170),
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
      "Websites disagree by a day because Hijri calendars use different methods — and your Islamic date changes at sunset, not midnight. How to convert, with December 11th, 2026 worked through.",
    published: "2026-12-11",
    body: (
      <>        <p>
          Short answer: it depends which calendar you ask, which is why this answer is dated. As of Friday, December
          11th, 2026: Umm al-Qura calculators give 2 Rajab 1448 AH that day, while Moon Sighting UK&apos;s forecast
          had Rajab beginning on December 11th for Morocco but December 12th for UK-only sighting — so under that
          reckoning, December 11th daytime in the UK is still the last day of Jumada al-Akhirah. After sunset the
          date ticks over anyway. For today&apos;s date right now, check the Hijri date shown alongside the prayer
          times on our home page; this post explains why the answers differ, when your Islamic date actually changes,
          and how a conversion is worked out.
        </p>
        <h2>What is the Hijri calendar?</h2>
        <p>
          It&apos;s a lunar calendar: months of 29 or 30 days counted from the new moon, twelve months in a year of
          about 354 days. Allah تبارك وتعالى says:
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
          (Qur&apos;an 9:36) Because a lunar year is about eleven days shorter than the solar year, Hijri months work
          their way through the seasons: Ramadan falls in February in 2027, then keeps drifting earlier year by year.
        </p>
        <h2>Why do websites disagree by a day?</h2>
        <p>
          Three reasons, and December 11th, 2026 shows all three at once. First, method: some calendars use the Umm
          al-Qura calculation, others use astronomical criteria, others wait for reported sightings — and those
          methods can put the start of Rajab a day apart. One converter gave December 10th, 2026 as 1 Rajab 1448 AH
          (2 Rajab on December 11th), while another Islamic date page still showed 1 Rajab on December 11th itself.
          Second, place: the crescent is sighted, or not, in particular skies, so neighbouring countries can start a
          month on different days. Third, the sunset rule below.
        </p>
        <h2>When does your Hijri date change?</h2>
        <p>
          At sunset, not at midnight. The Islamic day begins in the evening — which is why the first Taraweeh of
          Ramadan is prayed on the night before the first fast. So on December 11th, 2026, the daytime date and the
          date after Maghrib aren&apos;t the same number: once the sun sets, 2 Rajab (or 3 Rajab, on a calendar
          running a day ahead) has already begun where you are. Prayer timetables encode this without making a fuss
          about it: the evening prayer you&apos;re about to pray belongs, Islamically, to tomorrow.
        </p>
        <h2>How do you convert a date?</h2>        <p>
          Work it from a known anchor, with both intervening month lengths from the same calendar. Anchor:
          Umm al-Qura puts 1 Rajab 1448 AH on December 10th, 2026 and 1 Shaʿban on January 9th, 2027 — so Rajab has
          30 days there; Sha&apos;ban then runs to February 8th, 2027 (1 Ramadan), another 30 days. From 1 Rajab
          (December 10th) to 1 Ramadan (February 8th) is 30 + 30 = 60 days, so December 11th — 59 days before
          February 8th (20 days to December 31st, plus 31 in January, plus 8: 20 + 31 + 8 = 59) — is day 60 − 59 = 2
          Rajab. The civil tabular calendar instead has a 30-day Rajab followed by a 29-day Shaʿban: 30 + 29 = 59
          days, putting December 11th at 1 Rajab. Same anchor dates, different month lengths, a day apart — that
          arithmetic is the whole disagreement in miniature.
        </p>
        <h2>Which Hijri months should you know?</h2>
        <p>
          Twelve, in order: Muharram, Safar, Rabiʿ al-Awwal, Rabiʿ al-Thani, Jumada al-Ula, Jumada al-Akhirah, Rajab,
          Shaʿban, Ramadan, Shawwal, Dhul Qaʿdah, Dhul Hijjah. Count Rajab&apos;s position: it&apos;s the 7th month,
          which is why Rajab dates are written 1448/7 — month 7 of year 1448. The three months people check most are
          Shaʿban, because its end decides Ramadan; Ramadan itself, the fasting month; and Dhul Hijjah, whose 9th day
          is Arafah and whose 10th is Eid al-Adha. If you can place those three, you can place most of the year: on
          December 11th, 2026 you&apos;re in Rajab, two months before Ramadan — which is why the Ramadan planning
          posts are already live in December.
        </p>
        <h2>Which calendar does your mosque use?</h2>
        <p>
          The one it announces. Some UK mosques follow sighting reports, some follow Umm al-Qura, some follow the
          calendar of a home country — and their Ramadan and Eid announcements differ by a day accordingly, as the{" "}
          <Link href="/blog/when-is-ramadan-2027">Ramadan 2027</Link> dates show. Masjidly displays the Umm al-Qura
          Hijri date on the home page because it&apos;s the calculated calendar most converters use; it&apos;s a
          display aid, not a ruling. When a date has consequences — the start of a fast, Eid morning — your
          mosque&apos;s announcement outranks every website, including ours.
        </p>
        <p>
          Conversion apps are fine for what they are — counters, not authorities. They&apos;ll tell you December
          11th, 2026 is Rajab 1448 within a day, every time, and for most purposes (letters, diaries, checking how
          far Ramadan is) within-a-day is exactly right. It&apos;s only when a date triggers an obligation — a fast
          beginning, Eid morning — that the ±1 day matters, and those dates are precisely the ones your mosque
          announces locally. Use apps to plan; use your mosque to decide.
        </p>
        <p>
          Al-Baji, explaining the hadith wording about estimating the month, writes — quoted in the journal of the
          International Islamic Fiqh Academy, vol. 3, p. 1214:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;قدروا الشهر وتقديره إتمام الشهر الذي أنت فيه ثلاثين، لأن الشهر إنما يكون تسعة وعشرين يومًا
            بالرؤية، فأما بالتقدير فلا يكون إلا ثلاثين&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;Estimate the month — and estimating it means completing the month you are in at thirty, because the
          month is twenty-nine only by sighting; by estimation it can only be thirty.&rdquo;
        </p>
        <p>          When the crescent can&apos;t be seen, the month you&apos;re in is completed to thirty — which is why
          counted calendars and sighted months can sit a day apart while each follows its own rule.
        </p>
        <p>
          Read more: <Link href="/blog/when-is-ramadan-2027">When is Ramadan 2027?</Link>
        </p>
        <h2>What should you do next?</h2>
        <p>          Masjidly shows the Hijri date alongside the Gregorian date on the <Link href="/">home page</Link>, using
          the Umm al-Qura calendar for that Gregorian date — so if a converter somewhere disagrees with us by a day,
          now you know why. (Our home display ticks over at midnight on the Gregorian date; Islamically, your date
          changes at sunset.) For anything that
          actually depends on the date — fasting, Eid, appointments at the mosque — follow your mosque&apos;s
          announcement, and check today&apos;s adhan and iqamah on <Link href="/mosques">your mosque&apos;s page</Link>.
        </p>
      </>
    ),
    sources: [
      quran("9:36"),
      turath("Majallat Majmaʿ al-Fiqh al-Islami, vol. 3, p. 1214 (quoting al-Baji)", 8356, 2438),
      {
        label: "HNCO, “Islamic Date Today” (1 Rajab on December 11th, 2026)",
        href: "https://hnco.org.uk/prayer-times/islamic-date-today/",
      },
      {
        label: "Today's Islamic Date, Umm al-Qura calendar (1 Rajab on December 10th, 2026)",
        href: "https://todaysislamicdate.com/en/",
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
          It&apos;s the festival on the 10th of Dhul Hijjah, the last month of the Hijri year, marking the season of
          Hajj. Allah تبارك وتعالى says:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">&ldquo;فَصَلِّ لِرَبِّكَ وَانْحَرْ&rdquo;</p>
        </blockquote>
        <p>
          &ldquo;So pray to your Lord تبارك وتعالى and sacrifice.&rdquo; (Qur&apos;an 108:2) The prayer and the
          sacrifice are the two acts the verse pairs together — which is why Eid al-Adha, unlike Eid al-Fitr, is
          bound up with the qurbani (sacrifice) arranged around it.
        </p>
        <h2>How do the two possible dates arise?</h2>
        <p>
          Count forward from Ramadan. If the first fast of Ramadan 1448 AH is Monday, February 8th, 2027, then three
          lunar months follow: Ramadan, Shawwal, and Dhul Qaʿdah. Shortest case: 29 + 29 + 29 = 87 days, putting 1
          Dhul Hijjah on May 6th (February 8th + 87 days), and Eid — the 10th — nine days later, on May 15th.
          Longest case: 30 + 30 + 30 = 90 days, putting 1 Dhul Hijjah on May 9th and Eid on May 18th. Calculated calendars settle inside that range: the Umm al-Qura calculation lands on Sunday, May 16th, 2027 as 10 Dhul
          Hijjah, while the ICU arithmetic (civil) calendar puts 10 Dhul Hijjah on May 17th — the same date Moon
          Sighting UK forecasts from a projected May 8th start to the month. Same festival, same
          method question as Eid al-Fitr — the date your mosque announces is the one that counts for you.
        </p>
        <h2>When is the Day of Arafah?</h2>
        <p>
          The 9th of Dhul Hijjah, the day before Eid: Saturday, May 15th, 2027 on the calculated calendar, or Sunday,
          May 16th if the month runs a day later.           Pilgrims gather on the plain of Arafat that day — that wuquf is fixed by the Hajj calendar — and the fast
          of Arafah is kept by many Muslims at home on their own community&apos;s date for the 9th, which may differ
          by a day. If you plan to fast it, confirm the date with your mosque in the
          week itself — it moves with the same sighting decision as Eid.
        </p>
        <h2>What time is Eid al-Adha prayer?</h2>
        <p>
          In the morning, after sunrise, at a time your mosque announces — often with more than one sitting at large
          mosques, and sometimes at an Eid prayer ground. One ordering point matters if you&apos;re used to Friday:
          at Jumu&apos;ah the khutbah comes before the prayer, but at Eid the khutbah comes after it.
        </p>
        <h2>Who goes to Eid al-Adha prayer?</h2>
        <p>
          In practice, whole households: men, women and children, in numbers big enough that many mosques overflow
          into halls and grounds and run repeat sittings. That scale is the Eid al-Adha difference from an ordinary
          Friday — and it affects your morning. Arrive early enough to park, expect the prayer area to fill, and
          agree a meeting point with family in case you get separated in the crowd. If your mosque asks people to
          bring their own prayer mat for an outdoor Eid ground, that instruction will be in its announcement — check
          the mosque&apos;s page that week rather than discovering it in the car park.
        </p>
        <p>
          Al-Nawawi, reporting the distinction drawn in his school in <em>al-Majmūʿ</em>, vol. 4, p. 513, writes:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;وفرقوا بين الجمعة والعيد حيث كانت خطبة الجمعة قبلها والعيد بعدها&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;And they distinguished between Jumu&apos;ah and Eid, since the khutbah of Jumu&apos;ah comes before
          it [the prayer], and that of Eid after it.&rdquo; Practical upshot: on Eid morning the prayer itself is the
          first thing — arrive for the prayer time, not expecting a sermon first.
        </p>
        <h2>What happens on Eid al-Adha morning?</h2>
        <p>
          The prayer comes after sunrise, at the time your mosque announces — and because the khutbah follows the
          prayer at Eid, there&apos;s no sermon to arrive early for in the Jumu&apos;ah sense. Large mosques often
          run several sittings, so check whether yours needs booking or an early arrival. After the prayer, the
          qurbani arrangements begin: animals slaughtered on behalf of households, meat shared with family, friends
          and people in need. If you booked through a charity, distribution may happen the same day or over the
          following days — the charity confirms the details when you book, so read that confirmation rather than
          assuming a time.
        </p>
        <h2>How long does Eid al-Adha last?</h2>
        <p>          The festival sits on the 10th of Dhul Hijjah, and the following days — the 11th to the 13th, the days of
          Tashriq — are part of the Eid period, with visiting and qurbani shared across them. Schools differ on the
          final day by which qurbani can be offered, so follow your mosque&apos;s or charity&apos;s stated window.
          In the UK that makes it a short working-week disruption rather than a single morning: if Eid falls on
          Sunday, May 16th or Monday, May 17th, 2027, expect family and mosque plans to spread across the weekend
          and into the first days of the week. If you need time off work, ask early and give both possible dates —
          employers understand a sighting-confirmed festival better when they&apos;ve heard about it in advance.
        </p>
        <p>
          Read more: <Link href="/blog/eid-al-fitr-2027">Eid al-Fitr 2027: expected date and Eid prayer time</Link>
        </p>
        <h2>What should you do next?</h2>
        <p>
          If you&apos;re arranging qurbani, book it with your mosque or charity once the expected dates are published
          — the sacrifice follows the Eid prayer, so the confirmed date that week drives the logistics. Find your
          mosque in the <Link href="/mosques">mosque directory</Link> and check its Eid arrangements in the days
          before, and see <Link href="/blog/hijri-date-today">what the Hijri date today is</Link> if the Dhul Hijjah
          dates on different calendars are confusing you.
        </p>
      </>
    ),
    sources: [
      quran("108:2"),
      turath("al-Nawawi, al-Majmuʿ, vol. 4, p. 513", 2186, 2170),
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
      "Fajr 2, Dhuhr 4, Asr 4, Maghrib 3, Isha 4 — 17 obligatory rak'ahs a day, plus 12 sunnah rawatib. The counts, the maths, and where schools differ.",
    published: "2026-12-11",
    body: (
      <>
        <p>          Short answer: the five obligatory (fard) prayers total 17 rakʿahs on an ordinary day — Fajr 2, Dhuhr 4,
          Asr 4, Maghrib 3, Isha 4. Add the sunnah prayers attached to them (the rawatib) in the commonly taught
          pattern and there are 12 more: 2 before Fajr, 4 before and 2 after Dhuhr, 2 after Maghrib, 2 after Isha.
          That&apos;s 17 + 12 = 29 rakʿahs across the day for someone who keeps them all. Schools differ on which
          sunnahs are emphasised, so treat the second tally as the common teaching, not a universal checklist.
        </p>
        <h2>What are the obligatory counts?</h2>
        <p>
          They&apos;re fixed and agreed: Fajr is 2 rakʿahs, Dhuhr 4, Asr 4, Maghrib 3, and Isha 4. One rakʿah is one
          unit: standing recitation, bowing, and two prostrations. Add them up as the worked example: 2 + 4 + 4 + 3 +
          4 = 17. No school disputes the fard counts for an ordinary resident day — the differences between schools sit in
          the sunnah prayers around them, and in details of how each unit is performed. (Maghrib shows how counts
          get muddled: its 3 fard rakʿahs plus the 2 sunnah afterwards make 5 prayed in sequence, 3 + 2 = 5 — so
          anyone quoting you a different Maghrib total is counting something else as well.) Two qualifications belong
          here: on Fridays Jumu&apos;ah&apos;s 2 replace Dhuhr&apos;s 4 for those attending, and travel shortening
          changes the applicable counts — the Friday and travel cases get their own sections below.
        </p>
        <h2>What are the sunnah prayers attached to each fard?</h2>
        <p>
          The rawatib are the regular sunnah prayers the Prophet (peace be upon him) was reported to pray alongside
          the obligatory ones. The twelve most commonly taught are: 2 before Fajr; 4 before Dhuhr and 2 after it; 2
          after Maghrib; and 2 after Isha. Count those: 2 + 4 + 2 + 2 + 2 = 12. There are also well-known reports of
          extra voluntary prayers — 4 before Asr being the famous one — which is why some counts you&apos;ll see go
          higher than twelve. On Asr specifically, al-Nawawi notes there&apos;s no mention in the two Sahih
          collections, while reports in Abu Dawud and al-Tirmidhi encourage praying before it.
        </p>
        <h2>Do all schools count the sunnahs the same way?</h2>
        <p>
          No — and this is where honest confusion starts. A summary of the disagreement records counts of sixteen
          (adding 4 before Asr), eighteen (adding 2 more after Dhuhr), or fourteen, depending on which reports each
          school emphasises. The Maliki school is noted for restricting the regular rawatib mainly to Fajr, treating
          the rest as voluntary rather than fixed sunnahs. None of this touches the 17 obligatory rakʿahs: it&apos;s
          disagreement about the voluntary frame around them, taught differently in different mosques.
        </p>
        <h2>What changes on Fridays?</h2>
        <p>
          The four obligatory rakʿahs of Dhuhr are replaced by the two of Jumuʿah. Everything else stays in place:
          the sunnah prayers before Dhuhr on other days don&apos;t transfer to Friday lunchtime in the same way, and
          the two sunnahs after the Friday prayer complete the pattern. So Friday&apos;s obligatory count is Fajr 2 +
          Jumu&apos;ah 2 + Asr 4 + Maghrib 3 + Isha 4 = 15, not 17. It&apos;s also why arriving late on Friday costs
          you more than arriving late on a weekday: miss the khutbah and prayer and there&apos;s no identical
          replacement waiting in the timetable. Our{" "}
          <Link href="/blog/jummah-prayer-time">Jumu&apos;ah time post</Link> explains how to check your mosque&apos;s
          Friday time.
        </p>
        <h2>Can you count the sunnahs at home?</h2>
        <p>
          Yes — and many people keep the rawatib at home rather than at the mosque, especially the ones before and
          after work. The think-through is practical: the two before Fajr fit after the Fajr adhan at home before you
          leave; the Dhuhr ones fit around lunch; Maghrib and Isha ones take minutes once you&apos;re home. If your
          commute makes some of them unrealistic on weekdays, keep the ones you can keep consistently rather than
          attempting all twelve and abandoning the habit by Wednesday. Consistency, in the reports about the sunnahs,
          is the point of calling them rawatib — regular, attached, kept.
        </p>
        <h2>How do you remember the counts?</h2>
        <p>
          By the shape of the day. Read the obligatory numbers in order — 2, 4, 4, 3, 4 — and notice the symmetry:
          a short dawn prayer, two long midday-and-afternoon prayers, the odd three at sunset, and four to close the
          day. The sunnah frame hangs off the same pegs: two before the dawn pair, the big block around midday, two
          after sunset&apos;s three, two after the night&apos;s four. Learn the fard pattern first, because it never
          changes; then attach the sunnahs one at a time as habit allows. A count you can recite is a count you can
          pray without panic when you&apos;re joining a congregation mid-prayer and need to know what comes next.
        </p>
        <p>
          Al-Fayumi, summarising al-Nawawi&apos;s commentary on Sahih Muslim (vol. 6, p. 8), in{" "}
          <em>Fatḥ al-Qarīb al-Mujīb</em>, vol. 4, p. 123, writes:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;وهي اثنتا عشرة ركعة، وقد وردت مبينة… وليس للعصر ذكر في الصحيحين&rdquo;
          </p>
        </blockquote>
        <p>          &ldquo;They are twelve rakʿahs, set out in detail… and [in that discussion of the regular sunnahs] Asr has
          no mention in the two Sahih collections.&rdquo;
        </p>
        <p>
          Read more: <Link href="/blog/adhan-and-iqamah">Adhan and iqamah: what&apos;s the difference?</Link>
        </p>
        <h2>How does this connect to the timetable?</h2>
        <p>
          The sunnah before Fajr is prayed after the Fajr adhan; the sunnah before Dhuhr sits between the Dhuhr adhan
          and its iqamah — which is why that gap exists at many mosques. So the counts above aren&apos;t abstract: they&apos;re
          what fills the adhan-to-iqamah window you see on a mosque timetable. If you arrive at the mosque just
          before iqamah, you&apos;re likely walking past people finishing the rawatib.
        </p>
        <h2>What should you do next?</h2>
        <p>
          Pray the 17 obligatory rakʿahs on time first — that&apos;s the non-negotiable core. Then add sunnahs as
          you&apos;re able, following your school&apos;s teaching; your mosque&apos;s imam is the best guide to which
          counts your community keeps. Find the times on <Link href="/mosques">your mosque&apos;s page</Link>, and see{" "}
          <Link href="/how-to/find-your-mosques-iqamah-times">how to find your mosque&apos;s iqamah times</Link> if you&apos;re
          still getting your bearings.
        </p>
      </>
    ),    sources: [
      turath("Sahih Muslim 728 (twelve rakʿahs)", 1727, 1649),
      turath("al-Tirmidhi 430 (voluntary prayer before Asr)", 7895, 751),
      turath("al-Fayumi, Fath al-Qarib al-Mujib, vol. 4, p. 123 (summarising al-Nawawi, Sharh Muslim 6/8)", 660, 2277),
      turath("Ibn Taymiyya, in al-Durra fi-l-Hajj wa-l-ʿUmra, vol. 1, p. 43 (17 fard rakʿahs)", 30133, 39),
    ],
  },
  {
    slug: "wudu-steps",
    title: "How to perform wudu, step by step",
    description:
      "Wudu in order: hands, mouth, nose, face, arms to the elbows, head, feet to the ankles. What the Qur'an specifies, what scholars agree on, and where schools differ.",
    published: "2026-12-11",
    body: (
      <>
        <p>
          Short answer: wash your hands, rinse your mouth and nose, wash your face, wash each arm up to the elbows,
          wipe your head, then wash each foot up to the ankles — in that order, before prayer. The Qur&apos;an lists
          the limbs; the step-by-step order is how mosques teach it. This post walks through the sequence, flags
          where schools differ, and keeps the obligatory core separate from the recommended extras.
        </p>
        <h2>What does the Qur&apos;an specify?</h2>
        <p>Allah تبارك وتعالى says:</p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;يَا أَيُّهَا الَّذِينَ آمَنُوا إِذَا قُمْتُمْ إِلَى الصَّلَاةِ فَاغْسِلُوا وُجُوهَكُمْ وَأَيْدِيَكُمْ
            إِلَى الْمَرَافِقِ وَامْسَحُوا بِرُءُوسِكُمْ وَأَرْجُلَكُمْ إِلَى الْكَعْبَيْنِ&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;O you who believe, when you stand for prayer, wash your faces and your hands to the elbows, wipe your
          heads, and wash your feet to the ankles.&rdquo; (Qur&apos;an 5:6) Four categories in one verse: face, arms,
          head (wiped, not washed), feet. Count them: 4 — and every step-by-step list you&apos;ll ever see is those
          four, in Qur&apos;anic order, with preliminaries added.
        </p>
        <h2>What are the steps, in order?</h2>
        <ol>
          <li>
            <strong>Intention.</strong> Form the intention for wudu in your heart as you begin. There&apos;s no set
            verbal formula you have to pronounce.
          </li>
          <li>
            <strong>Wash both hands</strong> three times, interlacing the fingers — this is also the hand-washing
            taught for waking up.
          </li>
          <li>
            <strong>Rinse the mouth</strong> three times, then <strong>sniff water into the nose</strong> and blow it
            out, three times.
          </li>
          <li>
            <strong>Wash the face</strong> three times, from forehead to chin and ear to ear, making sure water
            reaches the whole face.
          </li>
          <li>
            <strong>Wash the right arm to the elbow</strong> three times, then the left — run the water over the
            elbow as well, don&apos;t stop short of it.
          </li>
          <li>
            <strong>Wipe the head</strong> once with wet hands, front to back — and, in the teaching of many schools,
            wipe the ears too.
          </li>
          <li>
            <strong>Wash the right foot to the ankles</strong> three times, working between the toes, then the left
            foot the same way.
          </li>
        </ol>        <p>
          Count the acts: hands, mouth, nose, face, two arms, head, two feet — nine steps, covering the four Qur&apos;anic
          categories. On repetitions, schools differ: the washing of each limb is the obligatory core, and rinsing
          the mouth and nose is itself required in the Hanbali school — so the “short” version that skips them is
          only short if your school treats them as sunnah. When in doubt, follow your school&apos;s teaching, as
          taught at your mosque.
        </p>
        <h2>Do schools differ on any of this?</h2>
        <p>
          On the limbs, barely: the scholars record consensus that washing the face, the hands to the elbows, the
          feet to the ankles, and wiping the head are obligatory, citing this very verse. Where schools differ is in
          the details around the edges — how many repetitions are sunnah versus required, whether the ears are wiped
          with the head, and related points. The practical rule: learn wudu the way your mosque teaches it, and
          don&apos;t copy a checklist from a different school&apos;s poster and panic that you&apos;ve done it wrong.
        </p>
        <h2>What breaks wudu?</h2>        <p>
          The commonly taught breaks are: passing urine or stool, passing wind, deep sleep in which control is lost,
          fainting or intoxication, and heavy bleeding from a wound in the Hanafi school&apos;s teaching. Using the
          toilet is itself a break — relieve yourself, clean yourself, then make wudu afresh before praying. The
          schools differ on details at the edges — a light doze sitting up is treated differently from deep sleep,
          for example — so learn the list your mosque teaches and follow that. The safe default when you&apos;re
          unsure whether your wudu still stands: renew it. Nobody was ever criticised for praying with fresh wudu.
        </p>
        <h2>What if you&apos;re out and about?</h2>
        <p>
          Wudu travels well: a sink, a bottle of water, and a few minutes is all it takes, and most mosques have
          ablution facilities for exactly this reason. Two practical notes. First, roll your sleeves up properly
          before you start — wet sleeves pushed only halfway are how elbows get missed. Second, if you&apos;re
          wearing socks and your school permits wiping over them, that ruling has conditions (put on in a state of
          wudu, kept clean, time limits) — check your school&apos;s conditions rather than copying a viral video.
          When in doubt, the ablution area at your mosque, with people who do this daily, is the fastest teacher.
        </p>
        <h2>Do you need fresh wudu for every prayer?</h2>
        <p>          The schools differ on the emphasis here. That one wudu can carry you through several prayers is not a
          one-school peculiarity: Muslim reported that Prophet Muhammad (peace be upon him) prayed several prayers
          with a single wudu on the day of the conquest of Makkah (Sahih Muslim 277). Other schools teach renewal
          before each obligatory prayer more strictly. Both positions are taught openly in UK mosques, so
          the reliable move is to follow what your mosque teaches rather than policing other worshippers whose
          ablution routine looks different from yours. If you&apos;re unsure where you stand, renewing your wudu
          costs two minutes and settles the question for your own prayer.
        </p>
        <p>
          Ibn ʿAbd al-Barr, in <em>al-Tamhīd</em>, vol. 4, p. 31 — quoted in{" "}
          <em>Mawsūʿat Aḥkām al-Ṭahāra</em>, vol. 2, p. 397 — writes:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">          &ldquo;أجمعوا على أن غسل الوجه واليدين إلى المرفقين والرجلين إلى الكعبين ومسح الرأس فرضٌ ذلك كله، لا خلاف
          علمته في شيء من ذلك إلا في مسح الرجلين وغسلهما&rdquo;
          </p>
        </blockquote>
        <p>          &ldquo;They agree that washing the face, the hands to the elbows and the feet to the ankles, and wiping the
          head, are all obligatory — I know of no disagreement in any of that, except over wiping the feet versus
          washing them.&rdquo;
        </p>
        <p>
          Note the qualification in his own sentence: the agreement covers the limbs and the head-wipe, with the
          feet as the recorded exception — which is why the step list above flags school differences rather than
          pretending there are none. Bukhari&apos;s collection also preserves Humran&apos;s report describing
          ʿUthman&apos;s wudu step by step, the narration behind the sequence mosques teach.
        </p>
        <p>
          Read more: <Link href="/blog/adhan-and-iqamah">Adhan and iqamah: what&apos;s the difference?</Link>
        </p>
        <h2>What should you do next?</h2>
        <p>
          If your wudu has lapsed, renew it before you set out — arriving at the mosque already in wudu saves the
          scramble. Check today&apos;s prayer times on <Link href="/mosques">your mosque&apos;s page</Link>, and if
          you&apos;re learning the rope, ask about wudu at the mosque itself: the ablution area is where it&apos;s
          taught best.
        </p>
      </>
    ),    sources: [
      quran("5:6"),
      turath("Sahih Muslim 277 (several prayers with one wudu)", 1727, 586),
      turath("Sahih al-Bukhari (Humran's report of ʿUthman's wudu)", 735, 3100),
      turath("al-Dubian, Mawsuʿat Ahkam al-Tahara, vol. 2, p. 397 (quoting Ibn ʿAbd al-Barr, al-Tamhid 4/31)", 157, 859),
    ],
  },
  {
    slug: "tahajjud-time",
    title: "What time is Tahajjud prayer?",
    description:
      "Tahajjud is prayed in the last third of the night, ending at Fajr. How to work it out from your mosque's Maghrib and Fajr times, with a Sheffield example.",
    published: "2026-12-11",
    body: (
      <>        <p>
          Short answer: Tahajjud has no fixed clock time of its own. It&apos;s voluntary night prayer — prayed after
          Isha, some scholars reserving the name for prayer after sleeping — and it ends when Fajr begins. The last
          third of the night is its most distinguished part, promised in the hadith below, so people often aim for
          that window and work it out from their mosque&apos;s timetable: night start to Fajr adhan, divided into
          thirds. The worked example below does it with real Sheffield times for the night of December 11th–12th,
          2026.
        </p>
        <h2>What does the hadith say?</h2>
        <p>
          Imam al-Bukhari reported in his Sahih, on the authority of Abu Huraira, that the Prophet (peace be upon
          him) said:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;يَنْزِلُ رَبُّنَا كُلَّ لَيْلَةٍ إِلَى السَّمَاءِ الدُّنْيَا حِينَ يَبْقَى ثُلُثُ اللَّيْلِ الآخِرُ،
            فَيَقُولُ: مَنْ يَدْعُونِي فَأَسْتَجِيبَ لَهُ، مَنْ يَسْأَلُنِي فَأُعْطِيَهُ، مَنْ يَسْتَغْفِرُنِي فَأَغْفِرَ
            لَهُ&rdquo;
          </p>
        </blockquote>        <p>
          &ldquo;Our Lord تبارك وتعالى descends every night to the lowest heaven when the last third of the night
          remains, and says: Who calls on Me, that I may answer him? Who asks Me, that I may give him? Who seeks My
          forgiveness, that I may forgive him?&rdquo; (Sahih al-Bukhari 1145; Sahih Muslim 758)
        </p>
        <p>
          Tahajjud is praying into exactly that window — the last third, before Fajr closes it.
        </p>
        <h2>How do you work out the last third?</h2>
        <p>          Here&apos;s the worked example, using Muslim Welfare House Sheffield&apos;s published timetable for the
          night of Friday, December 11th, 2026: Maghrib adhan 15:50 and Isha adhan 17:57 that evening, Fajr adhan
          06:02 the next morning (Saturday, December 12th).
        </p>
        <ul>          <li>
            <strong>Counting the night from Maghrib:</strong> 15:50 to 06:02 is 14 hours 12 minutes. Divide by 3:
            14h12m ÷ 3 = 4h44m per third. Two thirds after 15:50 is 15:50 + 9h28m = 01:18. So the last third runs
            from 01:18 until Fajr at 06:02.
          </li>
          <li>
            <strong>Counting from Isha instead:</strong> 17:57 to 06:02 is 12 hours 5 minutes. A third is ≈ 4h02m.
            Two thirds after 17:57 ≈ 02:00. Last third: about 02:00 to 06:02.
          </li>
        </ul>        <p>
          Two conventions, two start times about 42 minutes apart (01:18 versus 02:00) — and both end at the same
          Fajr adhan on your mosque&apos;s timetable. Scholars discuss how the night is measured for this purpose;
          what doesn&apos;t change is the endpoint. Witr is commonly prayed with or just before Tahajjud by those who
          keep it for the end of the night — and prayer earlier in the night, after Isha and before Fajr, is still
          night prayer even if it isn&apos;t the last third.
        </p>        <h2>What about Ishraq and Duha?</h2>
        <p>
          They are daytime voluntary prayers, not night prayer. Ishraq is prayed shortly after sunrise — your
          mosque timetable lists shurooq (sunrise) every day, so count a short delay after that time rather than
          praying straight at sunrise. Duha extends through the morning until close to Dhuhr. Both are voluntary;
          neither needs a special timetable, because they hang off the shurooq and Dhuhr times you already have.
        </p>
        <h2>How many rakʿahs is Tahajjud?</h2>
        <p>          There&apos;s no fixed number — but there is a famous pattern. ʿAʾisha reported that Prophet Muhammad
          (peace be upon him) used to pray eleven rakʿahs at night, including witr, as recorded in the night-prayer
          compilations cited below. Two rakʿahs prayed sincerely in the last third carry the point of the practice:
          standing in the window the hadith describes, asking. If you&apos;re starting out, don&apos;t aim for
          eleven and fail; aim for two and witr, and let the habit grow. Length of recitation counts for more than
          racing through units, and nobody&apos;s last-third prayer is graded on quantity.
        </p>
        <h2>What if you can&apos;t trust yourself to wake?</h2>
        <p>
          Then pray witr before you sleep, and don&apos;t lose sleep over it — literally. The scholars&apos; own
          framing, in the quotation below, makes the same point: advance witr is better than missing it entirely.
          Practical steps help too: a regular sleep time after Isha, an alarm set inside the last-third window you
          calculated, and wudu done before bed so the only step between you and prayer is standing up. And if you
          wake in the last third having slept through your alarm, you haven&apos;t missed a fixed appointment —
          the window runs until Fajr, and a prayer at 04:30 with Fajr at 06:01 is still inside it.
        </p>
        <h2>Do you need adhan or iqamah for Tahajjud?</h2>
        <p>          No call is needed. Tahajjud is voluntary night prayer: usually prayed alone at home, though night prayer
          in company is also reported — Ibn ʿAbbas joined Prophet Muhammad (peace be upon him) in night prayer, as
          the same compilations record. You don&apos;t need to announce it or wait for anybody&apos;s iqamah — you
          wake, you pray, you make duʿaʾ in the window your calculation gave you. That&apos;s also why the timetable arithmetic matters: there&apos;s
          no muezzin coming to your house at the start of the last third. Your mosque&apos;s Maghrib, Isha and Fajr
          times are your starting gun.
        </p>
        <p>
          Al-Nawawi, in his commentary on Sahih Muslim (vol. 6, p. 281) — quoted in{" "}
          <em>Ṣalāt al-Muʾmin</em>, vol. 1, p. 430 — writes:
        </p>
        <blockquote>
          <p lang="ar" dir="rtl">
            &ldquo;فيه دليل صريح على أن تأخير الوتر إلى آخر الليل أفضل، لمن وثق بالاستيقاظ آخر الليل، وأن من لا يثق
            بذلك فالتقديم له أفضل&rdquo;
          </p>
        </blockquote>
        <p>
          &ldquo;In it is explicit evidence that delaying witr to the end of the night is better for the one who
          trusts he will wake at the night&apos;s end; and for the one who doesn&apos;t trust that, bringing it
          forward is better.&rdquo;
        </p>
        <p>
          Read more: <Link href="/blog/what-is-tarawih">How are Tarawih prayers performed?</Link>
        </p>
        <h2>What should you do next?</h2>
        <p>
          Open <Link href="/mosques">your mosque&apos;s timetable</Link>, take today&apos;s Maghrib or Isha and
          tomorrow&apos;s Fajr, and do the division above for your city — it takes a minute, and then the last third
          is a time you can set an alarm for. If you&apos;d rather not trust your own waking, pray witr before bed;
          al-Nawawi&apos;s point is that bringing it forward beats missing it altogether.
        </p>
      </>
    ),    sources: [
      turath("al-Qahtani, Salat al-Muʾmin, vol. 1, p. 430 (quoting al-Nawawi, Sharh Muslim 6/281; hadith: al-Bukhari 1145, Muslim 758)", 96550, 429),
      turath("Sahih Muslim 758, vol. 1 (last third of the night)", 1727, 1703),
      turath("Ibn ʿUthaymin on measuring the night, in Ahkam al-ʿIbadat, vol. 1", 2300, 2544),
    ],
  },
];
