import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { AuthScreen } from '../components/AuthScreen';
import { Layout } from '../components/Layout';
import { QuickAddModal } from '../components/QuickAddModal';
import { HomePage } from './HomePage';
import { PersonalPage } from './PersonalPage';
import { GroupsPage } from './GroupsPage';
import { GroupDetailPage } from './GroupDetailPage';
import { JoinGroupPage } from './JoinGroupPage';
import { ProfilePage } from './ProfilePage';
import type { PersonalExpense } from '../types/database';

function AuthenticatedDashboard() {
  const { user, loading } = useAuth();
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<PersonalExpense | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  if (loading) {
    return (
      <main className="min-h-[100dvh] flex flex-col items-center justify-center bg-slate-50 gap-3 text-slate-600 px-4">
        <Loader2 className="w-7 h-7 animate-spin text-brand-700" />
        <h1 className="text-lg font-extrabold text-slate-900">Splitbux</h1>
        <p className="text-sm font-medium">Loading Splitbux…</p>
      </main>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  const openQuickAdd = () => {
    setEditingExpense(null);
    setQuickAddOpen(true);
  };

  const openEditExpense = (expense: PersonalExpense) => {
    setEditingExpense(expense);
    setQuickAddOpen(true);
  };

  return (
    <Layout onQuickAdd={openQuickAdd}>
      <Routes>
        <Route
          path="/"
          element={<HomePage refreshKey={refreshKey} onQuickAdd={openQuickAdd} />}
        />
        <Route
          path="/personal"
          element={
            <PersonalPage refreshKey={refreshKey} onEditExpense={openEditExpense} />
          }
        />
        <Route path="/groups" element={<GroupsPage refreshKey={refreshKey} />} />
        <Route
          path="/groups/:groupId"
          element={<GroupDetailPage refreshKey={refreshKey} />}
        />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="*" element={<Navigate to="/app" replace />} />
      </Routes>

      <QuickAddModal
        open={quickAddOpen}
        editingExpense={editingExpense}
        onClose={() => {
          setQuickAddOpen(false);
          setEditingExpense(null);
        }}
        onSaved={() => setRefreshKey((k) => k + 1)}
      />
    </Layout>
  );
}

export default function AppShell() {
  return (
    <AuthProvider>
      <AuthenticatedDashboard />
    </AuthProvider>
  );
}

export function JoinGroupShell() {
  return (
    <AuthProvider>
      <JoinGroupPage />
    </AuthProvider>
  );
}
