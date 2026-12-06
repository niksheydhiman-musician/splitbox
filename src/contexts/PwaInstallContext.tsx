import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ExternalLink, PlusSquare, Share, Smartphone, X, CheckCircle2 } from 'lucide-react';
import { detectBrowserEnvironment, type BrowserEnvironment } from '../lib/browserDetect';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

let capturedDeferredPrompt: BeforeInstallPromptEvent | null = null;
const promptListeners = new Set<(available: boolean) => void>();

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    capturedDeferredPrompt = event as BeforeInstallPromptEvent;
    promptListeners.forEach((cb) => cb(true));
  });

  window.addEventListener('appinstalled', () => {
    capturedDeferredPrompt = null;
    promptListeners.forEach((cb) => cb(false));
  });
}

interface PwaInstallContextValue {
  env: BrowserEnvironment;
  canPromptInstall: boolean;
  isInstalled: boolean;
  installGuideOpen: boolean;
  inAppBannerDismissed: boolean;
  iosBannerDismissed: boolean;
  dismissInAppBanner: () => void;
  dismissIosBanner: () => void;
  openInstallGuide: () => void;
  closeInstallGuide: () => void;
  promptInstall: () => Promise<void>;
}

const PwaInstallContext = createContext<PwaInstallContextValue | undefined>(undefined);

const DEFAULT_ENV: BrowserEnvironment = {
  isInAppBrowser: false,
  inAppSource: null,
  isIosSafariNonStandalone: false,
  isStandalone: false,
};

