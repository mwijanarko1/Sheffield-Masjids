import type { Metadata } from "next";
import { ContentPage } from "@/components/marketing/PageShells";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata(
  "Masjidly App Terms of Use",
  "The terms that apply when you use the Masjidly prayer times app on Apple and Android devices.",
  "/masjidly/terms",
);

export default function MasjidlyTermsPage() {
  return (
    <ContentPage title="Terms of Use" fullReload>
      <p>
        Mikhail Wijanarko provides Masjidly. These terms apply to your use of the app on Apple and Android
        devices. The website and its public API have separate <a href="/terms">Website Terms of Use</a>.
      </p>

      <section>
        <h2>Using the App</h2>
        <p>
          You may use the app for personal reference. Do not use it to send malicious traffic, bypass service
          limits, or interfere with other users&apos; access.
          These terms do not restrict anything that applicable law or an open-source licence allows.
        </p>
      </section>

      <section>
        <h2>Timetables, Reminders and Prayer Focus</h2>
        <p>
          Timetables and Qibla directions are for reference. A cached timetable may not show a recent
          change. Confirm adhan, iqamah, and Jumu&apos;ah times directly with the mosque before travelling or planning
          a visit. A listing does not imply that we represent the mosque.
        </p>
        <p>
          Reminders and Prayer Focus depend on device permissions and operating system behaviour. Notifications
          may arrive late or not at all. Prayer Focus is optional and can be turned off in Settings.
        </p>
      </section>

      <section>
        <h2>Directions</h2>
        <p>
          YOUR USE OF THIS REAL TIME ROUTE GUIDANCE APPLICATION IS AT YOUR SOLE RISK. LOCATION DATA MAY NOT BE
          ACCURATE.
        </p>
        <p>
          Follow road signs and traffic laws, which take priority over any instruction from the app. Do not handle your
          phone while driving. Routes and travel times come from Apple Maps.
        </p>
      </section>

      <section>
        <h2>Content and Third-Party Services</h2>
        <p>
          Masjidly and third parties retain their respective rights in the app, branding, and timetable materials.
          App stores, map services, and linked sites have their own terms and privacy policies. Any applicable store
          terms also govern your use of that store.
        </p>
      </section>

      <section>
        <h2>Availability and Your Rights</h2>
        <p>
          Features may change as we update the app or as platforms change. We do not promise that the app will be
          uninterrupted or that its information will always be current or accurate. Nothing in these terms limits your
          statutory rights or any liability that cannot be limited by law.
        </p>
      </section>

      <section>
        <h2>Governing Law</h2>
        <p>
          The law of England and Wales governs these terms. If you are a consumer, you keep the mandatory
          protections of the law where you live and any right you have to bring a claim in your local courts.
        </p>
      </section>

      <section>
        <h2>Privacy, Changes and Contact</h2>
        <p>
          See the <a href="/masjidly/privacy">Masjidly Privacy Policy</a> for how we handle personal data. We will post
          revised terms and their effective date here. For significant changes, we will publish a notice on this page
          before they take effect. Revisions apply from the stated effective date. For questions, complaints, or
          accessibility issues, use the <a href="/contact">contact form</a>.
        </p>
      </section>

      <p>Last updated: 28 December 2026</p>
      <p>
        Adapted from a template by <a href="https://github.com/General-Legal/legal-templates">General Legal</a>,
        which has not reviewed these terms.
      </p>
    </ContentPage>
  );
}
