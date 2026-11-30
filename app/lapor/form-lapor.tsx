"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  buatLaporanAction,
  type BuatLaporanState,
} from "@/app/actions/laporan";

type KategoriOption = {
  id: number;
  nama: string;
};

const initialState: BuatLaporanState = {};

export default function FormLapor({
  categories,
}: {
  categories: KategoriOption[];
}) {
  const [state, formAction, isPending] = useActionState(
    buatLaporanAction,
    initialState,
  );

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label
          htmlFor="judul"
          className="block text-sm font-medium text-slate-700"
        >
          Judul Laporan
        </label>
        <input
          id="judul"
          name="judul"
          type="text"
          required
          minLength={5}
          placeholder="Contoh: Lampu lorong kelas XII mati"
          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-200"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="kategori_id"
            className="block text-sm font-medium text-slate-700"
          >
            Kategori
          </label>
          <select
            id="kategori_id"
            name="kategori_id"
            required
            defaultValue=""
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-200"
          >
            <option value="" disabled>
              Pilih kategori...
            </option>
            {categories.map((kat) => (
              <option key={kat.id} value={String(kat.id)}>
                {kat.nama}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="lokasi"
            className="block text-sm font-medium text-slate-700"
          >
            Lokasi
          </label>
          <input
            id="lokasi"
            name="lokasi"
            type="text"
            required
            minLength={3}
            placeholder="Contoh: Gedung B Lantai 2"
            className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-200"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="pelapor"
          className="block text-sm font-medium text-slate-700"
        >
          Nama Pelapor
        </label>
        <input
          id="pelapor"
          name="pelapor"
          type="text"
          required
          minLength={2}
          placeholder="Nama lengkap kamu"
          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-200"
        />
      </div>

      <div>
        <label
          htmlFor="deskripsi"
          className="block text-sm font-medium text-slate-700"
        >
          Deskripsi Detail
        </label>
        <textarea
          id="deskripsi"
          name="deskripsi"
          rows={4}
          required
          minLength={10}
          placeholder="Jelaskan kondisi, waktu kejadian, atau dampaknya..."
          className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-200"
        />
      </div>

      {state?.error ? (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
        >
          {state.error}
        </div>
      ) : null}

      {state?.kode ? (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <p className="font-semibold">
            Laporan berhasil dikirim! Kode tracking:{" "}
            <span className="font-mono">{state.kode}</span>
          </p>
          <div className="mt-2.5 flex flex-wrap gap-3">
            <Link
              href={`/laporan/${state.kode}`}
              className="font-semibold underline hover:text-emerald-950"
            >
              Lihat Detail Laporan →
            </Link>
            <Link
              href="/"
              className="font-semibold underline hover:text-emerald-950"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-xl bg-pink-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-pink-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Mengirim Laporan..." : "Kirim Laporan"}
      </button>
    </form>
  );
}
