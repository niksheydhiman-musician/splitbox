import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Users, Plus, KeyRound, ChevronRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { CreateGroupModal } from '../components/CreateGroupModal';
import { ShareInviteButton } from '../components/ShareInviteButton';
import type { Group } from '../types/database';

interface GroupCardItem extends Group {
  memberCount: number;
}

export function GroupsPage({ refreshKey }: { refreshKey: number }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [groups, setGroups] = useState<GroupCardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);

  const [joinCode, setJoinCode] = useState('');
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  const loadGroups = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data: memberships, error } = await supabase
        .from('group_members')
        .select('group_id, groups(*)')
        .eq('user_id', user.id);

      if (error || !memberships) {
        setGroups([]);
        return;
      }

      const rawGroups = memberships
        .map((m) => (m as unknown as { groups: Group | null }).groups)
        .filter((g): g is Group => Boolean(g));

      if (rawGroups.length === 0) {
        setGroups([]);
        return;
      }

      const groupIds = rawGroups.map((g) => g.id);
      const { data: allMembers } = await supabase
        .from('group_members')
        .select('group_id, user_id')
        .in('group_id', groupIds);

      const countMap = new Map<string, number>();
      for (const row of allMembers ?? []) {
        countMap.set(row.group_id, (countMap.get(row.group_id) ?? 0) + 1);
      }

      const enriched: GroupCardItem[] = rawGroups
        .map((g) => ({
          ...g,
          memberCount: countMap.get(g.id) ?? 1,
        }))
        .sort((a, b) => b.created_at.localeCompare(a.created_at));

      setGroups(enriched);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadGroups();
  }, [loadGroups, refreshKey]);

  const handleJoinByCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = joinCode.trim();
    if (!cleaned) return;

    setJoining(true);
    setJoinError(null);
    try {
      const { data: groupId, error } = await supabase.rpc('join_group_by_invite', {
        code: cleaned,
      });
      if (error || !groupId) {
        throw new Error(error?.message ?? 'Invalid invite code.');
      }
      setJoinCode('');
      navigate(`/groups/${groupId}`);
    } catch (err) {
      setJoinError(err instanceof Error ? err.message : 'Could not join group.');
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Groups &amp; Trips</h1>
          <p className="text-xs text-slate-500">Split bills live &amp; simplify debts</p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2.5 shadow-sm transition"
        >
          <Plus className="w-4 h-4" />
          New Group
        </button>
      </div>

      {/* Join via Invite Code */}
      <form
        onSubmit={handleJoinByCode}
        className="bg-white rounded-3xl border border-slate-100 shadow-xs p-3.5 space-y-2"
      >
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              maxLength={12}
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              placeholder="Enter 8-char invite code"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm font-mono font-semibold text-slate-900 focus:bg-white focus:border-emerald-500 outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={joining || !joinCode.trim()}
            className="rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-bold px-4 py-2.5 transition shrink-0"
          >
            {joining ? 'Joining…' : 'Join'}
          </button>
        </div>
        {joinError && <p className="text-xs font-medium text-rose-600 px-1">{joinError}</p>}
      </form>

      {/* Group List */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-slate-100 p-6 text-center text-sm text-slate-400">
          Loading groups…
        </div>
      ) : groups.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800">No groups or trips yet</p>
            <p className="text-xs text-slate-500 mt-1">
              Create a group for your trip, flatmates, or dinner and share the invite link on WhatsApp.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-emerald-600 text-white text-xs font-bold px-4 py-2.5"
          >
            <Plus className="w-4 h-4" />
            Create Your First Group
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {groups.map((group) => (
            <div
              key={group.id}
              className="bg-white rounded-3xl border border-slate-100 shadow-xs p-4 space-y-3"
            >
              <Link
                to={`/groups/${group.id}`}
                className="flex items-center justify-between gap-3 group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-extrabold text-base shrink-0">
                    {group.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-slate-900 truncate group-hover:text-emerald-700 transition">
                      {group.name}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {group.memberCount} member{group.memberCount === 1 ? '' : 's'} • Code:{' '}
                      <span className="font-mono font-semibold text-slate-700">
                        {group.invite_code}
                      </span>
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-emerald-600 shrink-0" />
              </Link>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-slate-400">Invite friends</span>
                <ShareInviteButton
                  inviteCode={group.invite_code}
                  groupName={group.name}
                  compact
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <CreateGroupModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => void loadGroups()}
        onOpenGroup={(id) => navigate(`/groups/${id}`)}
      />
    </div>
  );
}
