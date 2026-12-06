import { Link } from 'react-router-dom';
import { PublicShell } from '../components/PublicShell';

export function TermsPage() {
  return (
    <PublicShell>
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
        <nav aria-label="Breadcrumb" className="text-xs font-semibold text-slate-600 flex items-center gap-2">
          <Link to="/" className="hover:text-brand-700">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-900">Terms of Service</span>
        </nav>

        <header className="space-y-3 border-b border-slate-200 pb-6">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Terms of Service
          </h1>
          <p className="text-sm text-slate-600">Last updated: 6 December 2026</p>
        </header>

        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900">1. What Splitbux Is</h2>
          <p className="text-base text-slate-700 leading-relaxed">
            Splitbux is a personal expense ledger and group bill-splitting calculator operated by
            Nikshey Dhiman (Delhi, India). Splitbux is not a bank, payment aggregator, UPI app,
            wallet, or lending platform, and does not process, hold, or guarantee money transfers
            between users.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900">2. Accounts &amp; Guest Sessions</h2>
          <p className="text-base text-slate-700 leading-relaxed">
            You may use Splitbux with an Instant Guest session, Email Link / OTP, or Google
            Sign-In. Guest sessions are tied to your browser storage unless linked to an email; we
            recommend linking an email or signing in with Google if you want cross-device access.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900">3. Accuracy of Entries</h2>
          <p className="text-base text-slate-700 leading-relaxed">
            You are responsible for verifying amounts, splits, and settlements you enter or share in
            a group. While Splitbux computes equal and minimum-transfer splits in integer paise,
            always verify final transfer amounts in your UPI or banking app before paying.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900">4. Acceptable Use &amp; Termination</h2>
          <p className="text-base text-slate-700 leading-relaxed">
            Do not attempt to bypass authentication, probe other users&apos; groups, or abuse invite
            links. You may stop using Splitbux and delete your data anytime from{' '}
            <Link to="/app/profile" className="font-semibold text-brand-700 underline">
              /app/profile
            </Link>{' '}
            or by emailing{' '}
            <a href="mailto:niksheydhiman@gmail.com" className="font-semibold text-brand-700 underline">
              niksheydhiman@gmail.com
            </a>
            .
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-extrabold text-slate-900">5. Governing Law</h2>
          <p className="text-base text-slate-700 leading-relaxed">
            These Terms are governed by the laws of India, with courts in Delhi having jurisdiction.
            For privacy inquiries under the DPDP Act, please see our{' '}
            <Link to="/privacy" className="font-semibold text-brand-700 underline">
              Privacy Policy
            </Link>
            .
          </p>
        </section>
      </article>
    </PublicShell>
  );
}
