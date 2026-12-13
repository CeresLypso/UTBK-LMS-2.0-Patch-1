"use client";

import React, { useState, useEffect, useMemo } from "react";
import AuthGuard from "@/components/AuthGuard";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import confetti from "canvas-confetti";
import {
  Award,
  CheckCircle2,
  XCircle,
  HelpCircle,
  TrendingUp,
  RotateCcw,
  ArrowLeft,
  Share2,
  Printer,
  Sparkles,
  Check,
  BookOpen,
  Target,
  BarChart2,
  Brain,
} from "lucide-react";
import MathRenderer from "@/components/MathRenderer";
import AskAiButton from "@/components/ai/AskAiButton";
import {
  TRYOUT_PACKAGES,
  PTN_BENCHMARKS,
} from "@/data/tryoutData";
import { useAuth } from "@/contexts/AuthContext";
import { TryoutResultRecord } from "@/lib/supabase";
import {
  ExamSubmissionResult,
  TryOutPackage,
  Question,
  PTNPassingGrade,
  SubtestScoreResult,
} from "@/types/tryout";

const RESULT_STORAGE_PREFIX = "snbt_exam_result_";
const LATEST_RESULT_STORAGE_KEY = "snbt_latest_exam_result";

function readAnswersFromStorage(
  resId: string | null,
  toId: string
): Record<string, "A" | "B" | "C" | "D" | "E" | null> {
  if (typeof window === "undefined") return {};

  try {
    const keys: string[] = [];
    if (resId) keys.push(`${RESULT_STORAGE_PREFIX}${resId}`, resId);
    keys.push(LATEST_RESULT_STORAGE_KEY);

    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k.startsWith(RESULT_STORAGE_PREFIX) || k.toLowerCase().includes("tryout"))) {
        if (!keys.includes(k)) keys.push(k);
      }
    }

    for (const key of keys) {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      const list = Array.isArray(parsed)
        ? parsed
        : parsed && typeof parsed === "object"
        ? [parsed]
        : [];

      for (const item of list) {
        if (!item || typeof item !== "object") continue;
        const match =
          (resId && (item.id === resId || item.resId === resId)) ||
          (toId && (item.packageId === toId || item.tryout_id === toId)) ||
          key === LATEST_RESULT_STORAGE_KEY;

        if (match && item.answers && typeof item.answers === "object") {
          return item.answers;
        }
      }
    }
  } catch (err) {
    console.warn("Could not read saved answers:", err);
  }

  return {};
}

