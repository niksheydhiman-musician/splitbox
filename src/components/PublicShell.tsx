import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Download, Menu, X, ArrowRight, Rss } from 'lucide-react';
import { InAppBrowserBanner, usePwaInstall } from '../contexts/PwaInstallContext';

interface PublicShellProps {
  children: React.ReactNode;
}

export function PublicShell({ children }: PublicShellProps) {
  const { promptInstall, isInstalled } = usePwaInstall();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { to: '/tools/bill-splitter', label: 'Bill Splitter' },
    { to: '/blog', label: 'Blog' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-slate-50 text-slate-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-brand-900 focus:text-white focus:px-4 focus:py-2.5 focus:text-sm focus:font-bold focus:shadow-lg"
      >
        Skip to main content
      </a>

      <InAppBrowserBanner />

      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <img
              src="/icon.svg"
              alt="Splitbux logo"
              width={36}
              height={36}
              className="w-9 h-9 rounded-xl shadow-xs"
            />
            <span className="font-extrabold text-lg tracking-tight text-slate-900">Splitbux</span>
          </Link>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `text-sm font-semibold transition ${
                    isActive ? 'text-brand-700' : 'text-slate-700 hover:text-brand-700'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            {!isInstalled && (
              <button
                type="button"
                onClick={() => void promptInstall()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-sm font-semibold px-3.5 py-2 transition"
              >
                <Download className="w-4 h-4 text-brand-700" />
                Install App
              </button>
            )}
            <Link
              to="/app"
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-bold px-4 py-2 shadow-sm transition"
            >
              Launch Splitbux
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div
            id="mobile-nav-menu"
            className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3 py-2.5 text-sm font-semibold ${
                      isActive ? 'bg-emerald-50 text-brand-700' : 'text-slate-700 hover:bg-slate-50'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
              {!isInstalled && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    void promptInstall();
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-semibold px-3 py-2.5"
                >
                  <Download className="w-4 h-4 text-brand-700" />
                  Install App
                </button>
              )}
              <Link
                to="/app"
                onClick={() => setMobileMenuOpen(false)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-bold px-3 py-2.5 ${
                  isInstalled ? 'col-span-2' : ''
                }`}
              >
                Launch Splitbux
              </Link>
            </div>
          </div>
        )}
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <img
                src="/icon.svg"
                alt="Splitbux"
                width={32}
                height={32}
                className="w-8 h-8 rounded-xl"
              />
              <span className="font-extrabold text-lg text-white">Splitbux</span>
            </Link>
            <p className="text-sm text-slate-300 leading-relaxed">
              Track personal expenses in ₹ and split group bills cleanly. Zero ads, zero SMS
              reading, zero loan upsells.
            </p>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-300 mb-3">
              Product
            </h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/app" className="hover:text-white transition">
                  Launch Splitbux
                </Link>
              </li>
              <li>
                <Link to="/tools/bill-splitter" className="hover:text-white transition">
                  Free Bill Splitter
                </Link>
              </li>
              <li>
                <Link to="/blog" className="hover:text-white transition">
                  Expense Guides &amp; Blog
                </Link>
              </li>
              <li>
                <a href="/rss.xml" className="inline-flex items-center gap-1.5 hover:text-white transition">
                  <Rss className="w-3.5 h-3.5 text-emerald-400" />
                  RSS Feed
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-300 mb-3">
              Company
            </h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/about" className="hover:text-white transition">
                  About Splitbux
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition">
                  Contact &amp; Support
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-300 mb-3">
              Trust &amp; Legal
            </h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/privacy" className="hover:text-white transition">
                  Privacy Policy (DPDP)
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-white transition">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-300">
            <p>
              © {new Date().getFullYear()} Splitbux • Built by{' '}
              <Link to="/about" className="font-semibold text-white hover:underline">
                Nikshey Dhiman
              </Link>{' '}
              in Delhi, India.
            </p>
            <p>Cookieless analytics • Row-level security enabled</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
