import { Link } from 'react-router-dom';
import { Mail, MapPin, ShieldAlert } from 'lucide-react';
import { PublicShell } from '../components/PublicShell';

export function ContactPage() {
  return (
    <PublicShell>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
        <nav aria-label="Breadcrumb" className="text-xs font-semibold text-slate-600 flex items-center gap-2">
          <Link to="/" className="hover:text-brand-700">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-slate-900">Contact</span>
        </nav>

        <header className="space-y-3 border-b border-slate-200 pb-6">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Contact Splitbux
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Questions, bug reports, or DPDP Act privacy requests—reach Nikshey Dhiman directly by
            email.
          </p>
        </header>

        <div className="grid gap-5 sm:grid-cols-2">
          <section className="rounded-3xl bg-white border border-slate-200 p-6 space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-brand-700 flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-extrabold text-slate-900">Product &amp; General Support</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              For feedback, bug reports, or help with groups, splits, and invites:
            </p>
            <a
              href="mailto:niksheydhiman@gmail.com"
              className="inline-block text-sm font-bold text-brand-700 underline"
            >
              niksheydhiman@gmail.com
            </a>
          </section>

          <section className="rounded-3xl bg-white border border-slate-200 p-6 space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-brand-700 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-extrabold text-slate-900">DPDP Grievance Officer</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              <strong>Nikshey Dhiman</strong> (Delhi, India). For data deletion or DPDP Act 2023
              inquiries (or use{' '}
              <Link to="/app/profile" className="font-semibold text-brand-700 underline">
                /app/profile
              </Link>{' '}
              in-app):
            </p>
            <a
              href="mailto:niksheydhiman@gmail.com"
              className="inline-block text-sm font-bold text-brand-700 underline"
            >
              niksheydhiman@gmail.com
            </a>
          </section>
        </div>

        <section className="rounded-3xl bg-white border border-slate-200 p-5 flex items-center gap-3 text-sm text-slate-700">
          <MapPin className="w-4 h-4 text-brand-700 shrink-0" />
          <span>
            Based in <strong>Delhi, India</strong>. Also see our{' '}
            <Link to="/privacy" className="font-semibold text-brand-700 underline">
              Privacy Policy
            </Link>{' '}
            and{' '}
            <Link to="/terms" className="font-semibold text-brand-700 underline">
              Terms of Service
            </Link>
            .
          </span>
        </section>
      </div>
    </PublicShell>
  );
}
