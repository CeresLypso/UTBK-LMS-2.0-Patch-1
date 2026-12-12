"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  supabase,
  isSupabaseConfigured,
  UserProfile,
  TryoutResultRecord,
  getMockUser,
  setMockUser,
  fetchUserProfile,
  saveUserProfile,
  recordTryoutResult,
  fetchUserTryoutResults,
} from "@/lib/supabase";

interface AuthContextType {
  user: any | null;
  profile: UserProfile | null;
  isLoading: boolean;
  isSupabaseLive: boolean;
  signIn: (email: string, password?: string) => Promise<{ error: string | null }>;
  signUp: (
    email: string,
    password?: string,
    fullName?: string,
    targetUniv?: string,
    targetMajor?: string,
    targetScore?: number
  ) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<boolean>;
  saveResult: (result: TryoutResultRecord) => Promise<boolean>;
  tryoutHistory: TryoutResultRecord[];
  refreshHistory: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  isLoading: true,
  isSupabaseLive: false,
  signIn: async () => ({ error: null }),
  signUp: async () => ({ error: null }),
  signOut: async () => {},
  updateProfile: async () => false,
  saveResult: async () => false,
  tryoutHistory: [],
  refreshHistory: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [tryoutHistory, setTryoutHistory] = useState<TryoutResultRecord[]>([]);

 const loadData = async (userId?: string) => {
    if (!userId) {
      setProfile(null);
      setTryoutHistory([]);
      setIsLoading(false);
      return;
    }

    try {
      const prof = await fetchUserProfile(userId);
      setProfile(prof);
      const history = await fetchUserTryoutResults(userId);
      setTryoutHistory(history);
    } catch (err) {
      console.error("Auth context loadData error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const clearGuestState = () => {
      if (!isMounted) return;
      setUser(null);
      setProfile(null);
      setTryoutHistory([]);
      setIsLoading(false);
    };

    if (isSupabaseConfigured) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (!isMounted) return;
        if (session?.user) {
          setUser(session.user);
          loadData(session.user.id);
        } else {
          clearGuestState();
        }
      });

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!isMounted) return;
        if (session?.user) {
          setUser(session.user);
          loadData(session.user.id);
        } else {
          clearGuestState();
        }
      });

      return () => {
        isMounted = false;
        subscription.unsubscribe();
      };
    } else {
      clearGuestState();
      return () => {
        isMounted = false;
      };
    }
  }, []);

  const signIn = async (email: string, password?: string) => {
    setIsLoading(true);
    if (isSupabaseConfigured && password) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setIsLoading(false);
        return { error: error.message };
      }
      setUser(data.user);
      await loadData(data.user.id);
      return { error: null };
    }

    // Local / Demo mode sign in
    const mockProfile: UserProfile = {
      id: `usr_${Date.now()}`,
      email,
      full_name: email.split("@")[0] || "Siswa Pejuang PTN",
      target_univ: "Universitas Indonesia",
      target_major: "Pendidikan Dokter",
      target_score: 720,
      streak_days: 1,
      created_at: new Date().toISOString(),
    };
    setMockUser(mockProfile);
    setProfile(mockProfile);
    setUser({ id: mockProfile.id, email: mockProfile.email });
    await loadData(mockProfile.id);
    return { error: null };
  };

  const signUp = async (
    email: string,
    password?: string,
    fullName?: string,
    targetUniv = "Universitas Indonesia",
    targetMajor = "Pendidikan Dokter",
    targetScore = 720
  ) => {
    setIsLoading(true);
    if (isSupabaseConfigured && password) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            target_univ: targetUniv,
            target_major: targetMajor,
            target_score: targetScore,
          },
        },
      });
      if (error) {
        setIsLoading(false);
        return { error: error.message };
      }
      if (data.user) {
        setUser(data.user);
        const newProf: UserProfile = {
          id: data.user.id,
          email,
          full_name: fullName || email.split("@")[0],
          target_univ: targetUniv,
          target_major: targetMajor,
          target_score: targetScore,
          streak_days: 1,
          created_at: new Date().toISOString(),
        };
        await saveUserProfile(newProf);
        setProfile(newProf);
      }
      setIsLoading(false);
      return { error: null };
    }

    // Demo Mode Sign Up
    const mockProfile: UserProfile = {
      id: `usr_${Date.now()}`,
      email,
      full_name: fullName || email.split("@")[0] || "Siswa Baru",
      target_univ: targetUniv,
      target_major: targetMajor,
      target_score: targetScore,
      streak_days: 1,
      created_at: new Date().toISOString(),
    };
    setMockUser(mockProfile);
    setProfile(mockProfile);
    setUser({ id: mockProfile.id, email: mockProfile.email });
    await loadData(mockProfile.id);
    return { error: null };
  };

  const signOut = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    setMockUser(null);
    setUser(null);
    setProfile(null);
    setTryoutHistory([]);
  };

  const updateProfile = async (data: Partial<UserProfile>) => {
    if (!profile) return false;
    const updated = { ...profile, ...data };
    const success = await saveUserProfile(updated);
    if (success) {
      setProfile(updated);
    }
    return success;
  };

  const saveResult = async (result: TryoutResultRecord) => {
    const success = await recordTryoutResult({
      ...result,
      user_id: user?.id,
    });
    if (success) {
      await refreshHistory();
    }
    return success;
  };

  const refreshHistory = async () => {
    const history = await fetchUserTryoutResults(user?.id);
    setTryoutHistory(history);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isLoading,
        isSupabaseLive: isSupabaseConfigured,
        signIn,
        signUp,
        signOut,
        updateProfile,
        saveResult,
        tryoutHistory,
        refreshHistory,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
