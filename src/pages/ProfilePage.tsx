import React, { useEffect, useState } from 'react';
import { Mail, LogOut, CheckCircle2, ShieldAlert, User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getCurrencySymbol, normalizeCurrencyCode } from '../lib/currency';
import { CurrencySelector } from '../components/CurrencySelector';

export function ProfilePage() {
  const { user, profile, isAnonymous, updateProfile, linkEmailToGuest, signOut } = useAuth();

  const currencyCode = normalizeCurrencyCode(profile?.currency);
  const currencySymbol = getCurrencySymbol(currencyCode);

  const [displayName, setDisplayName] = useState('');
  const [monthlyBudget, setMonthlyBudget] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [updatingCurrency, setUpdatingCurrency] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [linkEmail, setLinkEmail] = useState('');
  const [linking, setLinking] = useState(false);
  const [linkMessage, setLinkMessage] = useState<string | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.display_name ?? '');
      setMonthlyBudget(profile.monthly_budget ? String(profile.monthly_budget) : '');
    }
  }, [profile]);

  const handleCurrencyChange = async (nextCurrencyCode: string) => {
    setProfileError(null);
    setUpdatingCurrency(true);
    try {
      await updateProfile({ currency: nextCurrencyCode });
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Unable to update currency.');
    } finally {
      setUpdatingCurrency(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSaved(false);
    setProfileError(null);
    try {
      const parsedBudget = Number.parseFloat(monthlyBudget);
      await updateProfile({
        display_name: displayName.trim() || 'Guest',
        monthly_budget:
          Number.isFinite(parsedBudget) && parsedBudget > 0
            ? Math.round(parsedBudget * 100) / 100
            : null,
      });
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2500);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Unable to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLinkEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setLinking(true);
    setLinkError(null);
    setLinkMessage(null);
    try {
      await linkEmailToGuest(linkEmail);
      setLinkMessage(
        'Confirmation email sent! Verify it to permanently lock in your account and keep all your group history.',
      );
      setLinkEmail('');
    } catch (err) {
      setLinkError(err instanceof Error ? err.message : 'Could not link email.');
    } finally {
      setLinking(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900">Account &amp; Preferences</h1>
        <p className="text-xs text-slate-500">Zero ads, zero loan upsells</p>
      </div>

      {/* Anonymous Guest -> Email Linking Card */}
      {isAnonymous && (
        <div className="rounded-3xl bg-amber-50 border border-amber-200 p-4 space-y-3">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-bold text-amber-950">
                Guest Session — Link Your Email
              </h2>
              <p className="text-xs text-amber-900/80 mt-0.5 leading-relaxed">
                Link an email anytime so you never lose your personal expenses or group history if you clear browser data or switch phones.
              </p>
            </div>
          </div>

          {linkMessage && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-medium text-emerald-800">
              {linkMessage}
            </div>
          )}
          {linkError && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700">
              {linkError}
            </div>
          )}

          <form onSubmit={handleLinkEmail} className="flex gap-2">
            <input
              type="email"
              required
              value={linkEmail}
              onChange={(e) => setLinkEmail(e.target.value)}
              placeholder="you@example.com"
              className="flex-1 rounded-2xl border border-amber-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 outline-none"
            />
            <button
              type="submit"
              disabled={linking || !linkEmail.trim()}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-bold px-4 py-2.5 shrink-0"
            >
              <Mail className="w-3.5 h-3.5" />
              {linking ? 'Linking…' : 'Link Email'}
            </button>
          </form>
        </div>
      )}

      {/* Profile Form & Symbol-Only Currency Selector */}
      <form
        onSubmit={handleSaveProfile}
        className="bg-white rounded-3xl border border-slate-100 shadow-xs p-4 space-y-4"
      >
        <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
          <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <User className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900 truncate">
              {profile?.display_name ?? 'Guest'}
            </p>
            <p className="text-xs text-slate-500 truncate">
              {user?.email ?? profile?.email ?? 'Anonymous guest account'}
            </p>
          </div>
        </div>

        {profileError && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700">
            {profileError}
          </div>
        )}
        {profileSaved && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-medium text-emerald-800 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            Preferences saved!
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Currency
          </label>
          <CurrencySelector
            value={currencyCode}
            onChange={(code) => void handleCurrencyChange(code)}
            disabled={updatingCurrency}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            Display Name
          </label>
          <input
            type="text"
            required
            maxLength={40}
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:bg-white focus:border-emerald-500 outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            Monthly Budget Cap ({currencySymbol})
          </label>
          <input
            type="number"
            min="0"
            step="100"
            value={monthlyBudget}
            onChange={(e) => setMonthlyBudget(e.target.value)}
            placeholder="e.g. 25000"
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 tabular-nums focus:bg-white focus:border-emerald-500 outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={savingProfile}
          className="w-full rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-bold py-3 transition"
        >
          {savingProfile ? 'Saving…' : 'Save Changes'}
        </button>
      </form>

      {/* Sign Out */}
      <button
        type="button"
        onClick={() => void signOut()}
        className="w-full rounded-2xl bg-white border border-slate-200 hover:border-rose-300 hover:text-rose-700 text-slate-700 text-sm font-bold py-3 flex items-center justify-center gap-2 transition"
      >
        <LogOut className="w-4 h-4" />
        Sign Out
      </button>
    </div>
  );
}
