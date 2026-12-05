import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from './contexts/AuthContext';
import { AuthScreen } from './components/AuthScreen';
import { Layout } from './components/Layout';
import { QuickAddModal } from './components/QuickAddModal';
import { HomePage } from './pages/HomePage';
import { PersonalPage } from './pages/PersonalPage';
import { GroupsPage } from './pages/GroupsPage';
import { GroupDetailPage } from './pages/GroupDetailPage';
import { JoinGroupPage } from './pages/JoinGroupPage';
import { ProfilePage } from './pages/ProfilePage';
import type { PersonalExpense } from './types/database';

function AuthenticatedShell() {
  const { user, loading } = useAuth();
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<PersonalExpense | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  if (loading) {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-slate-50 gap-3 text-slate-500">
        <Loader2 className="w-7 h-7 animate-spin text-emerald-600" />
        <p className="text-sm font-medium">Loading Splitbux…</p>
      </div>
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
        <Route path="*" element={<Navigate to="/" replace />} />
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

export default function App() {
  return (
    <Routes>
      <Route path="/join/:inviteCode" element={<JoinGroupPage />} />
      <Route path="/*" element={<AuthenticatedShell />} />
    </Routes>
  );
}
