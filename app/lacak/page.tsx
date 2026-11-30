import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ kode?: string }>;
};

export default async function LacakPage({ searchParams }: Props) {
  const { kode } = await searchParams;
  const cleanKode = (kode || "").trim().toUpperCase();

  let hasil = null;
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
      hasil = data;
    } else {
      tidakDitemukan = true;
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Lacak Laporan</h1>
        <p className="mt-1 text-sm text-slate-600">
          Masukkan kode laporan (contoh:{" "}
          <span className="font-mono">LP-0001</span>) untuk melihat perkembangan
          penanganan.
        </p>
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
          className="rounded-xl bg-pink-500 px-5 py-2 text-sm font-semibold text-white hover:bg-pink-600"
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
        <div className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="rounded bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-bold">
              {hasil.kode}
            </span>
            <span className="rounded-full bg-pink-50 px-3 py-0.5 text-xs font-semibold uppercase text-pink-700">
              {hasil.status}
            </span>
          </div>
          <h2 className="text-lg font-bold text-slate-900">{hasil.judul}</h2>
          <p className="text-xs text-slate-500">Lokasi: {hasil.lokasi}</p>
          <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">
            <span className="font-semibold">Tanggapan: </span>
            {hasil.tanggapan || "Belum ada tanggapan."}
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
  );
}
