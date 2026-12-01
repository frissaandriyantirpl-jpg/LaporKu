import Link from "next/link";
import { notFound } from "next/navigation";
import { dukungLaporanAction } from "@/app/actions/laporan";
import { supabaseAdmin } from "@/lib/supabase-admin";

type Props = {
  params: Promise<{ kode: string }>;
};

type LaporanDetail = {
  id: number;
  kode: string | null;
  judul: string;
  deskripsi: string | null;
  lokasi: string;
  pelapor: string | null;
  status: "baru" | "diproses" | "selesai";
  tanggapan: string | null;
  dukungan: number;
  dibuat: string;
  kategori: { nama: string } | { nama: string }[] | null;
};

const STATUS_BADGE: Record<string, string> = {
  baru: "border-amber-200 bg-amber-100 text-amber-800",
  diproses: "border-sky-200 bg-sky-100 text-sky-800",
  selesai: "border-emerald-200 bg-emerald-100 text-emerald-800",
};

export default async function DetailLaporanPage({ params }: Props) {
  const { kode } = await params;
  const kodeBersih = decodeURIComponent(kode).trim().toUpperCase();
  const { data, error } = await supabaseAdmin
    .from("laporan")
    .select(
      "id, kode, judul, deskripsi, lokasi, pelapor, status, tanggapan, dukungan, dibuat, kategori:kategori_id(nama)",
    )
    .eq("kode", kodeBersih)
    .maybeSingle();

  if (error) {
    throw new Error(`Gagal memuat detail laporan: ${error.message}`);
  }
  if (!data) {
    notFound();
  }

  const laporan = data as LaporanDetail;
  const namaKategori = Array.isArray(laporan.kategori)
    ? (laporan.kategori[0]?.nama ?? "Umum")
    : (laporan.kategori?.nama ?? "Umum");

  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-10 text-slate-900">
      <Link
        href="/laporan"
        className="text-sm font-semibold text-[#ec4899] hover:underline"
      >
        ← Kembali ke Daftar Laporan
      </Link>

      <article className="rounded-3xl border border-pink-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-pink-50 px-3 py-1 font-mono text-xs font-bold text-pink-700">
              {laporan.kode ?? `LP-${laporan.id}`}
            </span>
            <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
              {namaKategori}
            </span>
          </div>
          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
              STATUS_BADGE[laporan.status] ??
              "border-slate-200 bg-slate-100 text-slate-700"
            }`}
          >
            {laporan.status}
          </span>
        </div>

        <h1 className="mt-4 text-2xl font-extrabold">{laporan.judul}</h1>
        <p className="mt-2 text-sm text-slate-500">
          📍 {laporan.lokasi} • Pelapor: {laporan.pelapor || "Anonim"}
        </p>
        <p className="mt-5 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
          {laporan.deskripsi || "Tidak ada deskripsi tambahan."}
        </p>

        <div className="mt-6 rounded-2xl border border-pink-100 bg-pink-50/60 p-4">
          <h2 className="text-xs font-bold uppercase tracking-wide text-pink-700">
            Tanggapan Petugas
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-slate-700">
            {laporan.tanggapan?.trim() || "Belum ada tanggapan dari petugas."}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <form
            action={async () => {
              "use server";
              await dukungLaporanAction(laporan.id, laporan.kode);
            }}
          >
            <button
              type="submit"
              className="rounded-xl border border-pink-200 bg-pink-50 px-4 py-2 text-sm font-semibold text-pink-700 transition hover:bg-pink-100"
            >
              👍 Dukung ({laporan.dukungan})
            </button>
          </form>
          <Link
            href={`/lacak?kode=${encodeURIComponent(laporan.kode ?? kodeBersih)}`}
            className="text-sm font-semibold text-[#ec4899] hover:underline"
          >
            Lacak status →
          </Link>
        </div>
      </article>
    </main>
  );
}
