"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useAuth } from "@/contexts/AuthContext";
import { GraduationCap, ArrowRight, AlertCircle, CheckCircle2 } from "lucide-react";

export default function SignInPage() {
  const router = useRouter();
  const { signIn, isSupabaseLive } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    if (!email) {
      setErrorMsg("Harap masukkan email Anda.");
      setLoading(false);
      return;
    }

    const { error } = await signIn(email, password);
    if (error) {
      setErrorMsg(error);
      setLoading(false);
    } else {
      router.push("/dashboard");
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    await signIn("siswa.juara@snbt.id", "demopassword123");
    router.push("/dashboard");
  };

  return (
    <section className="relative min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6">
      {/* Ambient background glow */}
      <div
        className="pointer-events-none absolute left-1/2 top-0 -z-10 -translate-x-1/2 opacity-70"
        aria-hidden="true"
      >
        <Image
          className="max-w-none"
          src="/images/page-illustration.svg"
          width={846}
          height={594}
          alt="Illustration"
        />
      </div>

      <div className="w-full max-w-md">
        <div className="text-center pb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-4 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="font-bold text-lg text-slate-900 dark:text-white">
              SNBT Juara
            </span>
          </Link>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Selamat Datang Kembali
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Lanjutkan latihan soal & pantau progress target PTN impianmu.
          </p>

          {!isSupabaseLive && (
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-600 dark:text-amber-400 border border-amber-500/20">
              <CheckCircle2 className="h-3 w-3" />
              <span>Mode Evaluasi Sekolah / Demo Lokal Aktif</span>
            </div>
          )}
        </div>

        <div className="open-card p-6 sm:p-8">
          {errorMsg && (
            <div className="mb-5 flex items-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 p-3 text-xs text-rose-600 dark:text-rose-400">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Email Siswa
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                required
                className="form-input"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Kata Sandi
                </label>
                <span className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer">
                  Lupa sandi?
                </span>
              </div>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="form-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full mt-2"
            >
              {loading ? "Memproses Masuk..." : "Masuk ke Akun"}
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </button>
          </form>

          <div className="my-5 flex items-center gap-3 text-center text-xs text-slate-400 dark:text-slate-500 before:h-px before:flex-1 before:bg-slate-200 dark:before:bg-slate-800 after:h-px after:flex-1 after:bg-slate-200 dark:after:bg-slate-800">
            atau cepat
          </div>

          <button
            type="button"
            onClick={handleDemoLogin}
            className="btn btn-secondary w-full text-xs font-medium"
          >
            Masuk Cepat Sebagai Siswa Demo (Rahman)
          </button>

          <div className="mt-6 text-center text-xs text-slate-600 dark:text-slate-400">
            Belum punya akun?{" "}
            <Link
              href="/signup"
              className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Daftar Sekarang
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
