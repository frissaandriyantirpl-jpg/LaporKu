import Link from "next/link";
import { notFound } from "next/navigation";
import { dukungLaporanAction } from "@/app/actions/laporan";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

type DetailPageProps = {
  params: Promise<{
    kode: string;
  }>;
};

type DetailLaporan = {
  id: number;
  kode: string | null;
  kategori_id: number;
  judul: string;
  deskripsi: string;
  lokasi: string;
  status: "baru" | "diproses" | "selesai";
  tanggapan: string | null;
  dukungan: number;
  dibuat: string;
  kategori: { nama: string } | { nama: string }[] | null;
};

const STATUS_STYLE: Record<string, string> = {
  baru: "bg-amber-100 text-amber-800 border-amber-200",
  diproses: "bg-sky-100 text-sky-800 border-sky-200",
  selesai: "bg-emerald-100 text-emerald-800 border-emerald-200",
};

export default async function DetailLaporanPage({ params }: DetailPageProps) {
  const { kode } = await params;
  const cleanKode = kode.trim().toUpperCase();

  if (!/^LP-\d{4,}$/.test(cleanKode)) {
    notFound();
  }

  const { data, error } = await supabaseAdmin
    .from("laporan")
    .select(
      "id, kode, kategori_id, judul, deskripsi, lokasi, status, tanggapan, dukungan, dibuat, kategori:kategori_id(nama)",
    )
    .eq("kode", cleanKode)
    .single();

  if (error || !data) {
    notFound();
  }

  const laporan = data as DetailLaporan;

  const namaKategori = Array.isArray(laporan.kategori)
    ? (laporan.kategori[0]?.nama ?? "Umum")
    : (laporan.kategori?.nama ?? "Umum");

  const tanggalDibuat = laporan.dibuat
    ? new Date(laporan.dibuat).toLocaleString("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "-";

  return (
    <main className="min-h-screen bg-[#fffafc] px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-3xl space-y-5">
        <div className="flex items-center justify-between">
          <Link
            href="/laporan"
            className="text-sm font-medium text-pink-600 hover:text-pink-700"
          >
            ← Kembali ke Daftar Laporan
          </Link>
          <Link
            href="/"
            className="text-sm font-medium text-slate-500 hover:text-pink-600"
          >
            Beranda
          </Link>
        </div>

        <article className="rounded-2xl border border-pink-100 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-pink-50 px-3 py-1 font-mono text-xs font-semibold text-pink-700">
                {laporan.kode ?? `ID-${laporan.id}`}
              </span>
              <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                {namaKategori}
              </span>
              <span
                className={`rounded-lg border px-3 py-1 text-xs font-semibold capitalize ${
                  STATUS_STYLE[laporan.status] ??
                  "border-slate-200 bg-slate-100 text-slate-700"
                }`}
              >
                {laporan.status}
              </span>
            </div>

            <span className="text-xs text-slate-500">{tanggalDibuat}</span>
          </div>

          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            {laporan.judul}
          </h1>

          <div className="mt-3 text-xs text-slate-600">
            <span>
              Lokasi:{" "}
              <strong className="text-slate-800">{laporan.lokasi}</strong>
            </span>
          </div>

          <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
            {laporan.deskripsi}
          </p>

          <div className="mt-6 rounded-xl border border-pink-100 bg-pink-50/70 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-pink-700">
              Tanggapan Petugas
            </p>
            <p className="mt-1.5 text-sm text-slate-700">
              {laporan.tanggapan?.trim()
                ? laporan.tanggapan
                : "Belum ada tanggapan dari petugas."}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
            <form
              action={async () => {
                "use server";
                await dukungLaporanAction(laporan.id);
              }}
            >
              <button
                type="submit"
                className="rounded-xl border border-pink-200 bg-pink-50 px-4 py-2 text-sm font-semibold text-pink-700 transition hover:bg-pink-100"
              >
                👍 Dukung Laporan ({laporan.dukungan})
              </button>
            </form>

            <Link
              href="/lapor"
              className="rounded-xl bg-[#ec4899] px-4 py-2 text-sm font-semibold text-white transition hover:bg-pink-600"
            >
              + Buat Laporan Baru
            </Link>
          </div>
        </article>
      </div>
    </main>
  );
}
