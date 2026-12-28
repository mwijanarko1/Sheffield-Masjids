import type { Metadata } from "next";
import { ContentPage } from "@/components/marketing/PageShells";
import { pageMetadata } from "@/lib/page-metadata";

export const metadata: Metadata = pageMetadata(
  "Masjidly App Privacy Policy",
  "How the Masjidly app handles location, Prayer Focus, reminders, and support requests.",
  "/masjidly/privacy",
);

export default function MasjidlyPrivacyPage() {
  return (
    <ContentPage title="Privacy Policy" fullReload>
      <p>
        Mikhail Wijanarko operates Masjidly and is the data controller for the personal data described here.
        This policy covers the Masjidly app on Apple and Android devices. For the website and public API, see the{" "}
        <a href="/privacy">Website Privacy Policy</a>.
      </p>

      <section>
        <h2>Data on Your Device</h2>
        <ul className="list-disc space-y-3 pl-6">
          <li>
            <strong>Preferences and cached timetables.</strong> Your device stores your selected mosque, display
            and reminder settings, and downloaded timetable data. Apple or Android device backups may include app
            data, depending on your settings.
          </li>
          <li>
            <strong>Location.</strong> With your permission, the app uses your device&apos;s location to suggest nearby
            mosques, show where you are on the masjid map and calculate Qibla direction. We do not send your
            coordinates to our servers. You can choose a mosque manually instead.
          </li>
          <li>
            <strong>Directions (iPhone and iPad).</strong> When you open directions to a mosque, the app sends your
            current location and the mosque&apos;s location to Apple to get routes and travel times, and sends them
            again to keep these current or if you leave the route. While you follow turn-by-turn directions, the app
            keeps using your location, including when the screen is locked or you switch to another app. This stops
            when you arrive or close directions. We do not receive or keep your route or location history.
          </li>
          <li>
            <strong>Notifications.</strong> The app schedules prayer reminders and supported iqamah change alerts
            on your device. Your operating system delivers them. You can turn off notifications in device settings.
          </li>
          <li>
            <strong>Prayer Focus.</strong> This optional feature uses Apple Screen Time permissions or Android usage
            access and overlay permissions to limit selected apps around prayer times. On Android, it checks which app is
            in the foreground during a focus window. Masjidly does not upload app selections or usage activity.
          </li>
        </ul>
      </section>

      <section>
        <h2>Network Requests and Support</h2>
        <p>
          The app downloads mosque and timetable data. A timetable request can identify the mosque
          and the date or month requested. The app also checks the Sheffield Masjids website for updates. These
          connections expose ordinary technical request information such as your IP address to the service handling
          the request. You do not need an account to use Masjidly. The app does not include third-party analytics
          or advertising trackers.
        </p>
        <p>
          When you choose to contact support, the app can prepare a message in your email app. The draft may
          include your selected mosque, app version, and device or operating system details. You can edit the
          draft before sending. If you send it, we receive your email address and the details you include.
        </p>
      </section>

      <section>
        <h2>Why We Use Personal Data</h2>
        <p>
          Where UK GDPR applies, we rely on our legitimate interests to deliver timetables and updates, secure
          the service, and respond to support requests. Optional access to your location depends on your permission.
          We process or disclose information when required by law.
        </p>
      </section>

      <section>
        <h2>Service Providers and Retention</h2>
        <p>
          We use service providers to deliver timetable data and app update information, and to handle support
          email. If you open a map, mosque website, or app store, that service handles your
          request under its own privacy policy. The masjid map is provided by Apple on iPhone and iPad, and by Google
          on Android. In-app directions on iPhone and iPad are provided by Apple. We do not sell personal data or share it for targeted advertising.
        </p>
        <p>
          Providers may process information outside the UK. Where a transfer is subject to UK data protection law,
          it must be covered by an adequacy decision or another safeguard recognised under that law. You can ask
          us about safeguards through the contact form linked below.
        </p>
        <p>
          You can remove local data by deleting the app or clearing its data on Android. Manage any backups
          separately through your device or platform account. We retain support correspondence and technical records
          for as long as needed to respond, investigate an issue, protect the service, or meet legal obligations.
        </p>
      </section>

      <section>
        <h2>Your Rights</h2>
        <p>
          You can change location, notification, and Prayer Focus permissions in device settings. Depending on
          applicable law, you may ask us to access, correct, delete, restrict, or transfer personal data we hold
          about you. You may also object to certain uses or withdraw consent where we rely on it. Use the{" "}
          <a href="/contact">contact form</a> to make a request or ask a privacy question. In the UK, you can
          complain to the{" "}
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

      <p>Last updated: 28 December 2026</p>
      <p>
        Adapted from a template by <a href="https://github.com/General-Legal/legal-templates">General Legal</a>,
        which has not reviewed this policy.
      </p>
    </ContentPage>
  );
}
