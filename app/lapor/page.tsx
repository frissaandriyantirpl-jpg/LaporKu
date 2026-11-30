// app/lapor/page.tsx
import Link from "next/link";
import { Suspense } from "react";
import { supabaseAdmin } from "@/lib/supabase-admin";
import FormLaporan from "@/components/form-laporan";

export type KategoriItem = {
  id: number;
  nama: string;
};

async function LaporContent() {
  const { data } = await supabaseAdmin
    .from("kategori")
    .select("id, nama")
    .order("nama", { ascending: true });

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

        {daftarKategori.length === 0 && (
          <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
            Kategori di database masih kosong. Buka{" "}
            <Link href="/admin" className="font-semibold underline">
              Panel Admin
            </Link>{" "}
            untuk menambah kategori terlebih dahulu.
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
