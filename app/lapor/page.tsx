import Link from "next/link";
import { Suspense } from "react";
import FormLapor from "@/app/lapor/form-lapor";
import { supabase } from "@/lib/supabase";

async function LaporContent() {
  const { data } = await supabase
    .from("kategori")
    .select("id, nama")
    .order("nama", { ascending: true });

  const categories = data ?? [];

  return (
    <main className="min-h-screen bg-pink-50/60 px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-2xl rounded-2xl border border-pink-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-pink-600">
              LaporKu • Form Pengaduan
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              Buat Laporan Baru
            </h1>
          </div>

          <Link
            href="/"
            className="text-sm font-medium text-pink-600 hover:text-pink-700"
          >
            ← Beranda
          </Link>
        </div>

        <FormLapor categories={categories} />
      </div>
    </main>
  );
}

export default function LaporPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-pink-50/60 px-4 py-10 text-slate-900">
          <div className="mx-auto max-w-2xl rounded-2xl border border-pink-100 bg-white p-6 shadow-sm sm:p-8">
            Memuat form laporan...
          </div>
        </main>
      }
    >
      <LaporContent />
    </Suspense>
  );
}
