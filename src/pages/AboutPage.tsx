import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Calculator, Mail, ShieldCheck } from 'lucide-react';
import { PublicShell } from '../components/PublicShell';

export function AboutPage() {
  return (
    <PublicShell>
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
        <nav aria-label="Breadcrumb" className="text-xs font-semibold text-slate-600 flex items-center gap-2">
          <Link to="/" className="hover:text-brand-700">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-900">About</span>
        </nav>

        <header className="space-y-3 border-b border-slate-200 pb-6">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            About Splitbux
          </h1>
          <p className="text-lg text-slate-600 leading-relaxed">
            Built in 2026 as a fast, zero-ad, privacy-first Progressive Web App for tracking solo
            budgets and settling group expenses without friction.
          </p>
        </header>

        <section className="rounded-3xl bg-white border border-slate-200 p-6 flex flex-col sm:flex-row items-start gap-5">
          <img
            src="/images/founder-avatar.webp"
            alt="Nikshey Dhiman, founder of Splitbux"
            width={128}
            height={128}
            className="w-20 h-20 rounded-2xl object-cover shrink-0"
          />
          <div className="space-y-2.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-brand-700">
              Founder &amp; Author
            </p>
            <h2 className="text-xl font-extrabold text-slate-900">Nikshey Dhiman</h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              Nikshey Dhiman is a content strategist and web builder based in Delhi, India. He
              built Splitbux in 2026 after realizing friends on trips and in shared flats needed a
              lightweight way to track solo budgets and settle group expenses via a simple link
              without forced sign-ups, loan upsells, or SMS reading.
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs font-bold">
              <Link to="/blog" className="inline-flex items-center gap-1 text-brand-700 hover:underline">
                <BookOpen className="w-3.5 h-3.5" />
                Articles by Nikshey
              </Link>
              <a
                href="mailto:niksheydhiman@gmail.com"
                className="inline-flex items-center gap-1 text-brand-700 hover:underline"
              >
                <Mail className="w-3.5 h-3.5" />
                niksheydhiman@gmail.com
              </a>
            </div>
          </div>
        </section>

        <section className="space-y-4 text-base text-slate-700 leading-relaxed">
          <h2 className="text-xl font-extrabold text-slate-900">Why Splitbux exists</h2>
          <p>
            Most expense apps ask for too much before you have even logged your first chai or cab
            split: full SMS inbox permissions, heavy app-store downloads for every friend on a trip,
            or noisy personal-loan banners sitting right next to your monthly total.
          </p>
          <p>
            Splitbux takes the opposite approach—keep personal ₹ tracking and group bill splitting
            under one roof, let friends join a trip ledger from WhatsApp with just a display name or
            Google sign-in, and keep every screen free of ads.
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <strong>Zero SMS or bank scraping:</strong> Your OTPs, Aadhaar alerts, and bank
              messages stay untouched.
            </li>
            <li>
              <strong>Link-first group collaboration:</strong> Share an invite link in WhatsApp or
              use the{' '}
              <Link to="/tools/bill-splitter" className="font-semibold text-brand-700 underline">
                browser bill splitter
              </Link>{' '}
              with state stored only in the URL hash.
            </li>
            <li>
              <strong>Zero ads inside the app:</strong> No credit-card upsells, no loan banners,
              and no third-party ad trackers.
            </li>
          </ul>
        </section>

        <section className="rounded-3xl bg-emerald-50 border border-emerald-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-900 uppercase">
              <ShieldCheck className="w-4 h-4 text-brand-700" />
              Try Splitbux right in your browser
            </div>
            <p className="text-sm text-slate-700">
              Test the instant bill-splitter calculator or launch the full PWA in seconds.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              to="/tools/bill-splitter"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white text-brand-900 text-sm font-bold px-4 py-2.5"
            >
              <Calculator className="w-4 h-4 text-brand-700" />
              Bill Splitter
            </Link>
            <Link
              to="/app"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-bold px-4 py-2.5"
            >
              Launch Splitbux
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </article>
    </PublicShell>
  );
}
