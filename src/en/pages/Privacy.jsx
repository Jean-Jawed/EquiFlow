import Footer from '../components/layout/Footer';
import Logo from '../../components/ui/Logo';

const Privacy = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 bg-paper/95 backdrop-blur-md border-b border-line">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center">
          <a href="/en/" title="Back to home">
            <Logo />
          </a>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-12">
        <div className="sheet p-6 sm:p-12 max-w-none leading-relaxed text-ink [&_p]:mb-3 [&_h2]:font-display">
          <h1 className="font-display text-4xl font-extrabold tracking-tight mb-2">Privacy policy</h1>
          <p className="text-gray-500 text-sm mb-8">Last updated: 29 April 2026</p>

          <p>
            This privacy policy describes how data is processed when you use the equiflow.fr website and the Equiflow Android app (together, "the Service"). It applies identically to both, as the data processing is exactly the same.
          </p>
          <p className="text-sm text-gray-500">
            This is an English translation provided for convenience. The <a href="/confidentialite" hrefLang="fr" className="underline underline-offset-2 decoration-marker decoration-2 hover:decoration-ink">French version</a> is the reference text.
          </p>

          <h2 className="text-xl font-semibold mt-8 mb-4">1. Data controller</h2>
          <p>The data controller is:</p>
          <ul className="list-disc pl-5 mb-4">
            <li><strong>Jawed Tahir</strong>, based in Marseille, France</li>
            <li><strong>Email:</strong> jawed_tahir@yahoo.fr</li>
            <li><strong>Contact form:</strong> <a href="https://javed.fr/contact.html" className="underline underline-offset-2 decoration-marker decoration-2 hover:decoration-ink">https://javed.fr/contact.html</a></li>
          </ul>

          <h2 className="text-xl font-semibold mt-8 mb-4">2. General principle: no personal identification</h2>
          <p>
            Equiflow is designed to work without sign-up, without an account and without authentication. No email address, password, phone number, advertising ID, location data or biometric data is requested or collected.
          </p>
          <p>
            The Service does not use Firebase Analytics, Crashlytics or any third-party audience measurement, tracking or advertising tool. The Android app does not request any sensitive system permission (contacts, storage, camera, location, etc.).
          </p>

          <h2 className="text-xl font-semibold mt-8 mb-4">3. Data processed</h2>
          <p>
            The only data processed is the data you voluntarily enter to use the expense-sharing feature:
          </p>
          <ul className="list-disc pl-5 mb-4">
            <li>The group name (for example: "Krakow trip");</li>
            <li>The names or nicknames of participants, as you enter them;</li>
            <li>The expenses linked to the group: amounts, descriptions, dates and how they are split between participants.</li>
          </ul>
          <p>
            You enter this data freely. It is your responsibility to only enter information you are allowed to share, especially about other participants. We recommend using first names or nicknames rather than full names.
          </p>

          <h2 className="text-xl font-semibold mt-8 mb-4">4. Purpose of processing</h2>
          <p>
            The data is used solely to make the Service work, namely:
          </p>
          <ul className="list-disc pl-5 mb-4">
            <li>Calculating how expenses are split and settled between the participants of a group;</li>
            <li>Letting anyone with the group's share link access the same information and contribute to the group.</li>
          </ul>
          <p>
            No data is used for profiling, advertising, resale, statistics or any purpose other than those described above. No data is passed on to third parties for commercial purposes.
          </p>

          <h2 className="text-xl font-semibold mt-8 mb-4">5. Legal basis (GDPR)</h2>
          <p>
            Processing is based on providing the Service at your request, which corresponds to the legal basis of consent (Article 6(1)(a) GDPR): by entering data in a group, you freely consent to it being stored for the sole purposes described above.
          </p>

          <h2 className="text-xl font-semibold mt-8 mb-4">6. Access and sharing model</h2>
          <p>
            Each group is identified by a unique ID. Anyone with a group's share link can view and edit its content. It is your responsibility to share this link only with the people concerned.
          </p>
          <p>
            The group ID is designed to be unpredictable, but it is not an authentication mechanism: we therefore recommend that you do not enter sensitive information in a group.
          </p>

          <h2 className="text-xl font-semibold mt-8 mb-4">7. Hosting and data location</h2>
          <p>
            Data is stored in the Cloud Firestore database, a service provided by Google Ireland Limited (Google Cloud).
          </p>
          <p>
            Hosting is configured on the eur3 (Europe) multi-region, which means the data is stored exclusively within the European Union.
          </p>
          <p>
            Google Cloud acts as a processor within the meaning of the GDPR. For more information on Google's data protection commitments, see: <a href="https://cloud.google.com/terms/data-processing-addendum" className="underline underline-offset-2 decoration-marker decoration-2 hover:decoration-ink">https://cloud.google.com/terms/data-processing-addendum</a>
          </p>

          <h2 className="text-xl font-semibold mt-8 mb-4">8. Retention and deletion</h2>
          <p>
            A group's data is kept for as long as it is useful for the group to work, subject to the following rules:
          </p>
          <ul className="list-disc pl-5 mb-4">
            <li><strong>Deletion on request:</strong> anyone with a group's ID can delete it at any time from the Android app or from equiflow.fr. Deletion permanently and irreversibly erases all data linked to the group (name, participants, expenses). No copy is kept.</li>
            <li><strong>Automatic deletion after inactivity:</strong> any group with no activity (creation, edit or view) for 36 consecutive months is automatically and permanently deleted.</li>
          </ul>
          <p>
            As users are not identified, a group can only be deleted by someone who has its ID. If you lose access to a group, it is technically impossible for us to find it or delete it for you, as we cannot verify your connection to that group.
          </p>

          <h2 className="text-xl font-semibold mt-8 mb-4">9. Your rights</h2>
          <p>
            Under the General Data Protection Regulation (GDPR) and the French Data Protection Act, you have the following rights over your data:
          </p>
          <ul className="list-disc pl-5 mb-4">
            <li>Right of access, rectification and erasure;</li>
            <li>Right to restriction of processing;</li>
            <li>Right to data portability;</li>
            <li>Right to withdraw your consent at any time.</li>
          </ul>
          <p>In practice, since users are not identified:</p>
          <ul className="list-disc pl-5 mb-4">
            <li>The rights of access and rectification are exercised directly in the app or on the website, provided you have the ID of the group concerned;</li>
            <li>The right to erasure is exercised by deleting the group in the app or on the website;</li>
            <li>The right to withdraw consent is exercised by deleting the group or by no longer using the Service.</li>
          </ul>
          <p>
            For any question about your rights, you can contact us at jawed_tahir@yahoo.fr. We undertake to reply within one month.
          </p>
          <p>
            You also have the right to lodge a complaint with the French data protection authority, the Commission Nationale de l'Informatique et des Libertés (CNIL), 3 place de Fontenoy, 75007 Paris, France — <a href="https://www.cnil.fr" className="underline underline-offset-2 decoration-marker decoration-2 hover:decoration-ink">www.cnil.fr</a>.
          </p>

          <h2 className="text-xl font-semibold mt-8 mb-4">10. Security</h2>
          <p>
            Data is transmitted over encrypted connections (HTTPS / TLS) between your device and Google Cloud servers, and stored on Google Cloud's secure infrastructure, which applies industry-standard technical and organisational measures.
          </p>
          <p>
            As there is no authentication mechanism, the security of a group's data partly relies on keeping its share link confidential: we recommend sharing it only with the people concerned, through a trusted channel.
          </p>

          <h2 className="text-xl font-semibold mt-8 mb-4">11. Minors</h2>
          <p>
            The Service is open to everyone, including minors. As no identification, location or contact data is collected, the Service does not present any specific risk to children under the applicable rules (in particular the GDPR and Google Play's child safety requirements).
          </p>
          <p>
            We nevertheless recommend that parents and guardians help young users choose the information they enter (use first names or nicknames, avoid any sensitive data).
          </p>

          <h2 className="text-xl font-semibold mt-8 mb-4">12. Cookies and trackers</h2>
          <p>
            The equiflow.fr website does not use any audience measurement, advertising or profiling cookies. Only technical elements strictly necessary for the website to work may be used (for example, the browser's local storage to keep your session state on your own device).
          </p>
          <p>
            The Android app does not use any advertising tracker and does not request an advertising ID.
          </p>

          <h2 className="text-xl font-semibold mt-8 mb-4">13. Changes to this policy</h2>
          <p>
            This policy may be updated to reflect changes to the Service or to regulations. The date of the last update is shown at the top of this page. Changes take effect as soon as they are published on this page.
          </p>

          <h2 className="text-xl font-semibold mt-8 mb-4">14. Contact</h2>
          <p>
            For any question about this policy or the processing of your data:<br />
            <strong>Email:</strong> jawed_tahir@yahoo.fr<br />
            <strong>Form:</strong> <a href="https://javed.fr/contact.html" className="underline underline-offset-2 decoration-marker decoration-2 hover:decoration-ink">https://javed.fr/contact.html</a>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Privacy;
