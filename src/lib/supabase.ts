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

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : createClient("https://placeholder-project.supabase.co", "placeholder-key", {
      auth: { persistSession: false },
    });

// Helper kompatibilitas agar import lama di AuthContext tidak error
export const getMockUser = (): UserProfile | null => null;
export const setMockUser = (_user: UserProfile | null) => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("snbt_auth_user");
    localStorage.removeItem("snbt_tryout_results");
  }
};
export const getMockTryoutResults = (): TryoutResultRecord[] => [];
export const saveMockTryoutResult = (_result: TryoutResultRecord) => {};

// -------------------------------------------------------------
// REAL SUPABASE DATABASE FUNCTIONS (Tanpa Local Mock Fallback)
// -------------------------------------------------------------

export async function fetchUserProfile(userId: string): Promise<UserProfile | null> {
  if (!isSupabaseConfigured || !userId) return null;

  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      console.error("Supabase fetchUserProfile error:", error.message);
      return null;
    }

    return (data as UserProfile) || null;
  } catch (e) {
    console.error("Supabase fetchUserProfile exception:", e);
    return null;
  }
}

export async function saveUserProfile(
  profile: Partial<UserProfile> & { id: string }
): Promise<boolean> {
  if (!isSupabaseConfigured || !profile.id) return false;

  try {
    const { error } = await supabase.from("profiles").upsert(profile);
    if (error) {
      console.error("Supabase saveUserProfile error:", error.message);
      return false;
    }
    return true;
  } catch (e) {
    console.error("Supabase saveUserProfile exception:", e);
    return false;
  }
}

export async function recordTryoutResult(result: TryoutResultRecord): Promise<boolean> {
  if (!isSupabaseConfigured || !result.user_id) {
    console.error("recordTryoutResult gagal: Supabase belum aktif atau user_id kosong.");
    return false;
  }

  try {
    const { error } = await supabase.from("tryout_results").insert({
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
      completed_at: result.completed_at || new Date().toISOString(),
    });

    if (error) {
      console.error("Supabase recordTryoutResult error:", error.message);
      return false;
    }

    return true;
  } catch (e) {
    console.error("Supabase recordTryoutResult exception:", e);
    return false;
  }
}

export async function fetchUserTryoutResults(userId?: string): Promise<TryoutResultRecord[]> {
  if (!isSupabaseConfigured || !userId) return [];

  try {
    const { data, error } = await supabase
      .from("tryout_results")
      .select("*")
      .eq("user_id", userId)
      .order("completed_at", { ascending: false });

    if (error) {
      console.error("Supabase fetchUserTryoutResults error:", error.message);
      return [];
    }

    const records = (data as TryoutResultRecord[]) || [];

    return records
      .filter((r) => r && (r.tryout_id || r.id))
      .map((r) => ({
        ...r,
        id: r.id || `to_res_${r.tryout_id}_${r.completed_at || Date.now()}`,
        tryout_id: r.tryout_id || r.id!,
      }));
  } catch (e) {
    console.error("Supabase fetchUserTryoutResults exception:", e);
    return [];
  }
}

export default supabase;