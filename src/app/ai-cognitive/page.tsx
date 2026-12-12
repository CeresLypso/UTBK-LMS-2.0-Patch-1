'use client';

import React, { useState, useEffect } from 'react';
import {
  Brain,
  Lightbulb,
  BookOpen,
  Send,
  Target,
  RefreshCw,
  Copy,
  Check,
  GraduationCap,
  FileText,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Zap,
  HelpCircle,
  School,
  Key,
  ExternalLink,
} from 'lucide-react';
import { AiMode, AiChatMessage, AiQuestionContext, AiCognitiveRequest, AiCognitiveResponse } from '@/types/ai';
import MathRenderer from '@/components/ai/MathRenderer';
import { cn } from '@/lib/utils';

// Preset representative HOTS questions for instant academic consultation
const PRESET_QUESTIONS: { label: string; context: AiQuestionContext }[] = [
  {
    label: 'Pengetahuan Kuantitatif: Kombinatorika & Komplemen',
    context: {
      id: 'demo-pk-1',
      subtestId: 'PK',
      subtestName: 'Pengetahuan Kuantitatif',
      topic: 'Kombinatorika & Teori Peluang',
      difficulty: 'HOTS',
      questionText:
        'Sebuah panitia beranggotakan 4 orang akan dipilih dari 7 siswa putra dan 5 siswa putri. Berapa banyak cara pemilihan panitia jika paling sedikit harus ada 2 siswa putri?',
      options: [
        { id: 'A', text: '105 cara' },
        { id: 'B', text: '210 cara' },
        { id: 'C', text: '245 cara' },
        { id: 'D', text: '260 cara' },
        { id: 'E', text: '285 cara' },
      ],
      correctAnswer: 'E',
      hints: [
        'Total kombinasi memilih 4 dari 12 orang adalah $C(12, 4) = \\frac{12 \\times 11 \\times 10 \\times 9}{4 \\times 3 \\times 2 \\times 1} = 495$.',
        'Paling sedikit 2 putri berarti lawan komplemennya adalah: 0 putri (semua putra) atau tepat 1 putri.',
        'Hitung kasus komplemen lalu kurangkan dari total 495.',
      ],
    },
  },
  {
    label: 'Penalaran Matematika: Optimasi Keuntungan Maksimum',
    context: {
      id: 'demo-pm-1',
      subtestId: 'PM',
      subtestName: 'Penalaran Matematika',
      topic: 'Aljabar & Fungsi Kuadrat Terapan',
      difficulty: 'HOTS',
      questionText:
        'Biaya produksi $x$ unit barang per hari dinyatakan oleh fungsi $B(x) = 2x^2 - 80x + 1500$ (dalam ribuan rupiah). Setiap unit barang dijual dengan harga Rp 120.000,00. Agar diperoleh keuntungan maksimum per hari, berapa unit barang yang harus diproduksi?',
      options: [
        { id: 'A', text: '40 unit' },
        { id: 'B', text: '50 unit' },
        { id: 'C', text: '60 unit' },
        { id: 'D', text: '70 unit' },
        { id: 'E', text: '80 unit' },
      ],
      correctAnswer: 'B',
      hints: [
        'Pendapatan total: $R(x) = 120x$ (dalam ribuan rupiah).',
        'Fungsi keuntungan: $U(x) = R(x) - B(x) = 120x - (2x^2 - 80x + 1500) = -2x^2 + 200x - 1500$.',
        'Titik puncak parabola $y = ax^2 + bx + c$ berada pada $x = -\\frac{b}{2a}$. Hitung $x = -\\frac{200}{2(-2)}$.',
      ],
    },
  },
  {
    label: 'Penalaran Umum: Silogisme & Logika Kausalitas',
    context: {
      id: 'demo-pu-1',
      subtestId: 'PU',
      subtestName: 'Penalaran Umum',
      topic: 'Silogisme & Kaidah De Morgan',
      difficulty: 'Sedang',
      questionText:
        'Jika tingkat inflasi naik atau suku bunga acuan dipangkas, maka daya beli masyarakat akan terpengaruh. Diketahui bahwa daya beli masyarakat tidak terpengaruh sama sekali. Simpulan yang paling tepat dan sah adalah ...',
      options: [
        { id: 'A', text: 'Tingkat inflasi turun atau suku bunga acuan dinaikkan.' },
        { id: 'B', text: 'Tingkat inflasi tidak naik dan suku bunga acuan tidak dipangkas.' },
        { id: 'C', text: 'Tingkat inflasi naik, tetapi suku bunga tidak dipangkas.' },
        { id: 'D', text: 'Suku bunga acuan naik sehingga inflasi terkendali.' },
        { id: 'E', text: 'Tidak dapat ditarik simpulan yang logis.' },
      ],
      correctAnswer: 'B',
      hints: [
        'Struktur premis implikasi: $(P \\lor Q) \\implies R$.',
        'Fakta premis kedua: $\\sim R$ (daya beli tidak terpengaruh).',
        'Berdasarkan Modus Tollens: kesimpulannya adalah $\\sim(P \\lor Q)$. Menurut hukum De Morgan, $\\sim(P \\lor Q) \\equiv \\sim P \\land \\sim Q$.',
      ],
    },
  },
];

