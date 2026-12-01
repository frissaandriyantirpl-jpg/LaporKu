import Link from "next/link";
import { Suspense } from "react";
import { supabase } from "@/lib/supabase";
import FormLaporan from "@/components/form-laporan";

export type KategoriItem = {
  id: number;
  nama: string;
};

async function LaporContent() {
  const { data, error } = await supabase
    .from("kategori")
    .select("id, nama")
    .order("nama", { ascending: true });

  if (error) {
    console.error("Gagal mengambil kategori:", error.message);
  }

  const daftarKategori: KategoriItem[] = data ?? [];

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <div className="rounded-3xl border border-pink-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#ec4899]">
              LaporKu • Form Pengaduan
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              Buat Laporan Baru
            </h1>
          </div>

          <Link
            href="/"
            className="text-sm font-medium text-[#ec4899] hover:underline"
          >
            ← Beranda
          </Link>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error.code === "42501"
              ? "Akses baca kategori belum diizinkan. Jalankan pembaruan izin kategori di database.sql melalui Supabase SQL Editor."
              : "Gagal mengambil kategori dari database:"}
            <p className="mt-1 font-semibold">{error.message}</p>
          </div>
        )}

        {!error && daftarKategori.length === 0 && (
          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            Belum ada kategori yang ditemukan di database. Silakan periksa tabel
            kategori di Supabase.
          </div>
        )}

        <FormLaporan daftarKategori={daftarKategori} />
      </div>
    </main>
  );
}

export default function LaporPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-2xl px-4 py-10">
          <div className="rounded-3xl border border-pink-100 bg-white p-6 shadow-sm">
            Memuat formulir laporan...
          </div>
        </main>
      }
    >
      <LaporContent />
    </Suspense>
  );
}