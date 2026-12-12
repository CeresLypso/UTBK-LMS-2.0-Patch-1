'use client';

import React, { useState } from 'react';
import { Brain, Lightbulb, BookOpen, ChevronDown, Sparkles, Target } from 'lucide-react';
import { AiMode, AiQuestionContext } from '@/types/ai';
import { openAiCognitive } from '@/lib/ai/ai-events';

export interface AskAiButtonQuestionInput {
  id?: string;
  subtestId?: string;
  subtestName?: string;
  question?: string;
  questionText?: string;
  passageTitle?: string;
  passage?: string;
  options?: any[];
  userChoice?: string;
  userAnswer?: string;
  correctAnswer?: string;
  correctKey?: string;
  explanation?: string;
  difficulty?: string;
  topic?: string;
  hints?: string[];
}

export interface AskAiButtonProps {
  question: AskAiButtonQuestionInput;
  mode?: AiMode;
  variant?: 'primary' | 'secondary' | 'outline' | 'subtle' | 'compact' | 'pill';
  size?: 'xs' | 'sm' | 'md';
  className?: string;
  label?: string;
  showModeMenu?: boolean;
  autoSend?: boolean;
}

export const AskAiButton: React.FC<AskAiButtonProps> = ({
  question,
  mode = 'clue',
  variant = 'outline',
  size = 'sm',
  className = '',
  label,
  showModeMenu = false,
  autoSend = false,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const getContext = (): AiQuestionContext => {
    const rawText = question.question || question.questionText || '';
    const rawOptions = (question.options || []).map((opt) => {
      if (typeof opt === 'string') return opt;
      return {
        id: opt.id || opt.label || '',
        text: opt.text || opt.content || String(opt),
      };
    });

    return {
      id: question.id,
      subtestId: question.subtestId,
      subtestName: question.subtestName,
      questionText: rawText,
      passageTitle: question.passageTitle,
      passage: question.passage,
      options: rawOptions,
      userChoice: question.userChoice || question.userAnswer,
      correctAnswer: question.correctAnswer || question.correctKey,
      explanation: question.explanation,
      difficulty: question.difficulty,
      topic: question.topic,
      hints: question.hints,
    };
  };

  const handleOpen = (selectedMode: AiMode = mode) => {
    const context = getContext();
    openAiCognitive({
      questionContext: context,
      mode: selectedMode,
      autoTriggerPrompt: autoSend
        ? selectedMode === 'clue'
          ? 'Berikan petunjuk nalar langkah pertama untuk soal ini.'
          : selectedMode === 'trick'
          ? 'Jelaskan konsep dasar dan eliminasi pilihan untuk soal ini.'
          : selectedMode === 'deconstruct'
          ? 'Bedah struktur wacana dan premis soal ini.'
          : 'Bagaimana cara menganalisis soal ini?'
        : undefined,
    });
  };

  const getIcon = (m: AiMode) => {
    switch (m) {
      case 'clue':
        return <Lightbulb className="w-3.5 h-3.5 text-amber-500" />;
      case 'trick':
        return <Brain className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />;
      case 'deconstruct':
        return <BookOpen className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" />;
      default:
        return <Sparkles className="w-3.5 h-3.5 text-amber-500" />;
    }
  };

  const defaultLabel =
    label ||
    (mode === 'clue'
      ? 'Petunjuk Nalar'
      : mode === 'trick'
      ? 'Metode Cepat'
      : mode === 'deconstruct'
      ? 'Bedah Wacana'
      : 'Tanya AI');

  const sizeClasses = {
    xs: 'px-2 py-1 text-[11px] font-semibold gap-1',
    sm: 'px-3 py-1.5 text-xs font-semibold gap-1.5',
    md: 'px-4 py-2 text-sm font-semibold gap-2',
  };

  const variantClasses = {
    primary:
      'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-xs hover:from-indigo-500 hover:to-indigo-400 active:scale-95',
    secondary:
      'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 active:scale-95',
    outline:
      'border border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 text-slate-800 dark:text-slate-200 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 active:scale-95 backdrop-blur-sm',
    subtle:
      'bg-indigo-50/60 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200/60 dark:border-indigo-800/60 active:scale-95',
    compact:
      'p-1.5 rounded-xl text-slate-700 dark:text-slate-300 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800',
    pill:
      'rounded-full bg-white/80 dark:bg-slate-900/80 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 px-3.5 py-1 text-xs font-semibold shadow-2xs backdrop-blur-sm',
  };

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={() => handleOpen()}
        className={`inline-flex items-center justify-center transition-colors ${variantClasses.compact} ${className}`}
        title="Buka asistensi penalaran untuk soal ini"
      >
        <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
      </button>
    );
  }

  return (
    <div className="relative inline-flex items-center">
      <div className="inline-flex rounded-xl shadow-2xs overflow-hidden">
        <button
          type="button"
          onClick={() => handleOpen()}
          className={`inline-flex items-center transition-all ${
            showModeMenu ? 'rounded-l-xl' : 'rounded-xl'
          } ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
        >
          {getIcon(mode)}
          <span>{defaultLabel}</span>
        </button>

        {showModeMenu && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen(!menuOpen);
            }}
            className={`border-l border-slate-200 dark:border-slate-700/80 px-2 rounded-r-xl hover:bg-black/5 dark:hover:bg-white/5 transition-colors ${variantClasses[variant]}`}
            title="Pilih fokus asistensi"
          >
            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
          </button>
        )}
      </div>

      {menuOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setMenuOpen(false)}
          />
          <div className="absolute right-0 top-full mt-1.5 w-52 rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 p-1.5 z-50 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150">
            <div className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Pilih Fokus Asistensi
            </div>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                handleOpen('clue');
              }}
              className="w-full text-left px-2.5 py-2 rounded-xl text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 transition-colors"
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
              <span>Petunjuk Nalar Sokratik</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                handleOpen('trick');
              }}
              className="w-full text-left px-2.5 py-2 rounded-xl text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 transition-colors"
            >
              <Brain className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
              <span>Metode & Formula KaTeX</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                handleOpen('deconstruct');
              }}
              className="w-full text-left px-2.5 py-2 rounded-xl text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" />
              <span>Bedah Wacana Kritis</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default AskAiButton;
