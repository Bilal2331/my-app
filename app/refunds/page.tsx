import { LegalLayout } from "../components/LegalLayout";
import { brand } from "../lib/brand";

export const metadata = { title: `Refund Policy — ${brand.name}` };

export default function RefundsPage() {
  return (
    <LegalLayout title="Refund Policy" updated="[DATE]">
      <p>
        We want {brand.name} to be worth it. This policy explains refunds for paid
        plans.
      </p>

      <h2>Free trial</h2>
      <p>
        Pro starts with a 7-day free trial. You are not charged until the trial
        ends, and you can cancel any time before then at no cost.
      </p>

      <h2>Monthly plans</h2>
      <p>
        You can cancel at any time; your plan stays active until the end of the
        current billing period and is not renewed. Monthly payments already made are
        generally non-refundable, except where required by law.
      </p>

      <h2>Annual plans</h2>
      <p>
        If you cancel an annual plan within <b>14 days</b> of the initial purchase,
        we’ll refund it in full. After 14 days, annual plans are non-refundable but
        remain active until the end of the term.
      </p>

      <h2>Exceptions</h2>
      <ul>
        <li>We may issue refunds at our discretion for billing errors or extended outages.</li>
        <li>Consumer-protection rights in your country (e.g. EU/UK withdrawal rights) always apply and override the above where stricter.</li>
      </ul>

      <h2>How to request</h2>
      <p>
        Email <a href="mailto:[billing@yourdomain]">[billing@yourdomain]</a> from
        your account email with your receipt. Approved refunds are returned to your
        original payment method via Stripe, usually within 5–10 business days.
      </p>
    </LegalLayout>
  );
}
