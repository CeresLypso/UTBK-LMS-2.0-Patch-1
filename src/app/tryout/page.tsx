"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Clock,
  BookOpen,
  Users,
  Award,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  TrendingUp,
  Sparkles,
  ShieldAlert,
  Play,
  RotateCcw,
  BarChart3,
  Search,
  School,
  ChevronRight,
  FileText,
  SlidersHorizontal,
  Target,
  Zap,
} from "lucide-react";
import { TRYOUT_PACKAGES, getSavedResults, PTN_BENCHMARKS } from "@/data/tryoutData";
import { TryOutPackage, ExamSubmissionResult } from "@/types/tryout";

export default function TryOutHubPage() {
  const router = useRouter();
  const [selectedFilter, setSelectedFilter] = useState<"all" | "full" | "tps" | "literasi">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [pastResults, setPastResults] = useState<ExamSubmissionResult[]>([]);
  const [briefingPackage, setBriefingPackage] = useState<TryOutPackage | null>(null);
  const [selectedPtnIndex, setSelectedPtnIndex] = useState(0);

  useEffect(() => {
    const results = getSavedResults();
    setPastResults(results);
  }, []);

  const filteredPackages = TRYOUT_PACKAGES.filter((pkg) => {
    const matchesFilter =
      selectedFilter === "all" ||
      (selectedFilter === "full" && pkg.type === "full") ||
      (selectedFilter === "tps" && pkg.type === "tps") ||
      (selectedFilter === "literasi" && pkg.type === "literasi");

    const matchesSearch =
      pkg.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pkg.tagline.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const bestScore = pastResults.length > 0
    ? Math.max(...pastResults.map((r) => r.overallIrtScore))
    : 0;
  const averageScore = pastResults.length > 0
    ? Math.round(pastResults.reduce((acc, curr) => acc + curr.overallIrtScore, 0) / pastResults.length)
    : 0;

  const handleStartExam = (pkg: TryOutPackage) => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("snbt_target_ptn", JSON.stringify(PTN_BENCHMARKS[selectedPtnIndex]));
    }
    router.push(`/tryout/${pkg.id}/room`);
  };

  return (
    <div className="relative min-h-screen">
      {/* Ambient background glow identical to Dashboard */}
      <div className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 -z-10 w-full max-w-7xl overflow-hidden opacity-50 dark:opacity-30">
        <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 h-[500px] w-[800px] rounded-full bg-gradient-to-tr from-indigo-500/20 via-blue-500/10 to-transparent blur-3xl" />
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 md:py-12 space-y-10">
        {/* Header Hero Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/60 dark:border-indigo-800/60 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Simulasi Ujian Standar Resmi SNPMB 2026/2027</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white">
              Simulasi CBT &{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-blue-500 to-indigo-400 dark:from-indigo-400 dark:via-blue-300 dark:to-indigo-200">
                Skor IRT Otentik
              </span>
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              Latih ketahanan mental dan kecepatan Anda dengan ruang CBT standar resmi, pembatasan timer per subtes, pembobotan IRT skala 200–1000, serta evaluasi peluang lolos PTN impian.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a href="#paket-tryout" className="btn btn-primary">
              <Play className="w-4 h-4 mr-2 fill-white" />
              <span>Mulai Simulasi</span>
            </a>
            <a href="#riwayat-tryout" className="btn btn-secondary">
              <BarChart3 className="w-4 h-4 mr-2 text-indigo-500" />
              <span>Riwayat Skor</span>
            </a>
          </div>
        </div>

        {/* Top Quick Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="open-card p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Total TO Diikuti</span>
              <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <BookOpen className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {pastResults.length} <span className="text-xs font-normal text-slate-500">Paket</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Konsistensi latihan mingguan</p>
          </div>

          <div className="open-card p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Skor IRT Tertinggi</span>
              <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/50 flex items-center justify-center text-amber-600 dark:text-amber-400">
                <Award className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-amber-500 dark:text-amber-400">
              {bestScore > 0 ? bestScore : "—"}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Skala resmi 200–1000</p>
          </div>

          <div className="open-card p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Rata-Rata IRT</span>
              <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400">
              {averageScore > 0 ? averageScore : "—"}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">Top ~5% simulasi nasional</p>
          </div>

          <div className="open-card p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider">Target PTN</span>
              <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 flex items-center justify-center text-blue-600 dark:text-blue-400">
                <School className="w-4 h-4" />
              </div>
            </div>
            <div className="text-base font-bold text-slate-900 dark:text-white truncate" title={PTN_BENCHMARKS[selectedPtnIndex].major}>
              {PTN_BENCHMARKS[selectedPtnIndex].major}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
              {PTN_BENCHMARKS[selectedPtnIndex].university}
            </p>
          </div>
        </div>

        {/* Feature Highlights Banner */}
        <div className="open-card p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-slate-100 dark:divide-slate-800">
            <div className="flex items-start gap-4 pt-4 md:pt-0">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/60 dark:border-indigo-800/60 flex items-center justify-center shrink-0 text-indigo-600 dark:text-indigo-400">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">Timer Per Subtes Otomatis</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Meniru alokasi waktu ketat UTBK asli. Waktu habis otomatis mengunci dan melaju ke subtes berikutnya.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 pt-4 md:pt-0 md:pl-6">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200/60 dark:border-amber-800/60 flex items-center justify-center shrink-0 text-amber-600 dark:text-amber-400">
                <SlidersHorizontal className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">Navigasi Grid & Ragu-Ragu</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Tandai soal ragu-ragu kuning atau hijau untuk yakin. Lompat ke butir mana pun dengan laci nomor interaktif.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4 pt-4 md:pt-0 md:pl-6">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/60 dark:border-emerald-800/60 flex items-center justify-center shrink-0 text-emerald-600 dark:text-emerald-400">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">Analisis IRT & Radar Chart</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Pembobotan IRT 200–1000 mendalam, radar 7 subtes, serta perbandingan peluang lolos ke prodi tujuan.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Section: Paket Try Out Tersedia */}
        <section id="paket-tryout" className="space-y-6 scroll-mt-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-1">
                <BookOpen className="w-4 h-4" />
                <span>Katalog Simulasi Resmi</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                Pilih Paket Try Out UTBK
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Pilih simulasi penuh 7 subtes atau latihan kilat terfokus sesuai target persiapan Anda.
              </p>
            </div>

            {/* Filter Tabs & Search */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari nama try out..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-4 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full sm:w-56"
                />
              </div>

              <div className="flex items-center bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                {(
                  [
                    { id: "all", label: "Semua" },
                    { id: "full", label: "Full 7 Subtes" },
                    { id: "tps", label: "TPS" },
                    { id: "literasi", label: "Literasi & PM" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setSelectedFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      selectedFilter === tab.id
                        ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm font-bold"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredPackages.map((pkg) => {
              return (
                <div
                  key={pkg.id}
                  className={`open-card relative flex flex-col justify-between p-6 sm:p-7 ${
                    pkg.isPopular
                      ? "ring-2 ring-indigo-500/30 border-indigo-500/40"
                      : ""
                  }`}
                >
                  <div>
                    {/* Header Badges */}
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/60">
                          {pkg.badge}
                        </span>
                        {pkg.isPopular && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                            <Sparkles className="w-3 h-3 text-amber-500" />
                            Paling Populer
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg">
                        {pkg.difficulty}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                      {pkg.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                      {pkg.tagline}
                    </p>

                    {/* Meta Stats Row */}
                    <div className="grid grid-cols-3 gap-2 mt-5 py-3 px-4 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-center">
                      <div>
                        <div className="flex items-center justify-center gap-1 text-slate-500 dark:text-slate-400 text-xs mb-0.5">
                          <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                          <span>Soal</span>
                        </div>
                        <span className="font-extrabold text-slate-900 dark:text-white text-sm">
                          {pkg.totalQuestions} Soal
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center justify-center gap-1 text-slate-500 dark:text-slate-400 text-xs mb-0.5">
                          <Clock className="w-3.5 h-3.5 text-amber-500" />
                          <span>Durasi</span>
                        </div>
                        <span className="font-extrabold text-slate-900 dark:text-white text-sm">
                          {pkg.totalDurationMinutes} Menit
                        </span>
                      </div>
                      <div>
                        <div className="flex items-center justify-center gap-1 text-slate-500 dark:text-slate-400 text-xs mb-0.5">
                          <Users className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Peserta</span>
                        </div>
                        <span className="font-extrabold text-slate-900 dark:text-white text-sm">
                          {pkg.participantsCount.toLocaleString("id-ID")}
                        </span>
                      </div>
                    </div>

                    {/* Subtests Pills */}
                    <div className="mt-5">
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider block mb-2">
                        Subtes yang Diujikan ({pkg.subtests.length} Subtes):
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {pkg.subtests.map((st) => (
                          <span
                            key={st.meta.id}
                            className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800/90 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-slate-700/80"
                          >
                            {st.meta.name.split(" - ")[1] || st.meta.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Action */}
                  <div className="pt-6 mt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <span>Pembahasan KaTeX & Skor IRT</span>
                    </div>

                    <button
                      onClick={() => setBriefingPackage(pkg)}
                      className="btn btn-primary btn-sm"
                    >
                      <span>Mulai Try Out</span>
                      <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Section: Riwayat Pengerjaan Try Out */}
        <section id="riwayat-tryout" className="space-y-6 scroll-mt-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-1">
                <BarChart3 className="w-4 h-4" />
                <span>Catatan Prestasi Anda</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                Riwayat Try Out & Rapor Skor IRT
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Pantau perkembangan capaian skor tryout dan periksa pembahasan detail untuk setiap butir soal.
              </p>
            </div>

            {pastResults.length > 0 && (
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 bg-white/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-xl self-start sm:self-auto backdrop-blur-md">
                Tersimpan {pastResults.length} Riwayat Sesi
              </span>
            )}
          </div>

          {pastResults.length === 0 ? (
            <div className="open-card p-12 text-center border-dashed">
              <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/60 dark:border-indigo-800/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto mb-4">
                <BookOpen className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Belum Ada Riwayat Try Out</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-2 mb-6">
                Anda belum pernah menyelesaikan simulasi try out. Mulai sekarang untuk mengukur kemampuan awal Anda!
              </p>
              <a href="#paket-tryout" className="btn btn-primary">
                Pilih Paket Try Out
              </a>
            </div>
          ) : (
            <div className="space-y-4">
              {pastResults.map((result) => {
                const dateFormatted = new Date(result.submittedAt).toLocaleDateString("id-ID", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                });
                const isPassing = result.overallIrtScore >= result.targetEvaluation.targetScore;

                return (
                  <div
                    key={result.id}
                    className="open-card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                  >
                    <div className="space-y-3 flex-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {dateFormatted}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                            isPassing
                              ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                              : "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800"
                          }`}
                        >
                          {isPassing ? "Peluang Lolos Tinggi" : "Perlu Peningkatan"}
                        </span>
                        <span className="text-xs text-slate-400">
                          Durasi: {Math.round(result.totalDurationSeconds / 60)} menit
                        </span>
                      </div>

                      <div>
                        <h4 className="text-lg font-bold text-slate-900 dark:text-white">
                          {result.packageTitle}
                        </h4>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                          Target:{" "}
                          <span className="font-semibold text-slate-900 dark:text-white">
                            {result.targetEvaluation.major}
                          </span>{" "}
                          — {result.targetEvaluation.university} (Ambang Skor: {result.targetEvaluation.targetScore})
                        </p>
                      </div>

                      {/* Mini Preview of Subtest Scores */}
                      <div className="flex flex-wrap gap-2 pt-1">
                        {result.subtestScores.map((st) => (
                          <div
                            key={st.subtestId}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-[11px]"
                          >
                            <span className="text-slate-500 dark:text-slate-400 uppercase font-medium">
                              {st.subtestId}:
                            </span>
                            <span className="font-bold text-slate-900 dark:text-white">
                              {st.irtScore}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Score summary and action */}
                    <div className="flex sm:items-center justify-between lg:flex-col lg:items-end gap-4 shrink-0 pt-4 lg:pt-0 border-t lg:border-t-0 border-slate-100 dark:border-slate-800">
                      <div className="text-left lg:text-right">
                        <div className="text-xs text-slate-400 font-medium">Skor IRT Rata-Rata</div>
                        <div className="text-3xl font-black text-indigo-600 dark:text-indigo-400">
                          {result.overallIrtScore}
                          <span className="text-xs font-semibold text-slate-400 ml-1">/ 1000</span>
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          Benar {result.totalCorrect} dari {result.totalQuestions} soal (
                          {Math.round((result.totalCorrect / result.totalQuestions) * 100)}%)
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          href={`/tryout/${result.packageId}/result?resId=${result.id}`}
                          className="btn btn-primary btn-sm"
                        >
                          <FileText className="w-3.5 h-3.5 mr-1.5" />
                          <span>Rapor & Pembahasan</span>
                        </Link>
                        <button
                          onClick={() => {
                            const pkg = TRYOUT_PACKAGES.find((p) => p.id === result.packageId) || TRYOUT_PACKAGES[0];
                            setBriefingPackage(pkg);
                          }}
                          className="btn btn-secondary btn-sm"
                          title="Kerjakan Ulang"
                        >
                          <RotateCcw className="w-3.5 h-3.5 mr-1" />
                          <span>Ulangi</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Briefing / Confirmation Modal Before Entering CBT Room */}
      {briefingPackage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
          <div className="open-card max-w-2xl w-full p-0 overflow-hidden flex flex-col max-h-[90vh] shadow-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            {/* Modal Header */}
            <div className="p-6 bg-gradient-to-r from-indigo-600 via-indigo-700 to-blue-700 text-white">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-200">
                  Konfirmasi Memulai Simulasi CBT
                </span>
                <button
                  onClick={() => setBriefingPackage(null)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
                >
                  ✕
                </button>
              </div>
              <h3 className="text-2xl font-black text-white mt-1">
                {briefingPackage.title}
              </h3>
              <p className="text-xs text-indigo-100 mt-1">
                {briefingPackage.tagline}
              </p>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              {/* Target PTN Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                  Pilih Target Universitas & Jurusan Anda:
                </label>
                <select
                  value={selectedPtnIndex}
                  onChange={(e) => setSelectedPtnIndex(Number(e.target.value))}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {PTN_BENCHMARKS.map((ptn, idx) => (
                    <option key={idx} value={idx}>
                      {ptn.university} - {ptn.major} (Passing Grade: {ptn.minimumScore})
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Hasil akhir tryout akan langsung dikomparasikan dengan passing grade jurusan ini.
                </p>
              </div>

              {/* Exam Rules & Instructions */}
              <div className="rounded-2xl p-4 bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/60 dark:border-indigo-800/60 space-y-3">
                <h4 className="text-xs font-bold text-indigo-900 dark:text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  Aturan Resmi Ujian CBT UTBK SNBT:
                </h4>
                <ul className="text-xs text-slate-700 dark:text-slate-300 space-y-2 list-disc pl-5 leading-relaxed">
                  <li>
                    <strong>Sistem Timer Subtes Mandiri:</strong> Setiap subtes memiliki alokasi waktu tersendiri. Ketika waktu subtes berakhir, sistem akan otomatis mengunci dan melanjutkan ke subtes berikutnya.
                  </li>
                  <li>
                    <strong>Tombol Ragu-Ragu:</strong> Anda dapat menandai butir ragu-ragu (kuning) dan meninjaunya kembali sebelum subtes selesai.
                  </li>
                  <li>
                    <strong>Sistem Penilaian IRT (Item Response Theory):</strong> Tidak ada nilai minus untuk jawaban salah. Disarankan menjawab seluruh butir soal.
                  </li>
                  <li>
                    <strong>Penyimpanan Progres Otomatis:</strong> Jawaban tersimpan secara lokal. Jika peramban tertutup atau terefresh, Anda dapat melanjutkan sesi dengan aman.
                  </li>
                </ul>
              </div>

              {/* Overview Details */}
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Jumlah Soal</div>
                  <div className="text-base font-extrabold text-slate-900 dark:text-white">
                    {briefingPackage.totalQuestions} Soal
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Estimasi Durasi</div>
                  <div className="text-base font-extrabold text-slate-900 dark:text-white">
                    {briefingPackage.totalDurationMinutes} Menit
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Jumlah Subtes</div>
                  <div className="text-base font-extrabold text-slate-900 dark:text-white">
                    {briefingPackage.subtests.length} Subtes
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="p-5 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
              <button
                onClick={() => setBriefingPackage(null)}
                className="btn btn-secondary btn-sm"
              >
                Batal
              </button>
              <button
                onClick={() => handleStartExam(briefingPackage)}
                className="btn btn-primary btn-sm"
              >
                <Play className="w-4 h-4 mr-1.5 fill-white" />
                <span>Mulai Masuk Ujian CBT</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
