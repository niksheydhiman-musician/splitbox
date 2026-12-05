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
  signInAsGuest: (displayName: string) => Promise<User>;
  sendEmailOtp: (email: string, redirectTo?: string) => Promise<void>;
  verifyEmailOtp: (email: string, token: string) => Promise<User>;
  linkEmailToGuest: (email: string) => Promise<void>;
  updateProfile: (
    patch: Partial<Pick<Profile, 'display_name' | 'monthly_budget' | 'currency'>>,
  ) => Promise<Profile>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadOrCreateProfile = useCallback(async (authUser: User): Promise<Profile | null> => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle();

    if (error) {
      console.error('Failed to fetch profile:', error.message);
      return null;
    }

    const metaName =
      typeof authUser.user_metadata?.display_name === 'string'
        ? authUser.user_metadata.display_name
        : null;

    if (data) {
      // Backfill display_name or email if trigger left it blank
      if ((!data.display_name && metaName) || (!data.email && authUser.email)) {
        const { data: updated } = await supabase
          .from('profiles')
          .update({
            display_name: data.display_name ?? metaName,
            email: data.email ?? authUser.email ?? null,
          })
          .eq('id', authUser.id)
          .select('*')
          .single();
        if (updated) {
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
        display_name: metaName ?? (authUser.email ? authUser.email.split('@')[0] : 'Guest'),
        email: authUser.email ?? null,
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
  }, []);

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
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        void loadOrCreateProfile(nextSession.user);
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
        signInAsGuest,
        sendEmailOtp,
        verifyEmailOtp,
        linkEmailToGuest,
        updateProfile,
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
