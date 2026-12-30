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
        fullReload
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
              <strong>Messages.</strong> If you contact us, we receive your email address and whatever you send.
              We use it to respond, investigate problems, and check timetable or listing corrections.
            </li>
          </ul>
        </section>

        <section id="contact-forms">
          <h2>Contact and Mosque Request Forms</h2>
          <p>
            The contact form collects your name, email address and message. The request-a-mosque form collects your
            email address, the mosque name, a website or Facebook page for the mosque, and, when you open it from a
            city page, that city. We need your name, email address and message to respond to a contact form
            submission. We need the mosque name and a link to check a mosque request, and your email address to
            confirm the request or ask you a follow-up question. Please do not include sensitive information.
          </p>
          <p>
            To use a form you also send the technical information that comes with any web request, such as your IP
            address and browser details. We use it to stop abuse. Before we accept a submission, the form runs a
            bot check from a service provider. Your browser connects to that provider, and we send it the check result
            for verification. We count submissions per visitor and across the site to prevent abuse. The shared visitor
            counter uses a keyed hash of your IP address. An hourly cleanup job removes counters whose windows started
            more than 24 hours earlier.
          </p>
          <p>
            Email delivery and mailbox providers handle submissions on our behalf. We use submissions to reply, check
            the timetable or mosque you tell us about, investigate problems and protect the service.
          </p>
        </section>

        <section id="maps">
          <h2>Maps</h2>
          <p>
            When you choose Show map on a mosque page, your browser loads a map from an external provider. If that map
            fails to load, the page can try another provider. A provider that loads a map receives your IP address and
            browser details and may use cookies or browser storage under its own privacy policy. We show the providers
            beside the map button. You can also follow the external map link to open the provider&apos;s website.
          </p>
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
            The bot check on our forms and any map you choose to show load from other providers. Those providers
            may use cookies or browser storage under their own policies.
          </p>
          <p>
            The directory badges in the website footer are images loaded from those directories. Loading them sends each
            directory your IP address and the address of our site, even if you do not click a badge.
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
            Where UK GDPR applies, we rely on our legitimate interests to run and secure the service, prevent abuse
            (including checking and counting form submissions), understand site performance, and respond to enquiries,
            form submissions and reports. Optional access to your location
            depends on your permission. We process or disclose information when required by law.
          </p>
        </section>

        <section>
          <h2>Service Providers and Retention</h2>
          <p>
            We use service providers to host and protect the website, verify form submissions, measure site
            performance where analytics are enabled, store API problem reports and rate-limit counters, and deliver
            and receive email. We also disclose personal data to the map providers you choose to load, and
            to anyone we must disclose it to by law. We do not sell personal data or share it
            for targeted advertising.
          </p>
          <p>
            Providers may process information outside the UK. Where a transfer is subject to UK data protection law,
            it must be covered by an adequacy decision or another safeguard recognised under that law. You can ask
            us about safeguards through the contact form linked below.
          </p>
          <p>
            Browser preferences and checklist progress stay until you clear or reset them. We keep a form submission
            or email while we deal with it, and afterwards for as long as we need to follow up with you, keep a record
            of a timetable or listing correction we made because of it, protect the service, or meet legal
            obligations. We do not set a fixed period for correspondence. Rate-limit counters are described in the
            forms section above. We keep technical records as long as needed to diagnose problems, protect the
            service or meet legal obligations. The API report retention period is described above.
          </p>
        </section>

        <section>
          <h2>Your Rights</h2>
          <p>
            Depending on applicable law, you may ask us to access, correct, delete, restrict, or transfer personal
            data we hold about you. You may also object to certain uses or withdraw consent where we rely on it.
            To make a request or ask a privacy question, use the{" "}
            <a href="/contact">contact form</a>. In the UK, you can complain to the{" "}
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
          Last updated: 30 December 2026
        </p>
        <p>
          Adapted from templates by <a href="https://github.com/General-Legal/legal-templates">General Legal</a>,
          which has not reviewed this policy.
        </p>
      </ContentPage>
  );
}
