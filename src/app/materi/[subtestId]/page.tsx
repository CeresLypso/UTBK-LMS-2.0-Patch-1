"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  BookOpen,
  Brain,
  PenTool,
  Calculator,
  FileText,
  Globe,
  Sigma,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clock,
  Sparkles,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Bookmark,
  Share2,
  Bot,
  Zap,
  Highlighter,
  Type,
  Lightbulb,
  Check,
  RotateCcw,
} from "lucide-react";
import { SUBTESTS, getSubtestById } from "@/data/subtests";
import { MATERIALS_DATA, getMaterialBySubtestId, DetailedMaterial, ConceptQuiz } from "@/data/materi";
import { MathRenderer } from "@/components/ui/MathRenderer";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Brain,
  PenTool,
  BookOpen,
  Calculator,
  FileText,
  Globe,
  Sigma,
};

export default function SubtestMaterialReaderPage() {
  const params = useParams();
  const router = useRouter();
  const subtestParam = (params?.subtestId as string) || "pu";

  const subtestMeta = useMemo(() => getSubtestById(subtestParam), [subtestParam]);
  const material = useMemo(() => getMaterialBySubtestId(subtestParam), [subtestParam]);

  // Tab navigation
  const [activeTab, setActiveTab] = useState<string>("konsep");
  // Quiz state: map of quizId -> selected answer index
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  // Completion status
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  // Font size state
  const [fontSize, setFontSize] = useState<"sm" | "base" | "lg">("base");
  // Highlight mode toggle
  const [highlightMode, setHighlightMode] = useState<boolean>(false);
  const [highlightedText, setHighlightedText] = useState<string[]>([]);
  // Reading progress %
  const [readingProgress, setReadingProgress] = useState<number>(0);
  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
    if (!subtestMeta) return;

    try {
      const stored = localStorage.getItem("snbt_completed_materi");
      if (stored) {
        const arr = JSON.parse(stored) as string[];
        setIsCompleted(arr.includes(subtestMeta.id));
      }
    } catch (e) {
      console.warn("Storage error:", e);
    }
  }, [subtestMeta]);

  // Scroll tracking for reading progress
  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        const currentScroll = window.scrollY;
        setReadingProgress(Math.min(100, Math.round((currentScroll / totalScroll) * 100)));
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const toggleComplete = () => {
    if (!subtestMeta) return;
    const nextState = !isCompleted;
    setIsCompleted(nextState);

    try {
      const stored = localStorage.getItem("snbt_completed_materi");
      let arr: string[] = stored ? JSON.parse(stored) : [];
      if (nextState) {
        if (!arr.includes(subtestMeta.id)) arr.push(subtestMeta.id);
      } else {
        arr = arr.filter((id) => id !== subtestMeta.id);
      }
      localStorage.setItem("snbt_completed_materi", JSON.stringify(arr));
    } catch (e) {
      console.warn("Error updating storage:", e);
    }
  };

  const handleQuizSelect = (quizId: string, optionIndex: number) => {
    setQuizAnswers((prev) => ({
      ...prev,
      [quizId]: optionIndex,
    }));
  };

  const resetQuiz = (quizId: string) => {
    setQuizAnswers((prev) => {
      const next = { ...prev };
      delete next[quizId];
      return next;
    });
  };

  // Find next & prev subtests for easy linear progression
  const currentSubtestIndex = SUBTESTS.findIndex(
    (s) => s.id.toUpperCase() === subtestParam.toUpperCase()
  );
  const prevSubtest = currentSubtestIndex > 0 ? SUBTESTS[currentSubtestIndex - 1] : null;
  const nextSubtest =
    currentSubtestIndex >= 0 && currentSubtestIndex < SUBTESTS.length - 1
      ? SUBTESTS[currentSubtestIndex + 1]
      : null;

  if (!subtestMeta || !material) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center">
        <div className="max-w-md bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
          <BookOpen className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-900">Subtes Tidak Ditemukan</h2>
          <p className="text-xs text-slate-500 mt-2">
            Materi untuk subtes kode &quot;{subtestParam}&quot; tidak terdaftar.
          </p>
          <Link
            href="/materi"
            className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Daftar Subtes
          </Link>
        </div>
      </div>
    );
  }
