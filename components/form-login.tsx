// components/form-login.tsx
"use client";

import { useActionState } from "react";
import { loginAdminAction, type LoginState } from "@/app/actions/auth";

const initialState: LoginState = {};

export default function FormLogin() {
  const [state, formAction, isPending] = useActionState(
    loginAdminAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4">
      {state?.error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {state.error}
        </div>
      )}

      <div>
        <label
          htmlFor="password"
          className="mb-1.5 block text-sm font-medium text-slate-800"
        >
          Kata Sandi Admin
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          placeholder="Masukkan kata sandi admin"
          className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-2.5 text-sm focus:border-[#ec4899] focus:bg-white focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-xl bg-[#ec4899] px-5 py-3 text-sm font-semibold text-white transition hover:bg-pink-600 disabled:opacity-60"
      >
        {isPending ? "Memverifikasi..." : "Masuk ke Panel Admin"}
      </button>
    </form>
  );
}
