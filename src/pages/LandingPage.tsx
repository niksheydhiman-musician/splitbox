import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Download,
  Lock,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import { PublicShell } from '../components/PublicShell';
import { usePwaInstall } from '../contexts/PwaInstallContext';
import { LANDING_FAQS } from '../data/faqs';
import { detectBrowserEnvironment } from '../lib/browserDetect';
import { simplifyGroupDebts } from '../lib/debtSimplifier';
import { formatAmount } from '../lib/currency';

export function LandingPage() {
  const navigate = useNavigate();
  const { promptInstall, isInstalled } = usePwaInstall();

  // Interactive mini-preview state (renders complete fallback text during SSR)
  const [previewTab, setPreviewTab] = useState<'group' | 'solo'>('group');
  const [dinnerAmount, setDinnerAmount] = useState(2400);

  // Redirect ONLY in standalone PWA display mode on the client; never redirect crawlers/normal browsers
  useEffect(() => {
    const env = detectBrowserEnvironment();
    if (env.isStandalone) {
      navigate('/app', { replace: true });
    }
  }, [navigate]);

  const previewTransfers = useMemo(() => {
    const share = Math.round((dinnerAmount / 4) * 100) / 100;
    return simplifyGroupDebts(
      ['Aarav', 'Priya', 'Rohan', 'Meera'],
      [
        { id: 'v1', paid_by: 'Aarav', amount: 12000 },
        { id: 'd1', paid_by: 'Priya', amount: dinnerAmount },
      ],
      [
        { expense_id: 'v1', user_id: 'Aarav', owed_amount: 3000 },
        { expense_id: 'v1', user_id: 'Priya', owed_amount: 3000 },
        { expense_id: 'v1', user_id: 'Rohan', owed_amount: 3000 },
        { expense_id: 'v1', user_id: 'Meera', owed_amount: 3000 },
        { expense_id: 'd1', user_id: 'Aarav', owed_amount: share },
        { expense_id: 'd1', user_id: 'Priya', owed_amount: share },
        { expense_id: 'd1', user_id: 'Rohan', owed_amount: share },
        { expense_id: 'd1', user_id: 'Meera', owed_amount: share },
      ],
      [],
    ).transfers;
  }, [dinnerAmount]);

  const features = [
    {
      icon: Wallet,
      title: 'Personal Spend Tracker in ₹',
      description:
        'Log chai, groceries, and UPI spends in 3 seconds with category charts, monthly budget cap, and CSV export.',
    },
    {
      icon: Users,
      title: 'Minimum-Transfer Group Splits',
      description:
        'Split equal, selected, or exact ₹ amounts across trips and flatmates—calculated down to the paisa.',
    },
    {
      icon: MessageCircle,
      title: '1-Tap WhatsApp Group Invites',
      description:
        'Send a group invite link on WhatsApp. Friends can jump in immediately as an instant guest or sign in with Google.',
    },
    {
      icon: Lock,
      title: 'Zero SMS Reading. Zero Loan Upsells.',
      description:
        'No SMS inbox permissions, no bank scraping, and zero ads inside the app. Your OTPs stay strictly yours.',
    },
    {
      icon: Calculator,
      title: 'Free Browser Bill Splitter',
      description:
        'Run quick group calculations without an account and share results via client-only URL hash links.',
    },
    {
      icon: Smartphone,
      title: 'Fast Installable PWA',
      description:
        'Install directly on Android, iOS Safari, or desktop with network-first updates and crisp mobile ergonomics.',
    },
  ];

  const steps = [
    {
      step: '01',
      title: 'Launch in browser or install',
      description:
        'Start as an Instant Guest with just your name, or continue with Google or Email Link—no password hassle.',
    },
    {
      step: '02',
      title: 'Track solo & split group bills',
      description:
        'Record personal expenses in 3 seconds and add shared bills in trips or flatmate groups with live sync.',
    },
    {
      step: '03',
      title: 'Settle in fewest transfers',
      description:
        'Let Splitbux simplify circular IOUs into clean UPI-ready settlement amounts and record payments with one tap.',
    },
  ];

  return (
    <PublicShell>
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-emerald-50/90 via-white to-slate-50 border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20 grid gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 text-brand-900 px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4 text-brand-700" />
              Zero Ads • Built for India in ₹
            </span>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
              Track Solo. Split Smart. Zero Ads.
            </h1>

            <p className="text-lg text-slate-700 leading-relaxed max-w-2xl">
              Track daily personal spends in ₹ and split group bills cleanly without SMS reading,
              bank scraping, or loan upsells. Invite friends with a 1-tap WhatsApp link.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/app"
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-700 hover:bg-brand-800 text-white text-base font-bold px-6 py-3.5 shadow-lg shadow-emerald-900/15 transition"
              >
                Launch Splitbux
                <ArrowRight className="w-4 h-4" />
              </Link>

              <button
                type="button"
                onClick={() => void promptInstall()}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-900 text-base font-bold px-6 py-3.5 shadow-xs transition"
              >
                <Download className="w-4 h-4 text-brand-700" />
                {isInstalled ? 'Installed' : 'Install App'}
              </button>

              <Link
                to="/tools/bill-splitter"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:text-brand-900 px-2 py-2"
              >
                Try Free Bill Splitter
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-slate-700 pt-2">
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-brand-700" />
                No SMS inbox access
              </li>
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-brand-700" />
                Instant Guest &amp; Google sign-in
              </li>
              <li className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-brand-700" />
                Cookieless analytics only
              </li>
            </ul>
          </div>

          {/* Interactive Mini-Preview (SSR-friendly with full fallback text) */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white border border-slate-200 shadow-xl shadow-slate-200/70 p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-brand-700">
                  <Sparkles className="w-3.5 h-3.5" />
                  Live Interactive Preview
                </span>
                <div className="inline-flex rounded-xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setPreviewTab('group')}
                    className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                      previewTab === 'group'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Group Split
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTab('solo')}
                    className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                      previewTab === 'solo'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Solo Spend
                  </button>
                </div>
              </div>

              {previewTab === 'group' ? (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-brand-900 text-white p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs text-emerald-200 font-bold">
                      <span>GOA WEEKEND • 4 FRIENDS</span>
                      <span>Minimum Transfers</span>
                    </div>
                    <p className="text-2xl font-extrabold tabular-nums">
                      {formatAmount(12000 + dinnerAmount, 'INR')}
                    </p>
                    <p className="text-xs text-emerald-100">
                      Villa ₹12,000 (paid by Aarav) + Dinner {formatAmount(dinnerAmount, 'INR')} (paid by Priya)
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs font-bold text-slate-700 mb-1.5">
                      <label htmlFor="preview-dinner-slider">Adjust Priya&apos;s Dinner Bill</label>
                      <span className="tabular-nums text-brand-700">
                        {formatAmount(dinnerAmount, 'INR')}
                      </span>
                    </div>
                    <input
                      id="preview-dinner-slider"
                      type="range"
                      min={800}
                      max={6400}
                      step={400}
                      value={dinnerAmount}
                      onChange={(e) => setDinnerAmount(Number(e.target.value))}
                      className="w-full accent-brand-700"
                    />
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Simplified Settlements
                    </p>
                    <ul className="space-y-2">
                      {previewTransfers.map((tr) => (
                        <li
                          key={`${tr.fromUserId}-${tr.toUserId}`}
                          className="rounded-2xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 flex items-center justify-between text-sm"
                        >
                          <span className="text-slate-800">
                            <strong>{tr.fromUserId}</strong> → <strong>{tr.toUserId}</strong>
                          </span>
                          <span className="font-extrabold tabular-nums text-brand-700">
                            {formatAmount(tr.amount, 'INR')}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="rounded-2xl bg-brand-900 text-white p-4 space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-200">
                      This Month Combined Spend
                    </p>
                    <p className="text-2xl font-extrabold tabular-nums">₹18,450</p>
                    <div className="h-2 rounded-full bg-white/20 overflow-hidden">
                      <div className="h-full w-[62%] rounded-full bg-emerald-400" />
                    </div>
                    <p className="text-xs text-emerald-100">
                      62% of ₹30,000 budget • Personal ₹11,200 + Group Share ₹7,250
                    </p>
                  </div>
                  <ul className="space-y-2 text-sm">
                    <li className="rounded-2xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 flex items-center justify-between">
                      <span className="font-semibold text-slate-800">Groceries &amp; Kirana</span>
                      <span className="font-extrabold tabular-nums text-slate-900">₹1,240</span>
                    </li>
                    <li className="rounded-2xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 flex items-center justify-between">
                      <span className="font-semibold text-slate-800">Metro &amp; Auto Commute</span>
                      <span className="font-extrabold tabular-nums text-slate-900">₹380</span>
                    </li>
                    <li className="rounded-2xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 flex items-center justify-between">
                      <span className="font-semibold text-slate-800">Coorg Homestay Share</span>
                      <span className="font-extrabold tabular-nums text-brand-700">₹3,200</span>
                    </li>
                  </ul>
                </div>
              )}

              <Link
                to="/tools/bill-splitter"
                className="w-full rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-brand-900 text-xs font-extrabold py-2.5 px-4 flex items-center justify-center gap-1.5 transition"
              >
                Open Full Bill Splitter Calculator
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 space-y-10">
        <div className="max-w-2xl space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Everything you need, nothing trying to sell you a loan
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            Built for daily clarity—whether you are tracking morning coffee or settling a 6-person
            weekend trip.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <article
                key={feat.title}
                className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3 shadow-xs"
              >
                <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-brand-700 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-extrabold text-slate-900">{feat.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{feat.description}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3-Step How It Works */}
      <section className="bg-white border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 space-y-10">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              How Splitbux works in 3 simple steps
            </h2>
            <p className="text-base text-slate-600">
              Start in seconds without forcing your friends through a long sign-up flow.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {steps.map((item) => (
              <div
                key={item.step}
                className="rounded-3xl bg-slate-50 border border-slate-200 p-6 space-y-3"
              >
                <span className="inline-flex items-center justify-center rounded-xl bg-brand-900 text-emerald-200 font-mono text-xs font-extrabold px-2.5 py-1">
                  STEP {item.step}
                </span>
                <h3 className="text-lg font-extrabold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Visual App Preview Section with explicit dimensions & WebP */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 grid gap-8 lg:grid-cols-12 items-center">
        <div className="lg:col-span-6 space-y-4">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Personal spends + group shares in one honest monthly view
          </h2>
          <p className="text-base text-slate-600 leading-relaxed">
            Most trackers count the full ₹4,000 dinner you paid for friends as your personal
            expense. Splitbux separates your actual share from what friends owe you, giving you an
            accurate monthly budget number.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/app"
              className="inline-flex items-center gap-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-bold px-5 py-3 transition"
            >
              Launch Splitbux
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/blog"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-bold px-5 py-3 transition"
            >
              Read Expense Guides
            </Link>
          </div>
        </div>
        <div className="lg:col-span-6">
          <img
            src="/screenshots/desktop-home.webp"
            alt="Splitbux desktop view showing monthly spend summary and simplified group settlements"
            width={1280}
            height={720}
            loading="lazy"
            className="w-full h-auto rounded-3xl border border-slate-200 shadow-lg"
          />
        </div>
      </section>

      {/* 6 Visible FAQs */}
      <section className="bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 space-y-8">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              Frequently Asked Questions
            </h2>
            <p className="text-base text-slate-600">
              Straight answers on privacy, WhatsApp group invites, and how Splitbux handles your data.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {LANDING_FAQS.map((faq) => (
              <article
                key={faq.question}
                className="rounded-3xl bg-slate-50 border border-slate-200 p-6 space-y-2"
              >
                <h3 className="text-base font-extrabold text-slate-900">{faq.question}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{faq.answer}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
