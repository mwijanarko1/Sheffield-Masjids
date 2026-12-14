import type { Metadata } from "next";
import { ContentPage } from "@/components/marketing/PageShells";
import { SITE_NAME, MASJIDLY_WEB_APP_URL } from "@/lib/site";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata(
  "Website Privacy Policy",
  `How ${SITE_NAME} handles website and API data, browser storage, and privacy requests.`,
  "/privacy",
);

export default function PrivacyPage() {
  return (
    <ContentPage
        title="Privacy Policy"
        backHref={`${MASJIDLY_WEB_APP_URL}/settings`}
        backLabel="Back to settings"
      >
        <p>
          Mikhail Wijanarko operates {SITE_NAME} and is the data controller for the personal data described here.
          This policy covers the website and its public API. For the mobile app, see the{" "}
          <a href="/masjidly/privacy">Masjidly Privacy Policy</a>.
        </p>

        <section>
          <h2>Data We Collect</h2>
          <ul className="list-disc space-y-3 pl-6">
            <li>
              <strong>Preferences.</strong> Your browser stores the mosque or city you choose, display settings,
              and Ramadan checklist progress. If you open a mosque page or request a timetable, the route or query
              identifies the mosque or date you requested.
            </li>
            <li>
              <strong>Location.</strong> If you give permission, the site uses your coordinates in your browser to
              find a nearby mosque or calculate the Qibla direction. These features do not send your coordinates
              to our servers. You can revoke permission in your browser settings.
            </li>
            <li>
              <strong>Website and API requests.</strong> Requests include technical information such as an IP address,
              browser or client information, and the requested page or API route. We use this information to serve requests,
              diagnose problems, and enforce API rate limits.
            </li>
            <li>
              <strong>Messages.</strong> If you email us, we receive your email address and whatever you send.
              We use it to respond, investigate problems, and check timetable or listing corrections.
            </li>
          </ul>
        </section>

        <section>
          <h2>API Problem Reports</h2>
          <p>
            If you or an assistant submits an API problem report through the API, we store the report and its timestamp along with a
            hashed network identifier used for rate limits. We do not store raw IP addresses with reports.
            We redact suspected credentials and personal data before storage, but please do not submit sensitive
            information or full transcripts. Reports are private and a maintainer can review them. They expire after
            90 days by default. Report intake clears expired reports when new submissions arrive.
          </p>
        </section>

        <section id="cookies-and-browser-storage">
          <h2>Cookies and Browser Storage</h2>
          <p>
            Cookies are small files that a website can save in your browser. We use browser storage separate from
            cookies to remember your choices and checklist progress. You can clear or block site data
            in your browser settings. Clearing it resets saved choices and progress on this browser.
          </p>
          <p>
            Where enabled, website analytics measure visits and page performance, including pages viewed, referrers,
            and load times. The analytics do not use cookies or browser storage or track you across websites.
            We do not use advertising cookies.
          </p>
        </section>

        <section>
          <h2>Why We Use Personal Data</h2>
          <p>
            Where UK GDPR applies, we rely on our legitimate interests to run and secure the service, prevent abuse,
            understand site performance, and respond to enquiries and reports. Optional access to your location
            depends on your permission. We process or disclose information when required by law.
          </p>
        </section>

        <section>
          <h2>Service Providers and Retention</h2>
          <p>
            We use service providers to host and protect the website, measure site performance where analytics
            are enabled, store API problem reports, and handle email. We do not sell personal data or share it
            for targeted advertising.
          </p>
          <p>
            Providers may process information outside the UK. Where a transfer is subject to UK data protection law,
            it must be covered by an adequacy decision or another safeguard recognised under that law. You can ask
            us about safeguards using the contact address below.
          </p>
          <p>
            Browser preferences and checklist progress stay until you clear or reset them. We retain correspondence
            and technical records for as long as needed to respond, investigate an issue, protect the service, or
            meet legal obligations. The API report retention period is described above.
          </p>
        </section>

        <section>
          <h2>Your Rights</h2>
          <p>
            Depending on applicable law, you may ask us to access, correct, delete, restrict, or transfer personal
            data we hold about you. You may also object to certain uses or withdraw consent where we rely on it.
            To make a request or ask a privacy question, email{" "}
            <a href="mailto:mikhailspeaks@gmail.com">mikhailspeaks@gmail.com</a>. In the UK, you can complain to the{" "}
            <a href="https://ico.org.uk/make-a-complaint/">Information Commissioner&apos;s Office</a>.
          </p>
        </section>

        <section>
          <h2>Updates</h2>
          <p>
            We will post updates on this page and change the date below. We will give additional notice of material
            changes where required.
          </p>
        </section>

        <p className="pt-4 text-[10px] font-bold uppercase tracking-[0.2em] opacity-55">
          Last updated: 10 December 2026
        </p>
        <p>
          Adapted from templates by <a href="https://github.com/General-Legal/legal-templates">General Legal</a>,
          which has not reviewed this policy.
        </p>
      </ContentPage>
  );
}
