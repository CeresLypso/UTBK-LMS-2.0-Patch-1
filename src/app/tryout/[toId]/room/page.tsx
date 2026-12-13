"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Maximize2,
  Minimize2,
  Grid,
  X,
  Send,
  User,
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

export const RESULT_STORAGE_PREFIX = "snbt_exam_result_";
export const LATEST_RESULT_STORAGE_KEY = "snbt_latest_exam_result";

function ExamRoomContent() {
  const params = useParams();
  const router = useRouter();
  const toId = (params?.toId as string) || "to-akbar-2026";

  const examPackage: TryOutPackage =
    TRYOUT_PACKAGES.find((p) => p.id === toId) || TRYOUT_PACKAGES[0];

  const [currentSubtestIndex, setCurrentSubtestIndex] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const [answers, setAnswers] = useState<
    Record<string, "A" | "B" | "C" | "D" | "E" | null>
  >({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});

  const [subtestTimers, setSubtestTimers] = useState<number[]>([]);
  const [totalElapsedSeconds, setTotalElapsedSeconds] = useState(0);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isGridOpen, setIsGridOpen] = useState(false);
  const [fontSizeLevel, setFontSizeLevel] = useState<"normal" | "large" | "xlarge">("normal");
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showTimeExpiredModal, setShowTimeExpiredModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [chosenTargetPTN, setChosenTargetPTN] = useState<PTNPassingGrade>(PTN_BENCHMARKS[0]);

  const currentSubtest = examPackage.subtests[currentSubtestIndex];
  const questions: Question[] = currentSubtest ? currentSubtest.questions : [];
  const currentQuestion: Question | undefined = questions[currentQuestionIndex];

  const storageKey = `snbt_exam_session_${examPackage.id}`;

  useEffect(() => {
    try {
      const storedPTN = sessionStorage.getItem("snbt_target_ptn");
      if (storedPTN) {
        setChosenTargetPTN(JSON.parse(storedPTN));
      }
    } catch {}

    const initialTimers = examPackage.subtests.map((s) => s.meta.durationMinutes * 60);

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
  }, [examPackage.id, storageKey, examPackage.subtests]);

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

      // Pastikan answers & flagged tetap menempel di objek hasil
      const enrichedResult = {
        ...finalResult,
        packageId: finalResult.packageId || examPackage.id,
        packageTitle: finalResult.packageTitle || examPackage.title,
        answers,
        flagged,
      };

      saveResultToStorage(enrichedResult);

      try {
        localStorage.setItem(
          `${RESULT_STORAGE_PREFIX}${enrichedResult.id}`,
          JSON.stringify(enrichedResult)
        );
        localStorage.setItem(LATEST_RESULT_STORAGE_KEY, JSON.stringify(enrichedResult));
      } catch (storageErr) {
        console.warn("Could not save detailed result fallback:", storageErr);
      }

      localStorage.removeItem(storageKey);

      const targetId = enrichedResult.id || examPackage.id;
      router.push(`/tryout/${examPackage.id}/result?resId=${encodeURIComponent(targetId)}`);
    } catch (err) {
      console.error("Error during final submission:", err);
      setIsSubmitting(false);
    }
  }, [examPackage, answers, flagged, totalElapsedSeconds, chosenTargetPTN, storageKey, router]);

  const handleProceedSubtest = useCallback(() => {
    setShowSubmitModal(false);
    setShowTimeExpiredModal(false);

    if (currentSubtestIndex < examPackage.subtests.length - 1) {
      setCurrentSubtestIndex((prev) => prev + 1);
      setCurrentQuestionIndex(0);
    } else {
      handleFinalSubmit();
    }
  }, [currentSubtestIndex, examPackage.subtests.length, handleFinalSubmit]);

  useEffect(() => {
    if (subtestTimers.length === 0 || isSubmitting) return;

    const interval = setInterval(() => {
      setTotalElapsedSeconds((prev) => prev + 1);

      setSubtestTimers((prevTimers) => {
        const copy = [...prevTimers];
        const currentRemaining = copy[currentSubtestIndex];

        if (currentRemaining <= 1) {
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

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const handleSelectOption = (key: "A" | "B" | "C" | "D" | "E") => {
    if (!currentQuestion) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: key,
    }));
  };

  const handleToggleFlagged = () => {
    if (!currentQuestion) return;
    setFlagged((prev) => ({
      ...prev,
      [currentQuestion.id]: !prev[currentQuestion.id],
    }));
  };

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

  const answeredInSubtest = questions.filter((q) => answers[q.id] != null).length;
  const flaggedInSubtest = questions.filter((q) => flagged[q.id]).length;
  const unansweredInSubtest = questions.length - answeredInSubtest;

  const isCurrentFlagged = currentQuestion ? Boolean(flagged[currentQuestion.id]) : false;
  const currentAnswer = currentQuestion ? answers[currentQuestion.id] : null;

  const isLastSubtest = currentSubtestIndex === examPackage.subtests.length - 1;

  const textSizeClass =
    fontSizeLevel === "normal"
      ? "text-base leading-relaxed"
      : fontSizeLevel === "large"
      ? "text-lg leading-loose"
      : "text-xl leading-loose";

  return (
    <div className="fixed inset-0 z-50 bg-slate-50 dark:bg-[#090d16] text-slate-900 dark:text-slate-100 flex flex-col font-sans select-none overflow-hidden transition-colors">
      <header className="h-16 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 sm:px-6 flex items-center justify-between shrink-0 shadow-xs z-30">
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

        <div className="flex items-center gap-2 sm:gap-3">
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

          <button
            onClick={toggleFullscreen}
            className="p-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors hidden sm:inline-flex"
            title="Layar Penuh"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-slate-200 dark:border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs">
              <User className="w-4 h-4" />
            </div>
            <div className="text-left text-xs">
              <div className="font-bold text-slate-800 dark:text-slate-200 leading-tight">Peserta UTBK</div>
              <div className="text-[10px] text-slate-400 font-mono">26-0391-0812</div>
            </div>
          </div>

          <button
            onClick={() => setIsGridOpen(!isGridOpen)}
            className="lg:hidden p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 flex items-center gap-1.5 text-xs font-bold"
          >
            <Grid className="w-4 h-4" />
            <span>Nomor</span>
          </button>
        </div>
      </header>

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

      <div className="flex-1 flex overflow-hidden relative">
        <main className="flex-1 flex flex-col overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col justify-between">
            {currentQuestion ? (
              <div className="open-card p-6 sm:p-8 mb-6">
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

                {currentQuestion.stimulus && (
                  <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 text-slate-900 dark:text-white text-sm leading-relaxed border-l-4 border-l-indigo-600 shadow-xs">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" />
                      Wacana / Konteks Stimulus:
                    </div>
                    <MathRenderer content={currentQuestion.stimulus} className="text-sm sm:text-base leading-relaxed text-slate-900 dark:text-white" />
                  </div>
                )}

                <div className="mb-8">
                  <h2 className={`font-semibold text-slate-900 dark:text-white ${textSizeClass}`}>
                    <MathRenderer content={currentQuestion.questionText} className="text-slate-900 dark:text-white" />
                  </h2>
                </div>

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

        <aside
          className={`w-80 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-l border-slate-200/80 dark:border-slate-800 flex flex-col shrink-0 z-20 transition-all duration-300 ${
            isGridOpen
              ? "absolute inset-y-0 right-0 shadow-2xl flex"
              : "hidden lg:flex"
          }`}
        >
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

      <footer className="h-18 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800 px-4 sm:px-6 py-3 flex items-center justify-between shrink-0 z-30 shadow-xs">
        <button
          onClick={handlePrevQuestion}
          disabled={currentQuestionIndex === 0}
          className="btn btn-secondary text-xs sm:text-sm py-2 px-4 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          <span>Sebelumnya</span>
        </button>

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
```[cite: 16]

---

### 2. Revisi `tryout results.txt` (Baca Data dari `tryoutHistory` + Fallback `localStorage` & Hitung `dynamicTargetEval` dengan Benar)

Di file aslinya, `dynamicTargetEval` terpotong di atas `if (diff >= 25)` dan `result.answers` diset `{}` sehingga detail jawaban per soal di bagian *Pembahasan* tidak terbaca[cite: 17]. Di revisi ini:
* Mencari data rapor dari `tryoutHistory` terlebih dahulu, lalu otomatis jatuh ke `localStorage` (`snbt_exam_result_${resId}`, `snbt_latest_exam_result`, atau array di `localStorage` jika `saveResultToStorage` memakai key lain) supaya tidak mudah menampilkan *"Rapor Tidak Ditemukan"* saat `tryout_results` kosong[cite: 15, 17].
* Mendefinisikan `dynamicTargetEval` secara lengkap dan mengembalikan `answers` dari hasil `localStorage` jika tersedia[cite: 17].

```tsx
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

function readFallbackResultFromStorage(
  resId: string | null,
  toId: string
): { record: TryoutResultRecord | null; localSubResult: Partial<ExamSubmissionResult> | null } {
  if (typeof window === "undefined") {
    return { record: null, localSubResult: null };
  }

  try {
    const candidateKeys: string[] = [];
    if (resId) {
      candidateKeys.push(`${RESULT_STORAGE_PREFIX}${resId}`);
      candidateKeys.push(resId);
    }
    candidateKeys.push(LATEST_RESULT_STORAGE_KEY);

    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && (k.startsWith(RESULT_STORAGE_PREFIX) || k.toLowerCase().includes("tryout"))) {
        if (!candidateKeys.includes(k)) candidateKeys.push(k);
      }
    }

    for (const key of candidateKeys) {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw);

      const items: any[] = Array.isArray(parsed)
        ? parsed
        : parsed && typeof parsed === "object"
        ? [parsed]
        : [];

      for (const item of items) {
        if (!item || typeof item !== "object") continue;

        const matchId = resId && (item.id === resId || item.resId === resId);
        const matchPkg = toId && (item.packageId === toId || item.tryout_id === toId);

        if (matchId || matchPkg || key === LATEST_RESULT_STORAGE_KEY) {
          const subtestScoresMap: Record<string, number> = {};
          if (item.subtest_scores && typeof item.subtest_scores === "object") {
            Object.entries(item.subtest_scores).forEach(([k, v]) => {
              if (typeof v === "number") subtestScoresMap[k] = v;
            });
          } else if (Array.isArray(item.subtestScores)) {
            item.subtestScores.forEach((s: any) => {
              if (s?.subtestId && typeof s?.irtScore === "number") {
                subtestScoresMap[s.subtestId] = s.irtScore;
              }
            });
          }

          const mappedRecord: TryoutResultRecord = {
            id: item.id || resId || `local-${Date.now()}`,
            tryout_id: item.packageId || item.tryout_id || toId || "to-akbar-2026",
            tryout_title: item.packageTitle || item.tryout_title || "Simulasi Try Out UTBK SNBT",
            irt_score:
              typeof item.irt_score === "number"
                ? item.irt_score
                : typeof item.overallIrtScore === "number"
                ? item.overallIrtScore
                : 0,
            total_score:
              typeof item.total_score === "number"
                ? item.total_score
                : typeof item.overallIrtScore === "number"
                ? item.overallIrtScore
                : 0,
            correct_count:
              typeof item.correct_count === "number"
                ? item.correct_count
                : typeof item.totalCorrect === "number"
                ? item.totalCorrect
                : 0,
            wrong_count:
              typeof item.wrong_count === "number"
                ? item.wrong_count
                : typeof item.totalIncorrect === "number"
                ? item.totalIncorrect
                : 0,
            unanswered_count:
              typeof item.unanswered_count === "number"
                ? item.unanswered_count
                : typeof item.totalUnanswered === "number"
                ? item.totalUnanswered
                : 0,
            duration_seconds:
              typeof item.duration_seconds === "number"
                ? item.duration_seconds
                : typeof item.totalDurationSeconds === "number"
                ? item.totalDurationSeconds
                : 0,
            subtest_scores: subtestScoresMap,
            completed_at: item.completed_at || item.submittedAt || new Date().toISOString(),
          };

          return {
            record: mappedRecord,
            localSubResult: {
              answers: item.answers && typeof item.answers === "object" ? item.answers : {},
              flagged: item.flagged && typeof item.flagged === "object" ? item.flagged : {},
            },
          };
        }
      }
    }
  } catch (err) {
    console.warn("Error reading result fallback from localStorage:", err);
  }

  return { record: null, localSubResult: null };
}

export default function ExamResultPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { tryoutHistory, isLoading: isHistoryLoading } = useAuth();

  const toId = (params?.toId as string) || "";
  const resId = searchParams.get("resId");

  const [record, setRecord] = useState<TryoutResultRecord | null>(null);
  const [localAnswers, setLocalAnswers] = useState<Record<string, "A" | "B" | "C" | "D" | "E" | null>>({});
  const [localFlagged, setLocalFlagged] = useState<Record<string, boolean>>({});
  const [selectedPtn, setSelectedPtn] = useState<PTNPassingGrade>(PTN_BENCHMARKS[0]);
  const [activeTabSubtest, setActiveTabSubtest] = useState<string>("all");
  const [activeFilterStatus, setActiveFilterStatus] = useState<
    "all" | "correct" | "incorrect" | "unanswered"
  >("all");
  const [copiedShare, setCopiedShare] = useState(false);

  const examPackage: TryOutPackage =
    TRYOUT_PACKAGES.find((p) => p.id === toId) || TRYOUT_PACKAGES[0];

  useEffect(() => {
    const fallback = readFallbackResultFromStorage(resId, toId);
    if (fallback.localSubResult) {
      setLocalAnswers(fallback.localSubResult.answers || {});
      setLocalFlagged(fallback.localSubResult.flagged || {});
    }

    if (isHistoryLoading) {
      if (fallback.record) setRecord(fallback.record);
      return;
    }

    const foundFromDb =
      (resId ? tryoutHistory.find((r) => r.id === resId) : undefined) ||
      tryoutHistory.find((r) => r.tryout_id === toId || r.id === toId);

    const resolvedRecord = foundFromDb || fallback.record || null;
    setRecord(resolvedRecord);

    if (resolvedRecord) {
      const matchedPtn = PTN_BENCHMARKS.find(
        (p) => p.university.toLowerCase() === (resolvedRecord.tryout_title || "").toLowerCase()
      );
      if (matchedPtn) setSelectedPtn(matchedPtn);
      try {
        confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
      } catch {}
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
      answers: localAnswers,
      flagged: localFlagged,
      targetEvaluation: {
        university: selectedPtn.university,
        major: selectedPtn.major,
        targetScore: selectedPtn.minimumScore,
        acceptanceProbability: 0,
        status: "Kompetitif" as const,
        recommendation: "",
      },
    };
  }, [record, examPackage, localAnswers, localFlagged, selectedPtn]);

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

  if (isHistoryLoading && !record) {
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
            Sesi try out ini tidak ada di riwayat Anda. Kerjakan try out untuk menghasilkan rapor sungguhan.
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
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Membandingkan capaian IRT Anda vs Rata-rata Nasional
                </p>
              </div>

              <div className="relative w-72 h-72 my-2">
                <svg viewBox="0 0 300 300" className="w-full h-full overflow-visible">
                  {[0.25, 0.5, 0.75, 1.0].map((level, i) => (
                    <circle
                      key={i}
                      cx={center.x}
                      cy={center.y}
                      r={radarRadius * level}
                      fill="none"
                      stroke="currentColor"
                      className="text-slate-200 dark:text-slate-800"
                      strokeDasharray="3 3"
                    />
                  ))}

                  {subtestRadarData.map((_, idx) => {
                    const end = getCoordinates(1000, 1000, idx);
                    return (
                      <line
                        key={idx}
                        x1={center.x}
                        y1={center.y}
                        x2={end.x}
                        y2={end.y}
                        stroke="currentColor"
                        className="text-slate-300 dark:text-slate-700"
                        strokeWidth="1"
                      />
                    );
                  })}

                  <polygon
                    points={natPolygonPoints}
                    fill="rgba(148, 163, 184, 0.15)"
                    stroke="#94a3b8"
                    strokeWidth="1.5"
                    strokeDasharray="4 2"
                  />

                  <polygon
                    points={userPolygonPoints}
                    fill="rgba(99, 102, 241, 0.25)"
                    stroke="#6366f1"
                    strokeWidth="2.5"
                  />

                  {subtestRadarData.map((s, idx) => {
                    const pt = getCoordinates(s.irtScore, 1000, idx);
                    const labelPt = getCoordinates(1190, 1000, idx);
                    const subShortName = s.subtestId.toUpperCase();

                    return (
                      <g key={s.subtestId}>
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r="4"
                          fill="#6366f1"
                          stroke="#ffffff"
                          strokeWidth="2"
                        />
                        <text
                          x={labelPt.x}
                          y={labelPt.y}
                          fontSize="10"
                          fontWeight="bold"
                          textAnchor="middle"
                          dominantBaseline="central"
                          className="fill-slate-600 dark:fill-slate-400"
                        >
                          {subShortName}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="flex items-center justify-center gap-6 text-xs pt-4 border-t border-slate-100 dark:border-slate-800 w-full">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-indigo-500 inline-block" />
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Skor IRT Anda</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-slate-400 inline-block" />
                  <span className="font-semibold text-slate-500 dark:text-slate-400">Rata-Rata Nasional</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 open-card p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-1">
                  <TrendingUp className="w-4 h-4" />
                  <span>Daftar Rincian Nilai</span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                  Analisis Capaian Setiap Subtes
                </h3>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                        <th className="pb-3">Subtes</th>
                        <th className="pb-3 text-center">Soal</th>
                        <th className="pb-3 text-center">Akurasi</th>
                        <th className="pb-3 text-right">Skor IRT</th>
                        <th className="pb-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {subtestRadarData.map((s) => (
                        <tr key={s.subtestId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="py-3 font-semibold text-slate-800 dark:text-slate-200">
                            {s.subtestName}
                          </td>
                          <td className="py-3 text-center text-slate-500 dark:text-slate-400">
                            {s.correctAnswers}/{s.totalQuestions}
                          </td>
                          <td className="py-3 text-center">
                            <span className="font-bold text-slate-900 dark:text-white">
                              {s.accuracy}%
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            <span className="font-mono font-black text-sm text-indigo-600 dark:text-indigo-400">
                              {s.irtScore}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                s.strengthCategory === "Sangat Unggul"
                                  ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                                  : s.strengthCategory === "Kuat"
                                  ? "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800"
                                  : s.strengthCategory === "Rata-rata"
                                  ? "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                                  : "bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                              }`}
                            >
                              {s.strengthCategory}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-6 p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-200/60 dark:border-indigo-800/60 text-xs text-indigo-900 dark:text-indigo-200 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">Analisis Keunggulan:</span> Subtes terkuat Anda adalah{" "}
                  <span className="font-bold underline">
                    {[...subtestRadarData].sort((a, b) => b.irtScore - a.irtScore)[0]?.subtestName}
                  </span>
                  . Pertahankan performa ini dan fokus perkuat subtes dengan akurasi terendah untuk memperbesar peluang lolos PTN.
                </div>
              </div>
            </div>
          </section>

          <section id="pembahasan" className="open-card p-6 sm:p-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-1">
                  <BookOpen className="w-4 h-4" />
                  <span>Review & Pembahasan Mendalam</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                  Kunci Jawaban & Pembahasan Lengkap
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Pelajari solusi langkah demi langkah dengan rendering rumus KaTeX untuk setiap butir soal.
                </p>
              </div>

              <div className="flex items-center bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl text-xs border border-slate-200/60 dark:border-slate-700/60">
                <button
                  onClick={() => setActiveFilterStatus("all")}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                    activeFilterStatus === "all"
                      ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs font-bold"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  Semua ({allQuestions.length})
                </button>
                <button
                  onClick={() => setActiveFilterStatus("correct")}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                    activeFilterStatus === "correct"
                      ? "bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-xs font-bold"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  Benar ({result.totalCorrect})
                </button>
                <button
                  onClick={() => setActiveFilterStatus("incorrect")}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                    activeFilterStatus === "incorrect"
                      ? "bg-white dark:bg-slate-900 text-red-600 dark:text-red-400 shadow-xs font-bold"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  Salah ({result.totalIncorrect})
                </button>
                <button
                  onClick={() => setActiveFilterStatus("unanswered")}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                    activeFilterStatus === "unanswered"
                      ? "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 shadow-xs font-bold"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  Kosong ({result.totalUnanswered})
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto py-2 border-b border-slate-100 dark:border-slate-800 scrollbar-none">
              <button
                onClick={() => setActiveTabSubtest("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                  activeTabSubtest === "all"
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Semua Subtes
              </button>
              {examPackage.subtests.map((st) => (
                <button
                  key={st.meta.id}
                  onClick={() => setActiveTabSubtest(st.meta.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${
                    activeTabSubtest === st.meta.id
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {st.meta.name.split(" - ")[1] || st.meta.name}
                </button>
              ))}
            </div>

            <div className="space-y-6 pt-4">
              {filteredQuestions.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-sm">
                  Tidak ada butir soal yang sesuai dengan filter yang dipilih.
                </div>
              ) : (
                filteredQuestions.map((q) => {
                  const userAns = result.answers[q.id];
                  const isCorrect = userAns === q.correctKey;
                  const isUnanswered = userAns == null;

                  return (
                    <div
                      key={q.id}
                      className={`rounded-2xl border-2 p-5 sm:p-7 transition-all ${
                        isCorrect
                          ? "border-emerald-200/80 dark:border-emerald-900/60 bg-emerald-50/20 dark:bg-emerald-950/10"
                          : isUnanswered
                          ? "border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40"
                          : "border-red-200/80 dark:border-red-900/60 bg-red-50/20 dark:bg-red-950/10"
                      }`}
                    >
                      <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-2.5">
                          <span className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold">
                            Soal #{q.number}
                          </span>
                          <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                            {q.topic}
                          </span>
                          <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                            {q.difficulty}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {isCorrect ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Jawaban Benar
                            </span>
                          ) : isUnanswered ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
                              <HelpCircle className="w-3.5 h-3.5" />
                              Tidak Dijawab
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800">
                              <XCircle className="w-3.5 h-3.5" />
                              Jawaban Salah
                            </span>
                          )}
                        </div>
                      </div>

                      {q.stimulus && (
                        <div className="mb-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 text-xs sm:text-sm leading-relaxed border-l-4 border-l-indigo-600 text-slate-900 dark:text-white">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1.5 flex items-center gap-1">
                            <BookOpen className="w-3 h-3" />
                            <span>Konteks Wacana / Stimulus:</span>
                          </div>
                          <MathRenderer content={q.stimulus} className="text-slate-900 dark:text-white" />
                        </div>
                      )}

                      <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white mb-5 leading-relaxed">
                        <MathRenderer content={q.questionText} className="text-slate-900 dark:text-white" />
                      </div>

                      <div className="grid grid-cols-1 gap-2 mb-6">
                        {q.options.map((opt) => {
                          const isChosen = userAns === opt.key;
                          const isTargetKey = q.correctKey === opt.key;

                          let optionStyle = "border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 text-slate-900 dark:text-white";
                          if (isTargetKey) {
                            optionStyle = "border-emerald-500/80 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100 font-semibold ring-1 ring-emerald-500/50";
                          } else if (isChosen && !isTargetKey) {
                            optionStyle = "border-red-400/80 bg-red-50/70 dark:bg-red-950/40 text-red-950 dark:text-red-100 font-semibold";
                          }

                          return (
                            <div
                              key={opt.key}
                              className={`p-3 rounded-xl border text-xs sm:text-sm flex items-start gap-3 transition-colors ${optionStyle}`}
                            >
                              <span
                                className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                                  isTargetKey
                                    ? "bg-emerald-600 text-white"
                                    : isChosen
                                    ? "bg-red-600 text-white"
                                    : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700"
                                }`}
                              >
                                {opt.key}
                              </span>
                              <div className="flex-1 pt-0.5 text-slate-900 dark:text-white">
                                <MathRenderer content={opt.text} className="text-slate-900 dark:text-white" />
                              </div>
                              <div className="shrink-0 flex items-center gap-1 text-[11px] font-bold">
                                {isChosen && !isTargetKey && (
                                  <span className="text-red-600 dark:text-red-400">Pilihan Anda</span>
                                )}
                                {isTargetKey && (
                                  <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                    <Check className="w-3.5 h-3.5" /> Kunci Jawaban
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-200/60 dark:border-indigo-800/60">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2 pb-2 border-b border-indigo-100 dark:border-indigo-900/40">
                          <span className="text-xs font-bold text-indigo-900 dark:text-indigo-300 flex items-center gap-1.5 uppercase tracking-wider">
                            <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                            Pembahasan Lengkap & KaTeX:
                          </span>
                          <AskAiButton
                            question={{
                              id: q.id,
                              subtestId: q.subtestId,
                              topic: q.topic,
                              questionText: q.questionText,
                              options: q.options,
                              correctAnswer: q.correctKey,
                              userAnswer: userAns || undefined,
                              explanation: q.explanation,
                              passage: q.stimulus,
                              difficulty: q.difficulty,
                            }}
                            mode="trick"
                            variant="pill"
                            size="sm"
                            showModeMenu={true}
                          />
                        </div>
                        <div className="text-xs sm:text-sm text-slate-900 dark:text-white leading-relaxed">
                          <MathRenderer content={q.explanation} className="text-slate-900 dark:text-white" />
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>
      </div>
    </AuthGuard>
  );
}
```[cite: 17]

### Cek Cepat Setelah Paste (Biarkan Aman Sebelum *Deadline*)
* Jalankan *build* atau muat ulang *preview* di Bolt dan pastikan tidak ada error *TypeScript* / *import* (`MathRenderer`, `AskAiButton`, `AuthGuard`, `tryoutData`, `AuthContext`, `lib/supabase`)[cite: 16, 17].
* Coba selesaikan satu simulasi try out sampai klik **Kumpulkan Ujian** dan pastikan halaman `/tryout/.../result` terbuka dengan skor, grafik radar, dan pembahasan soal yang muncul[cite: 16, 17].

Kalau ada error *build* atau bagian lain yang masih nyangkut, kirim pesan errornya langsung ke sini ya bro.