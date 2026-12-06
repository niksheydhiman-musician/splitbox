import React, { useState } from 'react';
import { Mail, Sparkles, UserCheck, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { GoogleIcon } from './GoogleIcon';

interface AuthScreenProps {
  title?: string;
  subtitle?: string;
  emailRedirectTo?: string;
  onSuccess?: () => Promise<void> | void;
}

export function AuthScreen({
  title = 'Splitbux',
  subtitle = 'Track personal spends & split group bills effortlessly — zero ads, zero clutter.',
  emailRedirectTo,
  onSuccess,
}: AuthScreenProps) {
  const { signInWithGoogle, signInAsGuest, sendEmailOtp, verifyEmailOtp } = useAuth();
  const [mode, setMode] = useState<'guest' | 'email'>('guest');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in with Google.');
      setGoogleLoading(false);
    }
  };

  const handleGuestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await signInAsGuest(displayName);
      if (onSuccess) await onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start guest session.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await sendEmailOtp(email, emailRedirectTo);
      setOtpSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send magic link.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await verifyEmailOtp(email, otpCode);
      if (onSuccess) await onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid code. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-gradient-to-b from-emerald-50 via-slate-50 to-white flex flex-col justify-center px-5 py-10">
      <div className="w-full max-w-md mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-600 to-emerald-900 flex items-center justify-center shadow-lg shadow-emerald-600/20 text-white font-extrabold text-2xl">
            ₹
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{title}</h1>
            <p className="text-xs font-medium text-emerald-700">splitbux.com • Zero Ads</p>
          </div>
        </div>

        <p className="text-slate-600 text-sm mb-6 leading-relaxed">{subtitle}</p>

        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/70 border border-slate-100 p-5">
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={submitting || googleLoading}
            className="w-full rounded-2xl bg-white hover:bg-slate-50 active:scale-[0.99] disabled:opacity-50 border border-slate-200 hover:border-slate-300 text-slate-800 font-semibold py-3.5 px-4 flex items-center justify-center gap-3 shadow-sm transition"
          >
            <GoogleIcon />
            <span>{googleLoading ? 'Connecting to Google…' : 'Continue with Google'}</span>
          </button>

          <div className="relative my-5 flex items-center">
            <div className="flex-grow border-t border-slate-200" />
            <span className="mx-3 shrink-0 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              or
            </span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-2xl mb-5">
            <button
              type="button"
              onClick={() => {
                setMode('guest');
                setError(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-2.5 text-sm font-semibold rounded-xl transition ${
                mode === 'guest'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Sparkles className="w-4 h-4 text-emerald-600" />
              Instant Guest
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('email');
                setError(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-2.5 text-sm font-semibold rounded-xl transition ${
                mode === 'email'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Mail className="w-4 h-4 text-emerald-600" />
              Email Link / OTP
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          {mode === 'guest' ? (
            <form onSubmit={handleGuestSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Your Display Name
                </label>
                <input
                  type="text"
                  required
                  maxLength={40}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Aarav, Priya, Rohan"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-base font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || googleLoading || !displayName.trim()}
                className="w-full rounded-2xl bg-brand-700 hover:bg-brand-800 active:scale-[0.99] disabled:opacity-50 text-white font-semibold py-3.5 px-4 flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/20 transition"
              >
                <UserCheck className="w-4 h-4" />
                {submitting ? 'Starting…' : 'Start Instantly'}
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-[11px] text-slate-500 text-center leading-relaxed">
                No password needed. You can link your email anytime later without losing your expenses or groups.
              </p>
            </form>
          ) : !otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-base font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || googleLoading || !email.trim()}
                className="w-full rounded-2xl bg-brand-700 hover:bg-brand-800 active:scale-[0.99] disabled:opacity-50 text-white font-semibold py-3.5 px-4 flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/20 transition"
              >
                <Mail className="w-4 h-4" />
                {submitting ? 'Sending…' : 'Send Magic Link & OTP'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs text-emerald-900">
                  We sent a magic link &amp; 6-digit code to <span className="font-semibold">{email}</span>. Click the link or enter the code below.
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                  6-Digit OTP Code
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="123456"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-center tracking-[0.3em] text-lg font-bold text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none transition"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || googleLoading || otpCode.trim().length < 6}
                className="w-full rounded-2xl bg-brand-700 hover:bg-brand-800 disabled:opacity-50 text-white font-semibold py-3.5 px-4 transition"
              >
                {submitting ? 'Verifying…' : 'Verify & Continue'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setOtpSent(false);
                  setOtpCode('');
                }}
                className="w-full text-xs font-semibold text-slate-500 hover:text-slate-800 py-1"
              >
                Use a different email
              </button>
            </form>
          )}
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Private by default • Row-level security enabled</span>
        </div>
      </div>
    </div>
  );
}
