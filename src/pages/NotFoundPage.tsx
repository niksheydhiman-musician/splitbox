import { Link } from 'react-router-dom';
import { ArrowLeft, Calculator, Home } from 'lucide-react';
import { PublicShell } from '../components/PublicShell';

export function NotFoundPage() {
  return (
    <PublicShell>
      <section className="max-w-2xl mx-auto px-4 sm:px-6 py-20 text-center space-y-6">
        <p className="inline-flex items-center rounded-full bg-emerald-100 text-brand-900 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider">
          404 • Page Not Found
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
          We couldn&apos;t find that page
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          The link may have moved or expired. Head back to the Splitbux home page, try the free
          bill splitter, or launch the app.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-bold px-5 py-3 transition"
          >
            <Home className="w-4 h-4" />
            Go to Home
          </Link>
          <Link
            to="/tools/bill-splitter"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-bold px-5 py-3 transition"
          >
            <Calculator className="w-4 h-4 text-brand-700" />
            Free Bill Splitter
          </Link>
          <Link
            to="/app"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-bold px-5 py-3 transition"
          >
            <ArrowLeft className="w-4 h-4 text-brand-700" />
            Launch App
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}
