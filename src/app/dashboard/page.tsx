"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  GraduationCap,
  Target,
  Trophy,
  BookOpen,
  ArrowRight,
  Clock,
  Sparkles,
  CheckCircle2,
  Brain,
  TrendingUp,
  Settings,
  History,
  Calendar,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { cn } from "@/lib/utils";

const PTN_OPTIONS = [
  {
    id: "ui-fk",
    name: "Universitas Indonesia",
    major: "Pendidikan Dokter",
    passingScore: 725,
    location: "Depok, Jawa Barat",
  },
  {
    id: "itb-stei",
    name: "Institut Teknologi Bandung",
    major: "STEI - Komputasi",
    passingScore: 740,
    location: "Bandung, Jawa Barat",
  },
  {
    id: "ugm-fk",
    name: "Universitas Gadjah Mada",
    major: "Kedokteran Umum",
    passingScore: 715,
    location: "Yogyakarta",
  },
  {
    id: "unair-fk",
    name: "Universitas Airlangga",
    major: "Kedokteran",
    passingScore: 695,
    location: "Surabaya, Jawa Timur",
  },
  {
    id: "its-if",
    name: "Institut Teknologi Sepuluh Nopember",
    major: "Teknik Informatika",
    passingScore: 690,
    location: "Surabaya, Jawa Timur",
  },
  {
    id: "ipb-ilkom",
    name: "IPB University",
    major: "Ilmu Komputer",
    passingScore: 690,
    location: "Bogor, Jawa Barat",
  },
];

const SUBTEST_META = [
  { id: "pu", name: "Penalaran Umum (PU)", target: 700 },
  { id: "pk", name: "Pengetahuan Kuantitatif (PK)", target: 720 },
  { id: "pbm", name: "Pemahaman Bacaan & Menulis", target: 700 },
  { id: "ppu", name: "Pengetahuan & Pemahaman Umum", target: 700 },
  { id: "lbi", name: "Literasi Bahasa Indonesia", target: 700 },
  { id: "lbe", name: "Literasi Bahasa Inggris", target: 700 },
  { id: "pm", name: "Penalaran Matematika (PM)", target: 700 },
];

