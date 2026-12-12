'use client';

import React, { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import {
  Brain,
  Lightbulb,
  BookOpen,
  Send,
  X,
  Minimize2,
  Maximize2,
  Trash2,
  Copy,
  Check,
  Target,
  FileText,
  Sparkles,
  Key,
  HelpCircle,
  ExternalLink,
  Shield,
  Lock,
} from 'lucide-react';
import {
  AiChatMessage,
  AiMode,
  AiQuestionContext,
  AiCognitiveRequest,
  AiCognitiveResponse,
} from '@/types/ai';
import {
  AI_COGNITIVE_EVENT_NAME,
  AI_COGNITIVE_CLOSE_EVENT_NAME,
  OpenAiCognitiveDetail,
} from '@/lib/ai/ai-events';
import MathRenderer from './MathRenderer';
import { cn } from '@/lib/utils';

interface AiCognitiveDrawerProps {
  initialQuestionContext?: AiQuestionContext;
  initialTargetUniversity?: string;
  initialTargetMajor?: string;
  className?: string;
}

const INITIAL_MESSAGES: AiChatMessage[] = [
  {
    id: 'welcome-msg',
    role: 'assistant',
    content: `**Selamat datang di AI Cognitive — Asisten Belajar & Socratic Tutor SNBT 2026.**

Saya mendampingi pemahaman konseptual dan daya nalar Anda:
1. **💡 Alur Nalar**: Memandu pemikiran analitis dari premis hingga simpulan logis mandiri.
2. **⚡ Metode & Rumus (KaTeX)**: Menjelaskan prinsip dasar, rumus matematis, dan teknik eliminasi pilihan.
3. **📖 Bedah Wacana**: Menelaah ide pokok, kalimat utama, koherensi antarparagraf, dan distractor teks.
4. **🎯 Target PTN**: Konsultasi skor ambang batas IRT dan strategi alokasi waktu ujian.

*Pilih mode bimbingan di atas atau tanyakan butir soal yang sedang Anda pelajari!*`,
    timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    mode: 'chat',
  },
];

export const AiCognitiveDrawer: React.FC<AiCognitiveDrawerProps> = ({
  initialQuestionContext,
  initialTargetUniversity,
  initialTargetMajor,
  className = '',
}) => {
  const pathname = usePathname();
  // REQUIREMENT 2: Feature is locked/disabled in CBT Exam Room
  const isCbtRoom = Boolean(pathname?.includes('/tryout/') && pathname?.includes('/room'));

  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [mode, setMode] = useState<AiMode>('clue');
  const [questionContext, setQuestionContext] = useState<AiQuestionContext | null>(
    initialQuestionContext || null
  );
  const [targetPtn, setTargetPtn] = useState<string>(initialTargetUniversity || 'Universitas Indonesia');
  const [targetMajor, setTargetMajor] = useState<string>(initialTargetMajor || 'Pendidikan Dokter');

  const [messages, setMessages] = useState<AiChatMessage[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showContextPreview, setShowContextPreview] = useState(false);

  // Gemini API Key management
  const [apiKey, setApiKey] = useState<string>('');
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [tempApiKey, setTempApiKey] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Automatically close and block drawer when entering CBT Exam Room
  useEffect(() => {
    if (isCbtRoom && isOpen) {
      setIsOpen(false);
    }
  }, [isCbtRoom, isOpen]);

  // Load saved target & API key on mount
  useEffect(() => {
    try {
      const savedTarget = localStorage.getItem('snbt_user_target');
      if (savedTarget) {
        const parsed = JSON.parse(savedTarget);
        if (parsed.universityName) setTargetPtn(parsed.universityName);
        if (parsed.majorName) setTargetMajor(parsed.majorName);
      }

      const savedKey = localStorage.getItem('snbt_gemini_api_key');
      if (savedKey) {
        setApiKey(savedKey);
        setTempApiKey(savedKey);
      }
    } catch {
      // Ignore parse errors
    }
  }, []);

  // Listen to open events across the app
  useEffect(() => {
    const handleOpenEvent = (event: Event) => {
      // If student is inside CBT Exam Room, do not allow opening AI Cognitive
      if (isCbtRoom) return;

      const customEvent = event as CustomEvent<OpenAiCognitiveDetail>;
      const detail = customEvent.detail || {};

      if (detail.questionContext || detail.question) {
        const ctx = detail.questionContext || detail.question;
        setQuestionContext(ctx || null);
        setShowContextPreview(true);
      }
      if (detail.targetUniversity) setTargetPtn(detail.targetUniversity);
      if (detail.targetMajor) setTargetMajor(detail.targetMajor);
      if (detail.mode) setMode(detail.mode);

      setIsOpen(true);
      setIsMinimized(false);

      if (detail.autoTriggerPrompt) {
        setTimeout(() => {
          executeSend(detail.autoTriggerPrompt!, detail.mode || 'clue', detail.questionContext || detail.question);
        }, 150);
      }
    };

    const handleCloseEvent = () => setIsOpen(false);

    window.addEventListener(AI_COGNITIVE_EVENT_NAME, handleOpenEvent);
    window.addEventListener(AI_COGNITIVE_CLOSE_EVENT_NAME, handleCloseEvent);
    // Legacy support
    window.addEventListener('snbt_open_ai_instinct', handleOpenEvent);
    window.addEventListener('snbt_close_ai_instinct', handleCloseEvent);

    return () => {
      window.removeEventListener(AI_COGNITIVE_EVENT_NAME, handleOpenEvent);
      window.removeEventListener(AI_COGNITIVE_CLOSE_EVENT_NAME, handleCloseEvent);
      window.removeEventListener('snbt_open_ai_instinct', handleOpenEvent);
      window.removeEventListener('snbt_close_ai_instinct', handleCloseEvent);
    };
  }, [messages, mode, questionContext, targetPtn, targetMajor, isCbtRoom]);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isMinimized, isLoading]);

  const saveApiKey = (keyToSave: string) => {
    const trimmed = keyToSave.trim();
    setApiKey(trimmed);
    try {
      if (trimmed) {
        localStorage.setItem('snbt_gemini_api_key', trimmed);
      } else {
        localStorage.removeItem('snbt_gemini_api_key');
      }
    } catch {}
    setShowKeyModal(false);
  };

  const executeSend = async (
    userText: string,
    overrideMode?: AiMode,
    overrideContext?: AiQuestionContext | null
  ) => {
    const textToSend = userText.trim();
    if (!textToSend || isLoading) return;

    const currentMode = overrideMode || mode;
    const currentContext = overrideContext !== undefined ? overrideContext : questionContext;

    const userMessage: AiChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      mode: currentMode,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const requestPayload: AiCognitiveRequest = {
        message: textToSend,
        mode: currentMode,
        questionContext: currentContext || undefined,
        targetUniversity: targetPtn,
        targetMajor: targetMajor,
        subtestId: currentContext?.subtestId,
        history: messages
          .filter((m) => m.id !== 'welcome-msg' && (m.role === 'user' || m.role === 'assistant'))
          .slice(-6)
          .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
        apiKey: apiKey || undefined,
      };

      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (apiKey) {
        headers['x-gemini-api-key'] = apiKey;
      }
      // Verifiability: confirms whether the UI-entered key is actually attached
      console.info(
        `[AI Cognitive] POST /api/ai-cognitive | key attached from localStorage: ${apiKey ? `yes (length ${apiKey.length}, prefix ${apiKey.slice(0, 6)}...)` : 'no'} | mode: ${currentMode}`
      );

      const response = await fetch('/api/ai-cognitive', {
        method: 'POST',
        headers,
        body: JSON.stringify(requestPayload),
      });

      if (!response.ok) {
        throw new Error(`HTTP error ${response.status}`);
      }

      const data: AiCognitiveResponse = await response.json();

      const assistantMessage: AiChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        mode: data.mode || currentMode,
        suggestedFollowUps: data.suggestedFollowUps,
        isFallback: data.fallbackUsed,
      };

      setMessages((prev) => [...prev, assistantMessage]);

      if (data.fallbackUsed) {
        console.error(`[AI Cognitive] TEMPLATE RESPONSE (not live Gemini). Reason: ${data.errorStatus || 'unknown'}`);
        const errorNotice: AiChatMessage = {
          id: `err-status-${Date.now()}`,
          role: 'assistant',
          content: `⚠️ **Jawaban di atas adalah template offline, bukan dari Gemini.**\n\n**Penyebab:** ${data.errorStatus || 'Tidak diketahui'}`,
          timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
          mode: currentMode,
        };
        setMessages((prev) => [...prev, errorNotice]);
      }
    } catch {
      const errorMessage: AiChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: `**Catatan Analisis:**\n\nUntuk menyelesaikan soal tipe ini, mulailah dengan mengidentifikasi premis utama. Tuliskan formula yang relevan atau bedah bagian kalimat inti dari wacana secara berurutan.`,
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        mode: currentMode,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSend(input);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      executeSend(input);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const clearChat = () => {
    setMessages(INITIAL_MESSAGES);
  };

  const detachContext = () => {
    setQuestionContext(null);
    setShowContextPreview(false);
  };

  const modeButtons: { mode: AiMode; label: string; icon: React.ReactNode }[] = [
    { mode: 'clue', label: 'Alur Nalar', icon: <Lightbulb className="w-3.5 h-3.5" /> },
    { mode: 'trick', label: 'Metode & Rumus', icon: <Brain className="w-3.5 h-3.5" /> },
    { mode: 'deconstruct', label: 'Bedah Wacana', icon: <BookOpen className="w-3.5 h-3.5" /> },
    { mode: 'chat', label: 'Target PTN', icon: <Target className="w-3.5 h-3.5" /> },
  ];

  // If in CBT Room, completely hide the floating trigger and disable AI assistance
  if (isCbtRoom) {
    return null;
  }

  return (
    <>
      {/* Floating Launcher Button */}
      {!isOpen && (
        <div className={`fixed bottom-6 right-6 z-50 ${className}`}>
          <button
            type="button"
            onClick={() => {
              setIsOpen(true);
              setIsMinimized(false);
            }}
            className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-blue-600 text-white shadow-xl shadow-indigo-500/25 hover:from-indigo-500 hover:to-blue-500 border border-white/20 transition-all hover:scale-105 active:scale-95 font-semibold text-xs"
            aria-label="Buka AI Cognitive"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-white/20 backdrop-blur-md text-white">
              <Sparkles className="w-4 h-4 text-amber-300" />
            </div>
            <div className="text-left">
              <span className="block font-bold">AI Cognitive</span>
              <span className="text-[10px] text-indigo-100 font-normal">Socratic Tutor</span>
            </div>
            {questionContext && (
              <span className="bg-amber-400 text-slate-900 text-[10px] font-extrabold px-1.5 py-0.5 rounded-full ml-1">
                Konteks Aktif
              </span>
            )}
          </button>
        </div>
      )}

      {/* Main Panel */}
      {isOpen && (
        <aside
          className={`fixed right-0 bottom-0 sm:bottom-6 sm:right-6 z-50 transition-all duration-300 flex flex-col bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-2xl rounded-t-3xl sm:rounded-3xl overflow-hidden ${
            isMinimized
              ? 'w-80 h-16'
              : 'w-full sm:w-[500px] h-[92vh] sm:h-[84vh] sm:max-h-[780px]'
          } ${className}`}
        >
          {/* Header Bar */}
          <div className="flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-indigo-600 via-indigo-700 to-blue-700 text-white shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center text-amber-300">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold tracking-wider uppercase text-white">
                    AI Cognitive Tutor
                  </h3>
                  <span className="text-[9px] font-bold bg-white/20 text-indigo-100 px-1.5 py-0.5 rounded-full">
                    Sokratik
                  </span>
                  {apiKey && (
                    <span className="text-[9px] font-bold bg-emerald-400/20 text-emerald-200 border border-emerald-400/30 px-1.5 py-0.5 rounded-full flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Gemini Live
                    </span>
                  )}
                </div>
                {!isMinimized && (
                  <p className="text-[10px] text-indigo-100">
                    Bimbingan Nalar Soal HOTS & Konsep Materi
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1 text-white/80">
              {/* API Key Modal Button */}
              {!isMinimized && (
                <button
                  type="button"
                  onClick={() => setShowKeyModal(true)}
                  title="Pengaturan API Key Gemini"
                  className={cn(
                    "p-1.5 rounded-lg transition-colors",
                    apiKey
                      ? "text-emerald-300 hover:bg-emerald-500/20"
                      : "text-amber-200 hover:text-white hover:bg-white/10"
                  )}
                >
                  <Key className="w-3.5 h-3.5" />
                </button>
              )}

              {!isMinimized && (
                <button
                  type="button"
                  onClick={clearChat}
                  title="Hapus riwayat obrolan"
                  className="p-1.5 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsMinimized(!isMinimized)}
                title={isMinimized ? 'Perbesar' : 'Perkecil'}
                className="p-1.5 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
              >
                {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Tutup panel"
                className="p-1.5 hover:text-white hover:bg-white/10 rounded-lg transition-colors ml-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Question Context Banner */}
              {questionContext && (
                <div className="bg-indigo-50/80 dark:bg-indigo-950/40 border-b border-indigo-100 dark:border-indigo-900/60 px-4 py-2 shrink-0">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 truncate">
                      <FileText className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                      <span className="font-bold text-indigo-700 dark:text-indigo-300">
                        Konteks Soal: {(questionContext.subtestId || 'SNBT').toUpperCase()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowContextPreview(!showContextPreview)}
                        className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        {showContextPreview ? 'Sembunyikan' : 'Lihat Soal'}
                      </button>
                      <button
                        type="button"
                        onClick={detachContext}
                        className="text-[11px] text-slate-400 hover:text-rose-600"
                        title="Lepas konteks soal"
                      >
                        ✕
                      </button>
                    </div>
                  </div>

                  {showContextPreview && (
                    <div className="mt-2 p-3 bg-white dark:bg-slate-800 rounded-xl border border-indigo-100 dark:border-indigo-900/60 text-xs text-slate-700 dark:text-slate-300 max-h-32 overflow-y-auto">
                      <MathRenderer content={questionContext.questionText} />
                    </div>
                  )}
                </div>
              )}

              {/* Mode Selector Strip */}
              <div className="bg-slate-50 dark:bg-slate-800/40 border-b border-slate-100 dark:border-slate-800 p-2 flex items-center gap-1.5 shrink-0 overflow-x-auto scrollbar-none">
                {modeButtons.map((btn) => (
                  <button
                    key={btn.mode}
                    type="button"
                    onClick={() => setMode(btn.mode)}
                    className={cn(
                      'flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl transition-all whitespace-nowrap',
                      mode === btn.mode
                        ? 'bg-indigo-600 text-white shadow-xs font-bold'
                        : 'bg-white/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-400 border border-slate-200/80 dark:border-slate-700/80 hover:bg-slate-100 dark:hover:bg-slate-800'
                    )}
                  >
                    {btn.icon}
                    <span>{btn.label}</span>
                  </button>
                ))}
              </div>

              {/* Chat Conversation Scroll Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  return (
                    <div
                      key={msg.id}
                      className={cn(
                        'flex flex-col',
                        isUser ? 'items-end' : 'items-start'
                      )}
                    >
                      <div
                        className={cn(
                          'max-w-[88%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed border',
                          isUser
                            ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white border-transparent shadow-xs'
                            : 'bg-white dark:bg-slate-800/80 backdrop-blur-md text-slate-800 dark:text-slate-100 border-slate-200/80 dark:border-slate-700/80 shadow-xs'
                        )}
                      >
                        <MathRenderer content={msg.content} />

                        <div className={cn(
                          "mt-2 pt-1 border-t flex items-center justify-between text-[10px]",
                          isUser
                            ? "border-white/25 text-white"
                            : "border-slate-200 dark:border-slate-700/60 text-slate-500 dark:text-slate-400"
                        )}>
                          <span>{msg.timestamp}</span>
                          {!isUser && (
                            <button
                              type="button"
                              onClick={() => copyToClipboard(msg.content, msg.id)}
                              className="hover:text-slate-700 dark:hover:text-slate-300 flex items-center gap-1"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-500" />
                                  <span className="text-emerald-500 font-bold">Tersalin</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Salin</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Suggested Follow-Ups */}
                      {!isUser && msg.isFallback && (
                        <div className="mt-1 flex items-center gap-1.5 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                          <HelpCircle className="w-3 h-3" />
                          <span>Mode offline: jawaban template lokal (Gemini tidak terhubung)</span>
                        </div>
                      )}
                      {!isUser && msg.suggestedFollowUps && msg.suggestedFollowUps.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2 max-w-[90%]">
                          {msg.suggestedFollowUps.map((item, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => executeSend(item)}
                              className="text-left text-[11px] font-semibold bg-white/80 dark:bg-slate-800/80 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border border-slate-200/80 dark:border-slate-700/80 px-2.5 py-1 rounded-xl transition-all"
                            >
                              • {item}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}

                {isLoading && (
                  <div className="flex items-center gap-2 p-3 bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-200/60 dark:border-indigo-800/60 rounded-2xl text-xs text-indigo-700 dark:text-indigo-300">
                    <span className="animate-spin inline-block h-3.5 w-3.5 border-2 border-indigo-600 border-t-transparent rounded-full" />
                    <span>AI Cognitive sedang menganalisis nalar akademik...</span>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input Form */}
              <form
                onSubmit={handleFormSubmit}
                className="p-3.5 bg-white/80 dark:bg-slate-900/80 border-t border-slate-100 dark:border-slate-800 shrink-0 backdrop-blur-md"
              >
                <div className="flex items-center gap-2 border border-slate-200 dark:border-slate-800 rounded-2xl p-1.5 focus-within:border-indigo-500 bg-slate-50/80 dark:bg-slate-800/50">
                  <textarea
                    ref={textareaRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    rows={1}
                    placeholder="Tanyakan analisis soal, hitung matematika, rumus..."
                    className="w-full resize-none bg-transparent px-2.5 py-1 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!input.trim() || isLoading}
                    className="btn btn-primary btn-sm shrink-0 !px-3"
                  >
                    <Send className="w-3.5 h-3.5 mr-1" />
                    <span>Kirim</span>
                  </button>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[10px] text-slate-400 px-1">
                  <span>AI Cognitive • Standar BPPP SNPMB</span>
                  <span>Enter kirim • Shift+Enter baris baru</span>
                </div>
              </form>
            </>
          )}

          {/* API Key Configuration Modal */}
          {showKeyModal && (
            <div className="absolute inset-0 z-50 bg-slate-950/80 backdrop-blur-sm p-4 flex items-center justify-center animate-in fade-in duration-200">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 max-w-sm w-full space-y-4 shadow-2xl">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-sm">
                    <Key className="w-4 h-4" />
                    <span>Pengaturan API Gemini</span>
                  </div>
                  <button
                    onClick={() => setShowKeyModal(false)}
                    className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  >
                    ✕
                  </button>
                </div>

                <div className="text-xs text-slate-600 dark:text-slate-300 space-y-2">
                  <p>
                    Hubungkan <strong>Google Gemini API Key</strong> untuk mendapatkan respon AI dinamis real-time (tanpa batas).
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Kunci disimpan secara aman di browser lokal Anda (localStorage) dan tidak dibagikan ke pihak ketiga.
                  </p>
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
                  >
                    <span>Dapatkan API Key Gratis di Google AI Studio</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase">
                    Google Gemini API Key:
                  </label>
                  <input
                    type="password"
                    value={tempApiKey}
                    onChange={(e) => setTempApiKey(e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTempApiKey('');
                      saveApiKey('');
                    }}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    Hapus Kunci
                  </button>
                  <button
                    type="button"
                    onClick={() => saveApiKey(tempApiKey)}
                    className="btn btn-primary btn-sm"
                  >
                    Simpan Kunci
                  </button>
                </div>
              </div>
            </div>
          )}
        </aside>
      )}
    </>
  );
};

export default AiCognitiveDrawer;
