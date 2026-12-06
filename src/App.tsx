import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { LandingPage } from './pages/LandingPage';
import { BlogIndexPage } from './pages/BlogIndexPage';
import { BlogPostPage } from './pages/BlogPostPage';
import { BillSplitterPage } from './pages/BillSplitterPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { NotFoundPage } from './pages/NotFoundPage';

const LazyAppShell = lazy(() => import('./pages/AppShell'));
const LazyJoinShell = lazy(() =>
  import('./pages/AppShell').then((mod) => ({ default: mod.JoinGroupShell })),
);

export function AppLoadingShell({ label = 'Loading Splitbux…' }: { label?: string }) {
  return (
    <main className="min-h-[100dvh] flex flex-col items-center justify-center bg-slate-50 gap-3 text-slate-600 px-4 text-center">
      <Loader2 className="w-7 h-7 animate-spin text-brand-700" aria-hidden="true" />
      <h1 className="text-lg font-extrabold text-slate-900">Splitbux</h1>
      <p className="text-sm font-medium">{label}</p>
    </main>
  );
}

export default function App({ isServer = false }: { isServer?: boolean }) {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/blog" element={<BlogIndexPage />} />
      <Route path="/blog/page/:page" element={<BlogIndexPage />} />
      <Route path="/blog/:slug" element={<BlogPostPage />} />
      <Route path="/tools/bill-splitter" element={<BillSplitterPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />

      <Route
        path="/app/*"
        element={
          isServer ? (
            <AppLoadingShell />
          ) : (
            <Suspense fallback={<AppLoadingShell />}>
              <LazyAppShell />
            </Suspense>
          )
        }
      />
      <Route
        path="/join/:inviteCode"
        element={
          isServer ? (
            <AppLoadingShell label="Checking group invite…" />
          ) : (
            <Suspense fallback={<AppLoadingShell label="Checking group invite…" />}>
              <LazyJoinShell />
            </Suspense>
          )
        }
      />
      <Route
        path="/join"
        element={<AppLoadingShell label="Open a Splitbux group invite link to join." />}
      />

      <Route path="/404" element={<NotFoundPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