export function PwaInstallProvider({ children }: { children: React.ReactNode }) {
  const [env, setEnv] = useState<BrowserEnvironment>(DEFAULT_ENV);
  const [canPromptInstall, setCanPromptInstall] = useState<boolean>(
    Boolean(capturedDeferredPrompt),
  );
  const [isInstalled, setIsInstalled] = useState(false);
  const [installGuideOpen, setInstallGuideOpen] = useState(false);
  const [inAppBannerDismissed, setInAppBannerDismissed] = useState(false);
  const [iosBannerDismissed, setIosBannerDismissed] = useState(false);

  useEffect(() => {
    const detected = detectBrowserEnvironment();
    setEnv(detected);
    if (detected.isStandalone) {
      setIsInstalled(true);
    }

    const listener = (available: boolean) => {
      setCanPromptInstall(available);
      if (!available && detectBrowserEnvironment().isStandalone) {
        setIsInstalled(true);
      }
    };
    promptListeners.add(listener);

    const onInstalled = () => {
      setIsInstalled(true);
      setCanPromptInstall(false);
      setInstallGuideOpen(false);
    };
    window.addEventListener('appinstalled', onInstalled);

    return () => {
      promptListeners.delete(listener);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  useEffect(() => {
    if (!installGuideOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setInstallGuideOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [installGuideOpen]);

  const promptInstall = useCallback(async () => {
    if (capturedDeferredPrompt) {
      await capturedDeferredPrompt.prompt();
      const choice = await capturedDeferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        capturedDeferredPrompt = null;
        setCanPromptInstall(false);
        setIsInstalled(true);
      }
      return;
    }
    setInstallGuideOpen(true);
  }, []);

  return (
    <PwaInstallContext.Provider
      value={{
        env,
        canPromptInstall,
        isInstalled,
        installGuideOpen,
        inAppBannerDismissed,
        iosBannerDismissed,
        dismissInAppBanner: () => setInAppBannerDismissed(true),
        dismissIosBanner: () => setIosBannerDismissed(true),
        openInstallGuide: () => setInstallGuideOpen(true),
        closeInstallGuide: () => setInstallGuideOpen(false),
        promptInstall,
      }}
    >
      {children}
      {installGuideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
        >
          <div className="w-full max-w-md rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h2 id="install-guide-title" className="text-lg font-extrabold text-slate-900">
                    Install Splitbux App
                  </h2>
                  <p className="text-xs text-slate-600">
                    Add to your Home Screen for instant launch
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInstallGuideOpen(false)}
                aria-label="Close install instructions"
                className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isInstalled ? (
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-center gap-3 text-sm text-emerald-900 font-medium">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                <span>Splitbux is already installed on your device.</span>
              </div>
            ) : env.isInAppBrowser ? (
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-2 text-sm text-amber-950">
                <p className="font-bold">Open in Chrome or Safari first</p>
                <p className="text-xs leading-relaxed text-amber-900">
                  You&apos;re viewing Splitbux inside {env.inAppSource ?? 'an in-app browser'}. Tap the{' '}
                  <span className="font-bold">•••</span> menu and choose{' '}
                  <span className="font-bold">Open in Chrome / Safari</span>, then tap Install App.
                </p>
              </div>
            ) : env.isIosSafariNonStandalone ? (
              <ol className="space-y-3 text-sm text-slate-700">
                <li className="flex items-start gap-3 rounded-2xl bg-slate-50 border border-slate-200 p-3">
                  <span className="w-6 h-6 rounded-full bg-emerald-700 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span className="leading-snug">
                    Tap the{' '}
                    <span className="inline-flex items-center gap-1 font-bold text-slate-900">
                      <Share className="w-4 h-4 text-emerald-700" /> Share
                    </span>{' '}
                    button in Safari&apos;s toolbar.
                  </span>
                </li>
                <li className="flex items-start gap-3 rounded-2xl bg-slate-50 border border-slate-200 p-3">
                  <span className="w-6 h-6 rounded-full bg-emerald-700 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span className="leading-snug">
                    Scroll and tap{' '}
                    <span className="inline-flex items-center gap-1 font-bold text-slate-900">
                      <PlusSquare className="w-4 h-4 text-emerald-700" /> Add to Home Screen
                    </span>
                    , then tap <span className="font-bold text-slate-900">Add</span>.
                  </span>
                </li>
              </ol>
            ) : (
              <div className="space-y-2.5 text-sm text-slate-700">
                <p className="leading-relaxed">
                  To install Splitbux as an app on your phone or computer:
                </p>
                <ul className="list-disc pl-5 space-y-1.5 text-xs text-slate-600 leading-relaxed">
                  <li>
                    <strong>Android Chrome / Edge:</strong> Open the browser menu (⋮) and tap{' '}
                    <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                  </li>
                  <li>
                    <strong>iPhone / iPad Safari:</strong> Tap <strong>Share</strong> and choose{' '}
                    <strong>Add to Home Screen</strong>.
                  </li>
                  <li>
                    <strong>Desktop Chrome / Edge:</strong> Click the install icon in the address bar.
                  </li>
                </ul>
              </div>
            )}

            <button
              type="button"
              onClick={() => setInstallGuideOpen(false)}
              className="w-full rounded-2xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-bold py-3 transition"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </PwaInstallContext.Provider>
  );
}

export function usePwaInstall() {
  const ctx = useContext(PwaInstallContext);
  if (!ctx) {
    throw new Error('usePwaInstall must be used within PwaInstallProvider');
  }
  return ctx;
}

export function InAppBrowserBanner() {
  const { env, inAppBannerDismissed, dismissInAppBanner } = usePwaInstall();
  if (!env.isInAppBrowser || inAppBannerDismissed) return null;

  return (
    <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-amber-950 z-40 pt-safe">
      <div className="max-w-5xl mx-auto flex items-start gap-2.5">
        <ExternalLink className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
        <p className="text-xs font-medium leading-snug flex-1">
          Viewing in {env.inAppSource ?? 'in-app browser'}? Open in Chrome or Safari (••• menu) to
          install Splitbux on your home screen.
        </p>
        <button
          type="button"
          aria-label="Dismiss browser notice"
          onClick={dismissInAppBanner}
          className="p-1 -mr-1 rounded-lg hover:bg-amber-100 text-amber-800"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
