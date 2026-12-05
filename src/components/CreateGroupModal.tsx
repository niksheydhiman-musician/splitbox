import React, { useState } from 'react';
import { X, Users, Sparkles, ArrowRight } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Group } from '../types/database';
import { ShareInviteButton } from './ShareInviteButton';

interface CreateGroupModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (group: Group) => void;
  onOpenGroup: (groupId: string) => void;
}

export function CreateGroupModal({
  open,
  onClose,
  onCreated,
  onOpenGroup,
}: CreateGroupModalProps) {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdGroup, setCreatedGroup] = useState<Group | null>(null);

  if (!open) return null;

  const handleClose = () => {
    setName('');
    setError(null);
    setCreatedGroup(null);
    onClose();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const trimmed = name.trim();
    if (!trimmed) return;

    setSubmitting(true);
    setError(null);

    try {
      const { data: group, error: createError } = await supabase
        .from('groups')
        .insert({
          name: trimmed,
          created_by: user.id,
        })
        .select('*')
        .single();

      if (createError || !group) {
        throw new Error(createError?.message ?? 'Failed to create group.');
      }

      // Ensure creator is registered as a member if not already inserted by DB trigger
      const { data: existingMember } = await supabase
        .from('group_members')
        .select('group_id')
        .eq('group_id', group.id)
        .eq('user_id', user.id)
        .maybeSingle();

      if (!existingMember) {
        await supabase.from('group_members').insert({
          group_id: group.id,
          user_id: user.id,
          role: 'admin',
        });
      }

      setCreatedGroup(group);
      onCreated(group);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create group.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:pb-6 shadow-2xl max-h-[92dvh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              {createdGroup ? 'Group Ready!' : 'Create Group or Trip'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {createdGroup ? (
          <div className="space-y-4">
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 mb-1">
                {createdGroup.name} • Invite Code
              </p>
              <p className="text-2xl font-extrabold tracking-[0.22em] text-emerald-950 font-mono">
                {createdGroup.invite_code}
              </p>
            </div>

            <ShareInviteButton
              inviteCode={createdGroup.invite_code}
              groupName={createdGroup.name}
            />

            <button
              type="button"
              onClick={() => {
                const id = createdGroup.id;
                handleClose();
                onOpenGroup(id);
              }}
              className="w-full rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3 px-4 flex items-center justify-center gap-2 transition"
            >
              Open Group
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <form onSubmit={handleCreate} className="space-y-4">
            {error && (
              <div className="rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
                Group / Trip Name
              </label>
              <input
                type="text"
                autoFocus
                required
                maxLength={60}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Goa Trip, Flat 402, Office Lunch"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base font-medium text-slate-900 focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !name.trim()}
              className="w-full rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold py-3.5 px-4 flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition"
            >
              <Sparkles className="w-4 h-4" />
              {submitting ? 'Creating…' : 'Create & Get Invite Code'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
