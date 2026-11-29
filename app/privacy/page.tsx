import { LegalLayout } from "../components/LegalLayout";
import { brand } from "../lib/brand";

export const metadata = { title: `Privacy Policy — ${brand.name}` };

export default function PrivacyPage() {
  return (
    <LegalLayout title="Privacy Policy" updated="[DATE]">
      <p>
        This Policy explains how {brand.name}, operated by [Company Legal Name],
        handles your data. Email is sensitive, so we keep what we store to a
        minimum.
      </p>

      <h2>Data we process</h2>
      <ul>
        <li><b>Account data:</b> your name, email, and a hashed password (or Google sign-in).</li>
        <li><b>Mailbox connection:</b> your mailbox address and access credentials (OAuth tokens or IMAP/SMTP password), stored <b>encrypted at rest</b>.</li>
        <li><b>Email content:</b> read live from your provider to classify and display. We do <b>not</b> store full message bodies; we keep only lightweight classification metadata (category, confidence) to avoid re-processing.</li>
        <li><b>Usage & billing:</b> rules you create, sending counts (for limits), and payment status via Stripe (we never see full card numbers).</li>
      </ul>

      <h2>AI processing</h2>
      <p>
        When you use AI features (classification, reply, compose, brief), the
        relevant message text is sent to our AI provider, Anthropic, to generate a
        result. We send the minimum needed and do not use your email to train models.
      </p>

      <h2>How we use data</h2>
      <ul>
        <li>To provide and secure the Service.</li>
        <li>To enforce sending limits and prevent abuse.</li>
        <li>To process payments and support you.</li>
      </ul>
      <p>We do not sell your data or show you ads.</p>

      <h2>Sharing</h2>
      <p>
        We share data only with providers that help us run the Service (hosting,
        database, Anthropic, Stripe, your email provider), under their own terms, or
        where required by law.
      </p>

      <h2>Retention & deletion</h2>
      <p>
        We keep account data while your account is active. You can disconnect a
        mailbox or delete your account at any time, which removes your stored
        credentials and metadata. Contact{" "}
        <a href="mailto:[privacy@yourdomain]">[privacy@yourdomain]</a> for a data
        export or deletion request.
      </p>

      <h2>Your rights</h2>
      <p>
        Depending on where you live (e.g. GDPR/CCPA), you may have rights to access,
        correct, delete or port your data, and to object to certain processing.
        Contact us to exercise them.
      </p>

      <h2>Security</h2>
      <p>
        Credentials are encrypted at rest, traffic is over HTTPS, and access is
        rate-limited. No system is perfectly secure; prefer OAuth where available.
      </p>

      <h2>Contact</h2>
      <p>
        [Company Legal Name], [Address]. Privacy questions:{" "}
        <a href="mailto:[privacy@yourdomain]">[privacy@yourdomain]</a>.
      </p>
    </LegalLayout>
  );
}
