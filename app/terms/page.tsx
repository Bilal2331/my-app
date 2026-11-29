import { LegalLayout } from "../components/LegalLayout";
import { brand } from "../lib/brand";

export const metadata = { title: `Terms of Service — ${brand.name}` };

export default function TermsPage() {
  return (
    <LegalLayout title="Terms of Service" updated="[DATE]">
      <p>
        These Terms govern your use of {brand.name} (the “Service”), operated by
        [Company Legal Name] (“we”, “us”). By creating an account or using the
        Service, you agree to these Terms.
      </p>

      <h2>1. The Service</h2>
      <p>
        {brand.name} connects to your email account (via OAuth or IMAP/SMTP) to
        classify, organize and help you act on your messages, and — where you ask
        it to — to draft and send email on your behalf.
      </p>

      <h2>2. Your account</h2>
      <p>
        You must provide accurate information and keep your credentials secure. You
        are responsible for activity under your account. You must be at least 16
        years old (or the age of digital consent in your country).
      </p>

      <h2>3. Acceptable use</h2>
      <ul>
        <li>No sending spam, bulk unsolicited email, or anything unlawful.</li>
        <li>No attempting to breach, overload or reverse-engineer the Service.</li>
        <li>Sending limits apply and abusive accounts may be suspended to protect deliverability.</li>
      </ul>

      <h2>4. Third-party services</h2>
      <p>
        The Service relies on providers including your email provider, our hosting
        and database providers, Anthropic (for AI features), and Stripe (for
        payments). Your use may also be subject to their terms.
      </p>

      <h2>5. Plans & payment</h2>
      <p>
        Paid plans are billed in advance on a recurring basis through Stripe until
        cancelled. Fees are described on our{" "}
        <a href="/pricing">Pricing page</a>. Refunds are governed by our{" "}
        <a href="/refunds">Refund Policy</a>.
      </p>

      <h2>6. Intellectual property</h2>
      <p>
        We own the Service and its content. Your email content remains yours; you
        grant us the limited rights needed to operate the Service for you.
      </p>

      <h2>7. Disclaimers & liability</h2>
      <p>
        The Service is provided “as is”, without warranties. To the maximum extent
        permitted by law, our aggregate liability is limited to the amount you paid
        us in the 12 months before the claim. We are not liable for lost email,
        missed messages, or AI output that is inaccurate — always review drafts and
        actions before relying on them.
      </p>

      <h2>8. Termination</h2>
      <p>
        You may stop using the Service and delete your account at any time. We may
        suspend or terminate accounts that violate these Terms.
      </p>

      <h2>9. Changes & governing law</h2>
      <p>
        We may update these Terms and will post the new date above. These Terms are
        governed by the laws of [Jurisdiction]. Questions:{" "}
        <a href="mailto:[legal@yourdomain]">[legal@yourdomain]</a>.
      </p>
    </LegalLayout>
  );
}
