"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import AuthGuard from "@/components/AuthGuard";
import {
  FileQuestion,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  Bookmark,
  BookmarkCheck,
  Sparkles,
  Bot,
  HelpCircle,
  Lightbulb,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Clock,
  Award,
  Layers,
  ArrowRight,
  TrendingUp,
  Share2,
} from "lucide-react";
import { SUBTESTS } from "@/data/subtests";
import { BANK_SOAL_DATA } from "@/data/bankSoal";
import { Question, SubtestId, QuestionDifficulty, OptionId } from "@/types";
import { MathRenderer } from "@/components/ui/MathRenderer";
import { cn } from "@/lib/utils";
import AskAiButton from "@/components/ai/AskAiButton";

function BankSoalContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Filters from URL or default
  const initialSubtest = searchParams.get("subtest")?.toUpperCase() || "SEMUA";
  const initialDifficulty = searchParams.get("difficulty") || "Semua";

  const [selectedSubtest, setSelectedSubtest] = useState<string>(initialSubtest);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>(initialDifficulty);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [onlyBookmarks, setOnlyBookmarks] = useState<boolean>(false);

  // User state
  // userAnswers: questionId -> selected OptionId ('A', 'B', ...)
  const [userAnswers, setUserAnswers] = useState<Record<string, OptionId>>({});
  // expandedHints: questionId -> boolean (shows AI Socratic hints)
  const [expandedHints, setExpandedHints] = useState<Record<string, boolean>>({});
  // expandedExpl: questionId -> boolean (shows full explanation)
  const [expandedExpl, setExpandedExpl] = useState<Record<string, boolean>>({});
  // bookmarkedIds: string[]
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);
  const [mounted, setMounted] = useState<boolean>(false);

  // Load bookmarks & saved practice answers from localStorage
  useEffect(() => {
    setMounted(true);
    try {
      const savedBm = localStorage.getItem("snbt_bookmarked_questions");
      if (savedBm) setBookmarkedIds(JSON.parse(savedBm));

      const savedAns = localStorage.getItem("snbt_bank_soal_answers");
      if (savedAns) setUserAnswers(JSON.parse(savedAns));
    } catch (e) {
      console.warn("Storage read error:", e);
    }
  }, []);

  // Sync subtest filter if URL query changes
  useEffect(() => {
    const s = searchParams.get("subtest");
    if (s) setSelectedSubtest(s.toUpperCase());
    const d = searchParams.get("difficulty");
    if (d) setSelectedDifficulty(d);
  }, [searchParams]);

  // Bookmark toggle
  const toggleBookmark = (questionId: string) => {
    const updated = bookmarkedIds.includes(questionId)
      ? bookmarkedIds.filter((id) => id !== questionId)
      : [...bookmarkedIds, questionId];

    setBookmarkedIds(updated);
    try {
      localStorage.setItem("snbt_bookmarked_questions", JSON.stringify(updated));
    } catch (e) {
      console.warn("Storage write error:", e);
    }
  };

  // Answer selection & instant feedback
  const handleSelectOption = (question: Question, optionId: OptionId) => {
    // If already answered, allow reselection or keep
    const isFirstTime = userAnswers[question.id] === undefined;
    const isCorrect = optionId === question.correctAnswer;

    const newAnswers = { ...userAnswers, [question.id]: optionId };
    setUserAnswers(newAnswers);

    // Auto expand explanation on answering
    setExpandedExpl((prev) => ({ ...prev, [question.id]: true }));

    try {
      localStorage.setItem("snbt_bank_soal_answers", JSON.stringify(newAnswers));
    } catch (e) {
      console.warn("Storage write error:", e);
    }

    // Trigger celebration confetti if correct
    if (isCorrect) {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.75 },
        colors: ["#2563eb", "#10b981", "#f59e0b", "#8b5cf6"],
      });
    }
  };

  // Reset single question answer
  const handleResetQuestion = (questionId: string) => {
    setUserAnswers((prev) => {
      const copy = { ...prev };
      delete copy[questionId];
      try {
        localStorage.setItem("snbt_bank_soal_answers", JSON.stringify(copy));
      } catch (e) {
        console.warn(e);
      }
      return copy;
    });
    setExpandedExpl((prev) => {
      const copy = { ...prev };
      delete copy[questionId];
      return copy;
    });
    setExpandedHints((prev) => {
      const copy = { ...prev };
      delete copy[questionId];
      return copy;
    });
  };

  // Reset all practice progress
  const handleResetAll = () => {
    if (confirm("Reset semua riwayat latihan soal di halaman ini?")) {
      setUserAnswers({});
      setExpandedExpl({});
      setExpandedHints({});
      try {
        localStorage.removeItem("snbt_bank_soal_answers");
      } catch (e) {
        console.warn(e);
      }
    }
  };

  // Filtered questions
  const filteredQuestions = useMemo(() => {
    return BANK_SOAL_DATA.filter((q) => {
      // Subtest filter
      if (selectedSubtest !== "SEMUA" && q.subtestId.toUpperCase() !== selectedSubtest) {
        return false;
      }
      // Difficulty filter
      if (selectedDifficulty !== "Semua" && q.difficulty !== selectedDifficulty) {
        return false;
      }
      // Bookmark filter
      if (onlyBookmarks && !bookmarkedIds.includes(q.id)) {
        return false;
      }
      // Query search
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesTopic = q.topic.toLowerCase().includes(query);
        const matchesSubtopic = q.subtopic?.toLowerCase().includes(query);
        const matchesQuestion = q.question.toLowerCase().includes(query);
        const matchesPassage = q.passage?.toLowerCase().includes(query);
        const matchesOptions = q.options.some((opt) => opt.text.toLowerCase().includes(query));

        if (!matchesTopic && !matchesSubtopic && !matchesQuestion && !matchesPassage && !matchesOptions) {
          return false;
        }
      }
      return true;
    });
  }, [selectedSubtest, selectedDifficulty, onlyBookmarks, bookmarkedIds, searchQuery]);

  // Practice Statistics
  const stats = useMemo(() => {
    let answeredCount = 0;
    let correctCount = 0;

    filteredQuestions.forEach((q) => {
      const ans = userAnswers[q.id];
      if (ans) {
        answeredCount++;
        if (ans === q.correctAnswer) correctCount++;
      }
    });

    const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 0;

    return {
      total: filteredQuestions.length,
      answered: answeredCount,
      correct: correctCount,
      wrong: answeredCount - correctCount,
      accuracy,
    };
  }, [filteredQuestions, userAnswers]);

  const difficulties: string[] = ["Semua", "Mudah", "Sedang", "HOTS"];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 md:py-12 space-y-8">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl border border-indigo-500/20 bg-gradient-to-r from-indigo-900/60 via-purple-900/40 to-slate-900/70 p-6 sm:p-8 backdrop-blur-xl shadow-lg">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-300 mb-3 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>Koleksi Soal HOTS Terupdate Sesuai Kisi-kisi BPPP 2026</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white">
              Bank Soal UTBK Interaktif
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-indigo-100/80 max-w-2xl leading-relaxed">
              Asah kecepatan dan ketepatan berpikir kritis dengan mode latihan mandiri, pembahasan
              notasi matematis KaTeX, dan asistensi penalaran sokratik AI Instinct.
            </p>
          </div>

          {/* Quick Stats Pill */}
          <div className="flex flex-wrap lg:flex-col gap-2.5 rounded-2xl border border-white/10 bg-white/10 dark:bg-slate-900/40 p-4 backdrop-blur-md min-w-[220px]">
            <div className="flex items-center justify-between gap-4 text-xs">
              <span className="text-indigo-100 font-medium">Soal Dijawab:</span>
              <span className="font-bold text-white font-mono">
                {stats.answered} / {stats.total}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 text-xs">
              <span className="text-indigo-100 font-medium">Tingkat Akurasi:</span>
              <span className="font-bold text-emerald-300 font-mono">{stats.accuracy}%</span>
            </div>
            <div className="flex items-center justify-between gap-4 text-xs">
              <span className="text-indigo-100 font-medium">Tersimpan:</span>
              <span className="font-bold text-amber-300 font-mono">{bookmarkedIds.length} Soal</span>
            </div>
          </div>
        </div>
      </div>

      {/* Live Filter Controls */}
      <div className="open-card p-5 space-y-4">
          {/* Subtest Selector Pills */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-blue-600" />
                Pilih Subtes UTBK
              </span>
              <span className="text-xs text-slate-400">
                {filteredQuestions.length} Soal Ditemukan
              </span>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              <button
                onClick={() => setSelectedSubtest("SEMUA")}
                className={cn(
                  "px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap",
                  selectedSubtest === "SEMUA"
                    ? "bg-blue-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                )}
              >
                Semua Subtes ({BANK_SOAL_DATA.length})
              </button>

              {SUBTESTS.map((sub) => {
                const count = BANK_SOAL_DATA.filter((q) => q.subtestId === sub.id).length;
                return (
                  <button
                    key={sub.id}
                    onClick={() => setSelectedSubtest(sub.id)}
                    className={cn(
                      "px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap flex items-center gap-1.5",
                      selectedSubtest === sub.id
                        ? "bg-blue-600 text-white shadow-xs"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    )}
                  >
                    <span>{sub.id}</span>
                    <span className="text-[10px] opacity-75">({count})</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Second Row: Difficulty, Bookmark, Search */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-3 border-t border-slate-100">
            {/* Difficulty Tabs */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-500 mr-1 hidden sm:inline">
                Tingkat:
              </span>
              {difficulties.map((diff) => (
                <button
                  key={diff}
                  onClick={() => setSelectedDifficulty(diff)}
                  className={cn(
                    "px-3 py-1 rounded-lg text-xs font-semibold transition",
                    selectedDifficulty === diff
                      ? "bg-slate-800 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  )}
                >
                  {diff}
                </button>
              ))}

              {/* Bookmark Toggle */}
              <button
                onClick={() => setOnlyBookmarks(!onlyBookmarks)}
                className={cn(
                  "ml-2 flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition",
                  onlyBookmarks
                    ? "bg-amber-100 text-amber-800 border border-amber-300"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                )}
              >
                <Bookmark className={cn("h-3.5 w-3.5", onlyBookmarks && "fill-amber-600 text-amber-600")} />
                <span>Tersimpan ({bookmarkedIds.length})</span>
              </button>
            </div>

            {/* Search Input & Reset */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari topik, rumus, kata..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 transition"
                />
              </div>

              {stats.answered > 0 && (
                <button
                  onClick={handleResetAll}
                  title="Reset Semua Latihan"
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 transition"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Questions List */}
        <div className="space-y-6">
          {filteredQuestions.map((q, qIndex) => {
            const subtestInfo = SUBTESTS.find((s) => s.id === q.subtestId);
            const userAnswer = userAnswers[q.id];
            const isAnswered = userAnswer !== undefined;
            const isCorrect = isAnswered && userAnswer === q.correctAnswer;
            const isBookmarked = bookmarkedIds.includes(q.id);
            const isHintsOpen = !!expandedHints[q.id];
            const isExplOpen = !!expandedExpl[q.id];

            return (
              <div
                key={q.id}
                className={cn(
                  "open-card overflow-hidden",
                  isAnswered
                    ? isCorrect
                      ? "border-emerald-500/40 ring-1 ring-emerald-500/20"
                      : "border-rose-500/40 ring-1 ring-rose-500/20"
                    : ""
                )}
              >
                {/* Card Header Bar */}
                <div className="bg-slate-50/80 dark:bg-slate-800/60 px-6 py-3 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-indigo-600 text-white font-extrabold text-xs">
                      {qIndex + 1}
                    </span>
                    <span className="rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 px-2 py-0.5 text-xs font-bold">
                      {q.subtestId} - {subtestInfo?.name}
                    </span>
                    <span
                      className={cn(
                        "rounded-md px-2 py-0.5 text-[11px] font-bold",
                        q.difficulty === "HOTS"
                          ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20"
                          : q.difficulty === "Sedang"
                          ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20"
                          : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                      )}
                    >
                      {q.difficulty}
                    </span>
                    {q.sourceYear && (
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                        • {q.sourceYear}
                      </span>
                    )}
                  </div>

                  {/* Bookmark & Actions */}
                  <div className="flex items-center gap-2">
                    {isAnswered && (
                      <button
                        onClick={() => handleResetQuestion(q.id)}
                        className="text-xs text-slate-500 dark:text-slate-400 hover:text-indigo-600 flex items-center gap-1 mr-1"
                        title="Ulangi soal ini"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Coba Ulang</span>
                      </button>
                    )}
                    <button
                      onClick={() => toggleBookmark(q.id)}
                      className={cn(
                        "p-1.5 rounded-lg transition",
                        isBookmarked
                          ? "text-amber-500 bg-amber-500/10"
                          : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                      )}
                      title={isBookmarked ? "Hapus dari simpanan" : "Simpan soal"}
                    >
                      <Bookmark
                        className={cn("h-4 w-4", isBookmarked && "fill-amber-500")}
                      />
                    </button>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6">
                  {/* Topic badge */}
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
                    Topik: {q.topic} {q.subtopic && <span className="normal-case font-normal text-slate-500 dark:text-slate-400">({q.subtopic})</span>}
                  </p>

                  {/* Passage Text (if any) */}
                  {q.passage && (
                    <div className="mb-5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/60 p-4 text-xs sm:text-sm text-slate-800 dark:text-slate-100 leading-relaxed border-l-4 border-l-indigo-600">
                      {q.passageTitle && (
                        <p className="font-bold text-slate-900 dark:text-white mb-2 border-b border-slate-200 dark:border-slate-700 pb-1">
                          Wacana: {q.passageTitle}
                        </p>
                      )}
                      <p className="whitespace-pre-line italic text-slate-700 dark:text-slate-200">
                        <MathRenderer content={q.passage} className="text-slate-900 dark:text-white" />
                      </p>
                    </div>
                  )}

                  {/* Question Prompt */}
                  <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white mb-5 leading-relaxed whitespace-pre-line">
                    <MathRenderer content={q.question} className="text-slate-900 dark:text-white" />
                  </div>

                  {/* Options A - E */}
                  <div className="space-y-2.5 mb-6">
                    {q.options.map((opt) => {
                      const isSelected = userAnswer === opt.id;
                      const isCorrectKey = opt.id === q.correctAnswer;

                      let style =
                        "border-slate-200/80 dark:border-slate-800 hover:border-indigo-500 hover:bg-indigo-50/20 dark:hover:bg-slate-800 text-slate-900 dark:text-white bg-white/80 dark:bg-slate-900/80";

                      if (isAnswered) {
                        if (isCorrectKey) {
                          style =
                            "border-emerald-500 bg-emerald-500/15 text-emerald-950 dark:text-emerald-100 font-semibold ring-2 ring-emerald-500/30";
                        } else if (isSelected) {
                          style =
                            "border-rose-500 bg-rose-500/15 text-rose-950 dark:text-rose-100 font-semibold ring-2 ring-rose-500/30";
                        } else {
                          style = "border-slate-200/50 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/40 text-slate-400 dark:text-slate-500 opacity-60";
                        }
                      }

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleSelectOption(q, opt.id)}
                          className={cn(
                            "w-full text-left p-3.5 rounded-xl border text-xs sm:text-sm flex items-start gap-3 transition-all",
                            style
                          )}
                        >
                          <span
                            className={cn(
                              "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-bold text-xs transition",
                              isAnswered && isCorrectKey
                                ? "bg-emerald-600 text-white"
                                : isAnswered && isSelected
                                ? "bg-rose-600 text-white"
                                : isSelected
                                ? "bg-indigo-600 text-white"
                                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                            )}
                          >
                            {opt.id}
                          </span>
                          <span className="pt-0.5 leading-relaxed flex-1 text-slate-900 dark:text-white">
                            <MathRenderer content={opt.text} className="text-slate-900 dark:text-white" />
                          </span>

                          {isAnswered && isCorrectKey && (
                            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 self-center" />
                          )}
                          {isAnswered && isSelected && !isCorrectKey && (
                            <XCircle className="h-5 w-5 text-rose-600 shrink-0 self-center" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Instant Feedback Alert */}
                  {isAnswered && (
                    <div
                      className={cn(
                        "rounded-xl p-4 text-xs sm:text-sm leading-relaxed mb-4 flex items-center justify-between gap-3 border",
                        isCorrect
                          ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200"
                          : "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200"
                      )}
                    >
                      <div className="flex items-center gap-2 font-bold">
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                            <span>Hebat! Jawabanmu TEPAT ({q.correctAnswer}).</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-5 w-5 text-rose-600" />
                            <span>Jawaban belum tepat. Kunci yang benar adalah ({q.correctAnswer}).</span>
                          </>
                        )}
                      </div>
                      <button
                        onClick={() =>
                          setExpandedExpl((prev) => ({
                            ...prev,
                            [q.id]: !prev[q.id],
                          }))
                        }
                        className="text-xs font-bold underline hover:opacity-80"
                      >
                        {isExplOpen ? "Tutup Pembahasan" : "Buka Pembahasan"}
                      </button>
                    </div>
                  )}

                  {/* Actions Bar: Socratic AI Hints & Explanation Toggle */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      {/* Socratic Hint Button */}
                      <button
                        onClick={() =>
                          setExpandedHints((prev) => ({
                            ...prev,
                            [q.id]: !prev[q.id],
                          }))
                        }
                        className={cn(
                          "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition",
                          isHintsOpen
                            ? "bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300"
                            : "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 border border-indigo-200/50 dark:border-indigo-800/50"
                        )}
                      >
                        <Bot className="h-3.5 w-3.5" />
                        <span>Petunjuk AI Cognitive ({q.hints.length})</span>
                        {isHintsOpen ? (
                          <ChevronUp className="h-3 w-3" />
                        ) : (
                          <ChevronDown className="h-3 w-3" />
                        )}
                      </button>

                      {/* Explanation toggle (if not answered yet) */}
                      {!isAnswered && (
                        <button
                          onClick={() =>
                            setExpandedExpl((prev) => ({
                              ...prev,
                              [q.id]: !prev[q.id],
                            }))
                          }
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                        >
                          <HelpCircle className="h-3.5 w-3.5 text-slate-400" />
                          <span>{isExplOpen ? "Sembunyikan Solusi" : "Intip Solusi"}</span>
                        </button>
                      )}
                    </div>

                    {/* Ask AI Button */}
                    <AskAiButton
                      question={{
                        id: q.id,
                        subtestId: q.subtestId,
                        question: q.question,
                        options: q.options,
                        correctAnswer: q.correctAnswer,
                        userAnswer,
                        explanation: q.explanation,
                        passage: q.passage,
                        passageTitle: q.passageTitle,
                        difficulty: q.difficulty,
                        topic: q.topic,
                        hints: q.hints,
                      }}
                      mode="clue"
                      variant="primary"
                      size="sm"
                      showModeMenu={true}
                    />
                  </div>

                  {/* Socratic Hints Dropdown */}
                  {isHintsOpen && (
                    <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-violet-50 to-indigo-50 dark:from-indigo-950/40 dark:to-violet-950/40 border border-indigo-100 dark:border-indigo-900/60 text-xs text-indigo-950 dark:text-indigo-200 animate-in fade-in duration-200">
                      <div className="flex items-center gap-2 font-bold text-indigo-900 dark:text-indigo-300 mb-2">
                        <Lightbulb className="h-4 w-4 text-amber-500" />
                        Petunjuk Berpikir Sokratik (Tanpa Membocorkan Jawaban Langsung):
                      </div>
                      <ol className="list-decimal pl-5 space-y-1.5 text-slate-700 dark:text-slate-200">
                        {q.hints.map((hint, hIdx) => (
                          <li key={hIdx} className="leading-relaxed">
                            <MathRenderer content={hint} className="text-slate-900 dark:text-white" />
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {/* Step-by-Step KaTeX Explanation */}
                  {isExplOpen && (
                    <div className="mt-4 p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 text-xs sm:text-sm text-slate-900 dark:text-white leading-relaxed animate-in fade-in duration-200">
                      <div className="flex items-center justify-between mb-3 border-b border-slate-200 dark:border-slate-700 pb-2">
                        <span className="font-extrabold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          Pembahasan Resmi Berstandar UTBK (Kunci: {q.correctAnswer})
                        </span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                          Waktu Ideal: ~{q.averageTimeSeconds || 60} detik
                        </span>
                      </div>
                      <div className="whitespace-pre-line space-y-2 text-slate-900 dark:text-white">
                        <MathRenderer content={q.explanation} className="text-slate-900 dark:text-white" />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty state */}
        {filteredQuestions.length === 0 && (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
            <FileQuestion className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">Tidak Ada Soal yang Cocok</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Coba sesuaikan filter subtes, tingkat kesulitan, atau bersihkan kata kunci pencarian.
            </p>
            <button
              onClick={() => {
                setSelectedSubtest("SEMUA");
                setSelectedDifficulty("Semua");
                setOnlyBookmarks(false);
                setSearchQuery("");
              }}
              className="mt-4 px-4 py-2 text-xs font-semibold text-blue-600 bg-blue-50 rounded-xl hover:bg-blue-100 transition"
            >
              Reset Semua Filter
            </button>
          </div>
        )}
      </div>
    );
  }

export default function BankSoalPage() {
  return (
   <AuthGuard>
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center p-8 text-center text-slate-500 text-sm">
            Memuat Bank Soal UTBK...
          </div>
        }
      >
        <BankSoalContent />
      </Suspense>
    </AuthGuard>
  );
}