export default function AiCognitivePage() {
  const [selectedPresetIdx, setSelectedPresetIdx] = useState<number>(0);
  const [mode, setMode] = useState<AiMode>('clue');
  const [questionContext, setQuestionContext] = useState<AiQuestionContext>(PRESET_QUESTIONS[0].context);
  const [targetPtn, setTargetPtn] = useState('Universitas Indonesia');
  const [targetMajor, setTargetMajor] = useState('Pendidikan Dokter');

  const [isCustomMode, setIsCustomMode] = useState(false);
  const [customQuestionText, setCustomQuestionText] = useState('');

  // Gemini API Key state
  const [apiKey, setApiKey] = useState('');
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [tempApiKey, setTempApiKey] = useState('');

  const [messages, setMessages] = useState<AiChatMessage[]>([
    {
      id: 'init-msg',
      role: 'assistant',
      content: `**Selamat datang di AI Cognitive — Asisten Belajar & Socratic Tutor SNBT 2026.**

Saya mendampingi penalaran konseptual Anda secara **sokratik** (mengembangkan daya nalar mandiri tanpa membocorkan kunci jawaban secara instan):

1. **Alur Nalar Konseptual**: Memandu pemikiran langkah demi langkah dari premis awal hingga simpulan logis.
2. **Metode Cepat & Rumus (KaTeX)**: Menjelaskan prinsip dasar, rumus matematis, dan teknik eliminasi pilihan mustahil.
3. **Analisis Wacana Teks**: Membedah ide pokok, kalimat utama, koherensi antarparagraf, dan distractor wacana literasi.
4. **Evaluasi Ambang Batas PTN**: Konsultasi skor target IRT dan strategi alokasi waktu ujian.

Pilih salah satu soal studi kasus di panel kiri atau ajukan pertanyaan spesifik Anda!`,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      mode: 'chat',
    },
  ]);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Load saved API key on mount
  useEffect(() => {
    try {
      const savedKey = localStorage.getItem('snbt_gemini_api_key');
      if (savedKey) {
        setApiKey(savedKey);
        setTempApiKey(savedKey);
      }
    } catch {}
  }, []);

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

  const handleSelectPreset = (idx: number) => {
    setSelectedPresetIdx(idx);
    setIsCustomMode(false);
    const selected = PRESET_QUESTIONS[idx].context;
    setQuestionContext(selected);

    const infoMsg: AiChatMessage = {
      id: `ctx-${Date.now()}`,
      role: 'assistant',
      content: `**Soal Studi Kasus Dimuat: ${selected.subtestName} (${selected.topic})**\n\n> "${selected.questionText}"\n\nSilakan pilih fokus pembahasan atau tanyakan langkah penalaran awal.`,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      mode,
    };
    setMessages((prev) => [...prev, infoMsg]);
  };

  const handleApplyCustomQuestion = () => {
    if (!customQuestionText.trim()) return;
    const newContext: AiQuestionContext = {
      id: `custom-${Date.now()}`,
      subtestId: 'Kustom',
      subtestName: 'Soal Mandiri',
      questionText: customQuestionText.trim(),
    };
    setQuestionContext(newContext);
    setIsCustomMode(false);

    const infoMsg: AiChatMessage = {
      id: `custom-load-${Date.now()}`,
      role: 'assistant',
      content: `**Soal mandiri berhasil dimuat:**\n\n> "${customQuestionText.trim()}"\n\nBagian mana dari soal ini yang ingin Anda bedah terlebih dahulu?`,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      mode,
    };
    setMessages((prev) => [...prev, infoMsg]);
  };

  const executeSend = async (textToSend: string, activeMode: AiMode = mode) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: AiChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      mode: activeMode,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const historyPayload = messages
        .filter((m) => m.role === 'user' || m.role === 'assistant')
        .slice(-6)
        .map((m) => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
        }));

      const payload: AiCognitiveRequest = {
        message: textToSend.trim(),
        mode: activeMode,
        questionContext: questionContext,
        targetUniversity: targetPtn,
        targetMajor: targetMajor,
        subtestId: questionContext?.subtestId,
        history: historyPayload,
        apiKey: apiKey || undefined,
      };

      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (apiKey) {
        headers['x-gemini-api-key'] = apiKey;
      }
      console.info(
        `[AI Cognitive] POST /api/ai-cognitive | key attached from localStorage: ${apiKey ? `yes (length ${apiKey.length}, prefix ${apiKey.slice(0, 6)}...)` : 'no'} | mode: ${activeMode}`
      );

      const res = await fetch('/api/ai-cognitive', {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('API request failed');

      const data: AiCognitiveResponse = await res.json();

      const assistantMsg: AiChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        mode: data.mode || activeMode,
        suggestedFollowUps: data.suggestedFollowUps,
        isFallback: data.fallbackUsed,
      };

      setMessages((prev) => [...prev, assistantMsg]);

      if (data.fallbackUsed) {
        console.error(`[AI Cognitive] TEMPLATE RESPONSE (not live Gemini). Reason: ${data.errorStatus || 'unknown'}`);
        const errorNotice: AiChatMessage = {
          id: `err-status-${Date.now()}`,
          role: 'assistant',
          content: `⚠️ **Jawaban di atas adalah template offline, bukan dari Gemini.**\n\n**Penyebab:** ${data.errorStatus || 'Tidak diketahui'}`,
          timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
          mode: activeMode,
        };
        setMessages((prev) => [...prev, errorNotice]);
      }
    } catch (err) {
      const errDetail = err instanceof Error ? err.message : String(err);
      console.error(`[AI Cognitive] Request to /api/ai-cognitive failed: ${errDetail}`);
      const fallbackMsg: AiChatMessage = {
        id: `fb-${Date.now()}`,
        role: 'assistant',
        content: `**Catatan Analisis:**\n\nUntuk menyelesaikan soal tipe ini, mulailah dengan mengidentifikasi premis utama. Tuliskan formula yang relevan atau bedah bagian kalimat inti dari wacana secara berurutan.\n\n⚠️ *Permintaan ke server gagal: ${errDetail}*`,
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        mode: activeMode,
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] pb-12">
      {/* Ambient background glow identical to Dashboard */}
      <div className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 -z-10 w-full max-w-7xl overflow-hidden opacity-50 dark:opacity-30">
        <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 h-[500px] w-[800px] rounded-full bg-gradient-to-tr from-indigo-500/20 via-blue-500/10 to-transparent blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Header Hero */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-slate-900 to-blue-950 text-white p-6 sm:p-8 border border-indigo-500/20 shadow-xl">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold uppercase tracking-wider">
                <Brain className="w-3.5 h-3.5 text-indigo-400" />
                <span>Socratic AI Pedagogy Engine</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                AI Cognitive — Asisten Belajar & Tutor Nalar SNBT
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                Tutor cerdas berorientasi pembinaan nalar mandiri. Dirancang khusus untuk membedah soal HOTS, rumus KaTeX, dan strategi IRT tanpa jalan pintas yang mematikan logika berpikir.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setShowKeyModal(true)}
                className={cn(
                  "px-3.5 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-2",
                  apiKey
                    ? "bg-emerald-500/20 text-emerald-200 border-emerald-400/40"
                    : "bg-white/10 hover:bg-white/20 text-white border-white/20"
                )}
              >
                <Key className="w-4 h-4 text-amber-300" />
                <span>{apiKey ? "Gemini API Terhubung" : "Hubungkan Gemini API"}</span>
              </button>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10 flex items-center gap-3 text-xs">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/30 border border-indigo-400/30 flex items-center justify-center text-amber-300 shrink-0">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Target Ujian:</div>
                  <div className="font-extrabold text-white text-xs">{targetMajor}</div>
                  <div className="text-[10px] text-indigo-200">{targetPtn}</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main 2-Column Interface */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Preset HOTS Cases & Context Loader (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="open-card p-5 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Studi Kasus Soal HOTS</span>
                </div>
                <button
                  onClick={() => setIsCustomMode(!isCustomMode)}
                  className="text-xs text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
                >
                  {isCustomMode ? 'Pilih Preset' : '+ Soal Kustom'}
                </button>
              </div>

              {!isCustomMode ? (
                <div className="space-y-2">
                  {PRESET_QUESTIONS.map((item, idx) => {
                    const isSelected = selectedPresetIdx === idx;
                    return (
                      <button
                        key={idx}
                        onClick={() => handleSelectPreset(idx)}
                        className={cn(
                          'w-full text-left p-3 rounded-xl border text-xs transition-all space-y-1',
                          isSelected
                            ? 'bg-indigo-500/10 dark:bg-indigo-950/40 border-indigo-500 text-slate-900 dark:text-white ring-1 ring-indigo-500/30 font-semibold'
                            : 'border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/40 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-indigo-600 dark:text-indigo-400 text-[11px]">
                            {item.context.subtestId} • {item.context.difficulty}
                          </span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />}
                        </div>
                        <div className="line-clamp-2 text-slate-900 dark:text-slate-100 font-medium leading-relaxed">
                          {item.context.questionText}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-3">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Ketik atau Tempel Teks Soal Sendiri:
                  </label>
                  <textarea
                    value={customQuestionText}
                    onChange={(e) => setCustomQuestionText(e.target.value)}
                    rows={4}
                    placeholder="Contoh: Jika 3x + 4 = 19, berapa nilai dari 2x^2 - 5?..."
                    className="w-full p-3 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  />
                  <button
                    onClick={handleApplyCustomQuestion}
                    disabled={!customQuestionText.trim()}
                    className="btn btn-primary w-full text-xs py-2"
                  >
                    Muat Soal Mandiri
                  </button>
                </div>
              )}

              {/* Context Summary Preview */}
              <div className="p-3.5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 text-xs space-y-1.5">
                <div className="font-bold text-indigo-900 dark:text-indigo-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>Konteks Pembahasan Aktif:</span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  Subtes <strong>{questionContext.subtestId || 'Kustom'}</strong> ({questionContext.topic || 'Umum'}).
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Consultation & Chat Workspace (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="open-card overflow-hidden flex flex-col h-[650px] shadow-sm">
              {/* Mode Selector Strip */}
              <div className="bg-slate-50/80 dark:bg-slate-800/60 p-3 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
                  <button
                    onClick={() => setMode('clue')}
                    className={cn(
                      'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition',
                      mode === 'clue'
                        ? 'bg-indigo-600 text-white font-bold shadow-xs'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                    )}
                  >
                    <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                    <span>Alur Nalar</span>
                  </button>
                  <button
                    onClick={() => setMode('trick')}
                    className={cn(
                      'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition',
                      mode === 'trick'
                        ? 'bg-indigo-600 text-white font-bold shadow-xs'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                    )}
                  >
                    <Zap className="w-3.5 h-3.5 text-amber-400" />
                    <span>Metode Cepat</span>
                  </button>
                  <button
                    onClick={() => setMode('deconstruct')}
                    className={cn(
                      'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition',
                      mode === 'deconstruct'
                        ? 'bg-indigo-600 text-white font-bold shadow-xs'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                    )}
                  >
                    <BookOpen className="w-3.5 h-3.5 text-blue-400" />
                    <span>Bedah Wacana</span>
                  </button>
                  <button
                    onClick={() => setMode('chat')}
                    className={cn(
                      'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition',
                      mode === 'chat'
                        ? 'bg-indigo-600 text-white font-bold shadow-xs'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                    )}
                  >
                    <Target className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Tutor & Target</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setMessages([messages[0]])}
                    title="Bersihkan obrolan"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Chat Message Scroll */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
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
                          'max-w-[85%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed border',
                          isUser
                            ? 'bg-gradient-to-r from-indigo-600 to-blue-600 text-white border-transparent shadow-xs'
                            : 'bg-white dark:bg-slate-800/80 text-slate-900 dark:text-white border-slate-200/80 dark:border-slate-700/80 shadow-xs'
                        )}
                      >
                        <MathRenderer content={msg.content} />

                        <div className={cn(
                          "mt-2.5 pt-1.5 border-t flex items-center justify-between text-[10px]",
                          isUser
                            ? "border-white/25 text-white"
                            : "border-slate-200 dark:border-slate-700/60 text-slate-500 dark:text-slate-400"
                        )}>
                          <span>{msg.timestamp}</span>
                          {!isUser && (
                            <button
                              type="button"
                              onClick={() => copyToClipboard(msg.content, msg.id)}
                              className="hover:text-slate-700 dark:hover:text-slate-200 flex items-center gap-1"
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
                        <div className="flex flex-wrap gap-1.5 mt-2 max-w-[85%]">
                          {msg.suggestedFollowUps.map((item, idx) => (
                            <button
                              key={idx}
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
              </div>

              {/* Chat Input Bar */}
              <div className="p-3 bg-white/90 dark:bg-slate-900/90 border-t border-slate-100 dark:border-slate-800">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    executeSend(input);
                  }}
                  className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/70 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-700/80 focus-within:border-indigo-500"
                >
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Tanyakan analisis nalar, hitung matematika, atau bedah konsep..."
                    className="flex-1 px-3 py-2 text-xs sm:text-sm bg-transparent text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={!input.trim() || isLoading}
                    className="btn btn-primary btn-sm px-4 shrink-0"
                  >
                    <Send className="w-3.5 h-3.5 mr-1" />
                    <span>Kirim</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* API Key Modal */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm p-4 flex items-center justify-center animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-base">
                <Key className="w-5 h-5" />
                <span>Pengaturan API Key Google Gemini</span>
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
                Hubungkan <strong>Google Gemini API Key</strong> untuk mengaktifkan AI dinamis real-time (tanya jawab bebas, kalkulasi matematika tingkat lanjut, dan penjelasan otomatis).
              </p>
              <p className="text-[11px] text-slate-400">
                Kunci Anda disimpan secara lokal di browser Anda (localStorage) dan aman dari akses publik.
              </p>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 font-bold hover:underline pt-1"
              >
                <span>Dapatkan API Key Gratis di Google AI Studio</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">
                Google Gemini API Key:
              </label>
              <input
                type="password"
                value={tempApiKey}
                onChange={(e) => setTempApiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full px-3 py-2.5 rounded-xl text-xs border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-850 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setTempApiKey('');
                  saveApiKey('');
                }}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
              >
                Hapus Kunci
              </button>
              <button
                type="button"
                onClick={() => saveApiKey(tempApiKey)}
                className="btn btn-primary text-xs py-2 px-5"
              >
                Simpan & Aktifkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
