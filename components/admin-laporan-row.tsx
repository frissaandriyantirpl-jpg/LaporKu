"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  perbaruiLaporanAction,
  hapusLaporanAction,
} from "@/app/actions/admin";

export type AdminLaporanItem = {
  id: number;
  kode: string | null;
  judul: string;
  lokasi: string;
  pelapor: string | null;
  deskripsi: string;
  status: "baru" | "diproses" | "selesai";
  tanggapan: string | null;
  dukungan: number;
  kategori_nama: string;
};

export default function AdminLaporanRow({
  laporan,
}: {
  laporan: AdminLaporanItem;
}) {
  const [status, setStatus] = useState<"baru" | "diproses" | "selesai">(
    laporan.status
  );
  const [tanggapan, setTanggapan] = useState(laporan.tanggapan ?? "");
  const [pesan, setPesan] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const [isPending, startTransition] = useTransition();

  const kodeTampil = laporan.kode ?? `LP-${laporan.id}`;

  function handleSimpan(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPesan(null);
    setIsError(false);

    const fd = new FormData();
    fd.set("id", String(laporan.id));
    fd.set("status", status);
    fd.set("tanggapan", tanggapan);

    startTransition(async () => {
      const res = await perbaruiLaporanAction({}, fd);
      if (res?.ok) {
        setIsError(false);
        setPesan(res.message || "Perubahan tersimpan.");
      } else {
        setIsError(true);
        setPesan(res?.message || "Gagal memperbarui laporan.");
      }
    });
  }

  function handleHapus() {
    setPesan(null);
    setIsError(false);

    startTransition(async () => {
      const res = await hapusLaporanAction(laporan.id);
      if (!res?.ok) {
        setIsError(true);
        setPesan(res?.message || "Gagal menghapus laporan.");
      }
    });
  }

  return (
    <div className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-pink-50 px-2.5 py-0.5 font-mono text-xs font-bold text-pink-700">
              {kodeTampil}
            </span>
            <span className="rounded bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              {laporan.kategori_nama}
            </span>
            <span className="text-xs text-slate-500">
              👍 {laporan.dukungan} dukungan
            </span>
          </div>

          <Link
            href={`/laporan/${kodeTampil}`}
            className="mt-2 block text-base font-bold text-slate-900 hover:text-[#ec4899]"
          >
            {laporan.judul}
          </Link>

          <p className="mt-0.5 text-xs text-slate-500">
            📍 {laporan.lokasi} • Pelapor: {laporan.pelapor || "Anonim"}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">
            {laporan.deskripsi}
          </p>
        </div>

        <button
          type="button"
          onClick={handleHapus}
          disabled={isPending}
          className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
        >
          Hapus
        </button>
      </div>

      <form
        onSubmit={handleSimpan}
        className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3"
      >
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Status
          </label>
          <select
            value={status}
            onChange={(e) =>
              setStatus(e.target.value as "baru" | "diproses" | "selesai")
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-[#ec4899] focus:outline-none"
          >
            <option value="baru">Baru</option>
            <option value="diproses">Diproses</option>
            <option value="selesai">Selesai</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Tanggapan Petugas
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={tanggapan}
              onChange={(e) => setTanggapan(e.target.value)}
              placeholder="Catatan tindak lanjut atau jadwal perbaikan..."
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-xs text-slate-900 focus:border-[#ec4899] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-[#ec4899] px-4 py-2 text-xs font-semibold text-white transition hover:bg-pink-600 disabled:opacity-60"
            >
              {isPending ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </div>
      </form>

      {pesan && (
        <p
          className={`mt-2 text-xs font-semibold ${
            isError ? "text-rose-600" : "text-emerald-700"
          }`}
        >
          {pesan}
        </p>
      )}
    </div>
  );
}