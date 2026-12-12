"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useAuth } from "@/contexts/AuthContext";
import { GraduationCap, ArrowRight, AlertCircle, CheckCircle2 } from "lucide-react";

const TARGET_UNIVS = [
  "Universitas Indonesia (UI)",
  "Institut Teknologi Bandung (ITB)",
  "Universitas Gadjah Mada (UGM)",
  "Universitas Airlangga (UNAIR)",
  "Institut Teknologi Sepuluh Nopember (ITS)",
  "IPB University",
  "Universitas Diponegoro (UNDIP)",
  "Universitas Padjadjaran (UNPAD)",
  "Universitas Brawijaya (UB)",
  "Universitas Sebelas Maret (UNS)",
];

export default function SignUpPage() {
  const router = useRouter();
  const { signUp, isSupabaseLive } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [targetUniv, setTargetUniv] = useState("Universitas Indonesia (UI)");
  const [targetMajor, setTargetMajor] = useState("Pendidikan Dokter");
  const [targetScore, setTargetScore] = useState(725);
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    if (!email || !fullName) {
      setErrorMsg("Harap isi nama lengkap dan email Anda.");
      setLoading(false);
      return;
    }

    const { error } = await signUp(
      email,
      password,
      fullName,
      targetUniv,
      targetMajor,
      Number(targetScore)
    );

    if (error) {
      setErrorMsg(error);
      setLoading(false);
    } else {
      router.push("/dashboard");
    }
  };

  return (
    <section className="relative min-h-[90vh] flex items-center justify-center py-12 px-4 sm:px-6">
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

      <div className="w-full max-w-lg">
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
            Mulai Perjalanan PTN Impian
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Daftar akun gratis dan dapatkan analisis skor IRT & bimbingan belajar terarah.
          </p>

          {!isSupabaseLive && (
            <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-600 dark:text-amber-400 border border-amber-500/20">
              <CheckCircle2 className="h-3 w-3" />
              <span>Database Terintegrasi (Supabase Ready)</span>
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
                htmlFor="fullName"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Nama Lengkap
              </label>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Misal: Rahman Pratama"
                required
                className="form-input"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Email Aktif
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
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Kata Sandi
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="form-input"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label
                  htmlFor="targetUniv"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Target Kampus PTN
                </label>
                <select
                  id="targetUniv"
                  value={targetUniv}
                  onChange={(e) => setTargetUniv(e.target.value)}
                  className="form-input"
                >
                  {TARGET_UNIVS.map((u) => (
                    <option key={u} value={u} className="bg-white dark:bg-slate-900">
                      {u}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="targetMajor"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Program Studi / Jurusan
                </label>
                <input
                  id="targetMajor"
                  type="text"
                  value={targetMajor}
                  onChange={(e) => setTargetMajor(e.target.value)}
                  placeholder="Misal: Ilmu Komputer"
                  className="form-input"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="targetScore"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Target Skor UTBK (Skala 200 - 1000):{" "}
                <span className="text-indigo-600 dark:text-indigo-400 font-bold">
                  {targetScore}
                </span>
              </label>
              <input
                id="targetScore"
                type="range"
                min="500"
                max="850"
                step="5"
                value={targetScore}
                onChange={(e) => setTargetScore(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary w-full mt-2"
            >
              {loading ? "Mendaftarkan Akun..." : "Buat Akun Siswa"}
              <ArrowRight className="ml-1.5 h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-slate-600 dark:text-slate-400">
            Sudah memiliki akun?{" "}
            <Link
              href="/signin"
              className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Masuk di sini
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
