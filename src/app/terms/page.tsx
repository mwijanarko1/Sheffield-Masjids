import type { Metadata } from "next";
import { ContentPage } from "@/components/marketing/PageShells";
import { SITE_NAME, MASJIDLY_WEB_APP_URL } from "@/lib/site";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata(
  "Website Terms of Use",
  `Terms for using the ${SITE_NAME} website and public API.`,
  "/terms",
);

export default function TermsPage() {
  return (
    <ContentPage
        fullReload
        title="Terms of Use"
        backHref={`${MASJIDLY_WEB_APP_URL}/settings`}
        backLabel="Back to settings"
      >
        <p>
          Mikhail Wijanarko operates {SITE_NAME}. These terms apply when you use the website or its public API.
          The mobile app has separate <a href="/masjidly/terms">Masjidly Terms of Use</a>.
        </p>

        <section>
          <h2>Using the Website and API</h2>
          <p>
            You can browse the directory and use the public API subject to its published limits. Do not send
            malicious traffic, bypass rate limits, interfere with the service, or submit unlawful material or other
            people&apos;s private information through the reporting tools. We may restrict requests to protect the service
            and may change or discontinue features.
          </p>
        </section>

        <section>
          <h2>Timetables and Third-Party Services</h2>
          <p>
            Prayer times, mosque information, and Qibla directions are for reference. Timetables can change at short
            notice. Confirm adhan, iqamah, and Jumu&apos;ah times directly with the mosque before travelling or planning
            a visit. A listing does not imply that we represent the mosque. External sites and map services have
            their own terms and privacy policies.
          </p>
        </section>

        <section>
          <h2>Content and Licensing</h2>
          <p>
            These terms do not change any open-source licence that applies to our software. Mosques and other
            contributors may hold rights in their timetables, photos, logos, and other material. Public access to the
            directory does not grant permission to use a third party&apos;s material or branding beyond what its licence
            or the law allows.
          </p>
        </section>

        <section>
          <h2>Your Rights</h2>
          <p>
            We do not promise that the website or API will be uninterrupted, or that all information will be complete,
            current, or accurate. Nothing in these terms limits your statutory rights or any liability that cannot be
            limited by law.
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
            See the <a href="/privacy">Website Privacy Policy</a> for how we handle personal data. We will post revised
            terms and their effective date here. For significant changes, we will publish a notice on this page before
            they take effect. Revisions apply from the stated effective date. For questions, complaints, or accessibility
            issues, email <a href="mailto:mikhailspeaks@gmail.com">mikhailspeaks@gmail.com</a>.
          </p>
        </section>

        <p className="pt-4 text-[10px] font-bold uppercase tracking-[0.2em] opacity-55">
          Last updated: 18 December 2026
        </p>
        <p>
          Adapted from a template by <a href="https://github.com/General-Legal/legal-templates">General Legal</a>,
          which has not reviewed these terms.
        </p>
      </ContentPage>
  );
}
