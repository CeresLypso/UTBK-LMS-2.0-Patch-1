-- =========================================================================
-- SNBT JUARA - SUPABASE DATABASE SCHEMA (Proyek Sekolah / Portofolio)
-- =========================================================================
-- Jalankan skrip SQL ini di menu "SQL Editor" pada Supabase Dashboard Anda.
-- =========================================================================

-- 1. Buat Tabel Profil Siswa (Profiles)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  target_univ TEXT DEFAULT 'Universitas Indonesia',
  target_major TEXT DEFAULT 'Pendidikan Dokter',
  target_score INTEGER DEFAULT 720,
  avatar_url TEXT,
  streak_days INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Aktifkan Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Policy Profiles: Pengguna hanya dapat membaca dan mengubah profil mereka sendiri
CREATE POLICY "Users can view own profile" 
ON public.profiles FOR SELECT 
USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" 
ON public.profiles FOR UPDATE 
USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" 
ON public.profiles FOR INSERT 
WITH CHECK (auth.uid() = id);

-- 2. Buat Tabel Riwayat Tryout UTBK (Tryout Results)
CREATE TABLE IF NOT EXISTS public.tryout_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  tryout_id TEXT NOT NULL,
  tryout_title TEXT NOT NULL,
  total_score NUMERIC DEFAULT 0,
  irt_score NUMERIC DEFAULT 500,
  correct_count INTEGER DEFAULT 0,
  wrong_count INTEGER DEFAULT 0,
  unanswered_count INTEGER DEFAULT 0,
  duration_seconds INTEGER DEFAULT 0,
  subtest_scores JSONB DEFAULT '{}'::jsonb,
  completed_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Aktifkan RLS untuk tryout_results
ALTER TABLE public.tryout_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own tryout results" 
ON public.tryout_results FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own tryout results" 
ON public.tryout_results FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- 3. Buat Tabel Progress Belajar Subtes (Study Progress)
CREATE TABLE IF NOT EXISTS public.study_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  subtest_id TEXT NOT NULL,
  completed_modules INTEGER DEFAULT 0,
  mastery_percentage INTEGER DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  CONSTRAINT unique_user_subtest UNIQUE (user_id, subtest_id)
);

-- Aktifkan RLS untuk study_progress
ALTER TABLE public.study_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own study progress" 
ON public.study_progress FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can upsert own study progress" 
ON public.study_progress FOR ALL 
USING (auth.uid() = user_id);

-- 4. Fungsi & Trigger Otomatis: Membuat baris profil saat user baru Register di Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (
    id, 
    email, 
    full_name, 
    target_univ, 
    target_major, 
    target_score, 
    created_at, 
    updated_at
  )
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    COALESCE(new.raw_user_meta_data->>'target_univ', 'Universitas Indonesia'),
    COALESCE(new.raw_user_meta_data->>'target_major', 'Pendidikan Dokter'),
    COALESCE((new.raw_user_meta_data->>'target_score')::integer, 720),
    now(),
    now()
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Pasang Trigger ke tabel auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
