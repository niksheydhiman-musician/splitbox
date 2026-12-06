import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { PublicShell } from '../components/PublicShell';

export function PrivacyPage() {
  return (
    <PublicShell>
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
        <nav aria-label="Breadcrumb" className="text-xs font-semibold text-slate-600 flex items-center gap-2">
          <Link to="/" className="hover:text-brand-700">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-900">Privacy Policy</span>
        </nav>

        <header className="space-y-3 border-b border-slate-200 pb-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 text-brand-900 px-3 py-1 text-xs font-extrabold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5 text-brand-700" />
            DPDP Act 2023 Aligned
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Privacy Policy
          </h1>
          <p className="text-sm text-slate-600">Last updated: 6 December 2026</p>
        </header>

        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900">
            1. Zero SMS Reading &amp; Zero Bank Scraping
          </h2>
          <p className="text-base text-slate-700 leading-relaxed">
            Splitbux does <strong>not</strong> request SMS permissions, read transaction alerts,
            connect to your bank accounts via account aggregators, or scrape UPI inboxes. Only
            expense entries, group names, and splits that you explicitly type into the app are
            stored.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900">
            2. What Data We Collect &amp; Why
          </h2>
          <ul className="list-disc pl-6 space-y-2 text-base text-slate-700 leading-relaxed">
            <li>
              <strong>Account &amp; Profile Details:</strong> Display name, optional email address,
              profile picture URL (if you choose Google sign-in), preferred currency, and optional
              monthly budget cap.
            </li>
            <li>
              <strong>Expense &amp; Group Ledger Data:</strong> Personal expenses, group titles,
              shared bills, split shares, and settlement records you create or join.
            </li>
            <li>
              <strong>Client-Only Bill Splitter Tool:</strong> Calculations on{' '}
              <Link to="/tools/bill-splitter" className="font-semibold text-brand-700 underline">
                /tools/bill-splitter
              </Link>{' '}
              run locally in your browser; shared links store state solely inside the URL hash
              (<code className="text-sm bg-slate-100 px-1.5 py-0.5 rounded">#state=...</code>) and
              are not uploaded to our servers.
            </li>
            <li>
              <strong>Cookieless Analytics:</strong> We use Cloudflare Web Analytics to measure
              aggregate page performance without advertising trackers, cross-site cookies, or
              behavioral profiling. There are zero ad scripts on Splitbux.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900">
            3. Storage, Security &amp; Encryption
          </h2>
          <p className="text-base text-slate-700 leading-relaxed">
            Splitbux uses Supabase (managed PostgreSQL) for authentication and ledger storage, with
            Row-Level Security (RLS) policies enforced on all tables so users can access only their
            own personal expenses and groups they belong to. Data is protected using standard
            encryption in transit (TLS/HTTPS) and encryption at rest (AES-256 managed by our
            infrastructure providers). Splitbux does <strong>not</strong> claim end-to-end
            client-side encryption, because server-side database queries and real-time group sync
            require readable ledger records.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900">
            4. Your Rights &amp; Data Deletion (India DPDP Act, 2023)
          </h2>
          <p className="text-base text-slate-700 leading-relaxed">
            Under India&apos;s Digital Personal Data Protection (DPDP) Act, 2023, you have the
            right to access, correct, export, and request erasure of your personal data:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-base text-slate-700 leading-relaxed">
            <li>
              <strong>Export:</strong> Download your personal expenses as CSV anytime from{' '}
              <Link to="/app/personal" className="font-semibold text-brand-700 underline">
                Personal Tracker
              </Link>
              .
            </li>
            <li>
              <strong>In-App Deletion:</strong> Delete your profile and personal expense data
              directly from{' '}
              <Link to="/app/profile" className="font-semibold text-brand-700 underline">
                Account Settings (/app/profile)
              </Link>
              .
            </li>
            <li>
              <strong>Manual Erasure Request:</strong> Contact our Grievance Officer below for full
              authentication record deletion or any privacy question.
            </li>
          </ul>
        </section>

        <section className="rounded-3xl bg-white border border-slate-200 p-6 space-y-2">
          <h2 className="text-lg font-extrabold text-slate-900">
            5. DPDP Grievance Officer Contact
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            <strong>Grievance Officer:</strong> Nikshey Dhiman
            <br />
            <strong>Location:</strong> Delhi, India
            <br />
            <strong>Email:</strong>{' '}
            <a href="mailto:niksheydhiman@gmail.com" className="font-semibold text-brand-700 underline">
              niksheydhiman@gmail.com
            </a>
            <br />
            <strong>Response Window:</strong> Acknowledged within 48 hours and resolved within 15
            business days.
          </p>
        </section>
      </article>
    </PublicShell>
  );
}
