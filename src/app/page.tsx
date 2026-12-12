import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  GraduationCap,
  ArrowRight,
  BookOpen,
  Trophy,
  Target,
  Sparkles,
  Brain,
  CheckCircle2,
  Clock,
  Layers,
  BarChart3,
  Flame,
} from "lucide-react";

const TOP_PTN = [
  {
    name: "Universitas Indonesia",
    abbr: "UI",
    location: "Depok, Jawa Barat",
    targetScore: 725,
    popularMajor: "Pendidikan Dokter, Fasilkom",
    badge: "Peringkat #1 Nasional",
    gradient: "from-amber-500/20 via-indigo-500/10 to-transparent",
  },
  {
    name: "Institut Teknologi Bandung",
    abbr: "ITB",
    location: "Bandung, Jawa Barat",
    targetScore: 740,
    popularMajor: "STEI-Komputasi, FTI",
    badge: "Top Engineering",
    gradient: "from-blue-500/20 via-indigo-500/10 to-transparent",
  },
  {
    name: "Universitas Gadjah Mada",
    abbr: "UGM",
    location: "Yogyakarta",
    targetScore: 715,
    popularMajor: "Kedokteran, Psikologi",
    badge: "Kampus Kerakyatan",
    gradient: "from-emerald-500/20 via-indigo-500/10 to-transparent",
  },
  {
    name: "Universitas Airlangga",
    abbr: "UNAIR",
    location: "Surabaya, Jawa Timur",
    targetScore: 695,
    popularMajor: "Kedokteran, Farmasi",
    badge: "Keunggulan Medis",
    gradient: "from-yellow-500/20 via-indigo-500/10 to-transparent",
  },
  {
    name: "Institut Teknologi Sepuluh Nopember",
    abbr: "ITS",
    location: "Surabaya, Jawa Timur",
    targetScore: 690,
    popularMajor: "Teknik Informatika, Sistem Informasi",
    badge: "Sains Data & Robotika",
    gradient: "from-cyan-500/20 via-indigo-500/10 to-transparent",
  },
  {
    name: "IPB University",
    abbr: "IPB",
    location: "Bogor, Jawa Barat",
    targetScore: 690,
    popularMajor: "Ilmu Komputer, Agribisnis",
    badge: "Kampus Inovasi",
    gradient: "from-teal-500/20 via-indigo-500/10 to-transparent",
  },
];

