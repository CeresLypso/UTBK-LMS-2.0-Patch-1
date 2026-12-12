"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  BookOpen,
  Brain,
  PenTool,
  Calculator,
  FileText,
  Globe,
  Sigma,
  Search,
  Clock,
  CheckCircle2,
  ChevronRight,
  Sparkles,
  Award,
  Filter,
  BarChart3,
  ArrowRight,
} from "lucide-react";
import { SUBTESTS } from "@/data/subtests";
import { MATERIALS_DATA } from "@/data/materi";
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

export default function MateriOverviewPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("Semua");
  const [completedSubtests, setCompletedSubtests] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const stored = localStorage.getItem("snbt_completed_materi");
      if (stored) {
        setCompletedSubtests(JSON.parse(stored));
      }
    } catch (e) {
      console.warn("Could not read local storage:", e);
    }
  }, []);

  const toggleSubtestComplete = (subtestId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const updated = completedSubtests.includes(subtestId)
      ? completedSubtests.filter((id) => id !== subtestId)
      : [...completedSubtests, subtestId];

    setCompletedSubtests(updated);
    try {
      localStorage.setItem("snbt_completed_materi", JSON.stringify(updated));
    } catch (err) {
      console.warn("Could not save to local storage:", err);
    }
  };

  const categories: string[] = ["Semua", "TPS", "Literasi", "Penalaran Matematika"];

  const totalReadingTime = useMemo(() => {
    return MATERIALS_DATA.reduce((acc, m) => acc + m.estimatedReadTimeMinutes, 0);
  }, []);

  const totalTopicsCount = useMemo(() => {
    return MATERIALS_DATA.reduce((acc, m) => acc + m.sections.length, 0);
  }, []);

  const overallProgressPercent = useMemo(() => {
    if (!MATERIALS_DATA.length) return 0;
    return Math.round((completedSubtests.length / SUBTESTS.length) * 100);
  }, [completedSubtests]);

  const filteredSubtests = useMemo(() => {
    return SUBTESTS.filter((subtest) => {
      const material = MATERIALS_DATA.find((m) => m.subtestId === subtest.id);
      const matchesCategory =
        selectedCategory === "Semua" || subtest.category === selectedCategory;

      const q = searchQuery.toLowerCase().trim();
      if (!q) return matchesCategory;

      const matchesQuery =
        subtest.name.toLowerCase().includes(q) ||
        subtest.fullName.toLowerCase().includes(q) ||
        subtest.description.toLowerCase().includes(q) ||
        material?.tags.some((t) => t.toLowerCase().includes(q)) ||
        material?.title.toLowerCase().includes(q);

      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 md:py-12 space-y-8">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-indigo-500/20 bg-gradient-to-r from-indigo-900/60 via-purple-900/40 to-slate-900/70 p-6 sm:p-8 backdrop-blur-xl shadow-lg">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-300 mb-3 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>Kurikulum Resmi SNBT BPPP 2026</span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white">
              Modul Pembelajaran 7 Subtes UTBK
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-indigo-100/80 leading-relaxed">
              Kuasai konsep fundamental, rumus matematis terstandar KaTeX, dan trik penalaran cepat untuk mencapai target skor kelolosan PTN impian.
            </p>
          </div>

          {/* Quick Progress Summary Card */}
          <div className="rounded-2xl border border-white/10 bg-white/10 dark:bg-slate-900/40 p-4 sm:p-5 backdrop-blur-md min-w-[260px]">
            <div className="flex items-center justify-between text-xs font-semibold text-indigo-100 mb-2">
              <span>Progress Belajar Kamu</span>
              <span>{mounted ? `${completedSubtests.length} / ${SUBTESTS.length} Selesai` : "Memuat..."}</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-800/60 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-emerald-400 transition-all duration-500"
                style={{ width: `${mounted ? overallProgressPercent : 0}%` }}
              />
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-indigo-200">
              <span className="flex items-center gap-1 font-medium">
                <Award className="h-3.5 w-3.5 text-amber-300" />
                <span>{mounted && overallProgressPercent === 100 ? "Materi tuntas!" : "Konsistensi belajar"}</span>
              </span>
              <span className="font-bold text-white font-mono">
                {mounted ? `${overallProgressPercent}%` : "0%"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Aggregate Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="open-card p-4 flex items-center gap-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Total Subtes</p>
            <p className="text-base font-bold text-slate-900 dark:text-white">7 Subtes Resmi</p>
          </div>
        </div>

        <div className="open-card p-4 flex items-center gap-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Topik Materi</p>
            <p className="text-base font-bold text-slate-900 dark:text-white">{totalTopicsCount} Bagian Inti</p>
          </div>
        </div>

        <div className="open-card p-4 flex items-center gap-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Estimasi Waktu</p>
            <p className="text-base font-bold text-slate-900 dark:text-white">{totalReadingTime} Menit</p>
          </div>
        </div>

        <div className="open-card p-4 flex items-center gap-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Target Rata-rata</p>
            <p className="text-base font-bold text-slate-900 dark:text-white">720+ Skor IRT</p>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <Filter className="h-4 w-4 text-slate-400 mr-1 hidden sm:block shrink-0" />
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={cn(
                "px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap",
                selectedCategory === category
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "border border-slate-200/80 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              )}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="relative sm:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari konsep, silogisme, aljabar..."
            className="form-input text-xs pl-9"
          />
        </div>
      </div>

      {/* 7 Subtests Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredSubtests.map((subtest) => {
          const material = MATERIALS_DATA.find((m) => m.subtestId === subtest.id);
          const Icon = ICON_MAP[subtest.icon] || BookOpen;
          const isCompleted = completedSubtests.includes(subtest.id);

          return (
            <div
              key={subtest.id}
              className={cn(
                "open-card flex flex-col justify-between overflow-hidden",
                isCompleted && "border-emerald-500/40"
              )}
            >
              <div className="p-6">
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                    {subtest.category}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => toggleSubtestComplete(subtest.id, e)}
                    className={cn(
                      "flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-lg transition-colors",
                      isCompleted
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    )}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span className="text-[11px]">{isCompleted ? "Selesai" : "Tandai"}</span>
                  </button>
                </div>

                <div className="flex items-start gap-3.5 mb-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white shadow-sm shadow-indigo-500/20">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold tracking-wider text-slate-500 dark:text-slate-400 uppercase">
                      SUBTES {subtest.id}
                    </span>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                      {subtest.name}
                    </h2>
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed mb-4">
                  {subtest.description}
                </p>

                {material && (
                  <div className="flex flex-wrap gap-1.5 mb-5">
                    {material.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:text-slate-300"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2 py-2.5 px-3 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800/80 text-center mb-6">
                  <div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">Durasi</p>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {subtest.durationMinutes} Menit
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">Soal</p>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {subtest.totalQuestions} Butir
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">Topik</p>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {material ? material.sections.length : 3} Bagian
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-6 pb-6 pt-0">
                <Link
                  href={`/materi/${subtest.id.toLowerCase()}`}
                  className="btn btn-secondary w-full text-xs py-2 flex items-center justify-center gap-1 font-semibold"
                >
                  <span>Mulai Belajar</span>
                  <ArrowRight className="h-3.5 w-3.5 text-indigo-500" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
