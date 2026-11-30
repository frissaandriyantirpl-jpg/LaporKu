import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase-admin";

type Props = {
  searchParams: Promise<{ kode?: string }>;
};

type PintasanKode = {
  kode: string | null;
  judul: string;
};

type HasilLacak = {
  kode: string | null;
  judul: string;
  deskripsi: string;
  lokasi: string;
  status: "baru" | "diproses" | "selesai";
  tanggapan: string | null;
  dukungan: number;
  kategori: { nama: string } | { nama: string }[] | null;
};

const STATUS_BADGE: Record<string, string> = {
  baru: "bg-amber-100 text-amber-800 border-amber-200",
  diproses: "bg-sky-100 text-sky-800 border-sky-200",
  selesai: "bg-emerald-100 text-emerald-800 border-emerald-200",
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
        "kode, judul, deskripsi, lokasi, status, tanggapan, dukungan, kategori:kategori_id(nama)",
      )
      .eq("kode", cleanKode)
      .maybeSingle();

    if (data) {
      hasil = data as HasilLacak;
    } else {
      tidakDitemukan = true;
    }
  }

  const { data: pintasanData } = await supabaseAdmin
    .from("laporan")
    .select("kode, judul")
    .not("kode", "is", null)
    .order("dibuat", { ascending: false })
    .limit(5);

  const pintasan = (pintasanData ?? []) as PintasanKode[];
  const namaKategori = hasil
    ? Array.isArray(hasil.kategori)
      ? (hasil.kategori[0]?.nama ?? "Umum")
      : (hasil.kategori?.nama ?? "Umum")
    : "";

  return (
    <main className="mx-auto max-w-2xl space-y-6 px-4 py-10">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Lacak Laporan</h1>
        <p className="mt-1 text-sm text-slate-600">
          Masukkan kode laporan (contoh:{" "}
          <span className="font-mono font-semibold text-pink-700">LP-0001</span>
          ) atau klik salah satu pintasan kode di bawah.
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
          className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 font-mono text-sm uppercase focus:border-[#ec4899] focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-xl bg-[#ec4899] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-pink-600"
        >
          Cari
        </button>
      </form>

      {pintasan.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-500">
            Pintasan kode laporan terbaru:
          </p>
          <div className="flex flex-wrap gap-2">
            {pintasan.map((item) => (
              <Link
                key={item.kode}
                href={`/lacak?kode=${item.kode}`}
                title={item.judul}
                className="rounded-lg border border-pink-200 bg-white px-3 py-1 font-mono text-xs font-semibold text-pink-700 transition hover:bg-pink-50"
              >
                {item.kode}
              </Link>
            ))}
          </div>
        </div>
      )}

      {tidakDitemukan && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          Kode <span className="font-mono font-bold">{cleanKode}</span> tidak
          ditemukan.
        </div>
      )}

      {hasil && (
        <div className="space-y-4 rounded-2xl border border-pink-100 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-pink-50 px-3 py-1 font-mono text-xs font-bold text-pink-700">
                {hasil.kode}
              </span>
              <span className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                {namaKategori}
              </span>
            </div>
            <span
              className={`rounded-full border px-3 py-0.5 text-xs font-semibold capitalize ${
                STATUS_BADGE[hasil.status] ??
                "border-slate-200 bg-slate-100 text-slate-700"
              }`}
            >
              {hasil.status}
            </span>
          </div>

          <h2 className="text-xl font-bold text-slate-900">{hasil.judul}</h2>
          <p className="text-xs text-slate-500">📍 Lokasi: {hasil.lokasi}</p>
          <p className="text-sm leading-relaxed text-slate-700">
            {hasil.deskripsi}
          </p>

          <div className="rounded-xl border border-pink-100 bg-pink-50/70 p-4 text-sm">
            <p className="text-xs font-bold uppercase text-pink-700">
              Tanggapan Petugas
            </p>
            <p className="mt-1 text-slate-700">
              {hasil.tanggapan?.trim()
                ? hasil.tanggapan
                : "Belum ada tanggapan dari petugas."}
            </p>
          </div>

          <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
            <span className="font-semibold text-slate-600">
              👍 {hasil.dukungan} dukungan
            </span>
            <Link
              href={`/laporan/${hasil.kode}`}
              className="font-semibold text-[#ec4899] hover:underline"
            >
              Buka halaman detail & dukung →
            </Link>
          </div>
        </div>
      )}
    </main>
  );
}