const SUBTESTS_LIST = [
  { id: "pu", name: "Penalaran Umum", cat: "TPS", questions: "30 Soal" },
  { id: "pbm", name: "Pemahaman Bacaan & Menulis", cat: "TPS", questions: "20 Soal" },
  { id: "ppu", name: "Pengetahuan & Pemahaman Umum", cat: "TPS", questions: "20 Soal" },
  { id: "pk", name: "Pengetahuan Kuantitatif", cat: "TPS", questions: "15 Soal" },
  { id: "lbi", name: "Literasi Bahasa Indonesia", cat: "Literasi", questions: "30 Soal" },
  { id: "lbe", name: "Literasi Bahasa Inggris", cat: "Literasi", questions: "20 Soal" },
  { id: "pm", name: "Penalaran Matematika", cat: "Penalaran", questions: "20 Soal" },
];

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      {/* Background Ambient Glow (Cruip Open Style) */}
      <div
        className="pointer-events-none absolute left-1/2 top-0 -z-10 -translate-x-1/2 opacity-70 dark:opacity-85"
        aria-hidden="true"
      >
        <Image
          className="max-w-none"
          src="/images/page-illustration.svg"
          width={846}
          height={594}
          alt="Ambient illustration"
          priority
        />
      </div>

      {/* ================= HERO SECTION ================= */}
      <section className="relative pt-12 pb-16 md:pt-20 md:pb-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-3xl text-center">
            {/* Eyebrow Pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3.5 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-6 backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
              <span>Platform Belajar UTBK SNBT 2026</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-r dark:from-white dark:via-indigo-100 dark:to-slate-300 leading-tight">
              Taklukkan UTBK SNBT & Masuk PTN Impianmu
            </h1>

            {/* Subtitle */}
            <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
              Kuasai 7 subtes resmi dengan bank soal HOTS, simulasi CBT standar IRT, dan bimbingan interaktif AI Socratic Tutor.
            </p>

            {/* Action Buttons */}
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
              <Link
                href="/dashboard"
                className="btn btn-primary w-full sm:w-auto text-base px-6 py-3"
              >
                <span>Buka Dashboard Siswa</span>
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
              <Link
                href="/tryout"
                className="btn btn-secondary w-full sm:w-auto text-base px-6 py-3"
              >
                <Trophy className="mr-2 h-4 w-4 text-amber-500" />
                <span>Mulai Simulasi CBT</span>
              </Link>
            </div>

            {/* Micro Stats Bar */}
            <div className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-slate-200/80 dark:border-slate-800/80 pt-8 text-center">
              <div>
                <p className="text-2xl font-black text-slate-900 dark:text-white font-mono">7 Subtes</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Standar BPPP Resmi</p>
              </div>
              <div>
                <p className="text-2xl font-black text-indigo-600 dark:text-indigo-400 font-mono">IRT Engine</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Skor Skala 200–1000</p>
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900 dark:text-white font-mono">10 Top PTN</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Passing Grade Lengkap</p>
              </div>
              <div>
                <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono">AI Tutor</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Bimbingan Sokratik</p>
              </div>
            </div>
          </div>

          {/* Interactive Hero Visual Mockup */}
          <div className="mt-14 relative">
            <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 p-4 sm:p-6 backdrop-blur-xl shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-200/60 dark:border-slate-800/80 pb-4 mb-5">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-rose-500/80" />
                  <div className="h-3 w-3 rounded-full bg-amber-500/80" />
                  <div className="h-3 w-3 rounded-full bg-emerald-500/80" />
                  <span className="ml-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hidden sm:inline">
                    Simulasi Evaluasi SNBT CBT v2.6
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    Supabase Connected
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="rounded-xl border border-slate-200/60 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 p-4">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                    <span>Target PTN Anda</span>
                    <Target className="h-4 w-4 text-indigo-500" />
                  </div>
                  <p className="text-base font-bold text-slate-900 dark:text-white">
                    Universitas Indonesia
                  </p>
                  <p className="text-xs text-indigo-600 dark:text-indigo-400 mt-0.5">
                    Pendidikan Dokter • Passing 725
                  </p>
                  <div className="mt-3 w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-full w-[88%]" />
                  </div>
                  <p className="text-[11px] text-right text-slate-500 dark:text-slate-400 mt-1 font-mono">
                    Peluang Lolos: 88%
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200/60 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 p-4">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                    <span>Skor Tryout Terakhir (IRT)</span>
                    <Trophy className="h-4 w-4 text-amber-500" />
                  </div>
                  <p className="text-2xl font-black text-slate-900 dark:text-white font-mono">
                    692 <span className="text-xs font-normal text-slate-500">/ 1000</span>
                  </p>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5 font-medium">
                    +42 poin dibanding TO sebelumnya
                  </p>
                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>Benar: 98</span>
                    <span>Salah: 42</span>
                    <span>Kosong: 15</span>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200/60 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 p-4">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                    <span>Bimbingan AI Tutor</span>
                    <Brain className="h-4 w-4 text-indigo-500" />
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300 font-medium line-clamp-2">
                    &quot;Coba perhatikan pola deret bertingkat dua pada nomor 14 sebelum menghitung.&quot;
                  </p>
                  <div className="mt-3">
                    <Link
                      href="/ai-cognitive"
                      className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold hover:underline flex items-center gap-1"
                    >
                      Buka Asisten AI <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FEATURES SPOTLIGHT ================= */}
      <section className="relative py-16 md:py-24 border-t border-slate-200/80 dark:border-slate-800/80">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center mb-14">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-2">
              <Layers className="h-3.5 w-3.5" />
              <span>Ekosistem Persiapan Lengkap</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Semua Fitur Esensial dalam Satu Tempat
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-400">
              Didesain khusus untuk meningkatkan akurasi berpikir cepat di bawah tekanan waktu ujian SNBT.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="open-card p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 mb-5">
                <BookOpen className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                Modul 7 Subtes Resmi
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                Kurikulum terstruktur untuk 4 subtes TPS dan 3 subtes Literasi & Penalaran, lengkap dengan rumus matematika KaTeX interaktif.
              </p>
              <Link
                href="/materi"
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
              >
                Jelajahi Materi <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="open-card p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 mb-5">
                <Trophy className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                Simulasi CBT Berstandar IRT
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                Ujian dengan timer ketat per subtes, grid nomor soal realistis, autosave jawaban, dan analisis penilaian Item Response Theory.
              </p>
              <Link
                href="/tryout"
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
              >
                Coba Simulasi <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="open-card p-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mb-5">
                <Brain className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                AI Cognitive Tutor (Socratic)
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                Tutor AI yang memandu langkah berpikir tanpa langsung membocorkan jawaban, dilengkapi mode Alur Nalar dan Bedah Wacana.
              </p>
              <Link
                href="/ai-cognitive"
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
              >
                Tanya AI Sekarang <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 7 SUBTES OVERVIEW ================= */}
      <section className="relative py-16 md:py-20 bg-slate-100/50 dark:bg-slate-900/30 border-t border-slate-200/80 dark:border-slate-800/80">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
            <div>
              <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                Struktur Ujian Resmi
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
                7 Subtes UTBK SNBT
              </h2>
            </div>
            <Link
              href="/materi"
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              Lihat silabus lengkap <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SUBTESTS_LIST.map((sub) => (
              <Link
                key={sub.id}
                href={`/materi/${sub.id}`}
                className="open-card p-4 hover:scale-[1.01] transition-transform flex flex-col justify-between"
              >
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                    {sub.cat}
                  </span>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-2">
                    {sub.name}
                  </h4>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{sub.questions}</span>
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">Buka Materi →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================= TOP PTN SHOWCASE ================= */}
      <section className="relative py-16 md:py-24 border-t border-slate-200/80 dark:border-slate-800/80">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center mb-12">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
              Targetkan Kampus Impianmu
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Ketahui passing grade dan peluang lolos berdasarkan riwayat tryout CBT-mu.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {TOP_PTN.map((ptn) => (
              <div key={ptn.abbr} className="open-card p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {ptn.abbr}
                    </span>
                    <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                      {ptn.badge}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {ptn.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {ptn.location}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-3">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">Prodi Favorit:</span> {ptn.popularMajor}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">Target Skor:</span>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400 font-mono text-sm">
                    {ptn.targetScore}+
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CTA BANNER ================= */}
      <section className="relative py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="relative rounded-3xl overflow-hidden border border-indigo-500/30 bg-gradient-to-r from-indigo-900/40 via-purple-900/30 to-indigo-900/40 p-8 sm:p-12 text-center backdrop-blur-xl">
            <div className="mx-auto max-w-2xl">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
                Siap Wujudkan Mimpi Lolos PTN 2026?
              </h2>
              <p className="mt-4 text-sm sm:text-base text-indigo-200/80">
                Bergabunglah dengan ribuan siswa lainnya yang mempersiapkan diri secara terarah dan terukur.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/signup"
                  className="btn btn-primary text-base px-6 py-3 w-full sm:w-auto"
                >
                  Daftar Akun Gratis Sekarang
                </Link>
                <Link
                  href="/tryout"
                  className="btn btn-secondary text-base px-6 py-3 w-full sm:w-auto"
                >
                  Coba Try Out Langsung
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
