import Link from "next/link";
import {
  ArticleTable, WidgetLargeScreenshot,
} from "./comparison";
import { Cite } from "./source-reference";
import type { Article } from "./types";

/*
 * Fiqh sources link to the exact Turath page, with the printed location in the
 * label. Translations are our own unless credited in the article.
 */
export const BLOG_ARTICLES: Article[] = [
  {
    slug: "how-to-prepare-for-ramadan",
    title: "How to prepare for Ramadan",
    description: "What to sort out in the weeks before the fast begins.",
    published: "2026-12-11",
    ramadan: true,
    body: (
      <>
        <p><strong>Before Ramadan, find out where your mosque announces the first fast, deal with any fasts you owe, and set up a first-week routine you can actually follow.</strong> You can do most of this before anyone knows the confirmed date.</p>
        <h2>What can you settle before the crescent is sighted?</h2>
        <p>Save your mosque's announcement channel and put the expected first date in your calendar with a note to check it. Also find out where the Ramadan timetable is posted. If your family uses more than one mosque, name the mosque in the group chat when you share a timetable.</p>
        <p>Make a separate note of the first evening. When Ramadan is confirmed after sunset, that can be the first night of Tarawih, even though you haven't fasted yet. Set your suhoor alarm using the next morning's <strong>Fajr begins</strong> time.</p>
        <h2>What should you do about fasts you still owe?</h2>
        <p>Start by counting the days, then make room to fast them while you can. In the Maliki school, missed Ramadan fasts ordinarily have to be made up by someone able to do so. If you had a lasting excuse or delayed makeups until another Ramadan, ask about your circumstances before assuming the rule is the same for you. <Cite n={1} /></p>
        <p>Suppose you owe four fasts and can set aside two suitable days a week. Two fasts this week and two next week clears all four. Leaving a third week free gives you room to rearrange if a day falls through. Write each day down once you complete it. By the time Ramadan starts, your record tells you what you've done.</p>
        <h2>When should you make the intention?</h2>
        <p>Once your mosque has confirmed Ramadan, intend in your heart to keep the fast. In the Maliki school, one intention can cover the uninterrupted Ramadan fast at the start of the month. If your fasting is interrupted, renew the intention when you resume. Illness and travel have further details if you're still fasting while the excuse applies. <Cite n={1} /> · <Cite n={2} /></p>
        <h2>How do you make the first week easier?</h2>
        <p>Pick a suhoor you can get ready the night before. Decide who is making iftar on workdays and which evenings you can make it to the mosque. For Qur'an, choose a regular time when you can recite attentively. A shorter session you can return to after a busy day gives your week a place for recitation.</p>
        <p>Put your plan where the people it affects can see it. If the person cooking won't get home before sunset, somebody else can have water and food ready. If one parent is going to Tarawih, agree who is looking after the children and when you can swap.</p>
        <h2>What do you check on the first night?</h2>
        <p>Confirm the date, make your intention, check the Fajr start and put your alarm on. If you plan to join Tarawih, confirm the Isha congregation too. Those few details are enough to carry you through the first evening and into the first fast.</p>
        <h2>How do you make a plan you can keep after a long day?</h2>
        <p>Try a practice evening before Ramadan. Find tomorrow's Fajr start on your timetable, set the alarm and put out what you'll need for suhoor. Then work backwards from Isha. If you're going to the mosque, check how long it takes to get home and how much sleep that leaves before the alarm. You may find that the first thing to change is when you finish your evening work.</p>
        <p>Choose what you'll keep on evenings when you're stretched. Your daily prayers and the next fast still need their times. You might move a longer Qur'an session to a free evening or change which nights you join the congregation. Agree that with your family before the week starts so everyone has the same expectations.</p>
        <p>If you're planning the last ten nights, leave some time free before you fill the diary. Use the confirmed first fast to find the evening each night begins. If you're hoping to spend time at a mosque, check its late-night access arrangements close to Ramadan.</p>
        <p>Read more: <Link href="/blog/when-is-ramadan-2027">When is Ramadan 2027?</Link> and <Link href="/blog/suhoor-and-iftar">What is suhoor and iftar?</Link></p>
      </>
    ),
    sources: [
      {
        label: "Ibn Abi Zayd al-Qayrawani, Al-Risala, fasting chapter",
        href: "https://turath.io/book/11373?page=73",
      },
      {
        label: "Al-Dardir and al-Dasuqi, Al-Sharh al-Kabir with Hashiyat al-Dasuqi, vol. 1, p. 521, the intention for a fast that must be consecutive",
        href: "https://turath.io/book/21604?page=520",
      },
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
        <p><strong>Muslims fast in Ramadan because Allah تبارك وتعالى commanded it, so that we may grow in taqwa.</strong> Taqwa means being mindful of Allah تبارك وتعالى in the choices we make, including when nobody else can see them.</p>
        <blockquote>
          <p>“O believers! Fasting is prescribed for you as it was for those before you so perhaps you will become mindful of Allah.”</p>
        </blockquote>
        <p><Cite n={1} /></p>
        <h2>Why do Muslims fast in Ramadan specifically?</h2>
        <p>Al-Nafrawi, a Maliki commentator, cites Qur'an 2:185, the hadith of the five pillars and scholarly consensus for the duty to fast Ramadan. He explains that it applies to adults who are of sound mind, able to fast and aren't on a journey that qualifies them to shorten prayer. <Cite n={2} /></p>
        <p>The verses Ibn al-Arabi comments on, 2:183 to 184, let people who are ill or travelling make up the missed days later. <Cite n={1} /></p>
        <h2>What does fasting ask of you beyond food and drink?</h2>
        <p>Al-Nafrawi explains that fasting means going without food, drink and sexual activity from true dawn until sunset, with the intention to fast. He says it helps you practise self-restraint, clear your mind and think of people who go hungry. <Cite n={2} /></p>
        <p>The fast gives you a repeated chance to put the worship of Allah تبارك وتعالى before an immediate urge. You might be alone in the kitchen before sunset, a few minutes before you can drink, and choose to wait. That same awareness can shape what you say and how you act later in the day.</p>
        <p>Ibn Abd al-Barr transmits from Abu Hurayra that the Prophet Muhammad (peace be upon him) said:</p>
        <blockquote>
          <p>“Whoever does not give up false speech and acting on it, Allah has no need of him giving up his food and drink.”</p>
        </blockquote>
        <p>Ibn Abd al-Barr explains that this expresses disapproval and a stern warning. It does not tell the person to abandon the fast. It tells him to avoid false speech so that the reward of his fast is complete. <Cite n={3} /></p>
        <h2>What does that look like in an ordinary day?</h2>
        <p>Suppose a colleague gets a detail wrong and blames you in a group chat. It's late in the afternoon, you're tired, and you're ready to send something sharp. You still need to correct the mistake. You can pause, write the actual facts, and ask to discuss it privately. Your hunger hasn't gone away. You've used that moment to practise the awareness the fast is meant to grow.</p>
        <p>Try remembering one decision like that after iftar. What was within your power to do, and what did you choose because you were fasting? It's a way to notice the part of the fast nobody else gets to see.</p>
        <h2>How does the Qur'an fit into the day?</h2>
        <p>If you read Qur'an in Ramadan, ask what you're taking from it today. You might read a few verses after Fajr and look up their meaning. When you return to the same passage, think about where it applies in your day.</p>
        <h2>Why does the fast begin and end at specific times?</h2>
        <p>Al-Nafrawi cites Qur'an 2:187 to explain when to begin and end the fast. You can take suhoor before dawn and break your fast when the sun sets. That pattern gives the month a rhythm even when you're working shifts or travelling. <Cite n={2} /> · <Cite n={4} /></p>
        <h2>What can you carry with you after Ramadan?</h2>
        <p>Pay attention to one choice you're making differently because you fast. Maybe you take more care with your words when you're frustrated, or sit with the Qur'an before you open your phone in the morning. Give that habit a time and a place you can still use once Eid has passed. The next time the same situation comes up after Ramadan, ask yourself how you'd have responded on a day you were fasting.</p>
        <p>Read more: <Link href="/blog/how-to-prepare-for-ramadan">How to prepare for Ramadan</Link> and <Link href="/blog/who-does-not-have-to-fast">Who does not have to fast in Ramadan?</Link></p>
      </>
    ),
    sources: [
      {
        label: "Ibn al-Arabi, Ahkam al-Qur'an, vol. 1, p. 106, on Qur'an 2:183 to 184. The English wording of 2:183 above is from The Clear Quran.",
        href: "https://turath.io/book/1464?page=104",
      },
      {
        label: "Al-Nafrawi, Al-Fawakih al-Dawani, vol. 1, p. 303, the definition, wisdom and obligation of the Ramadan fast",
        href: "https://turath.io/book/21589?page=301",
      },
      {
        label: "Ibn Abd al-Barr, Al-Tamhid, vol. 19, p. 56, on giving up false speech while fasting",
        href: "https://turath.io/book/1719?page=6307",
      },
      {
        label: "Al-Nafrawi, Al-Fawakih al-Dawani, vol. 1, p. 305, completing the fast until night",
        href: "https://turath.io/book/21589?page=303",
      },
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
        <p><strong>Suhoor is the meal you have before dawn. Iftar is when you break the fast at sunset.</strong> Stop eating and drinking when Fajr begins. You can break your fast when the sun sets and Maghrib begins.</p>
        <blockquote>
          <p>“Eat and drink until you see the light of dawn breaking the darkness of night, then complete the fast until nightfall.”</p>
        </blockquote>
        <p><Cite n={1} /> · <Cite n={3} /></p>
        <h2>What time should you stop eating suhoor?</h2>
        <p>Look for <strong>Fajr begins</strong> on the timetable your mosque uses for Ramadan. Mosques often publish another time for the Fajr congregation. That's when people gather to pray. If you use that later time as your food deadline, you'll have carried on after dawn.</p>
        <p>Here's a real example of what the columns mean. On December 16th, 2026, East London Mosque listed Fajr beginning at <strong>06:17</strong> and the congregation at <strong>06:37</strong>. There's a 20-minute gap. If you were fasting that day using this timetable, you'd finish eating by 06:17. The same reading applies to the Ramadan timetable, using the times for the date you plan to fast. <Cite n={2} /></p>
        <h2>What if the timetable has a separate imsak time?</h2>
        <p><em>Imsak</em> means stopping. A printed imsak time can be an earlier reminder to finish preparing for the fast, depending on how the timetable labels it. If there's a separate Fajr start, read the timetable notes or ask the mosque what each entry marks. Set your meal alarm early enough that you can finish without needing to interpret two columns half asleep.</p>
        <p>Suhoor is recommended. Al-Nafrawi quotes the hadith “Eat suhoor, for there is blessing in suhoor” and says suhoor gives strength for the fast. Al-Risala lists delaying suhoor among the sunnahs. Al-Dardir and al-Dasuqi say to delay it towards the last third of the night, and that food eaten before midnight does not count as suhoor. If you doubt whether Fajr has begun, do not eat or drink. <Cite n={3} /> · <Cite n={4} /> · <Cite n={5} /></p>
        <h2>When should you break your fast?</h2>
        <p>As soon as sunset has been established where you're fasting. In the same East London timetable, Maghrib began at <strong>15:55</strong> and the congregation was at <strong>16:02</strong>. That meant a person fasting could break it at 15:55. People gathering at the mosque still had seven minutes before the prayer began. <Cite n={2} /></p>
        <p>Al-Dardir and al-Dasuqi say to hasten the fast-breaking once sunset is confirmed, before the Maghrib prayer. Al-Nafrawi adds that this means a light bite. Dates or water before the prayer is fine, but a fuller meal waits until after it, because Maghrib time is short. The hastening is the sunnah. The food is a separate recommendation: fresh dates first, then dates, then a few sips of water. It can be as simple as having dates or water ready at sunset, breaking your fast with them, praying Maghrib and eating the meal afterwards. <Cite n={5} /> · <Cite n={3} /></p>
        <h2>What changes if you're away from home?</h2>
        <p>Check the place where you'll be at dawn or sunset. If you spend the day away and won't be home by Maghrib, save the timetable for where you're ending the fast. Confirm how your mosque handles the timetable and carry something you can break the fast with while you're out.</p>
        <h2>How should you read the two times on a family timetable?</h2>
        <p>Write out the words beside the alarms. One can say “Fajr begins, finish suhoor before this.” The other can say “Fajr jama'ah, leave for the mosque in time.” In the evening you can label the first time “break fast” and the second “join Maghrib.” This is especially helpful when someone shares a screenshot with the column headers cropped off.</p>
        <p>East London Mosque explains that in Ramadan it schedules its Maghrib congregation 15 minutes after the fast is broken, compared with seven minutes on other days. Its Ramadan congregation schedule gives you time to break the fast and get to the prayer. The published sunset or Maghrib beginning remains the time to break the fast. <Cite n={6} /></p>
        <p>Read more: <Link href="/blog/adhan-and-iqamah">What is the difference between adhan and iqamah?</Link></p>
      </>
    ),
    sources: [
      {
        label: "Al-Nafrawi, Al-Fawakih al-Dawani, vol. 1, p. 303, quoting Qur'an 2:187 on the start of the fast. The English wording above is from The Clear Quran.",
        href: "https://turath.io/book/21589?page=301",
      },
      {
        label: "East London Mosque, prayer timetable",
        href: "https://www.eastlondonmosque.org.uk/prayers?Title=prayers",
      },
      {
        label: "Al-Nafrawi, Al-Fawakih al-Dawani, vol. 1, p. 305, completing the fast until night, hastening iftar and delaying suhoor",
        href: "https://turath.io/book/21589?page=303",
      },
      {
        label: "Ibn Abi Zayd al-Qayrawani, Al-Risala, fasting chapter",
        href: "https://turath.io/book/11373?page=73",
      },
      {
        label: "Al-Dardir and al-Dasuqi, Al-Sharh al-Kabir with Hashiyat al-Dasuqi, vol. 1, p. 515, hastening iftar and delaying suhoor",
        href: "https://turath.io/book/21604?page=514",
      },
      {
        label: "East London Mosque, timetable explanation",
        href: "https://www.eastlondonmosque.org.uk/prayer-times-and-calendar-explained",
      },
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
        <p><strong>You may be excused from fasting Ramadan for illness, qualifying travel, or certain circumstances in pregnancy or breastfeeding.</strong> A woman doesn't fast during menstruation or postnatal bleeding. Someone who is permanently unable to fast, including through frailty in old age, is in a different position from someone whose excuse will pass. What you owe afterwards depends on which situation applies. <Cite n={1} /> · <Cite n={2} /></p>
        <h2>What happens if you're ill or travelling?</h2>
        <p>The Qur'an allows a person who is ill or travelling to make up the missed number of days later. In the Maliki school, the exemption for illness depends on how fasting affects you, and the concession for travel has conditions. Ask a clinician about the health consequences where you have a medical condition, and ask a qualified scholar about when those circumstances count as an excuse. <Cite n={1} /> · <Cite n={2} /></p>
        <p>For example, if you miss three days because of a temporary illness, write down three missed fasts. When you've recovered and can fast, that's the number you need to make up. If your condition is long-term and you aren't expected to be able to make them up, get advice about your particular situation.</p>
        <h2>What about menstruation and postnatal bleeding?</h2>
        <p>During menstruation and postnatal bleeding, a woman does not keep the fast. She makes up the missed fasting days after Ramadan. There is no requirement to make up the daily prayers missed during menstruation. Qadi Iyad, a Maliki scholar, comments on Aishah's reply to a woman who asked whether she should make up the prayers missed during her period: women menstruated in the Prophet's time and were not told to make them up. He says the Muslims agree on this, and he titles the chapter for the rule that a menstruating woman makes up fasts but not prayers. <Cite n={3} /> · <Cite n={2} /></p>
        <h2>Can you miss fasts while pregnant or breastfeeding?</h2>
        <p>In the Maliki school, a pregnant woman who has reason to fear harm can leave the fast and make up missed days. The relied-upon position doesn't add feeding for pregnancy. For a breastfeeding woman who fears harm for the baby and cannot arrange suitable alternative feeding, the Maliki ruling includes making up the missed days and feeding. The details depend on whose health is at risk and what alternatives are suitable. <Cite n={4} /></p>
        <h2>Does someone who is permanently unable to fast owe fidya?</h2>
        <p><em>Fidya</em> in this context means feeding a person in need. For an older person who is unable to fast because of frailty, the Maliki school recommends feeding and does not require them to make up the missed days. Someone facing another kind of permanent inability should ask how the ruling applies to them, especially if they've been told to follow a payment amount or scheme. <Cite n={4} /></p>
        <p>If you're unsure how to describe your case, note whether you expect the difficulty to pass, which days you missed, and what advice you've had about your health. Those details make it easier to get an answer that fits your circumstances.</p>
        <h2>Is being excused the same as owing nothing afterwards?</h2>
        <p>The answer depends on the reason. A temporary excuse often means making up the missed days once you can. Permanent inability can mean there are no makeup fasts. In the breastfeeding situation described above, the school's ruling may involve both a makeup fast and feeding. Keep track of days you missed as they happen, and write down the reason if it changes during the month. <Cite n={2} /> · <Cite n={4} /></p>
        <p>If you are helping a parent or relative, ask what they can manage before assuming they should either fast or pay. It helps to take the dates and the facts of their situation to somebody who can apply the ruling to them.</p>
        <p>Read more: <Link href="/blog/how-to-prepare-for-ramadan">How to prepare for Ramadan</Link></p>
      </>
    ),
    sources: [
      {
        label: "Ibn al-Arabi, Ahkam al-Qur'an, vol. 1, p. 106, on Qur'an 2:183 to 184, illness and travel",
        href: "https://turath.io/book/1464?page=104",
      },
      {
        label: "Ibn Abi Zayd al-Qayrawani, Al-Risala, fasting chapter",
        href: "https://turath.io/book/11373?page=73",
      },
      {
        label: "Qadi Iyad, Ikmal al-Mu'lim bi-Fawa'id Muslim, vol. 2, p. 183, making up fasts but not prayers",
        href: "https://turath.io/book/122406?page=787",
      },
      {
        label: "Ibn Hanifa al-Abidin, Al-Ujala, vol. 2, p. 318",
        href: "https://turath.io/book/30008?page=940",
      },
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
        <p><strong>Tarawih is the voluntary night prayer of Ramadan.</strong> It can be prayed after Isha, in sets of two rak'ahs, with a salam at the end of each set. You can join a mosque congregation or pray at home. <Cite n={1} /> · <Cite n={2} /></p>
        <h2>What happens when you arrive at the mosque?</h2>
        <p>Start by checking which time on the Ramadan timetable is the Isha congregation. Tarawih follows Isha, sometimes after a short break. If it's your first visit, arrive for Isha and follow the congregation when it stands for Tarawih. During each pair you'll stand with the imam for the recitation, bow and prostrate as in other prayers, then sit and end the pair with salam. A mosque may announce when it takes a break or starts Witr.</p>
        <h2>How many rak'ahs will the mosque pray?</h2>
        <p>Mosques follow different Ramadan routines. Al-Adawi's Maliki commentary says the Companions prayed twenty rak'ahs in the time of Umar ibn al-Khattab, and adds that Abu Hanifa, al-Shafi'i and Ahmad chose twenty and that people now practise it. He says that in the time of Umar ibn Abd al-Aziz people later prayed thirty-six rak'ahs, not counting the shaf' and Witr, and that this is Malik's choice in the Mudawwana. Those figures are for Tarawih. Witr comes separately, even when a mosque advertises the whole evening as one total. <Cite n={1} /></p>
        <p>If you're new to the reason behind differences like these, see <Link href="/blog/what-is-a-madhhab">what a school of Islamic law is and why scholars can differ</Link>.</p>
        <p>Suppose your mosque says it prays 20 rak'ahs of Tarawih. That means ten pairs. After four pairs, you will have prayed eight rak'ahs. You can end your own attendance between pairs, or stay for the rest and for Witr. Ask how that mosque describes its final prayers if you're trying to plan when you'll be home.</p>
        <h2>When did people start praying it as one congregation?</h2>
        <p>In the Muwatta, Imam Malik records Aishah's account of the Prophet Muhammad (peace be upon him) praying in the mosque and others joining him over successive nights. He stopped coming out to lead them because he was concerned that the prayer would be made obligatory. Imam Malik also records that Umar later gathered people behind Ubayy ibn Ka'b as one congregation. <Cite n={3} /> · <Cite n={4} /></p>
        <h2>How do you pray Tarawih at home?</h2>
        <p>After you've prayed Isha, stand for two rak'ahs and finish them with salam. If you want to pray more, start another pair. Recite the passages you know. Al-Adawi says praying at home is better for someone whose energy is strong, though some commentators limit this to cases where the mosques are not left without the prayer. <Cite n={1} /> A mosque may follow a plan to complete the Qur'an over the month, but you can use shorter recitation when you pray at home. If you'll go back to the mosque the next evening, check the start time again during Ramadan.</p>
        <h2>When is the first Tarawih?</h2>
        <p>It's on the evening your community begins Ramadan, before the first daytime fast. If your mosque announces the month on Sunday evening, you can pray Tarawih that evening and begin fasting at Fajr on Monday. Once the month ends and Shawwal begins, the Ramadan Tarawih schedule has finished.</p>
        <h2>Are Tarawih and Tahajjud part of the same prayer?</h2>
        <p>Both are voluntary night prayer. Tarawih refers to the Ramadan prayer people often join after Isha. A mosque might also schedule a later prayer during the last ten nights, sometimes labelled Tahajjud or Qiyam. Check whether the timetable is inviting people back later or describing the original session. You can pray more voluntary pairs later in the night even if you've already prayed Witr. In the Maliki school you leave the Witr you've already prayed as it is. <Cite n={5} /></p>
        <p>If you're choosing between two mosques, ask when the congregation starts and how the session is run. A longer session can make sense on an evening when you have time. A shorter one close to home can make it easier to join when you have work in the morning. The published start and expected finish will tell you more about your evening than the rak'ah count alone.</p>
        <p>Read more: <Link href="/blog/when-is-ramadan-2027">When is Ramadan 2027?</Link> and <Link href="/blog/tahajjud-time">What time is Tahajjud prayer?</Link></p>
      </>
    ),
    sources: [
      {
        label: "Al-Adawi, Hashiyat al-Adawi ala Kifayat al-Talib al-Rabbani, vol. 1, p. 462, the number of rak'ahs and praying at home",
        href: "https://turath.io/book/21597?page=460",
      },
      {
        label: "Ibn Hanifa al-Abidin, Al-Ujala, vol. 2, p. 347",
        href: "https://turath.io/book/30008?page=969",
      },
      {
        label: "Imam Malik, Al-Muwatta, vol. 1, p. 113, Aishah's account of the Ramadan night prayer",
        href: "https://app.turath.io/book/1699?page=322",
      },
      {
        label: "Imam Malik, Al-Muwatta, vol. 1, pp. 114 to 115, Umar gathering the congregation",
        href: "https://app.turath.io/book/1699?page=325",
      },
      {
        label: "Al-Nafrawi, Al-Fawakih al-Dawani, vol. 1, p. 201, praying again later without repeating Witr",
        href: "https://app.turath.io/book/21589?page=199",
      },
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
        <p><strong>Seek Laylat al-Qadr in the last ten nights of Ramadan, with special attention to the odd nights.</strong> Its exact date is unknown. If the first UK fast of Ramadan 2027 is February 8th, the 21st night begins at sunset on Saturday, February 27th. <Cite n={1} /> · <Cite n={5} /> · <Cite n={2} /></p>
        <h2>Why is Laylat al-Qadr special?</h2>
        <p>Al-Nafrawi describes it as the blessed night in which the Qur'an was sent down in full from the Preserved Tablet to the lowest heaven, and then to the Prophet Muhammad (peace be upon him) in parts. He says the matters of the coming year are decreed in it, and that good deeds in it are better than the deeds of a thousand months that do not contain it. <Cite n={1} /> · <Cite n={3} /></p>
        <p>Ibn Abd al-Barr transmits from Abu Hurayra that the Prophet Muhammad (peace be upon him) said:</p>
        <blockquote>
          <p>“Whoever stands in prayer on Laylat al-Qadr with faith and hoping for reward, his previous sins are forgiven.”</p>
        </blockquote>
        <p><Cite n={4} /></p>
        <h2>Which evenings are the odd nights in 2027?</h2>
        <p>Start with the confirmed date of your community's first fast. If that day is February 8th, adding 19 days gives the 20th fast on February 27th. The 21st night starts when the sun sets after that fast. Count forward two evenings for each of the next odd nights.</p>
        <ArticleTable headers={["Ramadan night", "Starts at sunset if first fast is February 8th"]} rows={[["21st", "Saturday, February 27th"], ["23rd", "Monday, March 1st"], ["25th", "Wednesday, March 3rd"], ["27th", "Friday, March 5th"], ["29th", "Sunday, March 7th"]]} />
        <p>If you start fasting on February 9th, move every row one evening later. Confirm the first date before setting reminders, especially if you're visiting a mosque that follows a different announcement.</p>
        <h2>Is Laylat al-Qadr always the 27th?</h2>
        <p>Set aside the 27th, and plan something for the other nights too. Ibn Abd al-Barr lists scholars who fixed it on the 21st, the 23rd or the 27th every year. He prefers the view that it moves among the odd nights of the last ten. Al-Nafrawi, too, says it is not tied to one night and can fall on a different night in different years. Setting aside time across the last ten keeps your worship going even if one evening gets taken up by work or family. <Cite n={5} /> · <Cite n={1} /></p>
        <h2>What can you do if you have limited time?</h2>
        <p>Decide when you can give the night your attention. That could be a short period after Isha, time before Fajr, or longer at the mosque on a day off. Recite a passage of Qur'an, pray what you can and spend time asking Allah تبارك وتعالى for forgiveness. Al-Nafrawi says the Prophet Muhammad (peace be upon him) told anyone who saw a sign of Laylat al-Qadr to say:</p>
        <blockquote>
          <p><strong>اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي</strong></p>
          <p>O Allah, You are Pardoning and love to pardon, so pardon me.</p>
        </blockquote>
        <p>Al-Nafrawi also reports Aishah saying that if she saw Laylat al-Qadr, she would ask Allah only for pardon and well-being. <Cite n={3} /></p>
        <h2>When does each night end?</h2>
        <p>At Fajr. The surah describes the night as peace until the rising of dawn, and Ibn al-Arabi records three readings of that peace. If the 27th night starts on Friday evening, March 5th under the dates above, it continues into the early hours of Saturday, March 6th. Friday after Isha and Saturday before Fajr are both within the same Hijri night. A reminder that just says “March 6th” could go off after the night has passed. Mark the evening and note the next morning's Fajr start. <Cite n={6} /></p>
        <p>If you're sharing a mosque programme, say whether a late prayer starts before or after civil midnight. “Friday night, returning to the mosque at 1 am Saturday” makes clear which evening you're talking about. Check the actual mosque schedule before setting out, as some programmes have a later start on weekends.</p>
        <h2>How can you prepare for the nights together?</h2>
        <p>If you have children or someone to care for, decide in advance which evenings each adult can spend at the mosque and when you need to be home. Keep time for worship at home as well. If one night goes differently from the plan, use the next one. You can start again as soon as sunset arrives.</p>
        <p>Read more: <Link href="/blog/what-is-tarawih">How are Tarawih prayers performed?</Link></p>
      </>
    ),
    sources: [
      {
        label: "Al-Nafrawi, Al-Fawakih al-Dawani, vol. 1, p. 324, the last ten nights, the night of the Qur'an and its decree",
        href: "https://turath.io/book/21589?page=322",
      },
      {
        label: "Moon Sighting UK, Ramadan forecast",
        href: "https://www.moonsighting.org.uk/moon/sighting-reports/report-1448-09.html",
      },
      {
        label: "Al-Nafrawi, Al-Fawakih al-Dawani, vol. 1, p. 325, its signs, the supplication and Aishah's words",
        href: "https://turath.io/book/21589?page=323",
      },
      {
        label: "Ibn Abd al-Barr, Al-Tamhid, vol. 7, p. 103, the hadith of Abu Hurayra on standing in prayer on Laylat al-Qadr",
        href: "https://turath.io/book/1719?page=2373",
      },
      {
        label: "Ibn Abd al-Barr, Al-Tamhid, vol. 23, p. 63, the views on which night it is",
        href: "https://turath.io/book/1719?page=7518",
      },
      {
        label: "Ibn al-Arabi, Ahkam al-Qur'an, vol. 4, p. 430, on Qur'an 97:5",
        href: "https://turath.io/book/1464?page=2318",
      },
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
        <p><strong>Zakat al-Fitr is an obligatory gift at the end of Ramadan.</strong> It is given to eligible people in need for Eid. In the Maliki school, the amount is one <em>saʿ</em> of qualifying staple food per person. The practical aim is to get it to the recipient before the Eid prayer. <Cite n={1} /> · <Cite n={2} /></p>
        <h2>Who is it due for?</h2>
        <p>Start with the people whose food and maintenance you're responsible for. The Maliki discussion ties the duty to maintenance and to having enough to pay. If another adult in your household plans to cover their own payment, agree who is taking care of each person. A new baby, a dependant living elsewhere or a household without enough to meet its immediate needs can call for more specific advice. <Cite n={3} /></p>
        <p>A family arranging payment for two adults and two children counts four portions. At one <em>saʿ</em> each, that's four <em>saʿ</em> in total. Work out who is included before you use a charity's form so two family members don't accidentally order the same portions.</p>
        <h2>How much food is one saʿ?</h2>
        <p>A <em>saʿ</em> is a measure of volume made up of four mudds. The weight that fills it depends on the food. Ask the person organising distribution which staples they're supplying and what weight they use for that staple. Ibn Abd al-Barr reports that Malik and other Medinan scholars accepted staple grains and excluded roasted grain meal, flour and bread. <Cite n={1} /> · <Cite n={4} /> · <Cite n={5} /></p>
        <p>If a charity asks you to pay in pounds, ask whether it distributes food or gives the money directly to recipients. Ibn Abd al-Barr says the well-known Maliki position is that a cash payment to the recipient does not replace the food. He also records a minority view that allows paying the value. <Cite n={5} /></p>
        <h2>How early can you give it?</h2>
        <p>Imam Malik allowed giving it a day or two before Eid. Giving it after dawn and before leaving for the prayer is recommended when you can get it to the recipient then. If your mosque collects earlier, ask when it will actually distribute the food. The charity's collection deadline and the family's receipt of the food are two different dates. <Cite n={2} /> · <Cite n={6} /></p>
        <h2>What if you've missed Eid prayer?</h2>
        <p>Pay it promptly. Imam Malik permits payment after the prayer, and an unpaid obligation doesn't go away simply because Eid has passed. If you can't reach your original collector, ask your mosque how to get the food to an eligible recipient. <Cite n={2} /></p>
        <h2>How do you check a collection before you pay?</h2>
        <p>Find its current Eid notice and check the amount, the number of people your payment covers and the delivery plan. If you have relatives who contribute separately, record their names against the portions they cover. If the notice simply says “zakat”, ask which collection takes Zakat al-Fitr. The food contribution at the end of Ramadan is a separate duty from the zakat assessed on wealth. <Cite n={3} /></p>
        <p>Read more: <Link href="/blog/eid-al-fitr-2027">When is Eid al-Fitr 2027?</Link></p>
      </>
    ),
    sources: [
      {
        label: "Ibn Abd al-Barr, Al-Kafi, vol. 1, p. 322",
        href: "https://turath.io/book/7367?page=226",
      },
      {
        label: "Sahnun, Al-Mudawwana, vol. 1, p. 385",
        href: "https://turath.io/book/587?page=273",
      },
      {
        label: "Ibn Abd al-Barr, Al-Kafi, vol. 1, pp. 321 to 322",
        href: "https://turath.io/book/7367?page=225",
      },
      {
        label: "Maliki commentary on Al-Risala, eligible staples",
        href: "https://turath.io/book/30135?page=721",
      },
      {
        label: "Ibn Abd al-Barr, Al-Kafi, vol. 1, p. 323",
        href: "https://turath.io/book/7367?page=227",
      },
      {
        label: "Al-Nafrawi, Al-Fawakih al-Dawani, vol. 1, p. 349",
        href: "https://turath.io/book/21589?page=347",
      },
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
        <p><strong>The adhan is the call that tells Muslims it's time to pray. The iqamah is the call that tells Muslims the prayer is about to begin.</strong> If you're praying at home, you need to know when the prayer time starts. If you're praying at the mosque, you'll also want to know the iqamah time so you can join the congregation.</p>
        <p>Most mosque prayer timetables have separate columns for adhan and iqamah. Understanding the difference can help you plan your day around your prayers and avoid missing the congregation.</p>
        <h2>What is the adhan?</h2>
        <p>The word adhan (أذان) means to announce or inform. In Islam, it's the call that announces the start of the prayer time and invites Muslims to come and pray.<Cite n={1} /></p>
        <p>The adhan is called for the five daily prayers: Fajr, Dhuhr, Asr, Maghrib and Isha. The person who calls the adhan is known as the muezzin (مؤذن).</p>
        <p>The adhan normally takes place once the prayer time has started. Fajr is an exception, as an additional adhan may be called before dawn.<Cite n={2} /></p>
        <p>The adhan is more than an announcement. Its words remind us of the greatness and oneness of Allah تبارك وتعالى, our belief in Prophet Muhammad (peace be upon him), and the importance of prayer.</p>
        <p>When we hear the words <em>Hayya 'ala al-falah</em>, we're being called towards success.</p>
        <h2>What is the iqamah?</h2>
        <p>The iqamah (إقامة) is the call made just before the obligatory prayer begins.</p>
        <p>While the adhan announces that it's time to pray, the iqamah announces that the prayer itself is about to start.<Cite n={3} /></p>
        <p>When you hear the iqamah at the mosque, it's time to get ready, join the congregation and straighten the prayer rows.</p>
        <p>The iqamah is usually shorter than the adhan. It also contains an extra phrase:</p>
        <p><strong>قَدْ قَامَتِ الصَّلَاةُ</strong></p>
        <p><em>Qad qamati al-salah.</em></p>
        <p>The prayer is about to begin.</p>
        <p>On some mosque timetables, you might see the iqamah time listed under a different name, such as jamaat, jama'ah, congregation or jamat. These all refer to the time the congregation prays together.</p>
        <h2>How are the words of the adhan and iqamah different?</h2>
        <p>The adhan and iqamah share most of their words. However, the number of times each phrase is repeated is different.</p>
        <p>The table below shows the wording according to the Maliki school of Islamic law.<Cite n={2} /></p>
        <ArticleTable headers={["Arabic", "English meaning", "Adhan", "Iqamah"]} rows={[["الله أكبر", "Allah is the Greatest", "Twice", "Twice"], ["أشهد أن لا إله إلا الله", "I bear witness that there is no god worthy of worship except Allah", "Four times", "Once"], ["أشهد أن محمدًا رسول الله", "I bear witness that Muhammad is the Messenger of Allah", "Four times", "Once"], ["حي على الصلاة", "Come to prayer", "Twice", "Once"], ["حي على الفلاح", "Come to success", "Twice", "Once"], ["الصلاة خير من النوم", "Prayer is better than sleep", "Twice (Fajr only)", "Not included"], ["قد قامت الصلاة", "The prayer is about to begin", "Not included", "Once"], ["الله أكبر", "Allah is the Greatest", "Twice", "Twice"], ["لا إله إلا الله", "There is no god worthy of worship except Allah", "Once", "Once"]]} />
        <p>In the Maliki adhan, the two statements of faith are each said twice in a lower voice, then repeated twice in a louder voice. This is known as <em>tarji'</em>.</p>
        <p>You may hear slightly different versions of the adhan and iqamah at different mosques. For example, some mosques repeat more of the phrases in the iqamah.</p>
        <p>The schools of Islamic law follow different forms of the two calls. <Link href="/blog/what-is-a-madhhab">Learn why some details of worship differ</Link>.</p>
        <h2>Why do iqamah times differ between mosques?</h2>
        <p>Two mosques on the same street can have different iqamah times, even if they have the same adhan time.</p>
        <p>That's because each mosque sets its own congregation schedule within the prayer's permitted time.</p>
        <p>A mosque might arrange its congregation around the needs of local students, families or people working nearby.</p>
        <p>Iqamah times can also change throughout the year. Some mosques keep a fixed congregation time for several weeks, while others adjust their times more often.</p>
        <p>Adhan times can differ between mosques too, depending on the methods they use to work out when each prayer starts.</p>
        <p>That's why it's important to check the timetable of the specific mosque you're planning to visit, rather than relying only on general prayer times for your city.</p>
        <h2>Can you pray after the adhan but before the iqamah?</h2>
        <p>Yes. Once the prayer time has started, you can perform your obligatory prayer without waiting for your local mosque's congregation to begin.<Cite n={4} /></p>
        <p>For example, if you're at work and the time for Dhuhr has started, you don't have to wait until your local mosque prays Dhuhr.</p>
        <p>The mosque's iqamah time tells you when its congregation will pray. It doesn't determine when you're allowed to pray.</p>
        <p>You should still aim to join the congregation whenever you can.</p>
        <p>Also, remember that some mosques call an additional adhan before Fajr begins. Make sure the actual prayer time has started before performing your Fajr prayer.</p>
        <h2>Do you need to call the adhan and iqamah when praying alone?</h2>
        <p>According to the Maliki school, the rulings are different for the adhan and iqamah.</p>
        <p><strong>For men praying alone:</strong></p>
        <ul>
          <li>If you're at home, you don't need to call the adhan.</li>
          <li>If you're travelling, calling the adhan is recommended.</li>
          <li>Calling the iqamah before an obligatory prayer is an emphasised sunnah, even when you're praying alone.<Cite n={5} /></li>
        </ul>
        <p><strong>For women praying alone:</strong></p>
        <ul>
          <li>You don't need to call the adhan.</li>
          <li>Quietly calling the iqamah is recommended, but there's no harm in leaving it out.<Cite n={2} /></li>
        </ul>
        <p>If you've been praying without calling the iqamah, you don't need to repeat your previous prayers. Your prayer is still valid without it, according to the relied-upon position of the Maliki school.<Cite n={6} /></p>
        <h2>How can you find your mosque's adhan and iqamah times?</h2>
        <p>Many prayer time apps calculate prayer times based on your location. While this can help you know when it's time to pray, it doesn't necessarily tell you when your local mosque holds its congregation.</p>
        <p>That's why we built Masjidly.</p>
        <p>Masjidly uses the timetables published by individual mosques, showing both their adhan and iqamah times where available.</p>
        <p>With Masjidly, you can:</p>
        <ul>
          <li>View your mosque's daily and monthly prayer timetable.</li>
          <li>Receive reminders for adhan and iqamah.</li>
          <li>Compare prayer times between different mosques.</li>
          <li>See prayer times and countdowns on your home screen.</li>
          <li>Access prayer times offline.</li>
        </ul>
        <p>You can also check your mosque's timetable directly on the <Link href="/">Masjidly website</Link> without downloading the app.</p>
        <p>Read more: <Link href="/blog/what-is-tarawih">How are Tarawih prayers performed?</Link></p>
        <h2>Ready to join your next congregational prayer?</h2>
        <p><Link href="/mosques">Find your local mosque</Link> or download Masjidly for <Link href="/">iPhone and Android</Link>.</p>
        <p>It's free, has no ads and doesn't require an account.</p>
      </>
    ),
    sources: [
      {
        label: "Al-Dardir and al-Dasuqi, Al-Sharh al-Kabir with Hashiyat al-Dasuqi, vol. 1, p. 191. Definition and purpose of the adhan.",
        href: "https://turath.io/book/21604?page=190",
      },
      {
        label: "Ibn Abi Zayd al-Qayrawani, Al-Risala, p. 25, chapter on adhan and iqamah. Wording of both calls, the Fajr exception and the rulings for individuals.",
        href: "https://app.turath.io/book/11373?page=28",
      },
      {
        label: "Ibn Hanifa al-Abidin, Al-'Ujala fi Sharh al-Risala, vol. 1, p. 502. Definition and purpose of the iqamah.",
        href: "https://app.turath.io/book/30008?page=497",
      },
      {
        label: "Al-Dardir, Al-Sharh al-Kabir, vol. 1, p. 180. Performing prayers individually after their time has begun.",
        href: "https://app.turath.io/book/21604?page=179",
      },
      {
        label: "Al-Dardir and al-Dasuqi, Al-Sharh al-Kabir with Hashiyat al-Dasuqi, vol. 1, p. 191. The distinction between calling the adhan while travelling and at home.",
        href: "https://turath.io/book/21604?page=190",
      },
      {
        label: "Al-Dardir and al-Dasuqi, Al-Sharh al-Kabir with Hashiyat al-Dasuqi, vol. 1, p. 200. The validity of prayer without iqamah and the ruling for women.",
        href: "https://turath.io/book/21604?page=199",
      },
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
        <p><strong>Prayer times can differ because apps use different calculation settings and mosques choose when to hold the congregation.</strong> The first difference is about when a prayer's time begins. The second is about when a group will pray together. A mosque timetable may show both.</p>
        <h2>Are you comparing the same kind of time?</h2>
        <p>On December 16th, 2026, East London Mosque gave <strong>06:17</strong> as the start of Fajr and <strong>06:37</strong> as the congregation time. Both numbers describe Fajr at the same place on the same day. If your app shows 06:17 and the mosque poster shows 06:37, look at the labels before trying to account for a 20-minute difference. <Cite n={1} /></p>
        <p>Use the same date and location, and compare a start time with a start time. Then compare the congregation column separately if that is the time you need.</p>
        <h2>Why do two apps give different start times?</h2>
        <p>Apps calculate times from your location and the conventions you've selected. One Fajr method may use the point when the sun is 18 degrees below the horizon. Another uses 15 degrees. For Isha, some methods use a twilight angle and others use a fixed interval after sunset. The time shown can also change if the app uses your exact location instead of a nearby city. <Cite n={2} /></p>
        <p>Mosque timetables often follow a school's own definitions. In the Maliki school, as al-Sawi explains, Fajr begins at true dawn, the light that spreads across the whole horizon, not the thin false dawn that rises and fades. Isha begins when the red twilight has gone, not the white. Calculation methods use sun angles to approximate those markers, which is one reason two settings can differ. <Cite n={6} /></p>
        <p>For the background, see <Link href="/blog/what-is-a-madhhab">how different schools of Islamic law reach their answers</Link>.</p>
        <p>In Britain, twilight during the brightest part of summer makes some methods harder to apply in the usual way. A timetable team may use a rule for those nights. Check the mosque's notes if you see the Fajr or Isha gap grow seasonally. <Cite n={3} /> · <Cite n={4} /></p>
        <h2>Why do mosques sometimes list two Asr times?</h2>
        <p>The two usual methods mark Asr by the length of an object's shadow. One uses one additional object-length beyond its noon shadow, and the other uses two. The two-shadow time comes later. East London Mosque's December 16th timetable gave the one-shadow start as <strong>13:36</strong>, the two-shadow start as <strong>14:06</strong>, and the jama'ah as <strong>14:30</strong>. Read across the full row before deciding which time applies to you. <Cite n={3} /> · <Cite n={1} /></p>
        <h2>Which time should you put in your calendar?</h2>
        <p>If you're meeting someone for prayer at a mosque, put the mosque's congregation time in the calendar and include the mosque name. If you're checking when you can pray before leaving work, look for the relevant prayer start. If you're checking when a fast begins or ends, look for Fajr beginning and sunset.</p>
        <p>Review the settings when a difference affects what you're planning. Confirm the location, date and time zone, then ask the mosque which timetable it follows if you're relying on its method. For a Friday or Eid visit, check the separate announcement as well.</p>
        <h2>Why might a whole timetable be an hour out?</h2>
        <p>Look at whether both sources have switched to the same clock. UK clocks move forward in spring and back in autumn. A saved timetable for the wrong month or a device using another time zone can shift every row. A calculation difference is more likely to affect a particular prayer or parts of the year. <Cite n={5} /> · <Cite n={3} /></p>
        <p>Start by checking a stable piece of context: today's date, your city and whether the two sources display local time. Then compare each prayer in the beginnings column. If Fajr and Isha are the main differences, check the twilight method. If the starts match reasonably well and the group times move around, you're probably looking at the mosque's own arrangements.</p>
        <p>Read more: <Link href="/blog/adhan-and-iqamah">What is the difference between adhan and iqamah?</Link></p>
      </>
    ),
    sources: [
      {
        label: "East London Mosque, prayer timetable",
        href: "https://www.eastlondonmosque.org.uk/prayers?Title=prayers",
      },
      {
        label: "Pray Times, calculation methods",
        href: "https://praytimes.org/docs/methods",
      },
      {
        label: "Pray Times, calculation manual",
        href: "https://praytimes.org/docs/manual",
      },
      {
        label: "East London Mosque, timetable explanation",
        href: "https://www.eastlondonmosque.org.uk/prayer-times-and-calendar-explained",
      },
      {
        label: "GOV.UK, when the clocks change",
        href: "https://www.gov.uk/when-do-the-clocks-change",
      },
      {
        label: "Al-Sawi, Hashiyat al-Sawi ala al-Sharh al-Saghir, vol. 1, p. 84, the start of Isha and Fajr",
        href: "https://turath.io/book/150969?page=83",
      },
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
        <p><strong>Jumu'ah is the Friday congregational prayer. In the Maliki school, its time begins after solar noon.</strong> Your mosque sets its own congregation and may publish the start of the khutbah, the prayer itself or both. Try to arrive before the khutbah. <Cite n={1} /> · <Cite n={2} /></p>
        <h2>What does the time on the mosque's page mean?</h2>
        <p>Read the label next to the time. A line that says “khutbah starts” gives the start of the sermon. A line that says “jama'ah” or “prayer” can give a later time. In the Maliki school there are two khutbahs, given after the sun has passed its highest point and before the prayer, followed by two rak'ahs of Jumu'ah. If a mosque lists two sessions, look at the details for the one you'll attend. <Cite n={2} /> · <Cite n={3} /></p>
        <h2>How early do you need to leave for a 1 pm prayer?</h2>
        <p>Take East London Mosque on Friday, December 18th, 2026. Its timetable listed the Friday congregation at <strong>1 pm</strong>. The mosque says the khutbah normally starts about half an hour before the congregation, which puts it at about <strong>12:30 pm</strong>. If it takes you 15 minutes to walk there, leaving at 12:45 gets you there at the prayer time shown. Leaving before 12:15 gives you a chance to hear the sermon from the start. <Cite n={4} /> · <Cite n={5} /></p>
        <p>Zakariya Masjid uses a different label. Its announcement explicitly gives khutbah start times of <strong>12:20 pm</strong> and <strong>1:15 pm</strong> for two sittings. At that mosque you can plan directly from the times labelled khutbah. <Cite n={6} /></p>
        <h2>Why doesn't the Dhuhr box answer the Friday question?</h2>
        <p>Dhuhr on a prayer app usually gives the start of the midday prayer window. It won't necessarily include a mosque's arrangements for Friday. Even a Friday notice at the same mosque can change between winter and summer, so check the date of the notice or the schedule it says is in force.</p>
        <p>If you're working or studying nearby, find the mosque's official Friday notice and note three things: the start of the khutbah, the venue and which sitting you can reach. A single calendar event can include all three, with a reminder that accounts for the walk.</p>
        <h2>What if you only find one Friday time?</h2>
        <p>Check the actual Friday paragraph or poster for a separate sermon start. If it's unclear, ask what the time refers to. Until you know, aim to arrive early and allow extra time for the entrance or parking. If you plan to attend regularly, save the mosque's announcement page so you can check before the clocks change or during Ramadan.</p>
        <h2>Can the Friday time move during the year?</h2>
        <p>It can. A mosque may alter the start when the clocks change or move to a different venue on a busy Friday. East London Mosque publishes an explanation of its local timetable, while Zakariya Masjid dates the change to its winter Friday sessions. Check whether an announcement says “from” a particular Friday before relying on an old screenshot. <Cite n={7} /> · <Cite n={6} /></p>
        <p>If a mosque near work has a late sitting, use a calendar entry for the actual sitting time. Put the current notice in the event and review it before the next season. If you're meeting someone there, send the mosque's name with the address. The one near the office may have a similar name to another mosque across town.</p>
        <p>Read more: <Link href="/blog/adhan-and-iqamah">What is the difference between adhan and iqamah?</Link></p>
      </>
    ),
    sources: [
      {
        label: "Ibn al-Arabi, Ahkam al-Qur'an, vol. 4, p. 251, on Qur'an 62:9. The call to Jumu'ah comes only after its time has entered.",
        href: "https://turath.io/book/1464?page=2139",
      },
      {
        label: "Al-Sawi, Hashiyat al-Sawi ala al-Sharh al-Saghir, vol. 1, p. 178, the conditions of Jumu'ah, including khutbahs after zawal and before the prayer",
        href: "https://turath.io/book/150969?page=177",
      },
      {
        label: "Ibn Hanifa al-Abidin, Al-Ujala, Friday prayer",
        href: "https://turath.io/book/30008?page=755",
      },
      {
        label: "East London Mosque, timetable",
        href: "https://www.eastlondonmosque.org.uk/prayers?Title=prayers",
      },
      {
        label: "East London Mosque, Friday timing note",
        href: "https://www.eastlondonmosque.org.uk/prayer-times",
      },
      {
        label: "Zakariya Masjid, Jumu'ah arrangements",
        href: "https://zakariyamasjid.org.uk/jumua/",
      },
      {
        label: "East London Mosque, timetable explanation",
        href: "https://www.eastlondonmosque.org.uk/prayer-times-and-calendar-explained",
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
        <p><strong>The first fast of Ramadan 2027 is expected on Monday, February 8th in the UK.</strong> That would put the first night of Ramadan, and the first Tarawih prayers, on Sunday evening, February 7th. Moon Sighting UK expects the crescent to be visible on February 7th in the region from the UK to Morocco. Follow your mosque's announcement before treating that forecast as confirmed. <Cite n={1} /></p>
        <h2>Why is the first night before the first fast?</h2>
        <p>A Hijri date begins at sunset. If your mosque confirms that Ramadan begins on Sunday evening, you can pray Tarawih that night. The first fast then starts at dawn on Monday and ends at sunset the same day. Monday evening is already the second night of Ramadan.</p>
        <p>This matters if you're building a calendar. Set the first Tarawih reminder for the evening <strong>before</strong> the first fast. If you're making a plan for the last ten nights, use the same rule. The 21st night starts after sunset at the end of the 20th fast.</p>
        <h2>What dates can you put in your diary?</h2>
        <ArticleTable headers={["If your first fast is February 8th", "Provisional date"]} rows={[["First Tarawih", "Sunday evening, February 7th"], ["First fast", "Monday, February 8th"], ["Start of the 21st night", "Saturday evening, February 27th"], ["29th fast", "Monday, March 8th"], ["30th fast, if Ramadan completes 30 days", "Tuesday, March 9th"]]} />
        <p>Here's the count behind those dates. February 8th is day one, so adding 19 days gets you to the 20th fast on February 27th. The 21st night begins at that day's sunset. There are 21 daytime dates from February 8th through February 28th, so March 1st is fast 22 and March 8th is fast 29.</p>
        <p>If your mosque starts on February 9th instead, move each row one day later. A useful calendar note is “expected, check mosque” until your community confirms the start.</p>
        <h2>When will the start be confirmed?</h2>
        <p>Communities that follow moon sighting look for the Ramadan crescent at the end of the 29th day of Sha'ban. They complete 30 days of Sha'ban if there is no accepted sighting. Some mosques rely on reports from a particular region or authority, which is one reason two communities can wait for different announcements. Al-Nafrawi, a Maliki commentator, says Ramadan is fasted on sighting and that a cloudy sky means counting thirty days of Sha'ban. He accepts a sighting from two trustworthy witnesses or a large group of reporters, and says astronomers' calculations are not relied on. <Cite n={2} /></p>
        <p>Decide ahead of time where you'll look for the announcement. A calendar alert can remind you to check, but the message from the mosque is the piece you need to act on.</p>
        <h2>Where do you get suhoor, iftar and Tarawih times?</h2>
        <p>Get the Ramadan timetable for the mosque you attend. For eating and drinking, look for the start of Fajr and the time of sunset or Maghrib. For joining Tarawih, look for the mosque's Isha congregation and any separate Ramadan notice. Save the timetable with the city, mosque and year in its filename if your family shares several of them.</p>
        <p>On the first evening, you only need three things to get started: confirmation that the month has begun, the time to arrive for Tarawih, and the next morning's Fajr start.</p>
        <h2>How long will Ramadan last?</h2>
        <p>It will have 29 or 30 days. With the February 8th start, the 29th fast falls on March 8th. If your community accepts a sighting of the Shawwal crescent that night, Eid is March 9th. Otherwise, March 9th is the 30th fast and Eid is March 10th. Moon Sighting UK forecasts better crescent visibility on March 9th than on March 8th, which makes March 10th its leading forecast for UK sighting communities. <Cite n={3} /></p>
        <p>If you need to request annual leave, keep the forecast and its basis together. A request that names the likely date and the possible alternative gives your employer a clearer picture than a date copied from a calendar. You can follow up as soon as your mosque announces the result. For school or community activities, share the provisional date with the people arranging the event so they know when to check again.</p>
        <p>Read more: <Link href="/blog/how-to-prepare-for-ramadan">How to prepare for Ramadan</Link> and <Link href="/blog/eid-al-fitr-2027">Eid al-Fitr 2027</Link></p>
      </>
    ),
    sources: [
      {
        label: "Moon Sighting UK, Ramadan forecast",
        href: "https://www.moonsighting.org.uk/moon/sighting-reports/report-1448-09.html",
      },
      {
        label: "Al-Nafrawi, Al-Fawakih al-Dawani, vol. 1, p. 304, sighting and completing thirty days",
        href: "https://turath.io/book/21589?page=302",
      },
      {
        label: "Moon Sighting UK, Shawwal forecast",
        href: "https://www.moonsighting.org.uk/moon/sighting-reports/report-1448-10.html",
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
        <p><strong>In the UK, Wednesday, March 10th is the leading forecast for Eid al-Fitr 2027 if your mosque follows local moon sighting.</strong> The Umm al-Qura civil calendar lists Tuesday, March 9th as 1 Shawwal. A community that starts Ramadan on February 8th and accepts a Shawwal crescent sighting on March 8th would also observe Eid on March 9th. Your mosque will confirm the date it observes and the time of its Eid prayer. <Cite n={1} /> · <Cite n={2} /></p>
        <h2>Why does the first day of Ramadan matter?</h2>
        <p>Eid al-Fitr is the first day of Shawwal. For communities that establish the month by sighting, the decision comes after sunset on the 29th day of Ramadan. An accepted sighting starts Shawwal that evening, so Eid prayer is the next morning. If there's no accepted sighting, Ramadan runs for 30 days and Eid comes the day after the final fast. Al-Nafrawi gives the same rule for the end of Ramadan: break the fast on sighting, whether the month has 29 or 30 days, and if the crescent is hidden, count thirty days from the start of Ramadan. He says it takes two trustworthy witnesses or a large group of reporters, one person alone does not establish Shawwal, and astronomers' calculations are not relied on. <Cite n={3} /></p>
        <p>Take the expected first fast, Monday, February 8th. February 8th through 28th gives 21 fasts. March 1st is fast 22, so Monday, March 8th is fast 29. Here's what that means for your plans.</p>
        <ArticleTable headers={["First fast", "If Ramadan lasts 29 days", "If Ramadan lasts 30 days"]} rows={[["Monday, February 8th", "Eid on Tuesday, March 9th", "Eid on Wednesday, March 10th"], ["Tuesday, February 9th", "Eid on Wednesday, March 10th", "Eid on Thursday, March 11th"]]} />
        <h2>Why is March 10th the leading UK forecast?</h2>
        <p>Moon Sighting UK expects the Shawwal crescent to be hard to see with the naked eye on March 8th in the UK and across the region towards Morocco. It expects much better visibility in the UK on March 9th. That's why March 10th is its forecast. The forecast tells you what observers are likely to see. The mosque's announcement tells you which morning to turn up. <Cite n={1} /></p>
        <p>If you're making plans with family in another city, ask which mosque or announcement they're following. An Eid poster may list the prayer times before the date is settled, with the same arrangements applying on whichever day Eid falls.</p>
        <h2>What time is Eid al-Fitr prayer?</h2>
        <p>Your mosque or Eid ground sets the congregation time within the morning prayer window. In the Maliki school, the window starts after the sun has risen sufficiently for voluntary prayer and ends when the sun reaches its highest point. Shurooq is the sunrise time. Look for a separate announcement giving the start of the Eid congregation. <Cite n={4} /></p>
        <p>Check the venue as well as the time. A mosque might hold Eid in a park or a hired hall, or list more than one congregation. If you're going with other people, share the notice with the address and the congregation you've picked. Check the same channel again before setting out, especially if an outdoor venue depends on the weather.</p>
        <h2>Can the date be announced two evenings before Eid?</h2>
        <p>Yes. If the mosque announces after the 29th fast that Ramadan will complete 30 days, you've got one more fast before Eid. One example of an announcement two evenings ahead came from East London Mosque. On March 18th, 2026, it announced Eid for March 20th. It offered four sittings, at 7 am, 8:30 am, 9:30 am and 10:30 am, with British Sign Language at the last sitting. Those were the arrangements for that year. Check the 2027 notice for this year's times and access details. <Cite n={5} /></p>
        <h2>What happens when the Eid prayer begins?</h2>
        <p>In the Maliki school, the Eid prayer is two rak'ahs with extra takbirs, and the khutbah follows the prayer. There's no adhan or iqamah for Eid, so go by the posted start and be in your row beforehand. If you're new to it and the mosque follows another school, stay with the imam when the pattern of extra takbirs differs. <Cite n={6} /></p>
        <h2>Should you eat before Eid al-Fitr prayer?</h2>
        <p>Imam Malik recommended eating before you leave for the Eid al-Fitr prayer. If you're leaving early for the first sitting, leave time to have something to eat before you go. <Cite n={7} /></p>
        <h2>When should you give Zakat al-Fitr?</h2>
        <p>Aim to get it to someone eligible before the Eid prayer. If someone is collecting it for you, ask when they need your contribution to deliver it in time. Imam Malik permitted giving it a day or two beforehand and regarded payment after the prayer as valid as well. So if you've already missed the prayer, deal with the payment promptly. <Cite n={7} /></p>
        <p>Read more: <Link href="/blog/zakat-al-fitr">What is Zakat al-Fitr?</Link></p>
      </>
    ),
    sources: [
      {
        label: "Moon Sighting UK, Shawwal forecast",
        href: "https://www.moonsighting.org.uk/moon/sighting-reports/report-1448-10.html",
      },
      {
        label: "Umm al-Qura civil calendar projection",
        href: "https://saudicalc.com/en/hijri-calendar/",
      },
      {
        label: "Al-Nafrawi, Al-Fawakih al-Dawani, vol. 1, p. 304, sighting and completing thirty days",
        href: "https://turath.io/book/21589?page=302",
      },
      {
        label: "Al-Nafrawi, Al-Fawakih al-Dawani, vol. 1, p. 271",
        href: "https://turath.io/book/21589?page=269",
      },
      {
        label: "East London Mosque, 2026 Eid al-Fitr announcement",
        href: "https://www.eastlondonmosque.org.uk/news/eid-al-fitr-2026",
      },
      {
        label: "Ibn Abd al-Barr, Al-Kafi, vol. 1, p. 264",
        href: "https://turath.io/book/7367?page=152",
      },
      {
        label: "Sahnun, Al-Mudawwana, vol. 1, p. 385",
        href: "https://turath.io/book/587?page=273",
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
        <p><strong>Today's Hijri date depends on the calendar your community follows and whether the sun has set where you are.</strong> To get the date your mosque uses, find its most recent announcement of a new month, then count forward. A calendar labelled Umm al-Qura, a civil Hijri converter and a UK moon-sighting calendar can give different dates for the same day.</p>
        <h2>What makes the Hijri date change?</h2>
        <p>The Hijri year has 12 lunar months, the number Ibn al-Arabi discusses in his commentary on Qur'an 9:36. Ramadan, Shawwal and Dhul Hijjah are the ninth, tenth and twelfth. A month lasts 29 or 30 days. Communities that follow sighting look for a new crescent after day 29. If the sighting is accepted, the next month begins that evening. Otherwise, the current month completes its 30th day. Al-Nafrawi gives this rule for the start and end of Ramadan. <Cite n={1} /> · <Cite n={2} /></p>
        <p>The change happens at sunset. A message sent after Maghrib can correctly refer to the new Hijri date while a date converter that only has a Gregorian day entered still shows the earlier one. If you're arranging an event for a particular Islamic night, give the civil evening date as well.</p>
        <h2>How do you count from a mosque announcement?</h2>
        <p>In December 2026, a UK sighting panel announced Saturday, December 12th as <strong>1 Rajab 1448</strong>. Morocco's calendar began Rajab one day earlier, Friday, December 11th. At midday on December 12th, the two dates were therefore 1 Rajab and 2 Rajab respectively. After sunset on December 12th, the UK panel's date became 2 Rajab. <Cite n={3} /></p>
        <p>The same count works for any month:</p>
        <p>1. Write down the first <strong>daytime</strong> date that your mosque has announced. 2. Count the number of days since that date, then add one. 3. If it's already after sunset, move to the next Hijri date. Near the end of a month, check whether a new month has been announced.</p>
        <h2>Why can two calendars disagree?</h2>
        <p>An arithmetic calendar uses fixed rules for deciding which months have 29 or 30 days. A visibility forecast estimates when observers could see the crescent. A sighting calendar records the decision made from reports under its own criteria. Before relying on a Hijri date, check which of those jobs the calendar is doing. Maliki commentary on fasting establishes the month by sighting or by completing thirty days, and does not rely on astronomical calculation. <Cite n={2} /> · <Cite n={4} /> · <Cite n={5} /></p>
        <p>For example, you can convert a historical date using a named calendar and write down the method alongside the result. For tomorrow's fast, Eid prayer or a local event on a particular Hijri night, the date your community is observing is the one you need.</p>
        <h2>Is a new moon the same thing as a visible crescent?</h2>
        <p>In an astronomy calendar the new moon can mean conjunction, a specific moment in the Moon's orbit. A crescent observer is looking for the thin lit edge that becomes visible after that. The Moon can be too close to the Sun's glare to see on the first evening. Its visibility also depends on the observing location and the sky. For a sighting calendar, follow the report on what people were able to see and what the panel accepted. <Cite n={6} /></p>
        <h2>Which date should you put on an invitation?</h2>
        <p>Use both dates and name the evening or daytime slot. “Friday evening, February 12th, after Maghrib” gives a guest something they can put in their diary. If you include the Hijri date, use the calendar the event organiser follows, and mark it provisional if the relevant month is still in the future.</p>
        <p>Read more: <Link href="/blog/when-is-ramadan-2027">When is Ramadan 2027?</Link></p>
      </>
    ),
    sources: [
      {
        label: "Ibn al-Arabi, Ahkam al-Qur'an, vol. 2, p. 496, on Qur'an 9:36",
        href: "https://turath.io/book/1464?page=1146",
      },
      {
        label: "Al-Nafrawi, Al-Fawakih al-Dawani, vol. 1, p. 304, sighting and completing thirty days",
        href: "https://turath.io/book/21589?page=302",
      },
      {
        label: "Moon Sighting UK, Rajab 1448 observation report",
        href: "https://www.moonsighting.org.uk/moon/sighting-reports/report-1448-07.html",
      },
      {
        label: "Moon Sighting UK, observation results",
        href: "https://www.moonsighting.org.uk/view-observation-results.html",
      },
      {
        label: "Unicode ICU, Islamic calendar variants",
        href: "https://unicode-org.github.io/icu-docs/apidoc/released/icu4j/com/ibm/icu/util/IslamicCalendar.CalculationType.html",
      },
      {
        label: "Royal Observatory Greenwich, how to sight a new crescent Moon",
        href: "https://www.rmg.co.uk/stories/space-astronomy/how-sight-new-crescent-moon",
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
        <p><strong>Monday, May 17th is the leading forecast for Eid al-Adha 2027 in UK communities that follow local moon sighting.</strong> That would put the Day of Arafah on Sunday, May 16th. The Umm al-Qura civil calendar lists Arafah on Saturday, May 15th and Eid on Sunday, May 16th. Communities that wait for a sighting will confirm their dates separately. Your mosque will announce the date it observes, where the Eid prayer will take place and when the congregation starts. <Cite n={1} /> · <Cite n={2} /></p>
        <h2>How do you get from a crescent sighting to Eid?</h2>
        <p>Eid al-Adha falls on the 10th of Dhul Hijjah. Once you know the first day of the month, add nine days to find Eid. Moon Sighting UK expects the crescent to be too faint for a naked-eye sighting in the UK to Morocco region on Thursday, May 6th, and readily visible in the UK on Friday, May 7th. If the new month is established after sunset on May 7th, its first daytime date is Saturday, May 8th. Adding nine days takes you to Monday, May 17th. <Cite n={1} /> · <Cite n={3} /></p>
        <ArticleTable headers={["If the first daytime date of Dhul Hijjah is", "Its Day of Arafah falls on", "Its Eid falls on"]} rows={[["Friday, May 7th", "Saturday, May 15th", "Sunday, May 16th"], ["Saturday, May 8th", "Sunday, May 16th", "Monday, May 17th"]]} />
        <p>A community that starts Dhul Hijjah a day earlier also observes Eid a day earlier. If you're booking time off or arranging a family meal, check whose announcement everyone is using before you commit to a date.</p>
        <h2>When is the Day of Arafah?</h2>
        <p>It's the ninth of Dhul Hijjah. Pilgrims spend part of that day at Arafat as part of Hajj. For people who aren't performing Hajj, fasting on the ninth is recommended in the Maliki school. The date people observe locally can differ from the date in Makkah when communities have established different starts to the month. <Cite n={4} /></p>
        <h2>How do you find the Eid prayer time?</h2>
        <p>Look for your mosque's Eid announcement and confirm which venue it's using. In the Maliki school, the prayer takes place in the morning, once the sun has risen far enough for voluntary prayer, and the window ends at solar noon. The khutbah follows the prayer. A published sunrise time can't tell you when a particular congregation is starting. <Cite n={5} /> · <Cite n={6} /></p>
        <p>If the mosque lists several sittings, make sure everyone in your group is heading for the same one. An outdoor prayer may move indoors. The latest notice can also tell you which entrances to use, whether there's an accessible prayer area and whether to bring a prayer mat.</p>
        <h2>What should you expect at the prayer?</h2>
        <p>There are two rak'ahs, followed by the khutbah. In the Maliki form, there are seven takbirs in the first rak'ah, including the opening takbir, and five in the second, excluding the one for rising. Join in behind the imam. There is no separate adhan or iqamah, so use the start time on the announcement to know when to stand ready. <Cite n={7} /></p>
        <h2>When can qurbani be done?</h2>
        <p>Qurbani is the Eid sacrifice. The Maliki school allows it during daylight on the 10th, 11th and 12th of Dhul Hijjah. On Eid day, it begins after the Eid prayer and the relevant imam's sacrifice. If the imam is not sacrificing, allow the time the sacrifice would have taken after the prayer. The window closes at sunset on the 12th. If your mosque observes Eid on Monday, May 17th, the 12th is Wednesday, May 19th. If a charity is arranging your sacrifice elsewhere, ask what date and arrangement it follows at the place of slaughter. <Cite n={8} /></p>
        <p>If you're arranging the sacrifice with relatives, separate the booking date from the slaughter date when you share the details. One tells you when the order must be placed. The other tells you which day of Dhul Hijjah the provider intends to perform the sacrifice. If you're collecting meat locally, check the collection slot as well before planning a meal around it.</p>
        <p>Read more: <Link href="/blog/hijri-date-today">How does the Hijri date work?</Link></p>
      </>
    ),
    sources: [
      {
        label: "Moon Sighting UK, Dhul Hijjah forecast",
        href: "https://www.moonsighting.org.uk/moon/sighting-reports/report-1448-12.html",
      },
      {
        label: "Umm al-Qura civil calendar projection",
        href: "https://saudicalc.com/en/hijri-calendar/",
      },
      {
        label: "Al-Nafrawi, Al-Fawakih al-Dawani, vol. 1, p. 270",
        href: "https://turath.io/book/21589?page=268",
      },
      {
        label: "Al-Sawi, Hashiyat al-Sharh al-Saghir, vol. 1, p. 243",
        href: "https://turath.io/book/150969?page=242",
      },
      {
        label: "Al-Nafrawi, Al-Fawakih al-Dawani, vol. 1, p. 271",
        href: "https://turath.io/book/21589?page=269",
      },
      {
        label: "Al-Sawi, Hashiyat al-Sharh al-Saghir, vol. 1, p. 189",
        href: "https://turath.io/book/150969?page=188",
      },
      {
        label: "Ibn Abd al-Barr, Al-Kafi, vol. 1, p. 264",
        href: "https://turath.io/book/7367?page=152",
      },
      {
        label: "Ibn Abd al-Barr, Al-Kafi, vol. 1, p. 423",
        href: "https://turath.io/book/7367?page=353",
      },
    ],
  },
  {
    slug: "how-many-rakats-in-each-prayer",
    title: "How many rak'ahs in each prayer?",
    description:
      "Fajr 2, Dhuhr 4, Asr 4, Maghrib 3, Isha 4. That makes 17 obligatory rak'ahs a day. See how Friday and travel affect the count.",
    published: "2026-12-11",
    body: (
      <>
        <p><strong>The five obligatory prayers are Fajr 2 rak'ahs, Dhuhr 4, Asr 4, Maghrib 3 and Isha 4.</strong> That's 17 obligatory rak'ahs in an ordinary day. A rak'ah is one unit of prayer, with standing, bowing and two prostrations. <Cite n={1} /></p>
        <ArticleTable headers={["Prayer", "Obligatory rak'ahs", "When you finish"]} rows={[["Fajr", "2", "After the second rak'ah"], ["Dhuhr", "4", "After the fourth rak'ah"], ["Asr", "4", "After the fourth rak'ah"], ["Maghrib", "3", "After the third rak'ah"], ["Isha", "4", "After the fourth rak'ah"]]} />
        <h2>How can you tell which rak'ah you're in?</h2>
        <p>A bow followed by two prostrations completes one rak'ah. In the four-rak'ah prayers, you sit after the second rak'ah, then stand for two more. In Maghrib, you sit after the second and stand for just one more. In Fajr, the sitting after the second is the final sitting. <Cite n={1} /></p>
        <p>Here's a simple way to practise the count. Take Maghrib as your example. After two rak'ahs, you sit. The next time you stand, you're on three. After its two prostrations you sit again and finish. That second sitting helps you distinguish the three-rak'ah pattern from Dhuhr, Asr and Isha, where there's another rak'ah before the final sitting.</p>
        <h2>Why do people pray extra rak'ahs before or after?</h2>
        <p>You may see someone pray two rak'ahs before Fajr starts in congregation. Those are the separate pre-Fajr prayer. You may also see people return to prayer after Isha for Witr or other night prayer. These have their own names and places in the routine. The table counts the obligatory prayers, which end with their own salam before you begin any separate prayer. <Cite n={1} /></p>
        <p>If you're following a guide from another school, its list of regular voluntary rak'ahs may differ from what you're used to. Look for the heading marked <em>fard</em> or obligatory when you need the core count.</p>
        <h2>Does the number change on Fridays?</h2>
        <p>Jumu'ah is two rak'ahs behind the imam after the khutbah. Al-Dasuqi gives the sounder Maliki view: if you're required to attend and can still catch at least one rak'ah of Jumu'ah, praying Dhuhr instead doesn't fulfil the obligation. Someone who is exempt and doesn't attend prays Dhuhr. At home, Dhuhr is normally four rak'ahs. The rules for travellers are below. <Cite n={2} /></p>
        <h2>Which prayers can a traveller shorten?</h2>
        <p>With the Maliki conditions for shortening met, the four-rak'ah prayers become two. That applies to Dhuhr, Asr and Isha. Maghrib stays at three and Fajr stays at two. If you're praying behind a resident imam, follow his full prayer. Find out whether your own journey meets the conditions before counting on a shortened prayer. <Cite n={1} /></p>
        <h2>How do you get 17 from the five prayers?</h2>
        <p>Add Fajr's two to Dhuhr's four and Asr's four, which gives ten. Maghrib adds three to bring the count to 13. Isha adds the final four. That total is a way to check that you're counting the core prayers. Counting two sunnah rak'ahs before Fajr would give 19 even though Fajr's obligatory prayer is still two. <Cite n={1} /></p>
        <p>If you're learning with someone, practise one prayer at a time. Ask them to tell you where the first and last sittings are, then use those positions to remember the pattern. Fajr has one final sitting. Maghrib has one after two and one after three. The four-rak'ah prayers have one after two and one after four. You can use those three patterns across all five daily prayers.</p>
        <p>Read more: <Link href="/blog/jummah-prayer-time">What time is Jumu'ah prayer?</Link></p>
      </>
    ),
    sources: [
      {
        label: "Ibn Abi Zayd al-Qayrawani, Al-Risala, pp. 27 to 34",
        href: "https://qurangallery.com/maktabah/book/11373/00",
      },
      {
        label: "Al-Dardir and al-Dasuqi, Al-Sharh al-Kabir with Hashiyat al-Dasuqi, vol. 1, p. 383, praying Dhuhr instead of Jumu'ah",
        href: "https://turath.io/book/21604?page=382",
      },
    ],
  },
  {
    slug: "wudu-steps",
    title: "How to perform wudu, step by step",
    description:
      "Learn how to make wudu step by step, which parts are essential in this guide, and when to renew it.",
    published: "2026-12-11",
    body: (
      <>
        <p>To make wudu using the method shown here, intend to make wudu, wash your face and arms, wipe your whole head and wash your feet. Rub the areas you're washing as water reaches them, and go from one part to the next without a long break. Wudu is the wash you do to get ready for prayer. The steps below also include sunnahs, recommended actions that aren't essential to the method shown here. <Cite n={1} /></p>
        <h2>What should I have ready at the sink?</h2>
        <p>Use plain water. Roll your sleeves above your elbows and remove your ordinary shoes and socks for the steps below. Have somewhere to put your things so you don't have to look for them halfway through. If you're at a mosque and haven't seen a wudu area before, ask where it is. The seats and low taps there make it easier to reach your feet. At home, pick somewhere safe where you can reach them and won't slip. <Cite n={1} /> <Cite n={2} /></p>
        <h2>How do I make wudu step by step?</h2>
        <ol>
          <li><strong>Intend wudu and start with your hands.</strong> Make the intention in your heart. Wash both hands to the wrists as a sunnah step. Have the intention to make wudu when you start the required wash of your face.</li>
          <li><strong>Rinse your mouth and nose.</strong> Rinse your mouth. Draw a little water into your nose and blow it out gently. These are sunnah steps.</li>
          <li><strong>Wash your face.</strong> With water, rub from the usual hairline to the chin and across the width of the face. Wash rather than just passing a damp hand over it.</li>
          <li><strong>Wash your arms, including the elbows.</strong> Start with the right if following the usual order. Rub each arm as the water reaches it, and check the fingers and elbows.</li>
          <li><strong>Wipe your whole head with wet hands.</strong> Start at the front and wipe back over the head. Wiping your ears is part of the sunnah sequence.</li>
          <li><strong>Wash both feet, including the ankles.</strong> Rub each foot as you wash. Check the backs of the heels and between the toes so you don't miss a dry spot. <Cite n={1} /> <Cite n={3} /> <Cite n={2} /></li>
        </ol>
        <h2>Which parts are essential in this guide?</h2>
        <p>In this guide, the seven essentials are the intention, washing the face, washing the arms, wiping the whole head, washing the feet, rubbing the washed areas and continuity. Continuity means doing the steps together, without a long gap between them when you can carry on. It doesn't mean doing them so fast that you miss part of an arm or foot. <Cite n={1} /></p>
        <p>Taking time to turn your arm over and get water round the elbow is still part of that wash. If you have to stop for a long time or notice much later that you missed a spot, ask a qualified teacher what to repeat. The details can depend on why you stopped and how much time has gone by. <Cite n={1} /> <Cite n={2} /></p>
        <p>Washing is different from wiping. Bring water over your face, arms and feet and rub as you wash. To wipe your head, pass wet hands over it. You don't need to put your head under the tap. A little water used carefully works better than a big splash that leaves a dry heel. <Cite n={1} /> <Cite n={2} /></p>
        <h2>Which parts are sunnah?</h2>
        <p>Washing your hands at the start, rinsing the mouth and nose, wiping the ears and keeping the required body parts in the order shown are sunnahs. In this guide, wiping the whole head is essential. The way you bring your hands back over the head and use water for the ears is part of the fuller sequence. You may see someone wipe their head a little differently. The steps in this guide take you through a full head wipe. <Cite n={1} /> <Cite n={3} /> <Cite n={2} /></p>
        <p>A full wash once is enough for a required area. A second or third wash isn't a substitute for water reaching the whole area the first time. For a practical check, look at the back of your heel before going on. If that skin is dry while you're washing the foot, bring water round to it and rub it. <Cite n={1} /> <Cite n={2} /></p>
        <h2>When do I need to renew wudu?</h2>
        <p>You don't need to repeat wudu just because another prayer has come in if nothing has broken it. Going to the toilet, passing wind and deep sleep are common reasons to renew it. Light dozing while you remain aware isn't the same as deep sleep. Other things can break wudu too, so this is a starter list rather than a full set of rules. <Cite n={4} /> <Cite n={5} /></p>
        <p>Here's a common example. You make wudu and pray Dhuhr. Later, you use the toilet before Asr. Clean yourself as needed, then make wudu again for Asr. If a full ritual wash, called ghusl, is needed, wudu on its own doesn't replace it. If you're unsure which one applies to you, ask a qualified teacher. <Cite n={4} /> <Cite n={6} /></p>
        <h2>What's the next step once I've made wudu?</h2>
        <p>Check when your prayer starts on <Link href="/mosques">your local mosque's timetable</Link>. If you're going to pray at the mosque, look for the group prayer time as well.</p>
        <p>Read more: <Link href="/how-to/first-salah">How do I pray my first salah?</Link></p>
        <p><Link href="/blog/what-is-a-madhhab">Why might someone make wudu differently?</Link></p>
      </>
    ),
    sources: [
      {
        label: "Al-Nafrawi, Al-Fawakih al-Dawani, vol. 1, p. 135, the seven obligations, intention, rubbing, continuity and sunnah order",
        href: "https://turath.io/book/21589?page=133",
      },
      {
        label: "Al-Nafrawi, Al-Fawakih al-Dawani, vol. 1, pp. 139 to 143, washing the arms and feet, wiping the whole head and ears, and reaching the heels",
        href: "https://turath.io/book/21589?page=138",
      },
      {
        label: "Al-Nafrawi, Al-Fawakih al-Dawani, vol. 1, pp. 134 to 137, washing the hands, rinsing, washing the face and keeping the intention",
        href: "https://turath.io/book/21589?page=132",
      },
      {
        label: "Al-Nafrawi, Al-Fawakih al-Dawani, vol. 1, p. 111, passing urine or stool and passing wind",
        href: "https://turath.io/book/21589?page=109",
      },
      {
        label: "Al-Nafrawi, Al-Fawakih al-Dawani, vol. 1, p. 114, heavy sleep and light dozing",
        href: "https://turath.io/book/21589?page=112",
      },
      {
        label: "Al-Nafrawi, Al-Fawakih al-Dawani, vol. 1, pp. 116 to 117, when a full ritual bath is needed",
        href: "https://turath.io/book/21589?page=114",
      },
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
        <p><strong>You can pray Tahajjud after Isha and before Fajr begins. The final third of the night is the preferred time.</strong> Al-Nafrawi says the best part of the night for night prayer is its end, and he means its last third. To estimate it, divide the time from sunset to the next Fajr into three equal parts. The final third starts one part before Fajr. <Cite n={1} /></p>
        <h2>Which times go into the calculation?</h2>
        <p>Use the beginning of Maghrib for sunset, and the beginning of Fajr for dawn. If your timetable includes congregation times too, use the <strong>begins</strong> column. This guide measures the night from sunset, even though you wait until after Isha to pray Tahajjud. The Maliki source we cite does not fix how to measure the night, so treat the result as an estimate and ask your imam if you want to follow a particular method.</p>
        <h2>How do you calculate the last third of the night?</h2>
        <p>Take East London Mosque's timetable for December 16th and 17th, 2026. Maghrib began at <strong>15:55</strong> on December 16th and Fajr began at <strong>06:17</strong> the next morning. <Cite n={2} /></p>
        <ArticleTable headers={["Step", "Result"]} rows={[["Count from 15:55 to midnight", "8 hours 5 minutes"], ["Add midnight to 06:17", "14 hours 22 minutes in total"], ["Divide by three", "About 4 hours 47 minutes"], ["Count back from 06:17", "The final third starts at about 01:30"]]} />
        <p>If you wake at 5 am that morning, you're already in the final third. You could pray then without setting an alarm for 01:30. Use the two relevant dates when you check a timetable, particularly when the clocks change or when you're travelling.</p>
        <h2>Can you pray earlier if you won't wake up?</h2>
        <p>Yes. Al-Nafrawi says someone who usually does not wake in the last part of the night should pray Witr, with any voluntary prayers he wants, early in the night. Someone who is usually awake at the end of the night does better to delay both until then. If you pray Witr early and then wake, you can pray more voluntary prayers in pairs, and you do not repeat Witr. <Cite n={1} /></p>
        <h2>What if you already prayed Witr?</h2>
        <p>In the Maliki school, you can wake to pray more voluntary rak'ahs and leave the Witr you've already prayed as it is. Start with a pair of rak'ahs if you're building the habit. If you plan to finish before Fajr, leave time for wudu or suhoor if you're fasting. <Cite n={1} /> · <Cite n={3} /></p>
        <h2>Does Tahajjud mean you have to wake up?</h2>
        <p>Al-Nafrawi, quoting a report, treats tahajjud as <em>qiyam al-layl</em>, standing in prayer at night. He records that for us it is recommended, not obligatory. If you pray after Isha while you're still awake, you're still performing voluntary night prayer and can benefit from making it a regular practice. If you're planning to wake specifically for Tahajjud, pick a time you can keep as well as one that falls before Fajr. <Cite n={1} /></p>
        <h2>What if you're moving the alarm from winter to summer?</h2>
        <p>Check the timetable again. The gap between sunset and Fajr can change enough that the hour you've been using through winter is already after dawn in summer. If you often travel for work, save the prayer timetable for the place you'll sleep that night and check the next morning's Fajr. For a short night, even a few minutes before Fajr can be enough for two rak'ahs if you've already made wudu.</p>
        <p>Read more: <Link href="/blog/what-is-tarawih">How are Tarawih prayers performed?</Link></p>
      </>
    ),
    sources: [
      {
        label: "Al-Nafrawi, Al-Fawakih al-Dawani, vol. 1, p. 201, night prayer, its best time and Witr",
        href: "https://turath.io/book/21589?page=199",
      },
      {
        label: "East London Mosque, prayer timetable",
        href: "https://www.eastlondonmosque.org.uk/prayers?Title=prayers",
      },
      {
        label: "Ibn Abi Zayd al-Qayrawani, Al-Risala, p. 34",
        href: "https://qurangallery.com/maktabah/book/11373/00",
      },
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
        <p><strong>Muslim Pro can give you a prayer start time for your location, including verified times in some places. Masjidly shows mosque-published timetables, including the time the congregation prays where the mosque supplies it.</strong> If you've been adjusting an app alert to match your mosque, check whether the gap you're trying to account for is actually fixed. We make Masjidly. <Cite n={1} /> · <Cite n={2} /></p>
        <h2>What does “verified” mean in Muslim Pro?</h2>
        <p>Muslim Pro describes verified times as prayer times accepted from a local mosque or religious authority for the location in question. This can help you choose a start time for your area. Its help centre also shows how to adjust times by a number of minutes. The two help pages don't establish that a verified city time comes with the separate iqamah schedule of a mosque you choose. <Cite n={1} /> · <Cite n={3} /></p>
        <h2>Why might the same adjustment fail next week?</h2>
        <p>Consider Birmingham Central Mosque's Fajr timetable in December 2026. On December 1st, Fajr began at <strong>06:27</strong> and the congregation prayed at <strong>07:00</strong>, a gap of 33 minutes. On December 15th, Fajr began at <strong>06:43</strong> and jama'ah was still at <strong>07:00</strong>, a gap of 17 minutes. <Cite n={4} /></p>
        <ArticleTable headers={["Date", "Fajr begins", "Congregation", "Minutes between them"]} rows={[["December 1st", "06:27", "07:00", "33"], ["December 15th", "06:43", "07:00", "17"]]} />
        <p>If you added 33 minutes to an alert that correctly said 06:43 on December 15th, it would go off at 07:16, 16 minutes after the scheduled congregation. That's a worked example using the mosque's times. It isn't a report of what Muslim Pro displayed for Birmingham on those dates.</p>
        <h2>How does a mosque timetable handle this?</h2>
        <p>The published timetable can repeat <strong>07:00</strong> for the congregation while the prayer start changes each day. In Masjidly, choose the mosque and look at the date you plan to attend. If that mosque publishes both adhan and iqamah, check which one you've selected for your reminder. Our iPhone and Android listings describe the two time types and separate reminders. <Cite n={2} /> · <Cite n={5} /></p>
        <h2>Which app fits the time you need?</h2>
        <p>If you want an alert for when the prayer starts where you are, Muslim Pro's location and calculation settings are relevant. If you're joining a mosque's group prayer, check the mosque timetable in Masjidly when available, or get it directly from the mosque. To see whether an adjustment would work every day, compare two dates before you depend on it.</p>
        <h2>What should you compare before changing any settings?</h2>
        <p>Check the date, location and the kind of time each source displays. If Muslim Pro and your mosque disagree about the <em>start</em> of Fajr, a calculation setting or a verified timetable could explain that difference. If you have one start time and one congregation time, you need the congregation as a separate number. The Birmingham example shows why an offset cannot reliably stand in for it. <Cite n={3} /></p>
        <p>When you only attend one mosque, keep a bookmark for that mosque's monthly timetable. When you attend different mosques during the week, include the mosque name in every calendar event or reminder. You'll be able to tell which published schedule you're following when you look at your phone later.</p>
        <p>Read more: <Link href="/blog/why-prayer-times-differ">Why prayer times differ between mosques and apps</Link></p>
        <p><Link href="/mosques">Check your mosque</Link> · <a href="https://apps.apple.com/gb/app/id6767841833">Masjidly for iPhone</a> · <a href="https://play.google.com/store/apps/details?id=com.mikhailspeaks.masjidly">Masjidly for Android</a></p>
      </>
    ),
    sources: [
      {
        label: "Muslim Pro, verified prayer times",
        href: "https://support.muslimpro.com/help/en/articles/verified-prayer-times-in-muslim-pro",
      },
      {
        label: "Masjidly on the App Store",
        href: "https://apps.apple.com/gb/app/id6767841833",
      },
      {
        label: "Muslim Pro, advanced adjustments",
        href: "https://helpdesk.muslimpro.com/help/en/articles/manual-adjustment-of-prayer-times-for-more-accurate-times-using-advanced-settings",
      },
      {
        label: "Birmingham Central Mosque, official timetable",
        href: "https://centralmosque.org.uk/timetable",
      },
      {
        label: "Masjidly on Google Play",
        href: "https://play.google.com/store/apps/details?id=com.mikhailspeaks.masjidly",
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
        <p><strong>Both Pillars and Masjidly can show prayer times for individual mosques.</strong> If both list your mosque, check whether you get the same congregation times, then decide which makes it easier to use them on the device you carry. We make Masjidly. <Cite n={1} /> · <Cite n={2} /></p>
        <h2>Can Pillars really show the mosque's congregation times?</h2>
        <p>Yes. The Pillars website publishes full monthly mosque timetables where it has coverage. Its mosque feature page describes adhan, iqamah and Jumu'ah times, and describes the in-app mosque feature as an iPhone beta. Pillars also has an Android app. If you need the in-app mosque feature on Android, check its availability on your device. The public Pillars mosque pages are a useful option in a browser. <Cite n={1} /> · <Cite n={3} /></p>
        <h2>Do the actual times agree when both have the mosque?</h2>
        <p>Start by comparing the two times with the source that matters: the mosque. On December 16th, 2026, East London Mosque published Fajr beginning at <strong>06:17</strong>, with the congregation at <strong>06:37</strong>. Its Isha time began at <strong>17:32</strong>, with the congregation at <strong>19:30</strong>. The Pillars public timetable showed the same figures for that date. <Cite n={4} /> · <Cite n={5} /></p>
        <p>That gives you a practical way to check any app. Open the exact mosque and date, and look for both the beginning and congregation times. If the mosque's latest poster differs, go with the mosque announcement.</p>
        <h2>When is Masjidly worth checking as well?</h2>
        <p>Masjidly's iPhone and Android listings document daily and monthly mosque timetables and reminders for adhan or iqamah. They also describe a tool to compare mosques and find one by time. That's useful when the mosque nearest you is covered on both services but you're trying to find a different congregation you can reach. <Cite n={2} /> · <Cite n={6} /></p>
        <p>Suppose you regularly pray near home but will be working somewhere else next week. Search from the new location. Pick two mosques you could actually get to, check the day you need and compare the iqamah times. A service only helps with that decision if it covers the venues and dates you're comparing.</p>
        <h2>How should you choose?</h2>
        <p>If your main mosque's Pillars page has the timetable you need and you can reach it easily, use it. Check Masjidly if you want to compare several mosques by time or set separate reminders around a listed mosque's day on your phone. Try whichever service you're considering on an actual upcoming prayer. The time you can verify and act on matters more than the size of the directory.</p>
        <h2>How can you compare coverage fairly?</h2>
        <p>Try three mosques that matter in your routine: the one closest to home, the one near your usual daytime location and somewhere you visit most Fridays. For each, check whether the service lists the exact mosque, shows the days you're interested in and has the congregation time you need. If you're using a mosque for Friday, confirm that it gives enough context to pick the right sitting. A list of mosque names without a current timetable won't answer those questions.</p>
        <p>For a fair device check, use the phone where you want the reminder. Open the listed mosque and see if you can save it and choose the correct alert. If you just need to share a time, try sending its public timetable to someone who doesn't have the app and check that they can read the same date.</p>
        <p>Read more: <Link href="/blog/adhan-and-iqamah">How to read adhan and iqamah times</Link></p>
        <p><Link href="/mosques">Check your mosque</Link> · <a href="https://apps.apple.com/gb/app/id6767841833">Masjidly for iPhone</a> · <a href="https://play.google.com/store/apps/details?id=com.mikhailspeaks.masjidly">Masjidly for Android</a></p>
      </>
    ),
    sources: [
      {
        label: "Pillars, mosque prayer times",
        href: "https://thepillarsapp.com/mosque-prayer-times",
      },
      {
        label: "Masjidly on the App Store",
        href: "https://apps.apple.com/gb/app/id6767841833",
      },
      {
        label: "Pillars on Google Play",
        href: "https://play.google.com/store/apps/details?hl=en_GB&id=com.pillars.pillars",
      },
      {
        label: "East London Mosque, official timetable",
        href: "https://www.eastlondonmosque.org.uk/prayers?Title=prayers",
      },
      {
        label: "Pillars, East London Mosque timetable",
        href: "https://thepillarsapp.com/mosques/uk/london/east-london-mosque/",
      },
      {
        label: "Masjidly on Google Play",
        href: "https://play.google.com/store/apps/details?id=com.mikhailspeaks.masjidly",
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
        <p><strong>Athan by IslamicFinder works well for daily prayer reminders. Masjidly is designed for checking when a particular mosque will pray together.</strong> The difference matters on a Friday when a mosque has more than one congregation and you need to pick the one you can reach. We make Masjidly. <Cite n={1} /> · <Cite n={2} /></p>
        <h2>What can an Athan alert tell you?</h2>
        <p>Athan offers prayer times based on where you are, notifications for the daily prayers and tools for tracking your prayers. A reminder is useful when you're working, studying or praying on your own and want to know when a prayer's time enters. IslamicFinder recommends automatic settings in the Android listing for location-based times. <Cite n={3} /> · <Cite n={4} /></p>
        <p>For Friday, the question changes. An alert based on the midday prayer window gives you a time. You still need to know when the mosque you're going to starts its Friday programme. We checked IslamicFinder's Athan page and store listings for a directory of mosque-specific Friday sittings. Those sources didn't document one. <Cite n={1} /> · <Cite n={4} /></p>
        <h2>What does that look like for an actual Friday?</h2>
        <p>Didsbury Mosque's winter notice listed one Friday session at <strong>12 noon in English</strong> and another at <strong>1 pm in Arabic</strong> when we checked on December 16th, 2026. That's an hour between the two sessions, and the choice also changes which language you hear. A generic prayer start for Manchester can't give you that choice. The mosque's notice can. <Cite n={5} /></p>
        <p>If you're meeting a friend, write the mosque name and the session on the calendar invite. “Didsbury Mosque, first Friday session, 12 noon” gives both of you the same plan. Check whether the posted time marks the sermon or prayer. If the notice also tells you the language, include it if it affects which session you pick.</p>
        <h2>What can you check in Masjidly?</h2>
        <p>Pick a mosque and look for its published prayer or congregation times. The app shows daily adhan and iqamah where published and can remind you before either. For Friday, check the mosque entry and use the mosque's own notice for session details such as language, venue changes or whether the published time is for the khutbah. The official announcement is the best source if a schedule changes after you've saved it. <Cite n={2} /> · <Cite n={6} /></p>
        <h2>Which should you use?</h2>
        <p>If your goal is a daily alert for the start of a prayer wherever you are, Athan has the tools for that. If you want to plan a visit around an actual congregation, start by checking whether the mosque is available in Masjidly and whether its Friday times are listed. For the actual sitting, use the current notice from the mosque.</p>
        <h2>Can you use the two together?</h2>
        <p>Yes. If you're going to pray on your own during a journey, a location-based reminder can help you keep track of the daily prayers. If you want to attend Jumu'ah halfway through the journey, find the mosque first and check the actual Friday schedule for that stop. Save its address with the sitting you're aiming to catch. On arrival, check the notice again if you're cutting it close.</p>
        <p>For a regular Friday, try the check once before setting a repeating reminder. Look at the current dates on the mosque notice, especially if it says “winter timetable” or lists a temporary venue. If you change mosques, update the event to match the new notice. Your general prayer alert will still have its own job on the rest of the week.</p>
        <p>Read more: <Link href="/blog/jummah-prayer-time">How to read a Jumu'ah time</Link></p>
        <p><Link href="/mosques">Check your mosque</Link> · <a href="https://apps.apple.com/gb/app/id6767841833">Masjidly for iPhone</a> · <a href="https://play.google.com/store/apps/details?id=com.mikhailspeaks.masjidly">Masjidly for Android</a></p>
      </>
    ),
    sources: [
      {
        label: "IslamicFinder, Athan",
        href: "https://www.islamicfinder.org/athan/",
      },
      {
        label: "Masjidly on the App Store",
        href: "https://apps.apple.com/gb/app/id6767841833",
      },
      {
        label: "Athan on Google Play",
        href: "https://play.google.com/store/apps/details?id=com.athan",
      },
      {
        label: "Athan on the App Store",
        href: "https://apps.apple.com/gb/app/id505858403",
      },
      {
        label: "Didsbury Mosque, official Friday notice",
        href: "https://didsburymosque.org/",
      },
      {
        label: "Masjidly on Google Play",
        href: "https://play.google.com/store/apps/details?id=com.mikhailspeaks.masjidly",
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
        <p><strong>Muslim Helper Pro can help you find a nearby mosque and get directions. Masjidly helps you check whether you can still reach the congregation.</strong> If you're visiting a new city, both are useful jobs. We make Masjidly, and its part of the job depends on whether the mosque publishes a timetable that we have. <Cite n={1} /> · <Cite n={2} /></p>
        <h2>What can you do with Muslim Helper Pro?</h2>
        <p>Its iPhone listing describes a nearby mosque map, directions, prayer times calculated from your location, custom adhan notifications and widgets. You can use its map to find a mosque and hand off directions to Apple Maps or Google Maps. We checked the developer's site and UK App Store listing on December 16th, 2026. Those sources didn't document a date-specific iqamah timetable for each mosque on the map. <Cite n={3} /> · <Cite n={1} /></p>
        <h2>What happens when you find a mosque close by?</h2>
        <p>Say you're in Manchester for the day and the map gives you a route to Manchester Central Mosque. On December 16th, 2026, the mosque's own timetable had Fajr beginning at <strong>06:08</strong>, with jama'ah at <strong>06:30</strong>. Isha began at <strong>18:01</strong>, with jama'ah at <strong>19:00</strong>. The spare time from adhan to the group prayer was 22 minutes at Fajr and 59 minutes at Isha. The same walk to the same building can therefore be easy to make at one prayer and tight at another. <Cite n={4} /></p>
        <p>The upcoming congregation time and the journey estimate belong together. If you're already running late, check the exact mosque name and date before you pick a route. Two mosques with similar names can have different times.</p>
        <h2>What does Masjidly add when you're planning the trip?</h2>
        <p>Search for the mosque by name or city, then check the row for the prayer you want. Where published, its adhan and iqamah times sit side by side. If you're going to be there for a few days, check the later dates as well. The English term on a notice might be “congregation” or “jamat”. In the app, look for <strong>iqamah</strong>. <Cite n={2} /> · <Cite n={5} /></p>
        <p>An app can make your recurring visits easier by saving the mosque or giving you a reminder. On a one-off visit, the most useful thing may simply be opening the mosque's official timetable. Send the address and the relevant congregation time together if someone else is meeting you there.</p>
        <h2>Which should you open first?</h2>
        <p>When you don't know what's nearby, Muslim Helper Pro's map is a useful starting point. When you've picked a mosque, check its iqamah in Masjidly or on the official timetable before you commit to the journey. If you find a different time on a recent mosque notice, follow that notice.</p>
        <h2>How should you check a mosque you haven't visited?</h2>
        <p>A nearby pin gets you to the area. Before you start walking, check whether the mosque has a separate entrance or whether the address on the pin belongs to an office or community centre. Then confirm the date and time of the congregation. If you're travelling on a Friday or during Eid, the congregation might even be at a different site in a local hall or outdoor space.</p>
        <p>If the mosque has no public schedule, try its official announcement channel or listed phone number. The map can still serve you for directions. When you save the mosque afterwards, include where you found the congregation time, so the next person you share it with can spot a change.</p>
        <p>Read more: <Link href="/blog/adhan-and-iqamah">What is the difference between adhan and iqamah?</Link></p>
        <p><Link href="/mosques">Check your mosque</Link> · <a href="https://apps.apple.com/gb/app/id6767841833">Masjidly for iPhone</a> · <a href="https://play.google.com/store/apps/details?id=com.mikhailspeaks.masjidly">Masjidly for Android</a></p>
      </>
    ),
    sources: [
      {
        label: "Muslim Helper Pro on the App Store",
        href: "https://apps.apple.com/gb/app/muslim-helper-pro/id6759055840",
      },
      {
        label: "Masjidly on the App Store",
        href: "https://apps.apple.com/gb/app/id6767841833",
      },
      {
        label: "Muslim Helper Pro",
        href: "https://www.muslimhelper.pro/",
      },
      {
        label: "Manchester Central Mosque, official prayer times",
        href: "https://manchestercentralmosque.org/prayer-times/",
      },
      {
        label: "Masjidly on Google Play",
        href: "https://play.google.com/store/apps/details?id=com.mikhailspeaks.masjidly",
      },
    ],
  },
  {
    slug: "masjidly-vs-claude-widgets",
    title: "Masjidly vs Claude widgets for mosque prayer times",
    description:
      "Claude will happily build you a prayer widget. The awkward part is the jamaat times behind it. Here is what Masjidly's own widgets look like, and how we check the times.",
    published: "2026-12-16",
    body: (
      <>
        <p><strong>If your mosque is on Masjidly, use its widget to see when the congregation prays. Claude is useful if you want to design your own display and can give it a timetable to read.</strong> At Manchester Central Mosque on December 16th, 2026, Fajr started at <strong>06:08</strong> and the congregation prayed at <strong>06:30</strong>. A useful widget makes it clear which time you're looking at. We make Masjidly. <Cite n={1} /> <Cite n={2} /> <Cite n={3} /></p>
        <h2>Which time do you need on your screen?</h2>
        <p>If you're praying at home, you need the time the prayer begins. Mosques often label this <strong>adhan</strong> or <strong>start</strong>. If you're walking to the mosque, look for <strong>iqamah</strong> or <strong>jamaat</strong>. That's when the congregation is due to start. A good widget shows both and labels them, so you can read it in a hurry.</p>
        <p>Look up your mosque before choosing a widget. Open the timetable and check a row for today. Can you see a start time and a separate congregation time? If you only see one figure, check what it means. A widget can display that figure in large type. You still need the mosque to tell you whether it's the start time or the jamaat.</p>
        <h2>What can you build with Claude?</h2>
        <p>You can describe a widget in chat and choose what appears on your Home Screen. You might want two large rows for Fajr and Isha and a link to your mosque's notice. If the widget needs to read an outside site, you approve access in the Claude app. Anthropic says these custom widgets are in beta on Pro, Max and Ultra, on supported iPhone, iPad and Android devices. <Cite n={3} /></p>
        <p>Give Claude the mosque's official timetable page and ask for the mosque name, the date on the timetable and both prayer columns. Ask it to show a clear message when it can't find the congregation time. That gives you something to check against the original page. If the mosque posts a Friday or Ramadan change in a separate notice, check that notice too. The widget can only use information available through the sources it can access.</p>
        <h2>What happens when the adhan and jamaat are nearly an hour apart?</h2>
        <p>Manchester Central Mosque's timetable for Wednesday, December 16th, 2026 shows why the label matters. The two rows below are from the mosque's published timetable. <Cite n={2} /></p>
        <ArticleTable headers={["Prayer", "Prayer starts", "Mosque congregation", "Time between"]} rows={[["Fajr", "06:08", "06:30", "22 minutes"], ["Isha", "18:01", "19:00", "59 minutes"]]} />
        <p>At Fajr, 06:30 minus 06:08 gives you 22 minutes. At Isha, 19:00 minus 18:01 gives you 59 minutes. If you leave when Isha begins, you've got 59 minutes before the congregation. If you assume Fajr has the same gap, you'll plan around 07:07 and miss the 06:30 jamaat. These are the mosque's times, and the example shows what can go wrong when the widget has only one column and you fill in the other yourself.</p>
        <h2>How often does Claude fetch new data?</h2>
        <p>Anthropic says a widget normally gets new data every 15 to 60 minutes. Your phone can wait longer. On supported widgets that rely on Claude or a connected app, updates can pause after about a week without opening the Claude app. Each widget can ask Claude up to 30 times a day on each device, and those calls count towards your plan. The 30-call limit applies when a widget asks Claude for an answer. <Cite n={4} /> <Cite n={5} /></p>
        <p>If you try the custom route, compare what it shows against your mosque on two different dates. Use the date printed on the timetable, especially if the mosque has just uploaded a new month. For a last-minute change, go by the mosque's announcement.</p>
        <h2>How does Masjidly show you when to leave?</h2>
        <p>Choose your mosque in Masjidly and open its timetable. For covered mosques, you can see which times the mosque publishes for adhan and iqamah. The large Home Screen widget can show the day's prayers and count down to Isha iqamah, as in the screenshot below. The app also lets you set a reminder before iqamah, which gives you time to make the walk. <Cite n={1} /> <Cite n={6} /></p>
        <WidgetLargeScreenshot />
        <p>We check published timetables and correct differences we find. A December 2026 audit found that our Didsbury Mosque listing gave <strong>13:15</strong> for the December 22nd Dhuhr congregation while the mosque's timetable said <strong>13:20</strong>. The change was tracked and corrected. If a fresh mosque notice gives you a different time, follow it and <Link href="/how-to/report-a-wrong-prayer-time">send us the date and source</Link>. <Cite n={7} /> <Cite n={8} /></p>
        <h2>Which widget should you add today?</h2>
        <p>If you want a custom display, try Claude with your mosque's official timetable and check both times against it. If your main question is when to leave for jamaat, <Link href="/mosques">look up your mosque in Masjidly</Link>. If its timetable is listed, add the widget and set an iqamah reminder. Both people in a household can select the same mosque on their phones. With a custom Claude widget, each person currently needs to build their own. <Cite n={4} /> <Cite n={5} /></p>
        <p>Read more: <Link href="/blog/adhan-and-iqamah">What is the difference between adhan and iqamah?</Link></p>
        <p><a href="https://apps.apple.com/gb/app/masjidly-masjid-prayer-times/id6767841833">Masjidly for iPhone</a> · <a href="https://play.google.com/store/apps/details?id=com.mikhailspeaks.masjidly">Masjidly for Android</a></p>
      </>
    ),
    sources: [
      {
        label: "Masjidly on the UK App Store, mosque timetables, widgets and iqamah reminders",
        href: "https://apps.apple.com/gb/app/masjidly-masjid-prayer-times/id6767841833",
      },
      {
        label: "Manchester Central Mosque, official timetable for December 16th, 2026, also available in the mosque's December 2026 timetable PDF.",
        href: "https://manchestercentralmosque.org/timetable/",
      },
      {
        label: "Anthropic, custom Home Screen widgets announcement and plan availability",
        href: "https://claude.com/resources/articles/make-widgets",
      },
      {
        label: "Anthropic, Claude widgets for iOS and iPadOS, refresh, sharing and usage",
        href: "https://support.claude.com/en/articles/18999074-make-your-own-home-screen-widgets-with-claude-for-ios",
      },
      {
        label: "Anthropic, Claude widgets for Android, refresh, sharing and usage",
        href: "https://support.claude.com/en/articles/18999073-make-your-own-home-screen-widgets-with-claude-for-android",
      },
      {
        label: "Masjidly on Google Play, Home Screen widgets and live countdowns",
        href: "https://play.google.com/store/apps/details?id=com.mikhailspeaks.masjidly",
      },
      {
        label: "Masjidly timetable audit, December 15th, 2026",
        href: "https://github.com/mwijanarko1/Sheffield-Masjids/issues/365",
      },
      {
        label: "Merged timetable corrections, including Didsbury Mosque",
        href: "https://github.com/mwijanarko1/Sheffield-Masjids/pull/366",
      },
    ],
  },
  {
    slug: "masjidly-vs-roomiyo-android",
    title: "Which Masjidly app should I download on Android?",
    description: "Two apps use the Masjidly name on Google Play. Compare the developers, see where their prayer times come from and find the right listing.",
    published: "2026-12-18",
    body: (
      <>
        <p>For adhan and jamaat times from your mosque's own timetable, look for <a href="https://play.google.com/store/apps/details?id=com.mikhailspeaks.masjidly">Masjidly by Mikhail Wijanarko</a>, the app from <Link href="/">Masjidly.com</Link>. The other <a href="https://play.google.com/store/apps/details?id=com.masjidly.masjidlyapp.masjidly_adhan">Masjidly on Google Play is by Roomiyo LLC</a>. Its listing describes prayer times calculated for your location and a tool to find mosques near you. <Cite n={1} /> <Cite n={2} /></p>
        <p>We make the Masjidly.com app. We checked both public Google Play listings for this comparison. We haven't tested Roomiyo's app on a phone, so what we say about its features comes from its listing and the policy it links to.</p>
        <h2>Why are there two Masjidly apps on Google Play?</h2>
        <p>Two different listings use the name Masjidly. Ours is listed as “Masjidly - Masjid Prayer Times”. Roomiyo's listing is titled “Masjidly”, and its description calls it “Adhan by Masjidly”. If someone sends you only the app name, it isn't clear which listing they mean. <Cite n={1} /> <Cite n={2} /></p>
        <p>The privacy policy linked from Roomiyo's listing gives Masjidly.com as a contact website. That link doesn't identify the app's publisher. The developer names and app IDs on Google Play are different. Use those to check before installing. <Cite n={2} /> <Cite n={3} /></p>
        <h2>Which developer makes each app?</h2>
        <p>Look at the developer name just below the app's title. Our listing says <strong>Mikhail Wijanarko</strong>. The other says <strong>Roomiyo LLC</strong>. If you're comparing links rather than looking at the store page, look for the app ID after <strong>id=</strong>. Each listing has its own ID.</p>
        <ArticleTable
          headers={["Google Play listing", "Developer", "App ID"]}
          rows={[
            ["Masjidly - Masjid Prayer Times", "Mikhail Wijanarko", "com.mikhailspeaks.masjidly"],
            ["Masjidly", "Roomiyo LLC", "com.masjidly.masjidlyapp.masjidly_adhan"],
          ]}
        />
        <p>You don't need to type those IDs into Google Play. The direct links in this guide take you to the two listings. If you share one, include the developer name so the person receiving it can check they're on the right page. <Cite n={1} /> <Cite n={2} /></p>
        <h2>Where does each app get its prayer times?</h2>
        <p>Roomiyo says its app uses your location to calculate when each prayer starts and to find mosques nearby. That's useful if you want a time for the place you're in or want to find a mosque you haven't visited before. Seeing a mosque on a map doesn't by itself tell you when its congregation will pray. The listing describes the calculation and mosque finder, but it doesn't say it provides each mosque's own published jamaat timetable. <Cite n={2} /></p>
        <p>On Masjidly.com, start with the mosque, not just the city. For a supported mosque, we use the timetable it publishes. The <strong>adhan</strong> time in the table shows when the prayer starts. The <strong>iqamah</strong>, also called the <strong>jamaat</strong> time, tells you when the mosque's group is due to pray. If the mosque hasn't published a time, we don't guess it. <Cite n={1} /> <Cite n={4} /></p>
        <p>Take Isha at Manchester Central Mosque on December 18th, 2026. The mosque listed Isha start at <strong>18:01</strong> and jamaat at <strong>19:00</strong>, UK local time. You'll see the same two times in the <Link href="/mosques/manchester-central-mosque">mosque's December timetable on Masjidly.com</Link>. The gap from 18:01 to 19:00 is 60 minus 1, or 59 minutes. If you're meeting someone for the congregation, 19:00 is the time to plan around on that date. This is an example from the mosque's own timetable, not a reading from the Roomiyo app. <Cite n={5} /></p>
        <p>“When does Isha start where I am?” and “When does my mosque pray Isha together?” can have different answers. Check the label beside the time before you set a reminder or tell someone when to meet.</p>
        <h2>Which listing should you open for mosque-published timetables?</h2>
        <p>Choose <a href="https://play.google.com/store/apps/details?id=com.mikhailspeaks.masjidly">Masjidly by Mikhail Wijanarko on Google Play</a> if you want to follow your mosque's published adhan and jamaat times. Check that we have the mosque and the date you need first. Two mosques in the same city can have similar names, so match the address as well as the name.</p>
        <p>If you want calculated times for your location and a nearby mosque finder, <a href="https://play.google.com/store/apps/details?id=com.masjidly.masjidlyapp.masjidly_adhan">Roomiyo's Masjidly listing</a> is the one that describes that combination. If you're heading to a congregation at a mosque you've just found, check what the mosque has published for that day before leaving.</p>
        <p><Link href="/mosques">Find your mosque on Masjidly.com</Link> to see its timetable without installing anything. If we don't list it yet, <Link href="/#request-a-mosque">send us the mosque's published timetable</Link> so we can check it.</p>
        <p>Read more: <Link href="/blog/adhan-and-iqamah">Adhan and iqamah: what's the difference?</Link></p>
      </>
    ),
    sources: [
      { label: "Google Play, Masjidly - Masjid Prayer Times by Mikhail Wijanarko", href: "https://play.google.com/store/apps/details?id=com.mikhailspeaks.masjidly" },
      { label: "Google Play, Masjidly by Roomiyo LLC", href: "https://play.google.com/store/apps/details?id=com.masjidly.masjidlyapp.masjidly_adhan" },
      { label: "Privacy policy linked from Roomiyo's Google Play listing, Contact Us section", href: "https://sites.google.com/view/masjidly/home" },
      { label: "Masjidly.com, about our timetable sources", href: "https://masjidly.com/about" },
      { label: "Manchester Central Mosque, published prayer times checked on December 18th, 2026", href: "https://manchestercentralmosque.org/timetable/" },
    ],
  },
  {
    slug: "masjidly-com-vs-masjidly-net",
    title: "Masjidly.com vs Masjidly.net: what's the difference?",
    description: "Masjidly.net is a mosque community platform. Masjidly.com shows published mosque timetables. See how each works and which one to use.",
    published: "2026-12-18",
    body: (
      <>
        <p>Use <a href="https://www.masjidly.net/">Masjidly.net</a> if you want to join a mosque group, see announcements or follow jamaat times maintained by the group’s admins. Use <Link href="/">Masjidly.com</Link> if you want to look up the adhan and jamaat times a mosque publishes on its timetable. <Cite n={1} /> <Cite n={2} /></p>
        <p>We make Masjidly.com. For this comparison, we checked the public pages of both services and read Masjidly.net’s terms. We didn’t join a group or test its private features.</p>
        <h2>What is Masjidly.net?</h2>
        <p>Masjidly.net is a web platform for mosque communities. Its site says you can search for a mosque by name or location and apply to join its group. It also offers location-based prayer times and says you can install the web app without going to an app store. <Cite n={1} /></p>
        <p>If your mosque has an active group, you can use it to find its notices and the times its admins have entered. Look for the exact mosque name and address before you join, especially if two mosques nearby have similar names.</p>
        <h2>How do mosque groups and announcements work on Masjidly.net?</h2>
        <p>The site describes a process where you find a mosque’s community, ask to join, and get access once accepted. It says group admins maintain jamaat times and post announcements. Its terms also say you need an account for some features, including creating or managing a group. <Cite n={1} /> <Cite n={3} /></p>
        <p>You might open a group to check whether a class is going ahead or to look for a notice about Friday prayer. Whether you find that information depends on what the group’s admins have posted. Masjidly.net says it doesn’t independently check every community entry in real time. <Cite n={3} /></p>
        <h2>What is Masjidly.com, and how is it different from Masjidly.net?</h2>
        <p>Masjidly.com is a public directory of mosque timetables, with apps for iPhone and Android. It started as Sheffield Masjids and now has timetables for supported mosques in the UK and elsewhere. You don’t need to join a group or sign in to view a timetable on the website. <Cite n={2} /></p>
        <p>On Masjidly.net, look for the group that serves your mosque. On Masjidly.com, look for the mosque and open its timetable. The group makes sense when you want to hear from its admins. The timetable makes sense when you want to check two figures for your visit: when prayer starts and when the group prays.</p>
        <h2>Where does each service get its adhan and jamaat times?</h2>
        <p>On a timetable, the <strong>adhan</strong> time tells you when the prayer starts. The <strong>iqamah</strong> or <strong>jamaat</strong> time tells you when the congregation is due to pray at that mosque. A prayer start for your location doesn’t tell you when a specific mosque will hold the congregation.</p>
        <p>Masjidly.net says it calculates prayer starts for a location and offers a choice of calculation methods. Community admins maintain its group jamaat schedules. On Masjidly.com, we use the mosque’s published timetable for the mosque page and don’t guess a time if the mosque hasn’t published it. <Cite n={1} /> <Cite n={2} /> <Cite n={3} /></p>
        <h2>How do you read a mosque’s published timetable on Masjidly.com?</h2>
        <p>Open <Link href="/mosques/east-london-mosque">East London Mosque’s timetable</Link>, pick the right month and look along the row for your date. On December 18th, 2026, the mosque’s own timetable showed Fajr starting at <strong>06:18</strong> and the Fajr congregation at <strong>06:38</strong>, UK local time. Subtract 18 minutes from 38 minutes and the gap is 20 minutes. If you were going to join the group on that date, 06:38 was the time to plan around. This is a published example from East London Mosque, not a comparison of values from both services. <Cite n={4} /></p>
        <p>Check the date each time. A time you saved last week may not be the same today. If there’s a short-notice change, follow the mosque’s announcement over a saved timetable.</p>
        <h2>Which site should you use for your mosque community or its timetable?</h2>
        <p>For notices and group updates from a mosque that uses the service, try <a href="https://www.masjidly.net/">Masjidly.net</a> and look for that mosque’s group. For published adhan and jamaat times, <Link href="/mosques">look up your mosque on Masjidly.com</Link>. Check that it lists the date and congregation you need before you make the trip.</p>
        <p>Read more: <Link href="/how-to/find-your-mosques-iqamah-times">How to find your mosque’s iqamah times</Link></p>
      </>
    ),
    sources: [
      { label: "Masjidly.net, community and prayer-time features", href: "https://www.masjidly.net/" },
      { label: "Masjidly.com, about the mosque timetable service", href: "https://masjidly.com/about" },
      { label: "Masjidly.net, terms on community content and admin responsibilities", href: "https://www.masjidly.net/terms" },
      { label: "East London Mosque, official prayer timetable for December 18th, 2026", href: "https://www.eastlondonmosque.org.uk/prayer-times" },
    ],
  },
  {
    slug: "masjidly-com-vs-masjidly-co-uk",
    title: "Masjidly.com vs Masjidly.co.uk: phone app or mosque TV display?",
    description: "Masjidly.co.uk is a prayer-hall TV display. Masjidly.com provides mosque-published prayer times for your phone or browser. See which fits your needs.",
    published: "2026-12-18",
    body: (
      <>
        <p><a href="https://www.masjidly.co.uk/">Masjidly.co.uk</a> is for mosque committees that want to show prayer times and notices on a TV. <Link href="/">Masjidly.com</Link> is for people who want to look up their mosque’s published adhan and jamaat times on the web or in a phone app. <Cite n={1} /> <Cite n={2} /></p>
        <p>We make Masjidly.com. We read the Masjidly.co.uk features and setup pages for this guide. We didn’t install or test the display in a prayer hall.</p>
        <h2>What is Masjidly.co.uk for?</h2>
        <p>Masjidly.co.uk describes a display that a mosque can put on its own TV. People walking into the prayer hall can read the timings and see notices on the screen. A committee member runs the display from a dashboard in their browser. It’s meant to answer the question, “What should our screen show today?” <Cite n={1} /></p>
        <p>Suppose your mosque wants to keep today’s prayer times on one side of the screen and a poster for a weekend event on the other. That’s the sort of setup the .co.uk site shows. A volunteer can set when the poster should stop showing so the screen doesn’t keep advertising the event afterwards. <Cite n={1} /></p>
        <h2>How does a mosque committee put its timetable and notices on a TV?</h2>
        <p>The .co.uk site says the committee supplies the timetable as a CSV or JSON file. Those are files that store the dates and times in a form the dashboard can read. The committee can upload a poster and give it an end date. The site says the display then shows the timetable and notices together. <Cite n={1} /></p>
        <p>The site describes a hosted option, where the provider runs the service, and a self-hosted option, where the mosque runs it. It lists a ready-made device as coming soon. If you’re choosing for a mosque, check which option is available before buying equipment. Ask who will update the times when they change and who can check the screen before Friday prayer. <Cite n={1} /></p>
        <h2>What is Masjidly.com, and how is it different from Masjidly.co.uk?</h2>
        <p>Masjidly.com is a directory of published mosque timetables, with apps for iPhone and Android. You look up the mosque you plan to visit, select the date and check when the congregation starts. You can do that before you leave home, without managing a dashboard or setting up a TV. <Cite n={2} /></p>
        <p>A committee looking at Masjidly.co.uk is choosing what to display inside the building. A worshipper using Masjidly.com is looking up times for a specific mosque on a personal device. If you’re trying to make it to Asr on your way home, start with the mosque’s timetable.</p>
        <h2>What does a published timetable look like on Masjidly.com?</h2>
        <p>Open the <Link href="/mosques/manchester-central-mosque">Manchester Central Mosque timetable</Link> for December 18th, 2026. The mosque’s own timetable gave <strong>14:04</strong> as the start of Asr and <strong>14:30</strong> as the jamaat time, UK local time. The jamaat is the group prayer. The two times are 26 minutes apart: 30 minus 4. If you were planning to join the group on that date, 14:30 was the time to plan around. <Cite n={3} /></p>
        <p>On the month view, read the date first and follow the row to the prayer you want. Check the adhan and jamaat labels before you share a time. This example comes from the mosque’s published timetable. We didn’t put it on the .co.uk display or check how that product would lay it out.</p>
        <h2>Which site should you use for a prayer-hall screen or a personal timetable?</h2>
        <p>For a prayer-hall TV, look at <a href="https://www.masjidly.co.uk/">Masjidly.co.uk’s display examples</a>. Take your mosque’s current timetable to the setup discussion so you can check it will show the dates and columns you need. For a timetable you can read before you go, <Link href="/mosques">find your mosque on Masjidly.com</Link> and check the jamaat time for the day you plan to visit.</p>
        <p>Read more: <Link href="/blog/adhan-and-iqamah">Adhan and iqamah: what's the difference?</Link></p>
      </>
    ),
    sources: [
      { label: "Masjidly.co.uk, display features, setup and showcase", href: "https://www.masjidly.co.uk/" },
      { label: "Masjidly.com, about the public timetable directory and apps", href: "https://masjidly.com/about" },
      { label: "Manchester Central Mosque, published prayer times checked on December 18th, 2026", href: "https://manchestercentralmosque.org/timetable/" },
    ],
  },
  {
    slug: "masjidly-com-vs-masjidly-org",
    title: "Masjidly.com vs Masjidly.org: which mosque finder do you need?",
    description: "Masjidly.org lists nearby mosques and next-prayer cards. Masjidly.com shows dated, mosque-published adhan and jamaat times. See what to check on each site.",
    published: "2026-12-18",
    body: (
      <>
        <p><a href="https://masjidly.org/">Masjidly.org</a> has a mosque finder with nearby listings and times on some mosque cards. <Link href="/">Masjidly.com</Link> shows the adhan and jamaat times that supported mosques publish, with a dated timetable you can read before setting off. <Cite n={1} /> <Cite n={2} /></p>
        <p>We make Masjidly.com. In this guide, we compare what we could read on the two public websites. We didn’t sign in to Masjidly.org or review how it manages its data behind the scenes.</p>
        <h2>What does the Masjidly.org mosque finder show?</h2>
        <p>The Masjidly.org homepage shows prayer times for the selected location, followed by a list of mosques sorted by distance. In the list we checked, some cards named a next prayer and time. Other cards showed the mosque’s name and town without a time. The results included East London Mosque in the UK and Dar Al-Hijrah Islamic Center in Virginia. <Cite n={1} /></p>
        <p>The site has a link to suggest a missing mosque. Its <a href="https://masjidly.org/Tools">Tools page</a> also lists Qiblah and Tasbih and invites users to sign in to track prayers. Those are separate from checking the timetable for a mosque you want to visit. <Cite n={1} /> <Cite n={3} /></p>
        <h2>What can you learn from an individual mosque listing?</h2>
        <p>Start with what the card actually says. The name and town can help you pick the right place. Some cards also show what’s next at that mosque. On Masjidly.org, the East London Mosque card linked to a detail page, but the public view we could verify didn’t show a dated timetable or identify the source behind that time. That doesn’t tell us what another visitor or signed-in user might see. <Cite n={1} /> <Cite n={4} /></p>
        <p>If you're going for a congregation, check whether the listing labels the time as a start or a jamaat. Also check when the time applies. If you can’t see both on a listing, use the mosque’s own website or notice to confirm before you travel.</p>
        <h2>What is Masjidly.com, and how is it different from Masjidly.org?</h2>
        <p>Masjidly.com is our public mosque timetable directory. You can search by mosque or city, then open the timetable without signing in. On a supported mosque’s page, we show the date and separate the start of the prayer from the congregation when the mosque has published both. If there’s no published time, we don’t fill the gap with a guess. <Cite n={2} /></p>
        <p>Use Masjidly.org to browse its nearby results and see what information a card has. Use Masjidly.com when you need the dated rows for a specific mosque. The directories needn’t have the same coverage, so look for the mosque name and address rather than assuming a listing on one means it’s on the other.</p>
        <h2>How do you read a dated timetable on Masjidly.com?</h2>
        <p>Open the <Link href="/mosques/east-london-mosque">East London Mosque page</Link> and find the row for December 17th, 2026. The mosque’s published timetable gave <strong>15:55</strong> for the start of Maghrib and <strong>16:02</strong> for the congregation, UK local time. There are five minutes from 15:55 to 16:00, then two more to 16:02: a seven-minute gap. If you wanted to meet someone for the group prayer on that date, 16:02 was the time to plan around. <Cite n={5} /></p>
        <p>This is an example of how to read one mosque’s published timetable. It doesn’t tell you which time Masjidly.org shows for that mosque or what time either site will show on a different day.</p>
        <h2>How can you tell whether a time is the start of prayer or the congregation?</h2>
        <p>Look for <strong>adhan</strong>, <strong>start</strong> or <strong>begins</strong> for the start of the prayer. Look for <strong>iqamah</strong> or <strong>jamaat</strong> for the group prayer. If the card only says <strong>next prayer</strong>, check its detail page or the mosque’s own timetable to see what the time means. If the mosque puts out a new notice for a change of schedule, check that too.</p>
        <h2>Which site should you open to find a mosque or check a published timetable?</h2>
        <p>To browse a nearby list, open <a href="https://masjidly.org/">the Masjidly.org finder</a> and check the place on the card. To plan when to reach a mosque for jamaat, <Link href="/mosques">find your mosque’s timetable on Masjidly.com</Link> and check the date and congregation column. If the mosque you need isn’t listed, look for the timetable the mosque publishes directly.</p>
        <p>Read more: <Link href="/how-to/find-your-mosques-iqamah-times">How to find your mosque’s iqamah times</Link></p>
      </>
    ),
    sources: [
      { label: "Masjidly.org, public mosque finder checked on December 18th, 2026", href: "https://masjidly.org/" },
      { label: "Masjidly.com, about the public timetable directory and its sources", href: "https://masjidly.com/about" },
      { label: "Masjidly.org, public Tools page", href: "https://masjidly.org/Tools" },
      { label: "Masjidly.org, detail link from the East London Mosque card", href: "https://masjidly.org/MasjidDetail?id=6996c109842c07f36f76b289" },
      { label: "East London Mosque, official prayer timetable for December 17th, 2026", href: "https://www.eastlondonmosque.org.uk/prayer-times" },
    ],
  },
  {
    slug: "masjidly-vs-masjidly-gta",
    title: "Masjidly vs Masjidly GTA: which app is for Toronto?",
    description: "Masjidly GTA is a Greater Toronto Area iPhone app. Masjidly.com shows mosque-published timetables, including some in the GTA. Learn which listing to open.",
    published: "2026-12-18",
    body: (
      <>
        <p>If you’re looking for a Greater Toronto Area iPhone app with local mosque announcements and jamaat times, open <a href="https://apps.apple.com/ca/app/masjidly-gta/id6822102144">Masjidly GTA by Yawar Ali Butt</a>. For a mosque’s published timetable on the web or in our iPhone or Android app, look for <Link href="/">Masjidly.com</Link>, by Mikhail Wijanarko. Our directory has some Toronto-area mosques too, so check your mosque rather than choosing by city or name alone. <Cite n={1} /> <Cite n={2} /> <Cite n={3} /></p>
        <p>We make Masjidly.com. We used public App Store listings and timetable pages for this comparison. We didn’t install Masjidly GTA or test a private announcement channel.</p>
        <h2>What is Masjidly GTA, and which area does it serve?</h2>
        <p>GTA stands for the Greater Toronto Area. The app’s Canadian App Store listing says it serves mosques in that area and nearby cities. It lists local jamaat and Jumu’ah times, mosque news and upcoming events, plus optional reminders. Its description also says some announcement channels can be joined with a code from the mosque. <Cite n={1} /></p>
        <p>If your mosque uses an announcement channel, its organisers can tell you whether they share a code and what notices they post there. The app describes itself as an independent Toronto-area community project. <Cite n={1} /></p>
        <h2>How do you tell the two apps apart in the App Store?</h2>
        <p>Look just below the title on the store page, or check the developer in the app’s information. The GTA app is <strong>Masjidly GTA</strong> by <strong>Yawar Ali Butt</strong>. Ours is <strong>Masjidly - Masjid Prayer Times</strong> by <strong>Mikhail Wijanarko</strong>. If someone sends you a link, check those names before you install it. <Cite n={1} /> <Cite n={2} /></p>
        <ArticleTable
          headers={["Look for", "Masjidly GTA", "Masjidly.com"]}
          rows={[
            ["App Store developer", "Yawar Ali Butt", "Mikhail Wijanarko"],
            ["App Store ID", "6822102144", "6767841833"],
            ["Useful starting point", "Greater Toronto Area mosque news and jamaat", "A supported mosque’s published timetable"],
          ]}
        />
        <h2>What is Masjidly.com, and how is it different from Masjidly GTA?</h2>
        <p>Masjidly.com is a public directory where you can read a mosque’s published prayer timetable. It started in Sheffield and now has listings in other cities, including Toronto. You can see the website’s timetables without downloading an app or signing in. <Cite n={3} /> <Cite n={4} /></p>
        <p>Masjidly GTA is built around mosques in one region and adds features for following their community news. Masjidly.com is built around finding and reading a dated timetable across supported places. Choose based on whether you want to see a local mosque’s next event as well as prayer times, or open an individual timetable on the web and send someone the link. <Cite n={1} /> <Cite n={4} /></p>
        <h2>How does each app label adhan, jamaat and Friday prayer times?</h2>
        <p>Adhan is the call to prayer. On a timetable, the adhan time shows when the prayer starts. The jamaat time, also called iqamah, tells you when the group is due to pray. Jumu’ah is Friday prayer, and its arrangements can differ from the regular midday timetable.</p>
        <p>The GTA listing says it calculates adhan for the mosque’s location and provides jamaat times including Jumu’ah. It says mosque information comes from public mosque websites or the mosques’ own admins. On Masjidly.com, mosque pages take their times from published mosque timetables. Before you go on Friday, check that you’re looking at a Jumu’ah listing for the date and venue, and confirm with the mosque if there’s a late change. <Cite n={1} /> <Cite n={4} /></p>
        <h2>What does a dated mosque timetable look like in practice?</h2>
        <p>The Islamic Society of Markham published an Asr start of <strong>15:00</strong> and iqamah of <strong>15:30</strong> for December 18th, 2026, Markham local time. Those are the two Asr times shown for the same date in the <Link href="/mosques/markham-masjid">Markham Masjid timetable on Masjidly.com</Link>. The congregation starts 30 minutes after the start time, so 15:30 is the one you’d use to plan your arrival for the group. These numbers came from the mosque’s timetable. They aren’t a reading from inside Masjidly GTA. <Cite n={5} /></p>
        <h2>How do you check whether either app lists your mosque?</h2>
        <p>For Masjidly GTA, its App Store page says that you can choose a mosque in the app. Search or browse for the one you plan to attend, then check the address and look for any note about how recently the times were confirmed. On Masjidly.com you can <Link href="/cities/ca/toronto">browse Toronto mosques</Link> or <Link href="/mosques">search the full directory</Link> by mosque name or city before you install anything. <Cite n={1} /> <Cite n={3} /></p>
        <h2>Which app should you open for your mosque?</h2>
        <p>If your local mosque shares its news through the Toronto-area app, open <a href="https://apps.apple.com/ca/app/masjidly-gta/id6822102144">Masjidly GTA on the App Store</a>. If you want a published timetable you can open on the web first, <Link href="/mosques">look for your mosque on Masjidly.com</Link>. Check the day and address before you rely on either listing.</p>
        <p>Read more: <Link href="/blog/adhan-and-iqamah">Adhan and iqamah: what's the difference?</Link></p>
      </>
    ),
    sources: [
      { label: "Apple App Store, Masjidly GTA by Yawar Ali Butt", href: "https://apps.apple.com/ca/app/masjidly-gta/id6822102144" },
      { label: "Apple App Store, Masjidly - Masjid Prayer Times by Mikhail Wijanarko", href: "https://apps.apple.com/ca/app/masjidly-masjid-prayer-times/id6767841833" },
      { label: "Masjidly.com, Toronto mosque directory", href: "https://masjidly.com/cities/ca/toronto" },
      { label: "Masjidly.com, about the timetable service and its sources", href: "https://masjidly.com/about" },
      { label: "Islamic Society of Markham, salaat timetable checked on December 18th, 2026", href: "https://markhammasjid.ca/salaat/" },
    ],
  },
  {
    slug: "first-mosque-visit",
    title: "What should I expect on my first visit to a mosque?",
    description:
      "A friendly guide for new Muslims visiting a mosque to pray: checking times, what to wear, where to go and how to ask for help.",
    published: "2026-12-20",
    body: (
      <>
        <p>For your first mosque visit, check when the congregation starts, wear clean, modest clothes and ask where to go when you arrive. Take your shoes off before you step onto the prayer hall carpet. If you're not sure what to do next, tell someone it's your first visit. You can keep it as simple as, “I'm new here. Can you show me where to pray?” <Cite n={1} /> <Cite n={2} /></p>
        <h2>What should I check before I leave home?</h2>
        <p>Check the mosque's name and address, not just the city. Some mosques have a main entrance and another door for a separate prayer space. If you're not sure which one to use, look on the mosque's site or contact the mosque before you go. Ask about step-free entry if you need it. An address on a map won't tell you which door will be open.</p>
        <p>Look for the group prayer time. It's often labelled <strong>jamaat</strong> or <strong>iqamah</strong>. That's different from the start time for the prayer. On December 22nd, 2026, for example, East London Mosque listed Isha beginning at <strong>17:34</strong>, but the group prayer at <strong>19:30</strong>, both local times. If your plan had been to pray with the group there, 19:30 would have been the time to arrive before. Don't use that date's times for your own visit. <Link href="/mosques">Check your mosque and today's times</Link>. <Cite n={3} /></p>
        <p>For a first visit, consider a weekday or weekend daily prayer rather than the busy Friday gathering. Leave enough time to find the right door and ask one question. If you're visiting to look around rather than to pray, check whether the mosque offers tours. East London Mosque, for example, has separate information about guided visits. A tour booking isn't the same as turning up for daily prayer. <Cite n={1} /></p>
        <h2>What should I wear?</h2>
        <p>Choose loose, clean clothes that cover your body and let you bow and kneel without needing to adjust them. If you're not sure what to bring for covering your hair or what clothing you need to pray in, ask the mosque when you plan the visit. If you're accompanying someone or going on a tour, check the particular venue's dress guidance. East London Mosque asks its tour visitors to avoid see-through, tight or revealing clothing. <Cite n={2} /></p>
        <p>You don't need to buy a whole outfit just to turn up. Start with suitable clothes you already own. If you need help checking whether those clothes are suitable for prayer, describe what you have when you call or message. Someone who knows the space can help you prepare before you get there.</p>
        <h2>Where do I put my shoes and make wudu?</h2>
        <p>Look for a shoe rack or ask the person at the entrance. There's usually a point where the carpet begins and people leave their shoes behind. East London Mosque's tour guidance asks visitors to remove their shoes when entering the carpeted prayer hall. Follow the signs at the mosque you're visiting and keep the way through clear. <Cite n={2} /></p>
        <p>If you need wudu, ask for the wash area. You might hear it called the ablution area. If you've already made wudu at home and still have it, you can go straight to the prayer space. If you're learning, you can check <Link href="/blog/wudu-steps">the step-by-step wudu guide</Link> before you go, or ask someone to show you where to do it.</p>
        <p>Silence your phone before entering the hall. Keep talk quiet when people are praying and go round anyone who's praying on their own rather than walking across the space just in front of them. If you don't know where to wait, ask a staff member or volunteer to point you to a spot that isn't in the way.</p>
        <h2>What happens when the group prayer starts?</h2>
        <p>The imam is the person who leads. People stand in rows facing the same way. If the prayer hasn't started, ask where to stand before people line up. If you hear someone announce that the group is about to begin, that call is the iqamah. It helps to know that term before you walk in. <Link href="/blog/adhan-and-iqamah">Read about the adhan and iqamah</Link> if they sound alike to you at first.</p>
        <p>Don't feel you have to work out every detail by watching other people. If you aren't yet sure how to pray in a group, ask someone to explain what you'll see. If the group prayer has started, see <Link href="/how-to/join-prayer-already-started">how to join a prayer that's already started</Link>. If you're attending on Friday, check the <Link href="/blog/jummah-prayer-time">Jumu'ah time and what it means</Link> separately.</p>
        <h2>Who can I ask when I get there?</h2>
        <p>Try the office, a volunteer or someone who isn't in the middle of prayer. Say what you need in one sentence: “Where can I make wudu?”, “Where's the prayer space for women?” or “Is there someone who helps new Muslims learn to pray?” A specific question is easier to answer than asking them to explain the whole visit at once.</p>
        <p>If no one can talk before the prayer, ask where you can wait and who you could speak to afterwards. If the mosque has a new-Muslim class or a person who can show you around next time, ask for the class time or contact details before you leave.</p>
        <h2>What can I do before my first visit?</h2>
        <p><Link href="/mosques">Find a mosque near you</Link>, check its jamaat time and save its address. If you're nervous about finding the right entrance, ask a friend to meet you there or call ahead. Try one visit and see what would make the second one easier.</p>
        <p>Read more: <Link href="/how-to/first-salah">How do I pray my first salah?</Link></p>
      </>
    ),
    sources: [
      {
        label: "East London Mosque Trust, guided tours and visitor information",
        href: "https://www.eastlondonmosque.org.uk/tours",
      },
      {
        label: "East London Mosque Trust, guided tour booking form, clothing and shoes in the prayer hall",
        href: "https://www.eastlondonmosque.org.uk/forms/tours",
      },
      {
        label: "East London Mosque, December 22nd, 2026 timetable, Isha begins and Jamā‘ah columns",
        href: "https://www.eastlondonmosque.org.uk/prayer-times?Title=prayer-times",
      },
    ],
  },
  {
    slug: "prayer-at-work-or-university",
    title: "How can I fit the five daily prayers around work or university?",
    description:
      "Plan salah around classes and shifts. Learn which timetable columns to use, where to ask for a prayer space and how to leave time for wudu.",
    published: "2026-12-20",
    body: (
      <>
        <p>To fit salah around work or university, check the prayer start times for where you'll be, pick a break within each prayer's time, and find a clean place to pray before you need it. Leave time for wudu and the walk there. If you're praying on your own, use the start time. If you're meeting a group at a mosque, check its jamaat time as well. <Cite n={1} /></p>
        <h2>Which number should I use when I look at a timetable?</h2>
        <p>Most mosque timetables show when the prayer begins and when the group prays. The start may say <strong>begins</strong> or <strong>adhan</strong>. The group time may say <strong>jamaat</strong> or <strong>iqamah</strong>. If you're praying on your own at work, the group time isn't a deadline or a time you have to wait for. If you're going to the mosque instead, the group time tells you when to be there. <Cite n={1} /> <Cite n={2} /></p>
        <p>Use the timetable for the place you'll be during the prayer, not a saved screenshot from another town. Read the correct day's row. In winter, check the afternoon times before fixing a late lunch break. In summer, look at the early times as well. The best spot in your diary can change as the year goes on, even if your shift or lecture time doesn't.</p>
        <p>When planning your day, pick a slot early in each prayer's regular time. For some prayers there's also a later window in certain circumstances, but the details differ by prayer. Don't assume every prayer can wait until the next one starts. If you're not sure how to read the end of a particular time window, ask your mosque to show you. <Cite n={1} /></p>
        <h2>What could a weekday plan look like?</h2>
        <p>Take East London Mosque's published timetable for <strong>December 22nd, 2026</strong>. Dhuhr, the midday prayer, began at <strong>12:04</strong>. The mosque's Dhuhr group prayed at <strong>12:45</strong>. The timetable showed the first Asr marker at <strong>13:39</strong> and also printed a later Asr marker separately. A sample lunch break around half past twelve near the mosque was after Dhuhr began and before either Asr marker. <Cite n={2} /></p>
        <p>If you've got such a break, you can use a suitable room at work or university instead of trying to get to the mosque in time for the group. If you want to pray with that group, allow time to reach the mosque and be ready before 12:45. These times only illustrate how to read that one row. Use the current row for wherever you are. <Cite n={1} /> <Cite n={2} /></p>
        <p>Build a plan around the actual day you have:</p>
        <ul>
          <li><strong>Before you leave:</strong> check Fajr and choose when you'll get up with time for wudu.</li>
          <li><strong>At midday:</strong> check Dhuhr and protect a break or a gap between classes for it.</li>
          <li><strong>Before the afternoon fills up:</strong> check Asr and where you'll be then. If you'll already be in a lecture when the time comes in, look for a gap after it within the prayer time.</li>
          <li><strong>Near sunset:</strong> check Maghrib before travelling home or starting an evening shift. Don't assume it'll still be within the regular time when you arrive.</li>
          <li><strong>In the evening:</strong> check when Isha begins and leave time to pray rather than relying on a reminder after you've gone to bed. <Cite n={1} /></li>
        </ul>
        <h2>How do I find somewhere to pray?</h2>
        <p>At university, search for “prayer room”, “multifaith room” or “Muslim chaplaincy” with the university's name. Check what building it's in, when you can enter and whether you need a key or pass. The University of Sheffield's Muslim chaplaincy, for example, provides a map of campus prayer rooms and says wudu facilities are nearby. Check your own campus map and instructions rather than relying on this example. <Cite n={3} /></p>
        <p>At work, you could ask the person who manages rooms or breaks: “Is there a clean, quiet space I can use to pray on my break?” If reception or a shared desk has to stay staffed, agree a handover with a colleague in advance. If your work varies by site, ask where you can go each time you're sent somewhere new.</p>
        <p>When you find a room, check the route once before you need it. Find out where you could <Link href="/blog/wudu-steps">make wudu</Link> and whether you'll need to leave time to walk back. If it's a shared room, leave it clean and keep the walkway clear. It helps to check the qiblah and ask someone who uses the room to show you which way to face the first time.</p>
        <h2>What if the day doesn't go to plan?</h2>
        <p>Check the timetable again rather than writing the whole afternoon off. A meeting that runs over may still leave time to pray in another break. If a clash keeps happening, identify the specific prayer and the part of your day that blocks it. Ask about a different break, a closer room or cover for a short time. If you repeatedly can't find a way to pray on time, speak to a qualified teacher about your situation. Don't assume work or classes on their own mean you can put several prayers together or keep missing them. <Cite n={1} /></p>
        <h2>What can I put in my calendar today?</h2>
        <p><Link href="/mosques">Find your local timetable</Link> and look at tomorrow's times next to your shifts or classes. Pick the room you can use and mark a break for the prayer you're most likely to overlook. A calendar feed can put mosque timings next to your diary, but you still choose when and where you can actually pray.</p>
        <p>Read more: <Link href="/how-to/add-prayer-times-to-your-calendar">How to add prayer times to your calendar</Link></p>
      </>
    ),
    sources: [
      {
        label: "Al-Dardir and al-Dasuqi, Al-Sharh al-Kabir with Hashiyat al-Dasuqi, vol. 1, pp. 176 to 178, the regular prayer windows and their starts and limits",
        href: "https://turath.io/book/21604?page=175",
      },
      {
        label: "East London Mosque, December 22nd, 2026 timetable, Dhuhr begins and Jamā‘ah columns and first Asr marker",
        href: "https://www.eastlondonmosque.org.uk/prayer-times?Title=prayer-times",
      },
      {
        label: "University of Sheffield, Muslim chaplaincy, campus prayer rooms and wudu facilities",
        href: "https://sheffield.ac.uk/bnbr-life-centre/muslim",
      },
    ],
  },
  {
    slug: "what-is-a-madhhab",
    title: "What is a madhhab?",
    description:
      "A plain guide to the four Sunni schools of Islamic law, why some details of prayer and wudu differ, and where to start if you're new to Islam.",
    published: "2026-12-20",
    body: (
      <>
        <p>A <strong>madhhab</strong> is a school of Islamic law. It's a way scholars study the Qur'an and the teachings of Prophet Muhammad (peace be upon him) to answer questions like how to pray or make wudu. A madhhab isn't a separate religion. If two people do a small part of the same prayer in different ways, they may have learnt from different schools. <Cite n={1} /> <Cite n={2} /></p>
        <h2>What is a madhhab?</h2>
        <p>A school gives teachers and learners a way to turn what they read in the sources into something they can do. If you're learning to pray, you might ask, “How do I know when to start?” At the sink, you might ask, “Does the water have to reach this part?” Scholars study questions like these. They look at what the texts say and work out how the words apply to the act you're trying to do. <Cite n={1} /> <Cite n={2} /></p>
        <p>A madhhab is more than a list of answers from one person. When someone tells you they learnt with a particular school, they mean a tradition of teaching and study. It includes reasons for the steps they were taught. There are also views within a school. Ibn Rushd, for example, records that some of Malik's own students differed from him on the head wipe in wudu. You don't need to know all those views to learn one method well. <Cite n={1} /> <Cite n={2} /></p>
        <h2>Why do Muslims sometimes pray or make wudu differently?</h2>
        <p>Take one step in <strong>wudu</strong>, the wash before prayer. In the method taught in <Link href="/blog/wudu-steps">our guide to making wudu</Link>, you wipe your whole head with wet hands. Ibn Rushd explains that Malik required the whole head. Abu Hanifa and al-Shafi'i held that wiping part of it could be enough, though they didn't agree on how much was needed. Ibn Rushd traces the difference in part to how scholars read a small word in the Arabic of the verse about wudu. Does it point to wiping part of the head, or does it call for wiping the head as a whole? They studied the same question and gave different reasons for their answers. <Cite n={2} /> <Cite n={3} /></p>
        <p>Here's what that might look like at the sink. Your teacher shows you how to pass wet hands over your whole head. Later you see someone wipe a smaller area. That alone doesn't tell you they've missed a step. They may have been taught a different method. Keep practising the steps your teacher gave you and ask if you're unsure which parts are needed in that method. <Cite n={2} /> <Cite n={3} /></p>
        <p>You may hear a change at the mosque, too. A phrase in the <Link href="/blog/adhan-and-iqamah">adhan, the call to prayer</Link>, might be repeated more often at one mosque than another. And on some <Link href="/blog/why-prayer-times-differ">prayer timetables</Link>, the school can affect what counts as the start of a prayer. That's a different issue from when the mosque chooses to hold its group prayer. If you're planning a visit, check the mosque's group time instead of guessing from the time your app says prayer begins. <Cite n={4} /> <Cite n={5} /></p>
        <h2>What are the four Sunni schools of Islamic law?</h2>
        <p>The four major Sunni schools are <strong>Hanafi, Maliki, Shafi'i and Hanbali</strong>. Each name comes from a scholar linked to the school: <Cite n={1} /> <Cite n={6} /></p>
        <ul>
          <li><strong>Hanafi:</strong> Abu Hanifa.</li>
          <li><strong>Maliki:</strong> Malik ibn Anas.</li>
          <li><strong>Shafi'i:</strong> Muhammad ibn Idris al-Shafi'i.</li>
          <li><strong>Hanbali:</strong> Ahmad ibn Hanbal.</li>
        </ul>
        <p>These names tell you whose tradition of legal reasoning a teacher or guide draws on. They're not four kinds of prayer to learn at once. If two guides agree on the main steps but show one part differently, check which way each guide is teaching before you try to combine the instructions. You can also ask your teacher why one detail looks different. <Cite n={1} /> <Cite n={2} /></p>
        <h2>Where should I start if I'm new to Islam?</h2>
        <p>Start with what helps you pray today. Ask one qualified teacher to show you wudu and a complete prayer. You can say, “I'm new to Islam. Could you show me how you teach this from start to finish?” Ask them which parts you need to learn first and which you can practise next. If you've already learnt some of the steps, show them where you get stuck. That's more useful than bringing a list of differences you found online.</p>
        <p>If a video and your teacher seem to disagree, note the exact step. You can ask, “Is wiping part of the head part of a different way of doing wudu, or did I miss something?” You don't have to work it out by watching strangers at the sink. When you're ready, ask your teacher which tradition they're teaching and for one guide you can return to. Keep your notes simple enough to use when you're about to pray.</p>
        <p><Link href="/mosques">Find a mosque near you</Link> and ask if someone can run through your first prayer with you. If you want to see what the visit may be like, use the <Link href="/blog/first-mosque-visit">first mosque visit guide</Link>.</p>
        <p>Read more: <Link href="/how-to/first-salah">How do I pray my first salah?</Link></p>
      </>
    ),
    sources: [
      {
        label: "Egypt's Dar al-Ifta, The Journey of Issuing Fatwas, the sources used and the four Sunni scholars associated with the schools",
        href: "https://www.dar-alifta.org/en/article/details/41/the-journey-of-issuing-fatwas",
      },
      {
        label: "Ibn Rushd, Bidayat al-Mujtahid wa Nihayat al-Muqtasid, vol. 1, p. 19, how much of the head is wiped in wudu and why scholars differ",
        href: "https://turath.io/book/21739?page=11",
      },
      {
        label: "Al-Nafrawi, Al-Fawakih al-Dawani, vol. 1, pp. 140 to 141, the full head wipe taught in the Maliki school",
        href: "https://turath.io/book/21589?page=138",
      },
      {
        label: "Ibn Rushd, Bidayat al-Mujtahid wa Nihayat al-Muqtasid, vol. 1, p. 113, forms and repetitions of the adhan",
        href: "https://turath.io/book/21739?page=105",
      },
      {
        label: "Al-Dardir and al-Dasuqi, Al-Sharh al-Kabir with Hashiyat al-Dasuqi, vol. 1, pp. 176 to 177, how the start of Asr is marked",
        href: "https://turath.io/book/21604?page=175",
      },
      {
        label: "Egypt's Dar al-Ifta, The Sunnah and the Shi’te: Two Poles Apart?, the names of the four Sunni schools of Islamic law",
        href: "https://www.dar-alifta.org/en/article/details/53/the-sunnah-and-the-shi%E2%80%99te-two-poles-apart",
      },
    ],
  },
];
