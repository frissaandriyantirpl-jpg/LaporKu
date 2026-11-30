"use client";

import { useActionState } from "react";
import { perbaruiLaporanAction } from "@/app/actions/admin";

export default function FormEditLaporan({
  id,
  statusAwal,
  tanggapanAwal,
}: {
  id: number;
  statusAwal: string;
  tanggapanAwal: string;
}) {
  const boundAction = perbaruiLaporanAction.bind(null, id);
  const [state, formAction, isPending] = useActionState(boundAction, {});

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-2xl border border-pink-100 bg-white p-6 shadow-sm"
    >
      <h2 className="text-lg font-bold text-slate-900">Status & Tanggapan</h2>

      {state.message && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            state.ok
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {state.message}
        </div>
      )}

      <div>
        <label className="block text-sm font-semibold text-slate-700">
          Status
        </label>
        <select
          name="status"
          defaultValue={statusAwal}
          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-pink-500 focus:outline-none"
        >
          <option value="baru">Baru</option>
          <option value="diproses">Diproses</option>
          <option value="selesai">Selesai</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-slate-700">
          Tanggapan (minimal 10 huruf jika status selesai)
        </label>
        <textarea
          name="tanggapan"
          rows={4}
          defaultValue={tanggapanAwal}
          placeholder="Tulis tanggapan petugas..."
          className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-pink-500 focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="rounded-xl bg-[#ec4899] px-5 py-2.5 text-sm font-semibold text-white hover:bg-pink-600 disabled:opacity-50"
      >
        {isPending ? "Menyimpan..." : "Simpan"}
      </button>
    </form>
  );
}
