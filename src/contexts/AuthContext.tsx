import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { Profile } from '../types/database';

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  isAnonymous: boolean;
  refreshProfile: () => Promise<Profile | null>;
  signInWithGoogle: () => Promise<void>;
  signInAsGuest: (displayName: string) => Promise<User>;
  sendEmailOtp: (email: string, redirectTo?: string) => Promise<void>;
  verifyEmailOtp: (email: string, token: string) => Promise<User>;
  linkEmailToGuest: (email: string) => Promise<void>;
  updateProfile: (
    patch: Partial<Pick<Profile, 'display_name' | 'monthly_budget' | 'currency'>>,
  ) => Promise<Profile>;
  deleteAccountData: () => Promise<{ authUserDeleted: boolean }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function extractUserMetadata(authUser: User) {
  const meta = authUser.user_metadata ?? {};
  const fullName =
    typeof meta.full_name === 'string' && meta.full_name.trim()
      ? meta.full_name.trim()
      : typeof meta.name === 'string' && meta.name.trim()
        ? meta.name.trim()
        : typeof meta.display_name === 'string' && meta.display_name.trim()
          ? meta.display_name.trim()
          : null;

  const avatarUrl =
    typeof meta.avatar_url === 'string' && meta.avatar_url.trim()
      ? meta.avatar_url.trim()
      : typeof meta.picture === 'string' && meta.picture.trim()
        ? meta.picture.trim()
        : null;

  return { fullName, avatarUrl };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadOrCreateProfile = useCallback(
    async (authUser: User, options?: { isSignIn?: boolean }): Promise<Profile | null> => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .maybeSingle();

      if (error) {
        console.error('Failed to fetch profile:', error.message);
        return null;
      }

      const { fullName, avatarUrl } = extractUserMetadata(authUser);
      const emailPrefix = authUser.email ? authUser.email.split('@')[0] : null;

      if (data) {
        const shouldSyncName = Boolean(
          fullName &&
            (!data.display_name ||
              data.display_name === 'Guest' ||
              (options?.isSignIn && emailPrefix && data.display_name === emailPrefix)),
        );
        const shouldSyncAvatar = Boolean(avatarUrl && data.avatar_url !== avatarUrl);
        const shouldSyncEmail = Boolean(authUser.email && !data.email);

        if (shouldSyncName || shouldSyncAvatar || shouldSyncEmail) {
          const { data: updated, error: updateError } = await supabase
            .from('profiles')
            .update({
              display_name: shouldSyncName ? fullName : data.display_name,
              avatar_url: shouldSyncAvatar ? avatarUrl : data.avatar_url,
              email: data.email ?? authUser.email ?? null,
            })
            .eq('id', authUser.id)
            .select('*')
            .single();
          if (updateError) {
            console.error('Failed to sync profile metadata:', updateError.message);
          } else if (updated) {
            setProfile(updated);
            return updated;
          }
        }
        setProfile(data);
        return data;
      }

      const { data: inserted, error: insertError } = await supabase
        .from('profiles')
        .upsert({
          id: authUser.id,
          display_name: fullName ?? emailPrefix ?? 'Guest',
          email: authUser.email ?? null,
          avatar_url: avatarUrl,
          currency: 'INR',
        })
        .select('*')
        .single();

      if (insertError) {
        console.error('Failed to initialize profile:', insertError.message);
        return null;
      }

      setProfile(inserted);
      return inserted;
    },
    [],
  );

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(async ({ data: { session: initialSession } }) => {
      if (!active) return;
      setSession(initialSession);
      setUser(initialSession?.user ?? null);
      if (initialSession?.user) {
        await loadOrCreateProfile(initialSession.user);
      } else {
        setProfile(null);
      }
      if (active) setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        void loadOrCreateProfile(nextSession.user, {
          isSignIn: event === 'SIGNED_IN',
        });
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadOrCreateProfile]);

  const refreshProfile = useCallback(async () => {
    if (!user) return null;
    return loadOrCreateProfile(user);
  }, [user, loadOrCreateProfile]);

  const signInWithGoogle = useCallback(async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin + '/app/profile',
      },
    });
    if (error) {
      throw new Error(error.message);
    }
  }, []);

  const signInAsGuest = useCallback(
    async (displayName: string): Promise<User> => {
      const trimmed = displayName.trim();
      if (!trimmed) {
        throw new Error('Please enter a display name.');
      }
      const { data, error } = await supabase.auth.signInAnonymously({
        options: {
          data: { display_name: trimmed },
        },
      });
      if (error || !data.user) {
        throw new Error(error?.message ?? 'Could not sign in as guest.');
      }
      await loadOrCreateProfile(data.user);
      return data.user;
    },
    [loadOrCreateProfile],
  );

  const sendEmailOtp = useCallback(async (email: string, redirectTo?: string) => {
    const trimmed = email.trim();
    if (!trimmed) {
      throw new Error('Please enter your email address.');
    }
    const { error } = await supabase.auth.signInWithOtp({
      email: trimmed,
      options: {
        emailRedirectTo: redirectTo ?? window.location.href,
      },
    });
    if (error) {
      throw new Error(error.message);
    }
  }, []);

  const verifyEmailOtp = useCallback(
    async (email: string, token: string): Promise<User> => {
      const { data, error } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: token.trim(),
        type: 'email',
      });
      if (error || !data.user) {
        throw new Error(error?.message ?? 'Invalid or expired OTP code.');
      }
      await loadOrCreateProfile(data.user);
      return data.user;
    },
    [loadOrCreateProfile],
  );

  const linkEmailToGuest = useCallback(
    async (email: string) => {
      const trimmed = email.trim();
      if (!trimmed) {
        throw new Error('Please enter an email address to link.');
      }
      const { data, error } = await supabase.auth.updateUser({ email: trimmed });
      if (error) {
        throw new Error(error.message);
      }
      if (data.user) {
        setUser(data.user);
        await supabase
          .from('profiles')
          .update({ email: trimmed })
          .eq('id', data.user.id);
        await loadOrCreateProfile(data.user);
      }
    },
    [loadOrCreateProfile],
  );

  const updateProfile = useCallback(
    async (patch: Partial<Pick<Profile, 'display_name' | 'monthly_budget' | 'currency'>>) => {
      if (!user) throw new Error('You must be signed in.');
      const { data, error } = await supabase
        .from('profiles')
        .update(patch)
        .eq('id', user.id)
        .select('*')
        .single();

      if (error || !data) {
        throw new Error(error?.message ?? 'Failed to update profile.');
      }
      setProfile(data);
      return data;
    },
    [user],
  );

  const deleteAccountData = useCallback(async (): Promise<{ authUserDeleted: boolean }> => {
    if (!user) throw new Error('You must be signed in.');

    // Delete user-owned personal expenses and group memberships under RLS
    const { error: personalErr } = await supabase
      .from('personal_expenses')
      .delete()
      .eq('user_id', user.id);
    if (personalErr) {
      throw new Error(personalErr.message);
    }

    await supabase.from('group_members').delete().eq('user_id', user.id);

    // Try optional Postgres RPC (if deployed) that deletes auth.users cleanly
    let authUserDeleted = false;
    const { error: rpcError } = await supabase.rpc('delete_own_account' as never);
    if (!rpcError) {
      authUserDeleted = true;
    } else {
      // Remove profile row, or anonymize if shared group_expenses foreign keys remain
      const { error: profileDeleteErr } = await supabase
        .from('profiles')
        .delete()
        .eq('id', user.id);

      if (profileDeleteErr) {
        await supabase
          .from('profiles')
          .update({
            display_name: 'Deleted User',
            email: null,
            avatar_url: null,
            monthly_budget: null,
          })
          .eq('id', user.id);
      }
    }

    await supabase.auth.signOut();
    setProfile(null);
    setSession(null);
    setUser(null);

    if (typeof window !== 'undefined') {
      try {
        for (const key of Object.keys(window.localStorage)) {
          if (key.startsWith('sb-') || key.includes('splitbux')) {
            window.localStorage.removeItem(key);
          }
        }
      } catch {
        // Ignore storage restrictions
      }
    }

    return { authUserDeleted };
  }, [user]);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(error.message);
    setProfile(null);
  }, []);

  const isAnonymous = Boolean(user?.is_anonymous);

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        loading,
        isAnonymous,
        refreshProfile,
        signInWithGoogle,
        signInAsGuest,
        sendEmailOtp,
        verifyEmailOtp,
        linkEmailToGuest,
        updateProfile,
        deleteAccountData,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