return (
    <AuthGuard>
      <div className="min-h-screen pb-20 transition-colors">
       {/* Sticky Top Reading Progress Bar */}
        <div className="sticky top-16 z-30 w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 py-2.5">
          <div className="mx-auto max-w-6xl flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Link
                href="/materi"
                className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Daftar Materi</span>
              </Link>
              <div className="h-4 w-px bg-slate-200 dark:bg-slate-800" />
              <span className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[200px] sm:max-w-none">
                {subtestMeta.name} ({subtestMeta.id})
              </span>
            </div>

            {/* Reader controls */}
            <div className="flex items-center gap-2">
              {/* Font size toggle */}
              <div className="flex items-center rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium text-slate-600 dark:text-slate-400 border border-slate-200/80 dark:border-slate-700">
                <button
                  onClick={() => setFontSize("sm")}
                  className={cn(
                    "px-2 py-0.5 rounded",
                    fontSize === "sm" ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-bold" : "hover:text-slate-900 dark:hover:text-white"
                  )}
                  title="Font Kecil"
                >
                  A-
                </button>
                <button
                  onClick={() => setFontSize("base")}
                  className={cn(
                    "px-2 py-0.5 rounded",
                    fontSize === "base" ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-bold" : "hover:text-slate-900 dark:hover:text-white"
                  )}
                  title="Font Normal"
                >
                  A
                </button>
                <button
                  onClick={() => setFontSize("lg")}
                  className={cn(
                    "px-2 py-0.5 rounded",
                    fontSize === "lg" ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-bold" : "hover:text-slate-900 dark:hover:text-white"
                  )}
                  title="Font Besar"
                >
                  A+
                </button>
              </div>

              {/* Complete toggle button */}
              <button
                onClick={toggleComplete}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition shadow-xs",
                  isCompleted
                    ? "bg-emerald-600 text-white hover:bg-emerald-700"
                    : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
                )}
              >
                <Check className="h-3.5 w-3.5" />
                <span>{isCompleted ? "Tuntas" : "Tandai Selesai"}</span>
              </button>
            </div>
          </div>

          {/* Thin progress line */}
          <div className="absolute bottom-0 left-0 h-0.5 w-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full bg-indigo-600 transition-all duration-150"
              style={{ width: `${readingProgress}%` }}
            />
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-8 space-y-8">
          {/* Subtest Hero Header */}
          <div className="open-card p-6 sm:p-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <div
                  className={cn(
                    "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr text-white shadow-md shadow-indigo-500/20",
                    subtestMeta.color
                  )}
                >
                  <Icon className="h-7 w-7" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span
                      className={cn(
                        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border",
                        subtestMeta.badgeBg
                      )}
                    >
                      {subtestMeta.category}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      Waktu Baca: ~{material.estimatedReadTimeMinutes} Menit
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                      Tingkat: <strong className="text-slate-900 dark:text-white">{material.difficulty}</strong>
                    </span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                    {material.title}
                  </h1>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
                    {material.summary}
                  </p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap lg:flex-col gap-2.5 shrink-0">
                <Link
                  href={`/bank-soal?subtest=${subtestMeta.id}`}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 shadow-md shadow-indigo-600/25 transition"
                >
                  <HelpCircle className="h-4 w-4" />
                  Latihan Soal {subtestMeta.id}
                </Link>
                <Link
                  href={`/ai-instinct?topic=${encodeURIComponent(material.title)}`}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/80 text-xs font-bold hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition"
                >
                  <Bot className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  Tanya AI Instinct
                </Link>
              </div>
            </div>

            {/* Tags */}
            <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Fokus Materi:</span>
              {material.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          {/* Main Content Layout: Interactive Tabs & Reading Area */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Navigation Sidebar / Tabs */}
            <div className="lg:col-span-3">
              <div className="sticky top-32 space-y-2">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-3 mb-2">
                  Daftar Bab & Modul
                </p>
                <div className="flex flex-row lg:flex-col overflow-x-auto lg:overflow-visible gap-1 pb-2 lg:pb-0 scrollbar-none">
                  {tabs.map((tab) => {
                    const TabIcon = tab.icon;
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => {
                          setActiveTab(tab.id);
                          window.scrollTo({ top: 220, behavior: "smooth" });
                        }}
                        className={cn(
                          "flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition text-left whitespace-nowrap",
                          isActive
                            ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20 font-bold"
                            : "bg-white dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800"
                        )}
                      >
                        <TabIcon className={cn("h-4 w-4 shrink-0", isActive ? "text-white" : "text-slate-400 dark:text-slate-500")} />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Practice Soal Card */}
                <div className="hidden lg:block mt-6 p-4 rounded-2xl bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-950/40 dark:to-blue-950/40 border border-indigo-100 dark:border-indigo-900/60">
                  <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300 font-bold text-xs mb-1">
                    <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    Bank Soal Terkait
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 mb-3 leading-relaxed">
                    Sudah membaca materi? Langsung uji penguasaanmu dengan soal HOTS berstandar UTBK 2026.
                  </p>
                  <Link
                    href={`/bank-soal?subtest=${subtestMeta.id}`}
                    className="block text-center py-2 px-3 rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 shadow-md shadow-indigo-600/20 transition"
                  >
                    Buka Soal {subtestMeta.id}
                  </Link>
                </div>
              </div>
            </div>

            {/* Reading Display Container */}
            <div className="lg:col-span-9">
              <div
                className={cn(
                  "open-card p-6 sm:p-10 leading-relaxed",
                  fontSize === "sm" ? "text-sm" : fontSize === "lg" ? "text-lg" : "text-base"
                )}
              >
                {/* TAB 1: Key Concepts */}
                {activeTab === "konsep" && (
                  <div>
                    <div className="flex items-center gap-2.5 text-indigo-600 dark:text-indigo-400 font-bold text-xs uppercase tracking-wider mb-2">
                      <Sparkles className="h-4 w-4" />
                      Ikhtisar Konseptual
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mb-4">
                      Poin Kunci & Fondasi Teori {subtestMeta.name}
                    </h2>
                    <p className="text-slate-700 dark:text-slate-300 mb-6 text-xs sm:text-sm leading-relaxed">
                      Sebelum masuk ke pembahasan mendalam, pastikan kamu memahami fondasi penting
                      berikut yang menjadi dasar pembuatan soal ujian oleh BPPP:
                    </p>

                    <div className="space-y-3.5 mb-8">
                      {material.keyConcepts.map((concept, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 hover:border-indigo-500/40 transition"
                        >
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white shrink-0 mt-0.5">
                            {idx + 1}
                          </div>
                          <div className="text-slate-900 dark:text-white font-medium leading-relaxed">
                            <MathRenderer content={concept} />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Summary Callout */}
                    <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 text-sm">
                      <div className="flex items-center gap-2 font-bold mb-1 text-amber-700 dark:text-amber-400">
                        <Lightbulb className="h-4 w-4 text-amber-500" />
                        Peringatan Tutor SNBT:
                      </div>
                      <p className="text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
                        Sebagian besar kegagalan peserta pada subtes ini bukan karena kekurangan waktu,
                        melainkan terjebak pada pilihan jawaban pengecoh (*distractor*) yang tampak benar
                        secara umum namun melanggar premis logis yang tertera di soal.
                      </p>
                    </div>
                  </div>
                )}

                {/* TAB SECTIONS: Section 1, 2, ... */}
                {material.sections.map((section, idx) => {
                  if (activeTab !== `sec-${idx}`) return null;
                  return (
                    <div key={section.id}>
                      <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-xs uppercase tracking-wider mb-2">
                        <BookOpen className="h-4 w-4" />
                        Bagian {idx + 1} dari {material.sections.length}
                      </div>
                      <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mb-6">
                        {section.title}
                      </h2>

                      {/* Section Text Content */}
                      <div className="prose prose-slate dark:prose-invert max-w-none text-slate-800 dark:text-white space-y-4 mb-8 leading-relaxed whitespace-pre-line font-normal">
                        <MathRenderer content={section.content} />
                      </div>

                      {/* Section Examples */}
                      {section.examples && section.examples.length > 0 && (
                        <div className="mt-8 space-y-6">
                          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <Lightbulb className="h-5 w-5 text-amber-500" />
                            Contoh Soal Model UTBK & Pembahasan
                          </h3>

                          {section.examples.map((ex, exIdx) => (
                            <div
                              key={exIdx}
                              className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60 p-5 sm:p-6"
                            >
                              <div className="inline-block px-2.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 text-xs font-bold mb-3 border border-indigo-200/60 dark:border-indigo-800/60">
                                Soal Latihan #{exIdx + 1}
                              </div>
                              <p className="font-semibold text-slate-900 dark:text-white mb-3">
                                <MathRenderer content={ex.problem} />
                              </p>

                              {ex.options && (
                                <div className="space-y-1.5 mb-4 pl-2">
                                  {ex.options.map((opt, optIdx) => {
                                    const letter = String.fromCharCode(65 + optIdx);
                                    return (
                                      <div key={optIdx} className="text-xs text-slate-800 dark:text-slate-200 flex items-start gap-2">
                                        <span className="font-bold text-slate-500 dark:text-slate-400">({letter})</span>
                                        <span><MathRenderer content={opt} /></span>
                                      </div>
                                    );
                                  })}
                                </div>
                              )}

                              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 text-xs text-slate-800 dark:text-white">
                                <p className="font-bold text-emerald-700 dark:text-emerald-400 mb-1 flex items-center gap-1.5">
                                  <CheckCircle2 className="h-4 w-4" />
                                  Kunci Solusi: {ex.solution}
                                </p>
                                <div className="mt-1 leading-relaxed text-slate-700 dark:text-slate-200">
                                  <MathRenderer content={ex.explanation} />
                                </div>
                                {ex.tip && (
                                  <p className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-amber-800 dark:text-amber-300 font-medium italic">
                                    💡 Trik Cepat: {ex.tip}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* TAB: Formulas */}
                {activeTab === "rumus" && material.keyFormulas && (
                  <div>
                    <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-xs uppercase tracking-wider mb-2">
                      <Calculator className="h-4 w-4" />
                      Kamus Rumus Praktis
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mb-4">
                      Kumpulan Rumus Penting & Identitas KaTeX
                    </h2>
                    <p className="text-slate-700 dark:text-slate-300 text-sm mb-6">
                      Rumus-rumus di bawah ini sering menjadi kunci eliminasi jawaban dalam waktu kurang dari
                      1 menit:
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {material.keyFormulas.map((f, idx) => (
                        <div
                          key={idx}
                          className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/60 p-5 hover:border-indigo-400 transition"
                        >
                          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                            {f.name}
                          </span>
                          <div className="my-3 py-3 px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-2xs text-center text-slate-900 dark:text-white">
                            <MathRenderer math={f.formula} block />
                          </div>
                          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                            {f.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* TAB: Tips & Cheatsheet */}
                {activeTab === "tips" && (
                  <div>
                    <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-xs uppercase tracking-wider mb-2">
                      <Zap className="h-4 w-4" />
                      Cheat Sheet Rahasia
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mb-4">
                      Tips Kilat & Strategi Efisiensi Waktu
                    </h2>
                    <p className="text-slate-700 dark:text-slate-300 text-sm mb-6">
                      Terapkan strategi berikut saat menghadapi lembar ujian tryout sesungguhnya:
                    </p>

                    <div className="space-y-4">
                      {material.cheatsheetTips.map((tip, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-3.5 p-4 rounded-2xl bg-gradient-to-r from-amber-50/60 to-orange-50/60 dark:from-amber-950/40 dark:to-orange-950/40 border border-amber-200/80 dark:border-amber-900/60"
                        >
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-white font-bold text-xs shadow-xs shrink-0 mt-0.5">
                            {idx + 1}
                          </div>
                          <div className="text-sm font-medium text-amber-950 dark:text-amber-100 leading-relaxed">
                            <MathRenderer content={tip} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* TAB: Quick Concept Quizzes */}
                {activeTab === "kuis" && (
                  <div>
                    <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-xs uppercase tracking-wider mb-2">
                      <HelpCircle className="h-4 w-4" />
                      Uji Pemahaman Kilat
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mb-2">
                      Concept Check Quizzes
                    </h2>
                    <p className="text-slate-700 dark:text-slate-300 text-sm mb-6">
                      Pilih opsi jawaban untuk langsung mengecek kebenaran konsep dan melihat pembahasan
                      rinci.
                    </p>

                    <div className="space-y-8">
                      {material.conceptQuizzes.map((quiz, qIdx) => {
                        const selectedIdx = quizAnswers[quiz.id];
                        const isAnswered = selectedIdx !== undefined;
                        const isCorrect = isAnswered && selectedIdx === quiz.correctIndex;

                        return (
                          <div
                            key={quiz.id}
                            className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-5 sm:p-6"
                          >
                            <div className="flex items-center justify-between mb-3">
                              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 rounded-full border border-indigo-200/60 dark:border-indigo-800/60">
                                Kuis #{qIdx + 1}
                              </span>
                              {isAnswered && (
                                <button
                                  onClick={() => resetQuiz(quiz.id)}
                                  className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                                >
                                  <RotateCcw className="h-3 w-3" />
                                  Coba Lagi
                                </button>
                              )}
                            </div>

                            <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white mb-4 whitespace-pre-line leading-relaxed">
                              <MathRenderer content={quiz.question} />
                            </div>

                            {/* Options */}
                            <div className="space-y-2 mb-4">
                              {quiz.options.map((opt, optIdx) => {
                                const letter = String.fromCharCode(65 + optIdx);
                                const isThisSelected = selectedIdx === optIdx;
                                const isThisCorrect = optIdx === quiz.correctIndex;

                                let buttonStyle = "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-400 hover:bg-indigo-50/30 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100";

                                if (isAnswered) {
                                  if (isThisCorrect) {
                                    buttonStyle = "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-100 font-semibold ring-2 ring-emerald-400/20";
                                  } else if (isThisSelected) {
                                    buttonStyle = "border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-950 dark:text-rose-100 font-semibold ring-2 ring-rose-400/20";
                                  } else {
                                    buttonStyle = "border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/40 text-slate-400 dark:text-slate-600 opacity-60";
                                  }
                                }

                                return (
                                  <button
                                    key={optIdx}
                                    type="button"
                                    disabled={isAnswered}
                                    onClick={() => handleQuizSelect(quiz.id, optIdx)}
                                    className={cn(
                                      "w-full text-left p-3 rounded-xl border text-xs sm:text-sm flex items-start gap-3 transition-all",
                                      buttonStyle
                                    )}
                                  >
                                    <span
                                      className={cn(
                                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-bold text-xs",
                                        isAnswered && isThisCorrect
                                          ? "bg-emerald-600 text-white"
                                          : isAnswered && isThisSelected
                                          ? "bg-rose-600 text-white"
                                          : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                                      )}
                                    >
                                      {letter}
                                    </span>
                                    <span className="pt-0.5 leading-snug">
                                      <MathRenderer content={opt} />
                                    </span>
                                  </button>
                                );
                              })}
                            </div>

                            {/* Feedback Banner */}
                            {isAnswered && (
                              <div
                                className={cn(
                                  "p-4 rounded-xl text-xs leading-relaxed animate-in fade-in duration-200",
                                  isCorrect
                                    ? "bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100"
                                    : "bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-950 dark:text-rose-100"
                                )}
                              >
                                <div className="flex items-center gap-1.5 font-bold mb-1.5 text-sm">
                                  {isCorrect ? (
                                    <>
                                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                      <span className="text-emerald-700 dark:text-emerald-300">Jawabanmu Benar!</span>
                                    </>
                                  ) : (
                                    <>
                                      <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                                      <span className="text-rose-700 dark:text-rose-300">Kurang Tepat, Perhatikan Pembahasan:</span>
                                    </>
                                  )}
                                </div>
                                <div className="mt-1 text-slate-800 dark:text-slate-200">
                                  <MathRenderer content={quiz.explanation} />
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Navigation Footer between Subtests */}
                <div className="mt-12 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                  {prevSubtest ? (
                    <Link
                      href={`/materi/${prevSubtest.id.toLowerCase()}`}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span>Sebelumnya: {prevSubtest.name}</span>
                    </Link>
                  ) : (
                    <div />
                  )}

                  {nextSubtest ? (
                    <Link
                      href={`/materi/${nextSubtest.id.toLowerCase()}`}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-500 shadow-md shadow-indigo-600/20 transition"
                    >
                      <span>Lanjut: {nextSubtest.name}</span>
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    <Link
                      href="/bank-soal"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 shadow-md shadow-emerald-600/20 transition"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Semua Materi Selesai! Uji Bank Soal</span>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  );
}
  const Icon = ICON_MAP[subtestMeta.icon] || BookOpen;

  // Tabs list
  const tabs = [
    { id: "konsep", label: "Ringkasan Konsep", icon: Sparkles },
    ...material.sections.map((sec, idx) => ({
      id: `sec-${idx}`,
      label: `Topik ${idx + 1}`,
      icon: BookOpen,
    })),
    ...(material.keyFormulas && material.keyFormulas.length > 0
      ? [{ id: "rumus", label: "Kumpulan Rumus", icon: Calculator }]
      : []),
    { id: "tips", label: "Tips & Trik Cepat", icon: Zap },
    { id: "kuis", label: `Kuis Cepat (${material.conceptQuizzes.length})`, icon: HelpCircle },
  ];

  return (
    <div className="min-h-screen pb-20 transition-colors">
      {/* Sticky Top Reading Progress Bar */}
      <div className="sticky top-16 z-30 w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 py-2.5">
        <div className="mx-auto max-w-6xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/materi"
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Daftar Materi</span>
            </Link>
            <div className="h-4 w-px bg-slate-200 dark:bg-slate-800" />
            <span className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-[200px] sm:max-w-none">
              {subtestMeta.name} ({subtestMeta.id})
            </span>
          </div>

          {/* Reader controls */}
          <div className="flex items-center gap-2">
            {/* Font size toggle */}
            <div className="flex items-center rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 text-xs font-medium text-slate-600 dark:text-slate-400 border border-slate-200/80 dark:border-slate-700">
              <button
                onClick={() => setFontSize("sm")}
                className={cn(
                  "px-2 py-0.5 rounded",
                  fontSize === "sm" ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-bold" : "hover:text-slate-900 dark:hover:text-white"
                )}
                title="Font Kecil"
              >
                A-
              </button>
              <button
                onClick={() => setFontSize("base")}
                className={cn(
                  "px-2 py-0.5 rounded",
                  fontSize === "base" ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-bold" : "hover:text-slate-900 dark:hover:text-white"
                )}
                title="Font Normal"
              >
                A
              </button>
              <button
                onClick={() => setFontSize("lg")}
                className={cn(
                  "px-2 py-0.5 rounded",
                  fontSize === "lg" ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs font-bold" : "hover:text-slate-900 dark:hover:text-white"
                )}
                title="Font Besar"
              >
                A+
              </button>
            </div>

            {/* Complete toggle button */}
            <button
              onClick={toggleComplete}
              className={cn(
                "inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition shadow-xs",
                isCompleted
                  ? "bg-emerald-600 text-white hover:bg-emerald-700"
                  : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
              )}
            >
              <Check className="h-3.5 w-3.5" />
              <span>{isCompleted ? "Tuntas" : "Tandai Selesai"}</span>
            </button>
          </div>
        </div>

        {/* Thin progress line */}
        <div className="absolute bottom-0 left-0 h-0.5 w-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full bg-indigo-600 transition-all duration-150"
            style={{ width: `${readingProgress}%` }}
          />
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-8 space-y-8">
        {/* Subtest Hero Header */}
        <div className="open-card p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div
                className={cn(
                  "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr text-white shadow-md shadow-indigo-500/20",
                  subtestMeta.color
                )}
              >
                <Icon className="h-7 w-7" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span
                    className={cn(
                      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border",
                      subtestMeta.badgeBg
                    )}
                  >
                    {subtestMeta.category}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    Waktu Baca: ~{material.estimatedReadTimeMinutes} Menit
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    Tingkat: <strong className="text-slate-900 dark:text-white">{material.difficulty}</strong>
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {material.title}
                </h1>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
                  {material.summary}
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap lg:flex-col gap-2.5 shrink-0">
              <Link
                href={`/bank-soal?subtest=${subtestMeta.id}`}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 shadow-md shadow-indigo-600/25 transition"
              >
                <HelpCircle className="h-4 w-4" />
                Latihan Soal {subtestMeta.id}
              </Link>
              <Link
                href={`/ai-instinct?topic=${encodeURIComponent(material.title)}`}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/80 text-xs font-bold hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition"
              >
                <Bot className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                Tanya AI Instinct
              </Link>
            </div>
          </div>

          {/* Tags */}
          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Fokus Materi:</span>
            {material.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>

        {/* Main Content Layout: Interactive Tabs & Reading Area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Navigation Sidebar / Tabs */}
          <div className="lg:col-span-3">
            <div className="sticky top-32 space-y-2">
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider px-3 mb-2">
                Daftar Bab &amp; Modul
              </p>
              <div className="flex flex-row lg:flex-col overflow-x-auto lg:overflow-visible gap-1 pb-2 lg:pb-0 scrollbar-none">
                {tabs.map((tab) => {
                  const TabIcon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id);
                        window.scrollTo({ top: 220, behavior: "smooth" });
                      }}
                      className={cn(
                        "flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition text-left whitespace-nowrap",
                        isActive
                          ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20 font-bold"
                          : "bg-white dark:bg-slate-900/80 text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800"
                      )}
                    >
                      <TabIcon className={cn("h-4 w-4 shrink-0", isActive ? "text-white" : "text-slate-400 dark:text-slate-500")} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Practice Soal Card */}
              <div className="hidden lg:block mt-6 p-4 rounded-2xl bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-950/40 dark:to-blue-950/40 border border-indigo-100 dark:border-indigo-900/60">
                <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300 font-bold text-xs mb-1">
                  <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  Bank Soal Terkait
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mb-3 leading-relaxed">
                  Sudah membaca materi? Langsung uji penguasaanmu dengan soal HOTS berstandar UTBK 2026.
                </p>
                <Link
                  href={`/bank-soal?subtest=${subtestMeta.id}`}
                  className="block text-center py-2 px-3 rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-500 shadow-md shadow-indigo-600/20 transition"
                >
                  Buka Soal {subtestMeta.id}
                </Link>
              </div>
            </div>
          </div>

          {/* Reading Display Container */}
          <div className="lg:col-span-9">
            <div
              className={cn(
                "open-card p-6 sm:p-10 leading-relaxed",
                fontSize === "sm" ? "text-sm" : fontSize === "lg" ? "text-lg" : "text-base"
              )}
            >
              {/* TAB 1: Key Concepts */}
              {activeTab === "konsep" && (
                <div>
                  <div className="flex items-center gap-2.5 text-indigo-600 dark:text-indigo-400 font-bold text-xs uppercase tracking-wider mb-2">
                    <Sparkles className="h-4 w-4" />
                    Ikhtisar Konseptual
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mb-4">
                    Poin Kunci &amp; Fondasi Teori {subtestMeta.name}
                  </h2>
                  <p className="text-slate-700 dark:text-slate-300 mb-6 text-xs sm:text-sm leading-relaxed">
                    Sebelum masuk ke pembahasan mendalam, pastikan kamu memahami fondasi penting
                    berikut yang menjadi dasar pembuatan soal ujian oleh BPPP:
                  </p>

                  <div className="space-y-3.5 mb-8">
                    {material.keyConcepts.map((concept, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 hover:border-indigo-500/40 transition"
                      >
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white shrink-0 mt-0.5">
                          {idx + 1}
                        </div>
                        <div className="text-slate-900 dark:text-white font-medium leading-relaxed">
                          <MathRenderer content={concept} />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Summary Callout */}
                  <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 text-sm">
                    <div className="flex items-center gap-2 font-bold mb-1 text-amber-700 dark:text-amber-400">
                      <Lightbulb className="h-4 w-4 text-amber-500" />
                      Peringatan Tutor SNBT:
                    </div>
                    <p className="text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
                      Sebagian besar kegagalan peserta pada subtes ini bukan karena kekurangan waktu,
                      melainkan terjebak pada pilihan jawaban pengecoh (*distractor*) yang tampak benar
                      secara umum namun melanggar premis logis yang tertera di soal.
                    </p>
                  </div>
                </div>
              )}

              {/* TAB SECTIONS: Section 1, 2, ... */}
              {material.sections.map((section, idx) => {
                if (activeTab !== `sec-${idx}`) return null;
                return (
                  <div key={section.id}>
                    <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-xs uppercase tracking-wider mb-2">
                      <BookOpen className="h-4 w-4" />
                      Bagian {idx + 1} dari {material.sections.length}
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mb-6">
                      {section.title}
                    </h2>

                    {/* Section Text Content */}
                    <div className="prose prose-slate dark:prose-invert max-w-none text-slate-800 dark:text-white space-y-4 mb-8 leading-relaxed whitespace-pre-line font-normal">
                      <MathRenderer content={section.content} />
                    </div>

                    {/* Section Examples */}
                    {section.examples && section.examples.length > 0 && (
                      <div className="mt-8 space-y-6">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                          <Lightbulb className="h-5 w-5 text-amber-500" />
                          Contoh Soal Model UTBK &amp; Pembahasan
                        </h3>

                        {section.examples.map((ex, exIdx) => (
                          <div
                            key={exIdx}
                            className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/60 p-5 sm:p-6"
                          >
                            <div className="inline-block px-2.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 text-xs font-bold mb-3 border border-indigo-200/60 dark:border-indigo-800/60">
                              Soal Latihan #{exIdx + 1}
                            </div>
                            <p className="font-semibold text-slate-900 dark:text-white mb-3">
                              <MathRenderer content={ex.problem} />
                            </p>

                            {ex.options && (
                              <div className="space-y-1.5 mb-4 pl-2">
                                {ex.options.map((opt, optIdx) => {
                                  const letter = String.fromCharCode(65 + optIdx);
                                  return (
                                    <div key={optIdx} className="text-xs text-slate-800 dark:text-slate-200 flex items-start gap-2">
                                      <span className="font-bold text-slate-500 dark:text-slate-400">({letter})</span>
                                      <span><MathRenderer content={opt} /></span>
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 text-xs text-slate-800 dark:text-white">
                              <p className="font-bold text-emerald-700 dark:text-emerald-400 mb-1 flex items-center gap-1.5">
                                <CheckCircle2 className="h-4 w-4" />
                                Kunci Solusi: {ex.solution}
                              </p>
                              <div className="mt-1 leading-relaxed text-slate-700 dark:text-slate-200">
                                <MathRenderer content={ex.explanation} />
                              </div>
                              {ex.tip && (
                                <p className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-amber-800 dark:text-amber-300 font-medium italic">
                                  💡 Trik Cepat: {ex.tip}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* TAB: Formulas */}
              {activeTab === "rumus" && material.keyFormulas && (
                <div>
                  <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-xs uppercase tracking-wider mb-2">
                    <Calculator className="h-4 w-4" />
                    Kamus Rumus Praktis
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mb-4">
                    Kumpulan Rumus Penting &amp; Identitas KaTeX
                  </h2>
                  <p className="text-slate-700 dark:text-slate-300 text-sm mb-6">
                    Rumus-rumus di bawah ini sering menjadi kunci eliminasi jawaban dalam waktu kurang dari
                    1 menit:
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {material.keyFormulas.map((f, idx) => (
                      <div
                        key={idx}
                        className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/60 p-5 hover:border-indigo-400 transition"
                      >
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          {f.name}
                        </span>
                        <div className="my-3 py-3 px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-2xs text-center text-slate-900 dark:text-white">
                          <MathRenderer math={f.formula} block />
                        </div>
                        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                          {f.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB: Tips & Cheatsheet */}
              {activeTab === "tips" && (
                <div>
                  <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-xs uppercase tracking-wider mb-2">
                    <Zap className="h-4 w-4" />
                    Cheat Sheet Rahasia
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mb-4">
                    Tips Kilat &amp; Strategi Efisiensi Waktu
                  </h2>
                  <p className="text-slate-700 dark:text-slate-300 text-sm mb-6">
                    Terapkan strategi berikut saat menghadapi lembar ujian tryout sesungguhnya:
                  </p>

                  <div className="space-y-4">
                    {material.cheatsheetTips.map((tip, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3.5 p-4 rounded-2xl bg-gradient-to-r from-amber-50/60 to-orange-50/60 dark:from-amber-950/40 dark:to-orange-950/40 border border-amber-200/80 dark:border-amber-900/60"
                      >
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500 text-white font-bold text-xs shadow-xs shrink-0 mt-0.5">
                          {idx + 1}
                        </div>
                        <div className="text-sm font-medium text-amber-950 dark:text-amber-100 leading-relaxed">
                          <MathRenderer content={tip} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB: Quick Concept Quizzes */}
              {activeTab === "kuis" && (
                <div>
                  <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-xs uppercase tracking-wider mb-2">
                    <HelpCircle className="h-4 w-4" />
                    Uji Pemahaman Kilat
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white mb-2">
                    Concept Check Quizzes
                  </h2>
                  <p className="text-slate-700 dark:text-slate-300 text-sm mb-6">
                    Pilih opsi jawaban untuk langsung mengecek kebenaran konsep dan melihat pembahasan
                    rinci.
                  </p>

                  <div className="space-y-8">
                    {material.conceptQuizzes.map((quiz, qIdx) => {
                      const selectedIdx = quizAnswers[quiz.id];
                      const isAnswered = selectedIdx !== undefined;
                      const isCorrect = isAnswered && selectedIdx === quiz.correctIndex;

                      return (
                        <div
                          key={quiz.id}
                          className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 p-5 sm:p-6"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-1 rounded-full border border-indigo-200/60 dark:border-indigo-800/60">
                              Kuis #{qIdx + 1}
                            </span>
                            {isAnswered && (
                              <button
                                onClick={() => resetQuiz(quiz.id)}
                                className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                              >
                                <RotateCcw className="h-3 w-3" />
                                Coba Lagi
                              </button>
                            )}
                          </div>

                          <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white mb-4 whitespace-pre-line leading-relaxed">
                            <MathRenderer content={quiz.question} />
                          </div>

                          {/* Options */}
                          <div className="space-y-2 mb-4">
                            {quiz.options.map((opt, optIdx) => {
                              const letter = String.fromCharCode(65 + optIdx);
                              const isThisSelected = selectedIdx === optIdx;
                              const isThisCorrect = optIdx === quiz.correctIndex;

                              let buttonStyle = "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-400 hover:bg-indigo-50/30 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100";

                              if (isAnswered) {
                                if (isThisCorrect) {
                                  buttonStyle = "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-950 dark:text-emerald-100 font-semibold ring-2 ring-emerald-400/20";
                                } else if (isThisSelected) {
                                  buttonStyle = "border-rose-500 bg-rose-50 dark:bg-rose-950/50 text-rose-950 dark:text-rose-100 font-semibold ring-2 ring-rose-400/20";
                                } else {
                                  buttonStyle = "border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900/40 text-slate-400 dark:text-slate-600 opacity-60";
                                }
                              }

                              return (
                                <button
                                  key={optIdx}
                                  type="button"
                                  disabled={isAnswered}
                                  onClick={() => handleQuizSelect(quiz.id, optIdx)}
                                  className={cn(
                                    "w-full text-left p-3 rounded-xl border text-xs sm:text-sm flex items-start gap-3 transition-all",
                                    buttonStyle
                                  )}
                                >
                                  <span
                                    className={cn(
                                      "flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-bold text-xs",
                                      isAnswered && isThisCorrect
                                        ? "bg-emerald-600 text-white"
                                        : isAnswered && isThisSelected
                                        ? "bg-rose-600 text-white"
                                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                                    )}
                                  >
                                    {letter}
                                  </span>
                                  <span className="pt-0.5 leading-snug">
                                    <MathRenderer content={opt} />
                                  </span>
                                </button>
                              );
                            })}
                          </div>

                          {/* Feedback Banner */}
                          {isAnswered && (
                            <div
                              className={cn(
                                "p-4 rounded-xl text-xs leading-relaxed animate-in fade-in duration-200",
                                isCorrect
                                  ? "bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100"
                                  : "bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-950 dark:text-rose-100"
                              )}
                            >
                              <div className="flex items-center gap-1.5 font-bold mb-1.5 text-sm">
                                {isCorrect ? (
                                  <>
                                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                    <span className="text-emerald-700 dark:text-emerald-300">Jawabanmu Benar!</span>
                                  </>
                                ) : (
                                  <>
                                    <XCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                                    <span className="text-rose-700 dark:text-rose-300">Kurang Tepat, Perhatikan Pembahasan:</span>
                                  </>
                                )}
                              </div>
                              <div className="mt-1 text-slate-800 dark:text-slate-200">
                                <MathRenderer content={quiz.explanation} />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Navigation Footer between Subtests */}
              <div className="mt-12 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                {prevSubtest ? (
                  <Link
                    href={`/materi/${prevSubtest.id.toLowerCase()}`}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Sebelumnya: {prevSubtest.name}</span>
                  </Link>
                ) : (
                  <div />
                )}

                {nextSubtest ? (
                  <Link
                    href={`/materi/${nextSubtest.id.toLowerCase()}`}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-500 shadow-md shadow-indigo-600/20 transition"
                  >
                    <span>Lanjut: {nextSubtest.name}</span>
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <Link
                    href="/bank-soal"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-500 shadow-md shadow-emerald-600/20 transition"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Semua Materi Selesai! Uji Bank Soal</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
