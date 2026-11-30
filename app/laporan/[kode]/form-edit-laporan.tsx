"use client";

import { useActionState } from "react";
import {
  perbaruiLaporanAction,
  type PerbaruiLaporanState,
} from "@/app/actions/admin";

type FormEditLaporanProps = {
  laporanId: number;
  currentStatus: "baru" | "diproses" | "selesai";
  currentTanggapan: string | null;
};

const initialState: PerbaruiLaporanState = {};

export default function FormEditLaporan({
  laporanId,
  currentStatus,
  currentTanggapan,
}: FormEditLaporanProps) {
  const [state, formAction, isPending] = useActionState(
    perbaruiLaporanAction,
    initialState,
  );

  return (
    <form
      action={formAction}
      className="mt-6 space-y-4 rounded-2xl border border-pink-100 bg-pink-50/40 p-5"
    >
      <p className="text-xs font-bold uppercase tracking-wider text-[#ec4899]">
        Pembaruan Status & Tanggapan Petugas
      </p>

      <input type="hidden" name="id" value={laporanId} />

      <div>
        <label
          htmlFor="status"
          className="mb-1 block text-xs font-semibold text-slate-700"
        >
          Status Laporan
        </label>
        <select
          id="status"
          name="status"
          defaultValue={currentStatus}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#ec4899] focus:outline-none"
        >
          <option value="baru">Baru</option>
          <option value="diproses">Diproses</option>
          <option value="selesai">Selesai</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="tanggapan"
          className="mb-1 block text-xs font-semibold text-slate-700"
        >
          Tanggapan Petugas
        </label>
        <textarea
          id="tanggapan"
          name="tanggapan"
          rows={3}
          defaultValue={currentTanggapan ?? ""}
          placeholder="Tulis catatan tindak lanjut atau hasil perbaikan..."
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#ec4899] focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="rounded-xl bg-[#ec4899] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-pink-600 disabled:opacity-60"
      >
        {isPending ? "Menyimpan..." : "Simpan Perubahan"}
      </button>

      {state?.message && (
        <p
          className={`text-xs font-semibold ${
            state.ok ? "text-emerald-700" : "text-rose-600"
          }`}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
