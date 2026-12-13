"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  CheckCircle,
  AlertTriangle,
  Maximize2,
  Minimize2,
  Grid,
  Menu,
  X,
  Send,
  User,
  Shield,
  ZoomIn,
  ZoomOut,
  AlertCircle,
  ArrowRight,
  BookOpen,
  Lock,
} from "lucide-react";
import MathRenderer from "@/components/MathRenderer";
import AuthGuard from "@/components/AuthGuard";
import {
  TRYOUT_PACKAGES,
  calculateExamResults,
  saveResultToStorage,
  PTN_BENCHMARKS,
} from "@/data/tryoutData";
import {
  TryOutPackage,
  Question,
  PTNPassingGrade,
} from "@/types/tryout";

function ExamRoomContent() {
  const params = useParams();
  const router = useRouter();
  const toId = (params?.toId as string) || "to-akbar-2026";

  // Find Try Out Package
  const examPackage: TryOutPackage =
    TRYOUT_PACKAGES.find((p) => p.id === toId) || TRYOUT_PACKAGES[0];

  // Exam Progress State
  const [currentSubtestIndex, setCurrentSubtestIndex] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  // Answers & Flagged Maps
  const [answers, setAnswers] = useState<Record<string, "A" | "B" | "C" | "D" | "E" | null>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});

  // Timers: seconds remaining for each subtest
  const [subtestTimers, setSubtestTimers] = useState<number[]>([]);
  const [totalElapsedSeconds, setTotalElapsedSeconds] = useState(0);

  // UI state
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isGridOpen, setIsGridOpen] = useState(false);
  const [fontSizeLevel, setFontSizeLevel] = useState<"normal" | "large" | "xlarge">("normal");
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showTimeExpiredModal, setShowTimeExpiredModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [chosenTargetPTN, setChosenTargetPTN] = useState<PTNPassingGrade>(PTN_BENCHMARKS[0]);

  // Current subtest and questions
  const currentSubtest = examPackage.subtests[currentSubtestIndex];
  const questions: Question[] = currentSubtest ? currentSubtest.questions : [];
  const currentQuestion: Question | undefined = questions[currentQuestionIndex];

  // Storage key for persistence
  const storageKey = `snbt_exam_session_${examPackage.id}`;

  // Initialize or restore session from localStorage
  useEffect(() => {
    // Retrieve target PTN if chosen
    try {
      const storedPTN = sessionStorage.getItem("snbt_target_ptn");
      if (storedPTN) {
        setChosenTargetPTN(JSON.parse(storedPTN));
      }
    } catch {}

    // Initialize timers per subtest
    const initialTimers = examPackage.subtests.map((s) => s.meta.durationMinutes * 60);

    // Check localStorage for saved session
    try {
      const savedSession = localStorage.getItem(storageKey);
      if (savedSession) {
        const parsed = JSON.parse(savedSession);
        if (parsed && parsed.packageId === examPackage.id) {
          setCurrentSubtestIndex(parsed.currentSubtestIndex || 0);
          setCurrentQuestionIndex(parsed.currentQuestionIndex || 0);
          setAnswers(parsed.answers || {});
          setFlagged(parsed.flagged || {});
          setSubtestTimers(parsed.subtestTimers || initialTimers);
          setTotalElapsedSeconds(parsed.totalElapsedSeconds || 0);
          return;
        }
      }
    } catch (e) {
      console.warn("Could not restore session from localStorage:", e);
    }

    setSubtestTimers(initialTimers);
  }, [examPackage.id, storageKey]);

  // Persist session state to localStorage on changes
  useEffect(() => {
    if (subtestTimers.length === 0) return;
    try {
      const sessionData = {
        packageId: examPackage.id,
        currentSubtestIndex,
        currentQuestionIndex,
        answers,
        flagged,
        subtestTimers,
        totalElapsedSeconds,
        updatedAt: Date.now(),
      };
      localStorage.setItem(storageKey, JSON.stringify(sessionData));
    } catch (e) {
      console.warn("Failed saving session state:", e);
    }
  }, [
    examPackage.id,
    currentSubtestIndex,
    currentQuestionIndex,
    answers,
    flagged,
    subtestTimers,
    totalElapsedSeconds,
    storageKey,
  ]);

  // Final submission logic
  const handleFinalSubmit = useCallback(() => {
    setIsSubmitting(true);
    try {
      const finalResult = calculateExamResults(
        examPackage,
        answers,
        flagged,
        totalElapsedSeconds,
        chosenTargetPTN
      );

      // Save to permanent storage
      saveResultToStorage(finalResult);

      // Clean up session in progress
      localStorage.removeItem(storageKey);

      // Route to result report
      router.push(`/tryout/${examPackage.id}/result?resId=${finalResult.id}`);
    } catch (err) {
      console.error("Error during final submission:", err);
      setIsSubmitting(false);
    }
  }, [examPackage, answers, flagged, totalElapsedSeconds, chosenTargetPTN, storageKey, router]);

  // Handle advancing to next subtest or final submit when current subtest finishes
  const handleProceedSubtest = useCallback(() => {
    setShowSubmitModal(false);
    setShowTimeExpiredModal(false);

    if (currentSubtestIndex < examPackage.subtests.length - 1) {
      // Advance to next subtest
      setCurrentSubtestIndex((prev) => prev + 1);
      setCurrentQuestionIndex(0);
    } else {
      // All subtests finished -> Final submit
      handleFinalSubmit();
    }
  }, [currentSubtestIndex, examPackage.subtests.length, handleFinalSubmit]);

  // Countdown timer tick effect (Subtest timer enforcement)
  useEffect(() => {
    if (subtestTimers.length === 0 || isSubmitting) return;

    const interval = setInterval(() => {
      setTotalElapsedSeconds((prev) => prev + 1);

      setSubtestTimers((prevTimers) => {
        const copy = [...prevTimers];
        const currentRemaining = copy[currentSubtestIndex];

        if (currentRemaining <= 1) {
          // Time expired for this subtest!
          copy[currentSubtestIndex] = 0;
          clearInterval(interval);
          setShowTimeExpiredModal(true);
          return copy;
        }

        copy[currentSubtestIndex] = currentRemaining - 1;
        return copy;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [currentSubtestIndex, subtestTimers.length, isSubmitting]);

  // Current timer values
  const currentSecondsLeft = subtestTimers[currentSubtestIndex] ?? 600;
  const currentSubtestTotalSecs = (currentSubtest?.meta.durationMinutes ?? 10) * 60;
  const timerPercentage = Math.max(
    0,
    Math.min(100, (currentSecondsLeft / currentSubtestTotalSecs) * 100)
  );

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // Toggle fullscreen mode
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Handle answer selection
  const handleSelectOption = (key: "A" | "B" | "C" | "D" | "E") => {
    if (!currentQuestion) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: key,
    }));
  };

  // Toggle Ragu-Ragu
  const handleToggleFlagged = () => {
    if (!currentQuestion) return;
    setFlagged((prev) => ({
      ...prev,
      [currentQuestion.id]: !prev[currentQuestion.id],
    }));
  };

  // Navigation within subtest
  const handlePrevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  // Stats for the active subtest
  const answeredInSubtest = questions.filter((q) => answers[q.id] != null).length;
  const flaggedInSubtest = questions.filter((q) => flagged[q.id]).length;
  const unansweredInSubtest = questions.length - answeredInSubtest;

  const isCurrentFlagged = currentQuestion ? Boolean(flagged[currentQuestion.id]) : false;
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : null;

  const isLastSubtest = currentSubtestIndex === examPackage.subtests.length - 1;

  // Text size classes
  const textSizeClass =
    fontSizeLevel === "normal"
      ? "text-base leading-relaxed"
      : fontSizeLevel === "large"
      ? "text-lg leading-loose"
      : "text-xl leading-loose";

  return (
    <div className="fixed inset-0 z-50 bg-slate-50 dark:bg-[#090d16] text-slate-900 dark:text-slate-100 flex flex-col font-sans select-none overflow-hidden transition-colors">
      {/* 1. Authentic UTBK Top CBT Header */}
      <header className="h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between shrink-0 shadow-xs z-30">
        {/* Left: Branding & Subtest Title */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white font-black flex items-center justify-center text-sm shadow-md shadow-indigo-500/25">
            CBT
          </div>
          <div className="hidden sm:block">
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                SIMULASI CBT UTBK SNBT
              </h1>
              <span className="hidden xl:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-bold text-slate-500 dark:text-slate-400">
                <Lock className="w-3 h-3 text-amber-500" />
                AI Cognitive Terkunci
              </span>
            </div>
            <p className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 truncate max-w-xs md:max-w-md">
              Subtes {currentSubtestIndex + 1}/{examPackage.subtests.length}: {currentSubtest?.meta.name}
            </p>
          </div>
        </div>

        {/* Center: Subtest Countdown Timer Display */}
        <div className="flex items-center gap-3">
          <div
            className={`flex items-center gap-2.5 px-4 py-1.5 rounded-full border transition-all ${
              currentSecondsLeft <= 60
                ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30 animate-pulse font-black"
                : currentSecondsLeft <= 180
                ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30 font-bold"
                : "bg-slate-100/80 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 font-bold"
            }`}
          >
            <Clock
              className={`w-4 h-4 ${
                currentSecondsLeft <= 60
                  ? "text-rose-500"
                  : currentSecondsLeft <= 180
                  ? "text-amber-500"
                  : "text-indigo-600 dark:text-indigo-400"
              }`}
            />
            <div className="flex flex-col text-right">
              <span className="text-[9px] uppercase tracking-wider text-slate-400 dark:text-slate-500 font-semibold leading-none">
                Sisa Waktu
              </span>
              <span className="text-base sm:text-lg font-mono font-bold leading-tight">
                {formatTime(currentSecondsLeft)}
              </span>
            </div>
          </div>
        </div>

        {/* Right: Candidate Info, Font Size, Fullscreen & Grid Drawer Trigger */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Font Resizer */}
          <div className="hidden md:flex items-center bg-slate-100 dark:bg-slate-800 rounded-xl p-0.5 border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setFontSizeLevel("normal")}
              className={`px-2.5 py-1 text-xs rounded-lg font-bold transition-all ${
                fontSizeLevel === "normal"
                  ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
              title="Ukuran teks normal"
            >
              A
            </button>
            <button
              onClick={() => setFontSizeLevel("large")}
              className={`px-2.5 py-1 text-xs rounded-lg font-bold transition-all ${
                fontSizeLevel === "large"
                  ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
              title="Ukuran teks besar"
            >
              A+
            </button>
            <button
              onClick={() => setFontSizeLevel("xlarge")}
              className={`px-2.5 py-1 text-xs rounded-lg font-bold transition-all ${
                fontSizeLevel === "xlarge"
                  ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs"
                  : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              }`}
              title="Ukuran teks ekstra besar"
            >
              A++
            </button>
          </div>

          {/* Fullscreen Button */}
          <button
            onClick={toggleFullscreen}
            className="p-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors hidden sm:inline-flex"
            title="Layar Penuh"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Candidate Profile Pill */}
          <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs">
              <User className="w-4 h-4" />
            </div>
            <div className="text-left text-xs">
              <div className="font-bold text-slate-800 dark:text-slate-200 leading-tight">Peserta UTBK</div>
              <div className="text-[10px] text-slate-400 font-mono">26-0391-0812</div>
            </div>
          </div>

          {/* Mobile Grid Toggle */}
          <button
            onClick={() => setIsGridOpen(!isGridOpen)}
            className="lg:hidden p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 flex items-center gap-1.5 text-xs font-bold"
          >
            <Grid className="w-4 h-4" />
            <span>Nomor</span>
          </button>
        </div>
      </header>

      {/* Progress countdown bar */}
      <div className="h-1 bg-slate-200 dark:bg-slate-800 w-full overflow-hidden shrink-0">
        <div
          className={`h-full transition-all duration-1000 ${
            currentSecondsLeft <= 60
              ? "bg-rose-500"
              : currentSecondsLeft <= 180
              ? "bg-amber-500"
              : "bg-indigo-600"
          }`}
          style={{ width: `${timerPercentage}%` }}
        />
      </div>

      {/* 2. Main Exam Body (Question Container + Side Question Grid Drawer) */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left/Center: Question Viewing & Answering Area */}
        <main className="flex-1 flex flex-col overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col justify-between">
            {currentQuestion ? (
              <div className="open-card p-6 sm:p-8 mb-6">
                {/* Question Info Bar */}
                <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-xl bg-indigo-600 text-white font-extrabold text-xs sm:text-sm tracking-wide">
                      Soal No. {currentQuestionIndex + 1}
                    </span>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700">
                      {currentQuestion.topic}
                    </span>
                  </div>

                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                    {currentQuestion.difficulty}
                  </span>
                </div>

                {/* Stimulus Context (if any) */}
                {currentQuestion.stimulus && (
                  <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 text-slate-900 dark:text-white text-sm leading-relaxed border-l-4 border-l-indigo-600 shadow-xs">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" />
                      Wacana / Konteks Stimulus:
                    </div>
                    <MathRenderer content={currentQuestion.stimulus} className="text-sm sm:text-base leading-relaxed text-slate-900 dark:text-white" />
                  </div>
                )}

                {/* Question Prompt */}
                <div className="mb-8">
                  <h2 className={`font-semibold text-slate-900 dark:text-white ${textSizeClass}`}>
                    <MathRenderer content={currentQuestion.questionText} className="text-slate-900 dark:text-white" />
                  </h2>
                </div>

                {/* Options A - E List */}
                <div className="space-y-3">
                  {currentQuestion.options.map((opt) => {
                    const isSelected = currentAnswer === opt.key;
                    return (
                      <button
                        key={opt.key}
                        onClick={() => handleSelectOption(opt.key)}
                        className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-4 group ${
                          isSelected
                            ? "bg-indigo-500/15 border-indigo-500 text-slate-900 dark:text-white ring-2 ring-indigo-500/30 shadow-xs"
                            : "border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 hover:border-indigo-500/50 hover:bg-indigo-50/30 dark:hover:bg-slate-800/80 text-slate-900 dark:text-white"
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 transition-colors ${
                            isSelected
                              ? "bg-indigo-600 text-white shadow-xs"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/50 group-hover:text-indigo-600 dark:group-hover:text-white border border-slate-200/80 dark:border-slate-700"
                          }`}
                        >
                          {opt.key}
                        </span>
                        <div className="flex-1 pt-1 text-sm sm:text-base font-medium leading-relaxed text-slate-900 dark:text-white">
                          <MathRenderer content={opt.text} className="text-slate-900 dark:text-white" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="open-card p-12 text-center my-auto">
                <AlertCircle className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                <p className="text-slate-600 dark:text-slate-400 font-semibold">Tidak ada soal yang ditemukan untuk subtes ini.</p>
              </div>
            )}
          </div>
        </main>

        {/* Right: Side Drawer Question Number Grid */}
        <aside
          className={`w-80 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-l border-slate-200/80 dark:border-slate-800 flex flex-col shrink-0 z-20 transition-all duration-300 ${
            isGridOpen
              ? "absolute inset-y-0 right-0 shadow-2xl flex"
              : "hidden lg:flex"
          }`}
        >
          {/* Drawer Header */}
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Daftar Nomor Soal
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {currentSubtest?.meta.name}
              </p>
            </div>
            <button
              onClick={() => setIsGridOpen(false)}
              className="lg:hidden p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Legend Statuses */}
          <div className="p-4 bg-slate-50/50 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-2 text-center">
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
              <div className="text-base font-extrabold font-mono">{answeredInSubtest}</div>
              <div className="text-[10px] font-semibold">Dijawab</div>
            </div>
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400">
              <div className="text-base font-extrabold font-mono">{flaggedInSubtest}</div>
              <div className="text-[10px] font-semibold">Ragu-Ragu</div>
            </div>
            <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-600 dark:text-slate-400">
              <div className="text-base font-extrabold font-mono">{unansweredInSubtest}</div>
              <div className="text-[10px] font-semibold">Kosong</div>
            </div>
          </div>

          {/* Numbers Grid */}
          <div className="flex-1 overflow-y-auto p-4">
            <div className="grid grid-cols-5 gap-2.5">
              {questions.map((q, idx) => {
                const isCurrent = idx === currentQuestionIndex;
                const isAns = answers[q.id] != null;
                const isFlg = Boolean(flagged[q.id]);

                let bgClass = "border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-800/80 text-slate-800 dark:text-white hover:border-indigo-400 dark:hover:border-slate-600";
                if (isFlg) {
                  bgClass = "bg-amber-400 border-amber-500 text-slate-950 font-bold shadow-xs";
                } else if (isAns) {
                  bgClass = "bg-emerald-600 border-emerald-700 text-white font-bold shadow-xs";
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => {
                      setCurrentQuestionIndex(idx);
                      setIsGridOpen(false);
                    }}
                    className={`h-11 rounded-xl border flex flex-col items-center justify-center text-xs font-semibold transition-all relative ${bgClass} ${
                      isCurrent ? "ring-2 ring-indigo-500 ring-offset-2 scale-105 z-10" : ""
                    }`}
                  >
                    <span>{idx + 1}</span>
                    {isAns && (
                      <span className="text-[9px] leading-none opacity-90">
                        {answers[q.id]}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Subtest Quick Switcher Indicator */}
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 text-xs">
            <div className="text-slate-500 dark:text-slate-400 mb-2 font-medium">Progres Subtes:</div>
            <div className="space-y-1.5">
              {examPackage.subtests.map((st, idx) => {
                const isPassed = idx < currentSubtestIndex;
                const isNow = idx === currentSubtestIndex;
                return (
                  <div
                    key={st.meta.id}
                    className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[11px] ${
                      isNow
                        ? "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold border border-indigo-500/20"
                        : isPassed
                        ? "text-slate-400 line-through"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    <span className="truncate max-w-[170px]">{st.meta.name.split(" - ")[1] || st.meta.name}</span>
                    <span>{isPassed ? "Selesai" : isNow ? "Aktif" : "Menunggu"}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {/* 3. Bottom Action Bar */}
      <footer className="h-18 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800 px-4 sm:px-6 py-3 flex items-center justify-between shrink-0 z-30 shadow-xs">
        {/* Sebelumnya */}
        <button
          onClick={handlePrevQuestion}
          disabled={currentQuestionIndex === 0}
          className="btn btn-secondary text-xs sm:text-sm py-2 px-4 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          <span>Sebelumnya</span>
        </button>

        {/* Center: Ragu-Ragu Toggle Button */}
        <button
          onClick={handleToggleFlagged}
          className={`inline-flex items-center gap-2 px-4 sm:px-6 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all ${
            isCurrentFlagged
              ? "bg-amber-400 dark:bg-amber-500 text-slate-950 border-amber-500 shadow-md shadow-amber-500/20"
              : "border-amber-500/30 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10"
          }`}
        >
          <input
            type="checkbox"
            checked={isCurrentFlagged}
            onChange={() => {}}
            className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 border-amber-400"
          />
          <span>Ragu-Ragu</span>
        </button>

        {/* Right: Berikutnya or Selesai Subtes */}
        <div className="flex items-center gap-2 sm:gap-3">
          {currentQuestionIndex < questions.length - 1 ? (
            <button
              onClick={handleNextQuestion}
              className="btn btn-primary text-xs sm:text-sm py-2 px-5"
            >
              <span>Berikutnya</span>
              <ChevronRight className="w-4 h-4 ml-1" />
            </button>
          ) : (
            <button
              onClick={() => setShowSubmitModal(true)}
              className="btn bg-gradient-to-t from-emerald-600 to-emerald-500 text-white text-xs sm:text-sm py-2 px-5 shadow-md shadow-emerald-500/25 hover:from-emerald-500 hover:to-emerald-400"
            >
              <Send className="w-4 h-4 mr-1.5" />
              <span>{isLastSubtest ? "Kumpulkan Ujian" : "Selesai Subtes"}</span>
            </button>
          )}
        </div>
      </footer>

      {/* 4. Confirmation Dialog Before Submitting Subtest / Final Exam */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="open-card max-w-lg w-full overflow-hidden shadow-2xl p-0">
            <div className="p-6 bg-gradient-to-r from-indigo-900 to-purple-900 text-white">
              <h3 className="text-xl font-black">
                {isLastSubtest ? "Konfirmasi Kumpulkan Try Out" : "Selesai Mengerjakan Subtes?"}
              </h3>
              <p className="text-xs text-indigo-200 mt-1">
                {currentSubtest?.meta.name}
              </p>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {isLastSubtest
                  ? "Anda berada di subtes terakhir. Setelah mengumpulkan ujian, seluruh jawaban akan dihitung dengan sistem IRT skala 200–1000 dan tidak dapat diubah lagi."
                  : "Setelah menyelesaikan subtes ini, Anda akan otomatis berpindah ke subtes berikutnya dan TIDAK DAPAT kembali ke subtes ini sesuai aturan resmi UTBK."}
              </p>

              {/* Status Breakdown */}
              <div className="grid grid-cols-3 gap-2.5 py-2">
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-center">
                  <div className="text-lg font-black text-emerald-600 dark:text-emerald-400 font-mono">{answeredInSubtest}</div>
                  <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">Dijawab</div>
                </div>
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-center">
                  <div className="text-lg font-black text-amber-600 dark:text-amber-400 font-mono">{flaggedInSubtest}</div>
                  <div className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">Ragu-Ragu</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center">
                  <div className="text-lg font-black text-slate-700 dark:text-slate-300 font-mono">{unansweredInSubtest}</div>
                  <div className="text-[11px] font-semibold text-slate-800 dark:text-slate-400">Kosong</div>
                </div>
              </div>

              {(flaggedInSubtest > 0 || unansweredInSubtest > 0) && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                  <span>
                    Masih ada soal yang ragu-ragu atau belum dijawab. Pada UTBK, tidak ada sistem minus poin, disarankan menjawab seluruh soal!
                  </span>
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
              <button
                onClick={() => setShowSubmitModal(false)}
                className="btn btn-secondary text-xs sm:text-sm py-2 px-4"
              >
                Periksa Kembali
              </button>
              <button
                onClick={handleProceedSubtest}
                className="btn btn-primary text-xs sm:text-sm py-2 px-5"
              >
                <span>{isLastSubtest ? "Kumpulkan Sekarang" : "Lanjut Subtes"}</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Subtest Time Expired Auto-Submit Modal */}
      {showTimeExpiredModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="open-card max-w-md w-full text-center p-6 sm:p-8 space-y-4">
            <div className="w-16 h-16 rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto mb-2 animate-bounce">
              <Clock className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white">
              Waktu Subtes Telah Habis!
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Alokasi waktu untuk subtes <strong className="text-slate-800 dark:text-slate-200">{currentSubtest?.meta.name}</strong> telah selesai. Sesuai regulasi UTBK resmi, sistem secara otomatis menyimpan seluruh lembar jawaban Anda.
            </p>
            <div className="pt-2">
              <button
                onClick={handleProceedSubtest}
                className="btn btn-primary w-full text-sm py-3"
              >
                <span>{isLastSubtest ? "Lihat Hasil & Rapor Skor" : "Mulai Subtes Selanjutnya"}</span>
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default function ExamRoomPage() {
  return (
    <AuthGuard>
      <ExamRoomContent />
    </AuthGuard>
  );
}