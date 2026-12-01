"use client";

import { useState, useTransition } from "react";
import {
  tambahKategoriAction,
  hapusKategoriAction,
} from "@/app/actions/admin";

export type KategoriRow = {
  id: number;
  nama: string;
};

export default function AdminKategoriPanel({
  kategoriAwal,
}: {
  kategoriAwal: KategoriRow[];
}) {
  const [namaBaru, setNamaBaru] = useState("");
  const [pesan, setPesan] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleTambah(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPesan(null);
    setIsError(false);

    const fd = new FormData();
    fd.set("nama", namaBaru);

    startTransition(async () => {
      const res = await tambahKategoriAction({}, fd);
      if (res?.ok) {
        setNamaBaru("");
        setIsError(false);
        setPesan(res.message || "Kategori ditambahkan.");
      } else {
        setIsError(true);
        setPesan(res?.message || "Gagal menambah kategori.");
      }
    });
  }

  function handleHapus(id: number) {
    setPesan(null);
    setIsError(false);

    startTransition(async () => {
      const res = await hapusKategoriAction(id);
      if (!res?.ok) {
        setIsError(true);
        setPesan(res?.message || "Gagal menghapus kategori.");
      }
    });
  }

  return (
    <section className="rounded-3xl border border-pink-100 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-slate-900">
        Manajemen Kategori Fasilitas
      </h2>
      <p className="mt-1 text-xs text-slate-500">
        Kategori yang ditambahkan akan langsung muncul pada form Buat Laporan.
      </p>

      <form onSubmit={handleTambah} className="mt-4 flex gap-2">
        <input
          type="text"
          value={namaBaru}
          onChange={(e) => setNamaBaru(e.target.value)}
          placeholder="Nama kategori baru..."
          required
          className="flex-1 rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-sm text-slate-900 focus:border-[#ec4899] focus:bg-white focus:outline-none"
        />
        <button
          type="submit"
          disabled={isPending}
          className="rounded-xl bg-[#ec4899] px-4 py-2 text-sm font-semibold text-white transition hover:bg-pink-600 disabled:opacity-60"
        >
          + Tambah
        </button>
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

      <div className="mt-4 flex flex-wrap gap-2">
        {kategoriAwal.map((kat) => (
          <div
            key={kat.id}
            className="inline-flex items-center gap-2 rounded-full border border-pink-200 bg-pink-50/60 px-3.5 py-1 text-xs font-medium text-slate-800"
          >
            <span>{kat.nama}</span>
            <button
              type="button"
              onClick={() => handleHapus(kat.id)}
              disabled={isPending}
              title="Hapus kategori"
              className="font-bold text-rose-600 hover:text-rose-800 disabled:opacity-50"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}