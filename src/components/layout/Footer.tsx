import React from "react";
import Link from "next/link";
import Image from "next/image";
import { GraduationCap, Github, Heart } from "lucide-react";

export default function Footer() {
  return (
    <footer className="relative border-t border-slate-200/80 dark:border-slate-800/80 bg-white/50 dark:bg-slate-950/50 backdrop-blur-md overflow-hidden transition-colors">
      {/* Ambient background glow */}
      <div
        className="pointer-events-none absolute bottom-0 left-1/2 -z-10 -translate-x-1/2 opacity-40 dark:opacity-60"
        aria-hidden="true"
      >
        <Image
          className="max-w-none"
          src="/images/footer-illustration.svg"
          width={1076}
          height={378}
          alt="Footer illustration"
        />
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 md:py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="col-span-2">
            <Link href="/" className="inline-flex items-center gap-2.5 mb-4 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 text-white shadow-sm shadow-indigo-500/20 group-hover:scale-105 transition-transform">
                <GraduationCap className="h-5 w-5" />
              </div>
              <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white">
                SNBT Juara
              </span>
            </Link>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm leading-relaxed mb-4">
              Platform modern persiapan UTBK SNBT dengan 7 subtes lengkap, evaluasi skor IRT, bank soal HOTS, dan AI Cognitive Socratic Tutor.
            </p>
          </div>

          {/* Col 1 */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              Subtes TPS
            </h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/materi/pu" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Penalaran Umum
                </Link>
              </li>
              <li>
                <Link href="/materi/pbm" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  PBM
                </Link>
              </li>
              <li>
                <Link href="/materi/ppu" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  PPU
                </Link>
              </li>
              <li>
                <Link href="/materi/pk" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Pengetahuan Kuantitatif
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 2 */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              Literasi
            </h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/materi/lbi" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Bahasa Indonesia
                </Link>
              </li>
              <li>
                <Link href="/materi/lbe" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Bahasa Inggris
                </Link>
              </li>
              <li>
                <Link href="/materi/pm" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Penalaran Matematika
                </Link>
              </li>
              <li>
                <Link href="/bank-soal" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Bank Soal HOTS
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3 */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-white mb-3">
              Fitur Utama
            </h4>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li>
                <Link href="/dashboard" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Target & Passing Grade
                </Link>
              </li>
              <li>
                <Link href="/tryout" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Simulasi CBT Ujian
                </Link>
              </li>
              <li>
                <Link href="/ai-cognitive" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  AI Cognitive Studio
                </Link>
              </li>
              <li>
                <Link href="/signin" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Portal Akun Siswa
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-200/60 dark:border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-500">
          <p>© {new Date().getFullYear()} SNBT Juara. Hak cipta dilindungi undang-undang.</p>
          <div className="flex items-center gap-4">
            <Link href="https://github.com" target="_blank" className="hover:text-slate-900 dark:hover:text-white transition-colors">
              <Github className="h-4 w-4" />
            </Link>
            <span>Supabase + Next.js</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