export default function ExamResultPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { tryoutHistory, isLoading: isHistoryLoading } = useAuth();

  const toId = (params?.toId as string) || "";
  const resId = searchParams.get("resId");

  const [record, setRecord] = useState<TryoutResultRecord | null>(null);
  const [savedAnswers, setSavedAnswers] = useState<
    Record<string, "A" | "B" | "C" | "D" | "E" | null>
  >({});
  const [selectedPtn, setSelectedPtn] = useState<PTNPassingGrade>(PTN_BENCHMARKS[0]);
  const [activeTabSubtest, setActiveTabSubtest] = useState<string>("all");
  const [activeFilterStatus, setActiveFilterStatus] = useState<
    "all" | "correct" | "incorrect" | "unanswered"
  >("all");
  const [copiedShare, setCopiedShare] = useState(false);

  const examPackage: TryOutPackage =
    TRYOUT_PACKAGES.find((p) => p.id === toId) || TRYOUT_PACKAGES[0];

  useEffect(() => {
    setSavedAnswers(readAnswersFromStorage(resId, toId));

    if (isHistoryLoading) return;

    const found =
      (resId ? tryoutHistory.find((r) => r.id === resId) : undefined) ||
      tryoutHistory.find((r) => r.tryout_id === toId || r.id === toId);

    if (found) {
      setRecord(found);
      const matchedPtn = PTN_BENCHMARKS.find(
        (p) => p.university.toLowerCase() === (found.tryout_title || "").toLowerCase()
      );
      if (matchedPtn) setSelectedPtn(matchedPtn);
      try {
        confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
      } catch {}
    } else {
      setRecord(null);
    }
  }, [resId, toId, tryoutHistory, isHistoryLoading]);

  const result: ExamSubmissionResult | null = useMemo(() => {
    if (!record) return null;

    const totalQuestions = examPackage.subtests.reduce(
      (sum, s) => sum + s.questions.length,
      0
    );
    const percentileRank = Math.max(
      1,
      Math.min(99, Math.round(100 - (record.irt_score / 1000) * 100))
    );

    return {
      id: record.id || record.tryout_id,
      packageId: record.tryout_id,
      packageTitle: record.tryout_title,
      submittedAt: record.completed_at || new Date().toISOString(),
      totalDurationSeconds: record.duration_seconds || 0,
      overallIrtScore: record.irt_score,
      percentileRank,
      totalQuestions,
      totalCorrect: record.correct_count,
      totalIncorrect: record.wrong_count,
      totalUnanswered: record.unanswered_count,
      subtestScores: examPackage.subtests.map((st) => {
        const score = record.subtest_scores?.[st.meta.id];
        const irt = typeof score === "number" ? score : 0;
        const total = st.questions.length;
        const correct = total ? Math.round((irt / 1000) * total) : 0;
        return {
          subtestId: st.meta.id,
          subtestName: st.meta.name,
          irtScore: irt,
          nationalAverageIrt: 500,
          totalQuestions: total,
          correctAnswers: correct,
          incorrectAnswers: Math.max(0, total - correct),
          unanswered: Math.max(0, total - correct),
          rawScorePercentage: total ? Math.round((correct / total) * 100) : 0,
          percentile: 0,
          accuracy: total ? Math.round((correct / total) * 100) : 0,
          strengthCategory: (
            irt >= 700
              ? "Sangat Unggul"
              : irt >= 650
              ? "Kuat"
              : irt >= 550
              ? "Rata-rata"
              : "Perlu Latihan"
          ) as SubtestScoreResult["strengthCategory"],
        };
      }),
      answers: savedAnswers,
      flagged: {},
      targetEvaluation: {
        university: selectedPtn.university,
        major: selectedPtn.major,
        targetScore: selectedPtn.minimumScore,
        acceptanceProbability: 0,
        status: "Kompetitif" as const,
        recommendation: "",
      },
    };
  }, [record, examPackage, savedAnswers, selectedPtn]);

  const dynamicTargetEval = useMemo(() => {
    if (!result) return null;
    const diff = result.overallIrtScore - selectedPtn.minimumScore;

    let status: "Sangat Aman" | "Peluang Tinggi" | "Kompetitif" | "Berisiko";
    let prob: number;

    if (diff >= 25) {
      status = "Sangat Aman";
      prob = Math.min(98, 85 + Math.round(diff * 0.4));
    } else if (diff >= 0) {
      status = "Peluang Tinggi";
      prob = 75 + Math.round(diff * 0.4);
    } else if (diff >= -30) {
      status = "Kompetitif";
      prob = Math.max(35, 60 + Math.round(diff * 0.6));
    } else {
      status = "Berisiko";
      prob = Math.max(10, 40 + Math.round(diff * 0.5));
    }

    const rec =
      diff >= 0
        ? `Skor rata-rata IRT Anda (${result.overallIrtScore}) berada di atas passing grade ${selectedPtn.major} di ${selectedPtn.university} (${selectedPtn.minimumScore}). Peluang kelolosan Anda sangat menjanjikan!`
        : `Skor rata-rata IRT Anda (${result.overallIrtScore}) masih berjarak ${Math.abs(diff)} poin dari estimasi aman ${selectedPtn.major} (${selectedPtn.minimumScore}). Tingkatkan skor di subtes prioritas untuk menutup defisit poin.`;

    return {
      status,
      probability: prob,
      diff,
      recommendation: rec,
    };
  }, [result, selectedPtn]);

  const allQuestions = useMemo(() => {
    const list: Question[] = [];
    examPackage.subtests.forEach((s) => {
      s.questions.forEach((q) => {
        list.push(q);
      });
    });
    return list;
  }, [examPackage]);

  const filteredQuestions = useMemo(() => {
    if (!result) return [];

    return allQuestions.filter((q) => {
      if (activeTabSubtest !== "all" && q.subtestId !== activeTabSubtest) {
        return false;
      }

      const ans = result.answers[q.id];
      const isCorrect = ans === q.correctKey;
      const isUnanswered = ans == null;
      const isIncorrect = ans != null && !isCorrect;

      if (activeFilterStatus === "correct" && !isCorrect) return false;
      if (activeFilterStatus === "incorrect" && !isIncorrect) return false;
      if (activeFilterStatus === "unanswered" && !isUnanswered) return false;

      return true;
    });
  }, [allQuestions, result, activeTabSubtest, activeFilterStatus]);

  const handleShareResult = () => {
    if (!result) return;
    const shareText = `🎯 Hasil Try Out UTBK SNBT - ${result.packageTitle}\n⭐ Skor IRT: ${result.overallIrtScore}/1000 (Top ${result.percentileRank}% Nasional)\n🎓 Target: ${selectedPtn.major} (${selectedPtn.university}) - Peluang ${dynamicTargetEval?.probability}%\n\nLatihan simulasi UTBK resmi di SNBT Juara!`;
    navigator.clipboard?.writeText(shareText);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2500);
  };

  if (isHistoryLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="open-card p-8 max-w-md w-full text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/60 dark:border-indigo-800/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto animate-spin">
            <TrendingUp className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Memuat Rapor Try Out...</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Mengambil data sesi dari database.</p>
        </div>
      </div>
    );
  }

  if (!record || !result) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="open-card p-8 max-w-md w-full text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200/60 dark:border-amber-800/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
            <BookOpen className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Rapor Tidak Ditemukan</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Sesi try out ini tidak ada di riwayat Anda. Data rapor statis tidak lagi ditampilkan — kerjakan try out untuk menghasilkan rapor sungguhan.
          </p>
          <button onClick={() => router.push("/tryout")} className="btn btn-primary btn-sm">
            Kembali ke Katalog Try Out
          </button>
        </div>
      </div>
    );
  }

  const subtestRadarData = result.subtestScores;
  const numAxes = subtestRadarData.length || 1;
  const radarRadius = 110;
  const center = { x: 150, y: 150 };

  const getCoordinates = (value: number, maxVal: number, index: number) => {
    const angle = ((Math.PI * 2) / numAxes) * index - Math.PI / 2;
    const r = (value / maxVal) * radarRadius;
    const x = center.x + r * Math.cos(angle);
    const y = center.y + r * Math.sin(angle);
    return { x, y };
  };

  const userPolygonPoints = subtestRadarData
    .map((s, idx) => {
      const pt = getCoordinates(s.irtScore, 1000, idx);
      return `${pt.x},${pt.y}`;
    })
    .join(" ");

  const natPolygonPoints = subtestRadarData
    .map((s, idx) => {
      const pt = getCoordinates(s.nationalAverageIrt, 1000, idx);
      return `${pt.x},${pt.y}`;
    })
    .join(" ");

  return (
    <AuthGuard>
      <div className="relative min-h-screen pb-20">
        <div className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 -z-10 w-full max-w-7xl overflow-hidden opacity-50 dark:opacity-30">
          <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 h-[500px] w-[800px] rounded-full bg-gradient-to-tr from-indigo-500/20 via-blue-500/10 to-transparent blur-3xl" />
        </div>

        <div className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            <Link
              href="/tryout"
              className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-semibold text-xs sm:text-sm transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Katalog Try Out</span>
            </Link>

            <div className="flex items-center gap-2">
              <button onClick={handleShareResult} className="btn btn-secondary btn-sm">
                {copiedShare ? (
                  <>
                    <Check className="w-3.5 h-3.5 mr-1 text-emerald-500" />
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5 mr-1 text-indigo-500" />
                    <span>Bagikan</span>
                  </>
                )}
              </button>

              <button onClick={() => window.print()} className="hidden sm:inline-flex btn btn-secondary btn-sm">
                <Printer className="w-3.5 h-3.5 mr-1 text-slate-500" />
                <span>Cetak</span>
              </button>

              <Link href={`/tryout/${examPackage.id}/room`} className="btn btn-primary btn-sm">
                <RotateCcw className="w-3.5 h-3.5 mr-1" />
                <span>Kerjakan Ulang</span>
              </Link>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-blue-950 text-white p-6 sm:p-8 lg:p-10 border border-indigo-500/20 shadow-2xl">
            <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="space-y-3 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold uppercase tracking-wider">
                  <Award className="w-3.5 h-3.5 text-amber-300" />
                  <span>Sertifikat Evaluasi CBT UTBK</span>
                </div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white">
                  Rapor Skor Try Out SNBT
                </h1>
                <p className="text-slate-300 text-sm leading-relaxed">
                  {result.packageTitle} • Diselesaikan pada{" "}
                  {new Date(result.submittedAt).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>

                <div className="flex flex-wrap gap-2.5 pt-2">
                  <div className="px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 text-xs">
                    <span className="text-slate-400 mr-1.5">Total Soal:</span>
                    <span className="font-bold text-white">{result.totalQuestions}</span>
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-emerald-500/20 backdrop-blur-md border border-emerald-400/30 text-emerald-300 text-xs">
                    <span className="mr-1.5">Benar:</span>
                    <span className="font-bold">{result.totalCorrect}</span>
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-red-500/20 backdrop-blur-md border border-red-400/30 text-red-300 text-xs">
                    <span className="mr-1.5">Salah:</span>
                    <span className="font-bold">{result.totalIncorrect}</span>
                  </div>
                  <div className="px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/15 text-slate-300 text-xs">
                    <span className="mr-1.5">Kosong:</span>
                    <span className="font-bold">{result.totalUnanswered}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-6 sm:p-8 flex flex-col items-center justify-center text-center shrink-0 min-w-[280px]">
                <span className="text-xs uppercase tracking-widest text-indigo-200 font-bold mb-1">
                  Estimasi Skor IRT Total
                </span>
                <div className="text-5xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 via-white to-amber-300 my-1">
                  {result.overallIrtScore}
                </div>
                <span className="text-xs text-slate-300 font-medium">
                  Skala Resmi 200 – 1000
                </span>

                <div className="mt-4 pt-3 border-t border-white/15 w-full flex items-center justify-between text-xs">
                  <span className="text-slate-300">Peringkat Nasional:</span>
                  <span className="font-extrabold text-amber-300">
                    Top {result.percentileRank}%
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="open-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-1">
                  <Target className="w-4 h-4" />
                  <span>Analisis Kelolosan PTN</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  Komparasi dengan Passing Grade Universitas Tujuan
                </h2>
              </div>

              <div className="w-full md:w-auto">
                <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">
                  Ganti Pilihan Prodi Tujuan:
                </label>
                <select
                  value={PTN_BENCHMARKS.findIndex(
                    (p) => p.university === selectedPtn.university && p.major === selectedPtn.major
                  )}
                  onChange={(e) => setSelectedPtn(PTN_BENCHMARKS[Number(e.target.value)])}
                  className="w-full md:w-80 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {PTN_BENCHMARKS.map((ptn, idx) => (
                    <option key={idx} value={idx}>
                      {ptn.university} - {ptn.major}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="space-y-4">
                <div>
                  <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                    Target Universitas & Jurusan
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-1">
                    {selectedPtn.major}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {selectedPtn.faculty} • {selectedPtn.university}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                    <div className="text-[10px] uppercase font-bold text-slate-400">Ambang Batas IRT</div>
                    <div className="text-lg font-black text-slate-900 dark:text-white">{selectedPtn.minimumScore}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                    <div className="text-[10px] uppercase font-bold text-slate-400">Daya Tampung</div>
                    <div className="text-lg font-black text-slate-900 dark:text-white">{selectedPtn.quota} Kursi</div>
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-50/50 to-blue-50/50 dark:from-indigo-950/30 dark:to-blue-950/30 border border-indigo-100 dark:border-indigo-900/60 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Peluang Lolos Estimasi:</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                        dynamicTargetEval?.status === "Sangat Aman"
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300"
                          : dynamicTargetEval?.status === "Peluang Tinggi"
                          ? "bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300"
                          : dynamicTargetEval?.status === "Kompetitif"
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300"
                          : "bg-red-100 text-red-800 dark:bg-red-950/80 dark:text-red-300"
                      }`}
                    >
                      {dynamicTargetEval?.status}
                    </span>
                  </div>
                  <div className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
                    {dynamicTargetEval?.probability}%
                  </div>
                </div>

                <div className="mt-4">
                  <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        dynamicTargetEval?.probability && dynamicTargetEval.probability >= 75
                          ? "bg-emerald-500"
                          : dynamicTargetEval?.probability && dynamicTargetEval.probability >= 50
                          ? "bg-indigo-500"
                          : "bg-amber-500"
                      }`}
                      style={{ width: `${dynamicTargetEval?.probability}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-500 dark:text-slate-400 mt-1.5 font-medium">
                    <span>Skor Anda: {result.overallIrtScore}</span>
                    <span>Ambang Target: {selectedPtn.minimumScore}</span>
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white mb-2">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>Rekomendasi Strategis UTBK:</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {dynamicTargetEval?.recommendation}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-700/60 text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <Brain className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Simulasi pemeringkatan disesuaikan dengan kuota resmi SNPMB.</span>
                </div>
              </div>
            </div>
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 open-card p-6 sm:p-8 flex flex-col items-center justify-between">
              <div className="w-full mb-4">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-1">
                  <BarChart2 className="w-4 h-4" />
                  <span>Profil Kemampuan 7 Subtes</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Peta Radar Keseimbangan Subtes
                </h3>
                <p className