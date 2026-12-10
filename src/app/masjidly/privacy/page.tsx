import type { Metadata } from "next";
import { ContentPage } from "@/components/marketing/PageShells";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy policy for the Masjidly app. How we collect, use, and protect your data.",
  alternates: { canonical: "/masjidly/privacy" },
};

export default function MasjidlyPrivacyPage() {
  return (
    <ContentPage title="Privacy Policy" backHref="/" backLabel="Back to Masjidly">
      <p>
        Masjidly is built with privacy in mind. This policy explains what data the app collects and how it is used.
      </p>

      <section>
        <h2>Data We Collect</h2>
        <ul className="list-disc space-y-3 pl-6">
          <li>
            <strong>Mosque preference</strong>: Stored locally on your device when you select a mosque. This data never leaves your device.
          </li>
          <li>
            <strong>Location</strong>: Only if you enable it, to show the nearest mosque and calculate Qibla direction. Location is processed entirely on your device and is not stored or transmitted to our servers.
          </li>
          <li>
            <strong>Notification preferences</strong>: Stored locally on your device to schedule prayer reminders. Notifications are handled by the operating system; no notification data is sent to our servers.
          </li>
        </ul>
      </section>

      <section>
        <h2>Analytics</h2>
        <p>
          The Masjidly landing page (this website) uses Cloudflare Web Analytics to understand how visitors use the page (e.g. page views, referrers). This is privacy-friendly: no cookies are used, and no personal information or tracking identifiers are collected. Data is aggregated and processed by Cloudflare.
        </p>
        <p>
          The Masjidly mobile app itself does not include any analytics or tracking.
        </p>
      </section>

      <section>
        <h2>Data We Do Not Collect</h2>
        <ul className="list-disc space-y-3 pl-6">
          <li>We do not collect personal information such as your name, email, or phone number.</li>
          <li>We do not create user accounts or profiles.</li>
          <li>We do not use advertising trackers or third-party ad networks.</li>
          <li>We do not sell or share any data with third parties.</li>
        </ul>
      </section>

      <section>
        <h2>Third-Party Services</h2>
        <p>
          Masjidly uses Convex as its backend for fetching mosque prayer time data. Convex may process anonymous API requests but does not collect personally identifiable information about you.
        </p>
      </section>

      <section>
        <h2>Your Rights</h2>
        <p>
          You can clear all locally stored preferences by uninstalling the app or clearing the app's data in your device settings. For GDPR, CCPA, or other privacy requests, contact us at{" "}
          <a
            href="mailto:mikhailspeaks@gmail.com"
          >
            mikhailspeaks@gmail.com
          </a>
          .
        </p>
      </section>

      <section>
        <h2>Updates</h2>
        <p>
          We may update this privacy policy. The last update date will be shown at the bottom of this page.
        </p>
      </section>

      <p>Last updated: May 2026</p>
    </ContentPage>
  );
}
