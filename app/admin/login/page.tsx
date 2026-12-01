"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAdminAction, type LoginState } from "@/app/actions/auth";

const initialState: LoginState = {};

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(
    loginAdminAction,
    initialState,
  );

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12 text-slate-900">
      <div className="w-full rounded-3xl border border-pink-100 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-xs font-bold uppercase tracking-wider text-[#ec4899]">
          LaporKu • Akses Petugas
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">Login Admin</h1>
        <p className="mt-1 text-xs text-slate-500">
          Masukkan kata sandi admin untuk mengelola kategori, status laporan,
          dan tanggapan.
        </p>

        <form action={formAction} className="mt-6 space-y-4">
          {state?.error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {state.error}
            </div>
          )}

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Kata Sandi Admin
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              placeholder="Masukkan kata sandi..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#ec4899] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-xl bg-[#ec4899] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-pink-600 disabled:opacity-60"
          >
            {isPending ? "Memeriksa..." : "Masuk ke Panel Admin"}
          </button>
        </form>

        <div className="mt-5 text-center">
          <Link
            href="/"
            className="text-xs font-medium text-slate-500 hover:text-[#ec4899]"
          >
            ← Kembali ke Beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
