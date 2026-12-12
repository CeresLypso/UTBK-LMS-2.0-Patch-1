import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl !== "https://your-project.supabase.co" &&
    !supabaseUrl.includes("your-project")
);

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  target_univ: string;
  target_major: string;
  target_score: number;
  avatar_url?: string;
  streak_days: number;
  created_at?: string;
}

export interface TryoutResultRecord {
  id?: string;
  user_id?: string;
  tryout_id: string;
  tryout_title: string;
  total_score: number;
  irt_score: number;
  correct_count: number;
  wrong_count: number;
  unanswered_count: number;
  duration_seconds: number;
  subtest_scores?: Record<string, number>;
  completed_at?: string;
}

// Inisialisasi Supabase Client
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : createClient("https://placeholder-project.supabase.co", "placeholder-key", {
      auth: { persistSession: false },
    });

// -------------------------------------------------------------
// LOCAL FALLBACK STORE (Untuk Pengujian Tanpa Koneksi / Mode Offline)
// -------------------------------------------------------------
const MOCK_USER_KEY = "snbt_auth_user";
const MOCK_RESULTS_KEY = "snbt_tryout_results";

export const getMockUser = (): UserProfile | null => {
  if (typeof window === "undefined") return null;
  const stored = localStorage.getItem(MOCK_USER_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return null;
    }
  }
  // Default Demo User jika belum login
  return {
    id: "usr_demo_2026",
    email: "siswa.juara@snbt.id",
    full_name: "Rahman",
    target_univ: "Universitas Indonesia",
    target_major: "Pendidikan Dokter",
    target_score: 725,
    streak_days: 5,
    created_at: new Date().toISOString(),
  };
};

export const setMockUser = (user: UserProfile | null) => {
  if (typeof window === "undefined") return;
  if (user) {
    localStorage.setItem(MOCK_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(MOCK_USER_KEY);
  }
};

export const getMockTryoutResults = (): TryoutResultRecord[] => {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem(MOCK_RESULTS_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return [];
    }
  }
  return [
    {
      id: "to_res_01",
      tryout_id: "to-snbt-01",
      tryout_title: "Simulasi Nasional UTBK SNBT #1",
      total_score: 685,
      irt_score: 692,
      correct_count: 98,
      wrong_count: 42,
      unanswered_count: 15,
      duration_seconds: 5400,
      subtest_scores: {
        pu: 710,
        pbm: 680,
        ppu: 660,
        pk: 720,
        lbi: 675,
        lbe: 705,
        pm: 690,
      },
      completed_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
  ];
};

export const saveMockTryoutResult = (result: TryoutResultRecord) => {
  if (typeof window === "undefined") return;
  const list = getMockTryoutResults();
  const newRecord: TryoutResultRecord = {
    ...result,
    id: result.id || `to_res_${Date.now()}`,
    completed_at: result.completed_at || new Date().toISOString(),
  };
  list.unshift(newRecord);
  localStorage.setItem(MOCK_RESULTS_KEY, JSON.stringify(list));
};

// -------------------------------------------------------------
// HELPER DATABASE FUNCTIONS (Real Supabase dengan Smart Fallback)
// -------------------------------------------------------------

export async function fetchUserProfile(userId: string): Promise<UserProfile | null> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();
      if (!error && data) return data as UserProfile;
    } catch (e) {
      console.warn("Supabase fetch profile fallback:", e);
    }
  }
  return getMockUser();
}

export async function saveUserProfile(profile: Partial<UserProfile> & { id: string }): Promise<boolean> {
  if (isSupabaseConfigured) {
    try {
      const { error } = await supabase
        .from("profiles")
        .upsert(profile);
      if (!error) return true;
    } catch (e) {
      console.warn("Supabase save profile fallback:", e);
    }
  }
  const current = getMockUser();
  if (current && current.id === profile.id) {
    setMockUser({ ...current, ...profile });
    return true;
  }
  return false;
}

export async function recordTryoutResult(result: TryoutResultRecord): Promise<boolean> {
  if (isSupabaseConfigured && result.user_id) {
    try {
      const { error } = await supabase
        .from("tryout_results")
        .insert({
          user_id: result.user_id,
          tryout_id: result.tryout_id,
          tryout_title: result.tryout_title,
          total_score: result.total_score,
          irt_score: result.irt_score,
          correct_count: result.correct_count,
          wrong_count: result.wrong_count,
          unanswered_count: result.unanswered_count,
          duration_seconds: result.duration_seconds,
          subtest_scores: result.subtest_scores,
        });
      if (!error) return true;
    } catch (e) {
      console.warn("Supabase record tryout error:", e);
    }
  }
  // Simpan ke local mock
  saveMockTryoutResult(result);
  return true;
}

export async function fetchUserTryoutResults(userId?: string): Promise<TryoutResultRecord[]> {
  if (isSupabaseConfigured && userId) {
    try {
      const { data, error } = await supabase
        .from("tryout_results")
        .select("*")
        .eq("user_id", userId)
        .order("completed_at", { ascending: false });
      if (!error && data && data.length > 0) return data as TryoutResultRecord[];
    } catch (e) {
      console.warn("Supabase fetch tryouts fallback:", e);
    }
  }
  return getMockTryoutResults();
}

export default supabase;
