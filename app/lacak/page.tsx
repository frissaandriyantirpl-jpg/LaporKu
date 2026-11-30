import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase-admin";

type Props = {
  searchParams: Promise<{ kode?: string }>;
};

type HasilLacak = {
  kode: string;
  judul: string;
  lokasi: string;
  status: string;
  tanggapan: string | null;
  dukungan: number;
  diperbarui: string | null;
  kategori: { nama: string } | { nama: string }[] | null;
};

export default async function LacakPage({ searchParams }: Props) {
  const { kode } = await searchParams;
  const cleanKode = (kode || "").trim().toUpperCase();

  let hasil: HasilLacak | null = null;
  let tidakDitemukan = false;

  if (cleanKode) {
    const { data } = await supabaseAdmin
      .from("laporan")
      .select(
        "kode, judul, lokasi, status, tanggapan, dukungan, diperbarui, kategori(nama)",
      )
      .eq("kode", cleanKode)
      .single();

    if (data) {
      hasil = data as HasilLacak;
    } else {
      tidakDitemukan = true;
    }
  }

  return (
    <main className="min-h-screen bg-[#fffafc] px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Lacak Laporan</h1>
            <p className="mt-1 text-sm text-slate-600">
              Masukkan kode laporan (contoh:{" "}
              <span className="font-mono">LP-0001</span>) untuk melihat status
              perbaikan.
            </p>
          </div>
          <Link
            href="/"
            className="text-sm font-medium text-pink-600 hover:underline"
          >
            Beranda
          </Link>
        </div>

        <form
          method="GET"
          action="/lacak"
          className="flex gap-2 rounded-2xl border border-pink-100 bg-white p-4 shadow-sm"
        >
          <input
            type="text"
            name="kode"
            defaultValue={cleanKode}
            placeholder="LP-0001"
            required
            className="flex-1 rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm uppercase focus:border-pink-500 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#ec4899] px-5 py-2 text-sm font-semibold text-white hover:bg-pink-600"
          >
            Cari
          </button>
        </form>

        {tidakDitemukan && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            Laporan dengan kode{" "}
            <span className="font-mono font-bold">{cleanKode}</span> tidak
            ditemukan.
          </div>
        )}

        {hasil && (
          <div className="space-y-3 rounded-2xl border border-pink-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="rounded bg-pink-50 px-2.5 py-0.5 font-mono text-xs font-bold text-pink-700">
                {hasil.kode}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-0.5 text-xs font-semibold uppercase text-slate-700">
                {hasil.status}
              </span>
            </div>
            <h2 className="text-lg font-bold text-slate-900">{hasil.judul}</h2>
            <p className="text-xs text-slate-500">Lokasi: {hasil.lokasi}</p>
            <div className="rounded-xl bg-pink-50/60 p-3 text-sm text-slate-700">
              <span className="font-semibold text-pink-700">Tanggapan: </span>
              {hasil.tanggapan || "Belum ada tanggapan dari petugas."}
            </div>
            <Link
              href={`/laporan/${hasil.kode}`}
              className="inline-block text-sm font-semibold text-pink-600 hover:underline"
            >
              Buka halaman detail & dukungan →
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
