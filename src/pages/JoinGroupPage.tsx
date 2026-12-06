import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Users, Loader2, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { AuthScreen } from '../components/AuthScreen';

export function JoinGroupPage() {
  const { inviteCode } = useParams<{ inviteCode: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [joining, setJoining] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const joinViaRpc = useCallback(async () => {
    if (!inviteCode) {
      setError('Missing invite code.');
      return;
    }

    setJoining(true);
    setError(null);
    try {
      const { data: groupId, error: rpcError } = await supabase.rpc('join_group_by_invite', {
        code: inviteCode.trim(),
      });

      if (rpcError || !groupId) {
        throw new Error(rpcError?.message ?? 'Invalid or expired invite link.');
      }

      navigate(`/app/groups/${groupId}`, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to join group.');
      setJoining(false);
    }
  }, [inviteCode, navigate]);

  useEffect(() => {
    if (!authLoading && user && inviteCode && !joining && !error) {
      void joinViaRpc();
    }
  }, [authLoading, user, inviteCode, joining, error, joinViaRpc]);

  if (authLoading) {
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-slate-50 gap-3 text-slate-500">
        <Loader2 className="w-7 h-7 animate-spin text-emerald-600" />
        <p className="text-sm font-medium">Checking invite…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthScreen
        title="Join Group on Splitbux"
        subtitle={`You've been invited to split bills together (Code: ${inviteCode ?? ''}). Enter your display name to jump right in — or sign in with email.`}
        emailRedirectTo={window.location.href}
        onSuccess={joinViaRpc}
      />
    );
  }

  return (
    <div className="min-h-[100dvh] flex items-center justify-center bg-slate-50 px-5">
      <div className="w-full max-w-sm bg-white rounded-3xl border border-slate-100 shadow-lg p-6 text-center space-y-4">
        {error ? (
          <>
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">Couldn&apos;t Join Group</h1>
              <p className="text-xs text-slate-500 mt-1">{error}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => void joinViaRpc()}
                className="flex-1 rounded-2xl bg-emerald-600 text-white text-xs font-bold py-3"
              >
                Try Again
              </button>
              <Link
                to="/app/groups"
                className="flex-1 rounded-2xl bg-slate-100 text-slate-700 text-xs font-bold py-3"
              >
                My Groups
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <Users className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">Joining Group…</h1>
              <p className="text-xs text-slate-500 mt-1">
                Applying invite code <span className="font-mono font-bold">{inviteCode}</span>
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
