// components/form-laporan.tsx
"use client";

import { useActionState } from "react";
import Link from "next/link";
import {
  buatLaporanAction,
  type BuatLaporanState,
} from "@/app/actions/laporan";
import type { KategoriItem } from "@/app/lapor/page";

type FormLaporanProps = {
  daftarKategori: KategoriItem[];
};

const initialState: BuatLaporanState = {};

export default function FormLaporan({ daftarKategori }: FormLaporanProps) {
  const [state, formAction, isPending] = useActionState(
    buatLaporanAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-5">
      {state?.error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {state.error}
        </div>
      )}

      {state?.kode && (
        <div className="space-y-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <p className="font-semibold">
            Laporan berhasil dikirim! Simpan kode berikut untuk melacak status:
          </p>
          <p className="font-mono text-lg font-bold text-emerald-700">
            {state.kode}
          </p>
          <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold">
            <Link
              href={`/lacak?kode=${state.kode}`}
              className="text-emerald-800 underline hover:text-emerald-950"
            >
              Lacak di Halaman Lacak →
            </Link>
            <Link
              href={`/laporan/${state.kode}`}
              className="text-emerald-800 underline hover:text-emerald-950"
            >
              Lihat Detail Laporan →
            </Link>
          </div>
        </div>
      )}

      <div>
        <label
          htmlFor="judul"
          className="mb-1.5 block text-sm font-medium text-slate-800"
        >
          Judul Laporan
        </label>
        <input
          id="judul"
          name="judul"
          type="text"
          required
          placeholder="Contoh: Lampu lorong kelas mati"
          className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-2.5 text-sm text-slate-900 focus:border-[#ec4899] focus:bg-white focus:outline-none"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="kategori_id"
            className="mb-1.5 block text-sm font-medium text-slate-800"
          >
            Kategori
          </label>
          <select
            id="kategori_id"
            name="kategori_id"
            required
            defaultValue=""
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#ec4899] focus:outline-none"
          >
            <option value="" disabled>
              Pilih kategori...
            </option>
            {daftarKategori.map((kat) => (
              <option key={kat.id} value={kat.id}>
                {kat.nama}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="lokasi"
            className="mb-1.5 block text-sm font-medium text-slate-800"
          >
            Lokasi
          </label>
          <input
            id="lokasi"
            name="lokasi"
            type="text"
            required
            placeholder="Contoh: Gedung 2 Lt. 1"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-2.5 text-sm text-slate-900 focus:border-[#ec4899] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="pelapor"
          className="mb-1.5 block text-sm font-medium text-slate-800"
        >
          Nama Pelapor
        </label>
        <input
          id="pelapor"
          name="pelapor"
          type="text"
          placeholder="Nama kamu (opsional)"
          className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-2.5 text-sm text-slate-900 focus:border-[#ec4899] focus:bg-white focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="deskripsi"
          className="mb-1.5 block text-sm font-medium text-slate-800"
        >
          Deskripsi Detail
        </label>
        <textarea
          id="deskripsi"
          name="deskripsi"
          rows={4}
          required
          placeholder="Jelaskan kondisi kerusakan secara singkat dan jelas..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-2.5 text-sm text-slate-900 focus:border-[#ec4899] focus:bg-white focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-xl bg-[#ec4899] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-pink-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Mengirim Laporan..." : "Kirim Laporan"}
      </button>
    </form>
  );
}
