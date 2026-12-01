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
      {/* PESAN ERROR */}
      {state?.error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {state.error}
        </div>
      )}

      {/* PESAN BERHASIL */}
      {state?.kode && (
        <div className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <p className="font-semibold">Laporan berhasil dikirim!</p>

          <p>Kode pelacakan kamu:</p>

          <p className="font-mono text-xl font-bold text-emerald-700">
            {state.kode}
          </p>

          <div className="flex flex-wrap gap-4 pt-1 text-xs font-semibold">
            <Link
              href={`/lacak?kode=${state.kode}`}
              className="text-emerald-800 underline"
            >
              Lacak Laporan →
            </Link>

            <Link
              href={`/laporan/${state.kode}`}
              className="text-emerald-800 underline"
            >
              Detail Laporan →
            </Link>
          </div>
        </div>
      )}

      {/* JUDUL */}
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
          minLength={5}
          maxLength={80}
          placeholder="Contoh: Lampu lorong kelas mati"
          className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-2.5 text-sm focus:border-[#ec4899] focus:bg-white focus:outline-none"
        />
      </div>

      {/* KATEGORI DAN LOKASI */}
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
            disabled={daftarKategori.length === 0}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:border-[#ec4899] focus:outline-none disabled:bg-slate-100"
          >
            <option value="" disabled>
              {daftarKategori.length === 0
                ? "Kategori belum tersedia"
                : "Pilih kategori..."}
            </option>

            {daftarKategori.map((kat) => (
              <option key={kat.id} value={kat.id}>
                {kat.nama}
              </option>
            ))}
          </select>

          {daftarKategori.length === 0 && (
            <p className="mt-1 text-xs text-rose-600">
              Belum ada kategori. Silakan hubungi admin.
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="lokasi"
            className="mb-1.5 block text-sm font-medium text-slate-800"
          >
            Lokasi Kerusakan
          </label>

          <input
            id="lokasi"
            name="lokasi"
            type="text"
            required
            minLength={3}
            maxLength={60}
            placeholder="Contoh: Gedung 2 Lt. 1"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-2.5 text-sm focus:border-[#ec4899] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* NAMA PELAPOR */}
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
          required
          minLength={3}
          maxLength={40}
          placeholder="Nama lengkap kamu"
          className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-2.5 text-sm focus:border-[#ec4899] focus:bg-white focus:outline-none"
        />
      </div>

      {/* DESKRIPSI */}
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
          minLength={10}
          maxLength={500}
          placeholder="Jelaskan kondisi kerusakan secara singkat dan jelas..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-2.5 text-sm focus:border-[#ec4899] focus:bg-white focus:outline-none"
        />
      </div>

      {/* TOMBOL KIRIM */}
      <button
        type="submit"
        disabled={isPending || daftarKategori.length === 0}
        className="w-full rounded-xl bg-[#ec4899] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-pink-600 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Mengirim Laporan..." : "Kirim Laporan"}
      </button>
    </form>
  );
}
