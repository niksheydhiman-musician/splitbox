import React from 'react';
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
  Download,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { InAppBrowserBanner, usePwaInstall } from '../contexts/PwaInstallContext';

interface LayoutProps {
  children: React.ReactNode;
  onQuickAdd: () => void;
}

export function Layout({ children, onQuickAdd }: LayoutProps) {
  const { profile, user, isAnonymous } = useAuth();
  const { env, iosBannerDismissed, dismissIosBanner, promptInstall, isInstalled } = usePwaInstall();
  const location = useLocation();

  const displayName =
    profile?.display_name ??
    (typeof user?.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name
      : typeof user?.user_metadata?.display_name === 'string'
        ? user.user_metadata.display_name
        : 'Guest');

  const navItems = [
    { to: '/app', label: 'Home', icon: Home },
    { to: '/app/personal', label: 'Personal', icon: Wallet },
    { to: '/app/groups', label: 'Groups', icon: Users },
    { to: '/app/profile', label: 'Account', icon: UserCircle2 },
  ];

  const isHomeOrList = !location.pathname.startsWith('/join/');

  return (
    <div className="min-h-[100dvh] bg-slate-50 text-slate-900 flex flex-col">
      <a
        href="#app-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-brand-900 focus:text-white focus:px-4 focus:py-2.5 focus:text-sm focus:font-bold focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* In-app browser (Instagram / Facebook / WhatsApp) top dismissible banner */}
      <InAppBrowserBanner />

      {/* Subtle iOS Safari non-standalone 2-step install prompt */}
      {env.isIosSafariNonStandalone && !iosBannerDismissed && (
        <div className="bg-brand-900 text-white px-3.5 py-2.5 z-40">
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
              onClick={dismissIosBanner}
              className="p-1 -mr-1 rounded-lg hover:bg-emerald-800 text-emerald-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* App Header */}
      <header className="sticky top-0 z-30 bg-slate-50/90 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between gap-2">
          <NavLink to="/app" className="flex items-center gap-2.5">
            <img
              src="/icon.svg"
              alt="Splitbux logo"
              width={32}
              height={32}
              className="w-8 h-8 rounded-xl shadow-xs"
            />
            <span className="font-extrabold text-lg tracking-tight text-slate-900">Splitbux</span>
          </NavLink>

          <div className="flex items-center gap-2">
            {!isInstalled && (
              <button
                type="button"
                onClick={() => void promptInstall()}
                aria-label="Install Splitbux App"
                className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 px-2.5 py-1 text-xs font-bold text-brand-900 transition"
              >
                <Download className="w-3.5 h-3.5 text-brand-700" />
                <span className="hidden xs:inline">Install</span>
              </button>
            )}

            <NavLink
              to="/app/profile"
              className="flex items-center gap-2 rounded-full bg-white border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 shadow-sm hover:border-emerald-300 transition"
            >
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={displayName}
                  width={16}
                  height={16}
                  referrerPolicy="no-referrer"
                  className="w-4 h-4 rounded-full object-cover"
                />
              ) : (
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
              )}
              <span className="max-w-[110px] truncate">{displayName}</span>
              {isAnonymous && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                  Guest
                </span>
              )}
            </NavLink>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="app-main-content" className="flex-1 w-full max-w-lg mx-auto px-4 pt-4 pb-28">
        {children}
      </main>

      {/* Floating + Action Button for 3-second quick-add */}
      {isHomeOrList && (
        <button
          type="button"
          onClick={onQuickAdd}
          aria-label="Quick add expense"
          className="fixed bottom-20 right-4 sm:right-[max(1rem,calc(50%-15rem))] z-40 w-14 h-14 rounded-2xl bg-brand-700 hover:bg-brand-800 active:scale-95 text-white shadow-xl shadow-emerald-900/25 flex items-center justify-center transition"
        >
          <Plus className="w-7 h-7 stroke-[2.5]" />
        </button>
      )}

      {/* Bottom Tab Navigation */}
      <nav
        aria-label="App navigation"
        className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
      >
        <div className="max-w-lg mx-auto grid grid-cols-4 h-16">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/app'}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition ${
                  isActive ? 'text-brand-700' : 'text-slate-600 hover:text-slate-900'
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