export default function DashboardPage() {
  const { profile, updateProfile, tryoutHistory, isSupabaseLive } = useAuth();
  const [selectedTargetUniv, setSelectedTargetUniv] = useState(
    profile?.target_univ || "Universitas Indonesia"
  );
  const [selectedTargetMajor, setSelectedTargetMajor] = useState(
    profile?.target_major || "Pendidikan Dokter"
  );
  const [isEditingTarget, setIsEditingTarget] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // UTBK Countdown
  const [timeLeft, setTimeLeft] = useState({
    days: 42,
    hours: 8,
    minutes: 15,
    seconds: 40,
  });

  useEffect(() => {
    if (profile) {
      setSelectedTargetUniv(profile.target_univ);
      setSelectedTargetMajor(profile.target_major);
    }
  }, [profile]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        if (prev.days > 0) return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const latestScore = tryoutHistory[0]?.irt_score ?? 0;
  const hasAnyTryout = tryoutHistory.length > 0;
  const targetScore = profile?.target_score || 725;
  const scoreGap = latestScore - targetScore;
  const passProbability = hasAnyTryout
    ? Math.min(98, Math.max(30, Math.round((latestScore / targetScore) * 90)))
    : 0;

  const handleSaveTarget = async () => {
    const matched = PTN_OPTIONS.find((p) => p.name === selectedTargetUniv);
    const newTargetScore = matched ? matched.passingScore : targetScore;

    await updateProfile({
      target_univ: selectedTargetUniv,
      target_major: selectedTargetMajor,
      target_score: newTargetScore,
    });
    setIsEditingTarget(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 md:py-12 space-y-8">
      {/* ================= HEADER AREA ================= */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Dashboard Akademik
            </span>
            <span className="text-slate-300 dark:text-slate-700">•</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {isSupabaseLive ? "Supabase Cloud Live" : "Mode Evaluasi Lokal"}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Halo, {profile?.full_name || "Pejuang PTN"} 👋
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Pantau konsistensi belajar, peluang kelolosan kampus, dan riwayat skor tryout-mu.
          </p>
        </div>

        {/* Live Countdown */}
        <div className="open-card px-4 py-3 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Menuju UTBK SNBT 2026
            </p>
            <p className="text-base font-bold text-slate-900 dark:text-white font-mono">
              {timeLeft.days}h {timeLeft.hours}j {timeLeft.minutes}m {timeLeft.seconds}d
            </p>
          </div>
        </div>
      </div>

      {saveSuccess && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-600 dark:text-emerald-400 animate-in fade-in">
          <CheckCircle2 className="h-4 w-4" />
          <span>Target kampus berhasil diperbarui di database!</span>
        </div>
      )}

      {/* ================= 3 KEY SUMMARY CARDS ================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card 1: Target Kampus */}
        <div className="open-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                Target Kampus Pilihan
              </span>
              <button
                onClick={() => setIsEditingTarget(!isEditingTarget)}
                className="text-xs text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1 font-medium"
              >
                <Settings className="h-3 w-3" />
                {isEditingTarget ? "Batal" : "Ubah"}
              </button>
            </div>

            {isEditingTarget ? (
              <div className="space-y-3 mt-2">
                <div>
                  <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    Pilih Universitas
                  </label>
                  <select
                    value={selectedTargetUniv}
                    onChange={(e) => setSelectedTargetUniv(e.target.value)}
                    className="form-input text-xs py-1.5 mt-1"
                  >
                    {PTN_OPTIONS.map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    Program Studi
                  </label>
                  <input
                    type="text"
                    value={selectedTargetMajor}
                    onChange={(e) => setSelectedTargetMajor(e.target.value)}
                    className="form-input text-xs py-1.5 mt-1"
                  />
                </div>
                <button
                  onClick={handleSaveTarget}
                  className="btn btn-primary text-xs py-1.5 w-full mt-2"
                >
                  Simpan Target Baru
                </button>
              </div>
            ) : (
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {profile?.target_univ || "Universitas Indonesia"}
                </h3>
                <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium mt-0.5">
                  {profile?.target_major || "Pendidikan Dokter"}
                </p>
                <div className="mt-4 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 border-t border-slate-200/60 dark:border-slate-800 pt-3">
                  <span>Target Passing Grade:</span>
                  <span className="font-bold text-slate-900 dark:text-white font-mono text-sm">
                    {targetScore}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-500">Peluang Lolos:</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400 font-mono">
              {hasAnyTryout ? `~${passProbability}%` : "-"}
            </span>
          </div>
        </div>

        {/* Card 2: Skor Terakhir IRT */}
        <div className="open-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                Skor Simulasi Terakhir (IRT)
              </span>
              <Trophy className="h-4 w-4 text-amber-500" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-mono">
                {hasAnyTryout ? latestScore : "-"}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">/ 1000</span>
            </div>
            <p className="text-xs mt-1 text-slate-600 dark:text-slate-400">
              Gap dari target:{" "}
              <span
                className={cn(
                  "font-bold font-mono",
                  scoreGap >= 0 ? "text-emerald-500" : "text-amber-500"
                )}
              >
                {hasAnyTryout ? (scoreGap >= 0 ? `+${scoreGap}` : scoreGap) : "-"} poin
              </span>
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-500">Evaluasi Model:</span>
            <span className="font-semibold text-slate-900 dark:text-white">
              Item Response Theory
            </span>
          </div>
        </div>

        {/* Card 3: Konsistensi Belajar & AI */}
        <div className="open-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                Study Streak & AI
              </span>
              <Brain className="h-4 w-4 text-indigo-500" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-amber-500 font-mono">
                {profile?.streak_days || 0}
              </span>
              <span className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                Hari Berturut-turut 🔥
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">
              AI Tutor aktif membantu pemecahan logika subtes penalaran matematis.
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-800">
            <Link
              href="/ai-cognitive"
              className="btn btn-secondary text-xs py-1.5 w-full flex items-center justify-center gap-1.5"
            >
              <Sparkles className="h-3 w-3 text-indigo-500" />
              <span>Buka AI Cognitive</span>
            </Link>
          </div>
        </div>
      </div>

      {/* ================= TRYOUT HISTORY TABLE ================= */}
      <div className="open-card p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Riwayat Simulasi CBT (Tersimpan di Database)
            </h3>
          </div>
          <Link
            href="/tryout"
            className="btn btn-primary text-xs py-1 px-3"
          >
            Ikuti Tryout Baru
          </Link>
        </div>

        {tryoutHistory.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-500 dark:text-slate-400">
            Belum ada riwayat tryout. Ikuti simulasi CBT untuk melihat skor IRT Anda di sini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-medium">
                  <th className="py-2.5 px-3">Judul Simulasi</th>
                  <th className="py-2.5 px-3">Skor IRT</th>
                  <th className="py-2.5 px-3">Benar / Salah</th>
                  <th className="py-2.5 px-3">Durasi</th>
                  <th className="py-2.5 px-3">Tanggal</th>
                  <th className="py-2.5 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {tryoutHistory.map((item, idx) => (
                  <tr key={item.id || idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="py-3 px-3 font-semibold text-slate-900 dark:text-white">
                      {item.tryout_title}
                    </td>
                    <td className="py-3 px-3 font-bold font-mono text-indigo-600 dark:text-indigo-400 text-sm">
                      {item.irt_score}
                    </td>
                    <td className="py-3 px-3 text-slate-600 dark:text-slate-300">
                      <span className="text-emerald-500 font-semibold">{item.correct_count} Benar</span> /{" "}
                      <span className="text-rose-500 font-semibold">{item.wrong_count} Salah</span>
                    </td>
                    <td className="py-3 px-3 text-slate-500 dark:text-slate-400 font-mono">
                      {item.duration_seconds ? `${Math.floor(item.duration_seconds / 60)} menit` : "-"}
                    </td>
                    <td className="py-3 px-3 text-slate-500 dark:text-slate-400">
                      {item.completed_at
                        ? new Date(item.completed_at).toLocaleDateString("id-ID")
                        : "Baru saja"}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <Link
                        href={`/tryout/${item.tryout_id || item.id}/result`}
                        className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                      >
                        Detail →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ================= 7 SUBTEST READINESS STATUS ================= */}
      <div className="open-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Kesiapan 7 Subtes Resmi SNBT
          </h3>
          {!hasAnyTryout && (
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Ikuti tryout pertama untuk melihat skor subtes-mu di sini.
            </span>
          )}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {SUBTEST_META.map((sub) => {
            const latestSubtestScore = tryoutHistory[0]?.subtest_scores?.[sub.id];
            const score = hasAnyTryout && typeof latestSubtestScore === "number" ? latestSubtestScore : null;
            const status =
              score == null ? "Belum Ada" : score >= sub.target ? "Unggul" : score >= sub.target - 30 ? "Siap" : "Perlu Fokus";
            return (
              <div
                key={sub.id}
                className="rounded-xl border border-slate-200/60 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 p-4"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-xs text-slate-900 dark:text-white">
                    {sub.name}
                  </span>
                  <span
                    className={cn(
                      "text-[10px] font-bold px-2 py-0.5 rounded-full",
                      status === "Unggul"
                        ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400"
                        : status === "Siap"
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        : status === "Belum Ada"
                        ? "bg-slate-200/60 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                        : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                    )}
                  >
                    {status}
                  </span>
                </div>
                <div className="mt-3 flex items-baseline justify-between text-xs">
                  <span className="text-slate-500">Skor Saat Ini:</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {score == null ? "-" : score} / {sub.target}
                  </span>
                </div>
                <div className="mt-2 w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-indigo-500 h-full rounded-full"
                    style={{
                      width: `${score == null ? 0 : Math.min(100, (score / sub.target) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
