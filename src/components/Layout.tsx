import React, { useMemo, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  Wallet,
  Users,
  UserCircle2,
  Plus,
  X,
  Share,
  PlusSquare,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { detectBrowserEnvironment } from '../lib/browserDetect';

interface LayoutProps {
  children: React.ReactNode;
  onQuickAdd: () => void;
}

export function Layout({ children, onQuickAdd }: LayoutProps) {
  const { profile, user, isAnonymous } = useAuth();
  const location = useLocation();
  const env = useMemo(() => detectBrowserEnvironment(), []);
  const [inAppDismissed, setInAppDismissed] = useState(false);
  const [iosDismissed, setIosDismissed] = useState(false);

  const displayName =
    profile?.display_name ??
    (typeof user?.user_metadata?.display_name === 'string'
      ? user.user_metadata.display_name
      : 'Guest');

  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/personal', label: 'Personal', icon: Wallet },
    { to: '/groups', label: 'Groups', icon: Users },
    { to: '/profile', label: 'Account', icon: UserCircle2 },
  ];

  const isHomeOrList = !location.pathname.startsWith('/join/');

  return (
    <div className="min-h-[100dvh] bg-slate-50 text-slate-900 flex flex-col">
      {/* In-app browser (Instagram / Facebook / WhatsApp) top dismissible banner */}
      {env.isInAppBrowser && !inAppDismissed && (
        <div className="bg-amber-50 border-b border-amber-200 px-3.5 py-2.5 text-amber-950 z-40 pt-safe">
          <div className="max-w-lg mx-auto flex items-start gap-2.5">
            <ExternalLink className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <p className="text-xs font-medium leading-snug flex-1">
              Open in Chrome or Safari (••• menu) to install Splitbux on your home screen.
            </p>
            <button
              type="button"
              aria-label="Dismiss browser notice"
              onClick={() => setInAppDismissed(true)}
              className="p-1 -mr-1 rounded-lg hover:bg-amber-100 text-amber-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Subtle iOS Safari non-standalone 2-step install prompt */}
      {env.isIosSafariNonStandalone && !iosDismissed && (
        <div className="bg-emerald-900 text-white px-3.5 py-2.5 z-40">
          <div className="max-w-lg mx-auto flex items-center gap-2.5">
            <div className="flex-1 text-xs leading-snug">
              <span className="font-semibold">Install Splitbux:</span>{' '}
              <span className="inline-flex items-center gap-1 text-emerald-100">
                1. Tap <Share className="w-3.5 h-3.5 inline" /> Share
              </span>{' '}
              <span className="inline-flex items-center gap-1 text-emerald-100">
                → 2. <PlusSquare className="w-3.5 h-3.5 inline" /> Add to Home Screen
              </span>
            </div>
            <button
              type="button"
              aria-label="Dismiss iOS install prompt"
              onClick={() => setIosDismissed(true)}
              className="p-1 -mr-1 rounded-lg hover:bg-emerald-800 text-emerald-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* App Header */}
      <header className="sticky top-0 z-30 bg-slate-50/90 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
          <NavLink to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-900 flex items-center justify-center text-white font-extrabold text-base shadow-sm">
              ₹
            </div>
            <span className="font-extrabold text-lg tracking-tight text-slate-900">Splitbux</span>
          </NavLink>

          <NavLink
            to="/profile"
            className="flex items-center gap-2 rounded-full bg-white border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm hover:border-emerald-300 transition"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="max-w-[110px] truncate">{displayName}</span>
            {isAnonymous && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                Guest
              </span>
            )}
          </NavLink>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-lg mx-auto px-4 pt-4 pb-28">{children}</main>

      {/* Floating + Action Button for 3-second quick-add */}
      {isHomeOrList && (
        <button
          type="button"
          onClick={onQuickAdd}
          aria-label="Quick add expense"
          className="fixed bottom-20 right-4 sm:right-[max(1rem,calc(50%-15rem))] z-40 w-14 h-14 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white shadow-xl shadow-emerald-600/35 flex items-center justify-center transition"
        >
          <Plus className="w-7 h-7 stroke-[2.5]" />
        </button>
      )}

      {/* Bottom Tab Navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe">
        <div className="max-w-lg mx-auto grid grid-cols-4 h-16">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition ${
                  isActive ? 'text-emerald-700' : 'text-slate-400 hover:text-slate-700'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`} />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
