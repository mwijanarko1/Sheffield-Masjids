import type { Metadata } from "next";
import { ContentPage } from "@/components/marketing/PageShells";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms of use for the Masjidly app.",
  alternates: { canonical: "/masjidly/terms" },
};

export default function MasjidlyTermsPage() {
  return (
    <ContentPage title="Terms & Conditions" backHref="/" backLabel="Back to Masjidly">
      <p>
        By using Masjidly, you agree to these terms.
      </p>

      <section>
        <h2>Use of the Service</h2>
        <p>
          Masjidly provides official mosque prayer times and related features for personal, non-commercial reference. The app displays adhan and iqamah times sourced directly from participating mosques. You may not reverse-engineer, redistribute, or commercially exploit the app or its data without written permission.
        </p>
      </section>

      <section>
        <h2>Accuracy</h2>
        <p>
          We strive for accuracy but do not guarantee that prayer times are correct at all times. Mosque timetables may change without notice. Always confirm with your local mosque for the most accurate prayer and iqamah times.
        </p>
      </section>

      <section>
        <h2>Intellectual Property</h2>
        <p>
          All content, design, code, and branding within Masjidly are proprietary and protected by copyright and other intellectual property laws. The Masjidly name, logo, and visual identity may not be used without permission.
        </p>
      </section>

      <section>
        <h2>Limitation of Liability</h2>
        <p>
          Masjidly is provided "as is" without warranties of any kind. We are not liable for any direct, indirect, incidental, or consequential damages arising from your use of the app or reliance on its prayer time data.
        </p>
      </section>

      <section>
        <h2>Changes to Terms</h2>
        <p>
          We may update these terms from time to time. Continued use of the app after changes constitutes acceptance of the revised terms.
        </p>
      </section>

      <section>
        <h2>Contact</h2>
        <p>
          For questions about these terms, contact{" "}
          <a
            href="mailto:mikhailspeaks@gmail.com"
          >
            mikhailspeaks@gmail.com
          </a>
          .
        </p>
      </section>

      <p>Last updated: May 2026</p>
    </ContentPage>
  );
}
