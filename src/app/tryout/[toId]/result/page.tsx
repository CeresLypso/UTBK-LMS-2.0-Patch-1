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
      const list = Array.isArray(parsed) ? parsed : parsed && typeof parsed === "object" ? [parsed] : [];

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