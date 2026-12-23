import { ShieldCheck } from 'lucide-react';
import { PageId } from '../types';

export function HelpPage({ onNavigate }: { onNavigate: (page: PageId) => void }) {
  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div>
        <h1 className="font-display text-3xl font-bold text-neutral-950 mb-2">
          Help Center &amp; Platform Rules
        </h1>
        <p className="text-sm text-neutral-600">
          Everything about salaries, fees, protection policy, penalties, privacy, and how to contact Admin.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
          Salary Rules (Enforced Automatically)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm tabular-nums">
          <div className="p-4 border border-neutral-200 rounded-2xl">
            <p className="font-bold text-neutral-950">Flat / Duplex Minimum</p>
            <p className="text-neutral-600 mt-1">11,000 EGP monthly minimum.</p>
          </div>
          <div className="p-4 border border-neutral-200 rounded-2xl">
            <p className="font-bold text-neutral-950">Villa Minimum</p>
            <p className="text-neutral-600 mt-1">15,000 EGP monthly minimum. Requires 2–3 staff.</p>
          </div>
          <div className="p-4 border border-neutral-200 rounded-2xl">
            <p className="font-bold text-neutral-950">Togo, Sierra Leone, Kenya</p>
            <p className="text-neutral-600 mt-1">Starts from 13,000 EGP.</p>
          </div>
          <div className="p-4 border border-neutral-200 rounded-2xl">
            <p className="font-bold text-neutral-950">Philippines</p>
            <p className="text-neutral-600 mt-1">Starts from 20,000 EGP.</p>
          </div>
          <div className="p-4 border border-green-200 bg-green-50 rounded-2xl sm:col-span-2">
            <p className="font-bold text-green-900 flex items-center gap-1.5">
              <ShieldCheck size={16} />
              Legal Residence (Premium Verified)
            </p>
            <p className="text-green-800 mt-1">
              If worker has Legal Residence in Egypt, salary starts from 15,000 EGP for any job type (20,000 EGP+ for Philippines).
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3 text-sm text-neutral-700">
        <h2 className="font-display text-xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
          App Service Fee (500 EGP) &amp; ON HOLD Policy
        </h2>
        <p>
          After a job is secured, the App Service Fee is <strong>500 EGP</strong>.
        </p>
        <p>
          If the worker does not pay, the Madam pays before work starts. If both parties refuse to pay, both profiles are placed ON HOLD with a visible red warning bar:
        </p>
        <div className="bg-red-600 text-white font-bold text-xs px-4 py-2.5 rounded-xl text-center">
          PROFILE ON HOLD - App Service Fee 500 EGP Not Paid
        </div>
      </section>

      <section className="space-y-3 text-sm text-neutral-700">
        <h2 className="font-display text-xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
          Penalties &amp; Honesty Policy
        </h2>
        <ul className="space-y-2 list-disc ps-5 tabular-nums">
          <li><strong>Madam lies about number of children or Flat vs Villa:</strong> Extra 2,000 EGP added to worker salary. If Madam refuses, account is blocked for 3 months + Madam pays 2,000 EGP return fee.</li>
          <li><strong>Fake Passport:</strong> 2,000 EGP fine + 6 months block.</li>
          <li><strong>Fake Picture:</strong> 2,000 EGP fine + 3 months block.</li>
          <li><strong>No Proof Report:</strong> Reports go to Admin with photo/video/chat proof. If no proof is submitted, nothing is done.</li>
          <li><strong>Confirmed Violation:</strong> Madam profile displays &ldquo;This Madam violated rules&rdquo; and rating decreases. Good Madams hold 4.8–5.0 stars.</li>
        </ul>
      </section>

      <section className="space-y-3 text-sm text-neutral-700">
        <h2 className="font-display text-xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
          Vacation &amp; Transport Rules
        </h2>
        <ul className="space-y-2 list-disc ps-5">
          <li><strong>Vacation Notice:</strong> Worker must inform Madam 5–7 days before taking vacation.</li>
          <li><strong>Vacation Going:</strong> Paid by Worker.</li>
          <li><strong>Vacation Return:</strong> Paid by Madam.</li>
          <li><strong>Outside Cairo Travel:</strong> Paid by Madam.</li>
          <li><strong>Go-and-Come (9 AM – 5 PM) Daily Transport:</strong> Paid by Madam.</li>
        </ul>
      </section>

      <section className="space-y-3 text-sm text-neutral-700">
        <h2 className="font-display text-xl font-bold text-neutral-950 border-b border-neutral-200 pb-2">
          Privacy Policy &amp; Terms
        </h2>
        <p>
          100% Privacy: Phone numbers are hidden until contract is secured. Direct street addresses are never collected — Area only dropdowns are used everywhere. Passports uploaded by workers are strictly restricted to Admin review only; Madams see only the Verified badge.
        </p>
      </section>

      <div className="pt-4">
        <button
          type="button"
          onClick={() => onNavigate('chat')}
          className="min-h-[48px] px-6 rounded-xl bg-green-700 text-white font-semibold text-sm hover:bg-green-800 cursor-pointer"
        >
          Contact Admin via Live Chat
        </button>
      </div>
    </main>
  );
}
