import Link from "next/link";
import { Suspense } from "react";
import { supabaseAdmin } from "@/lib/supabase-admin";

type LaporanRingkas = {
  id: number;
  kode: string | null;
  judul: string;
  lokasi: string;
  status: "baru" | "diproses" | "selesai";
  dukungan: number;
  kategori: { nama: string } | { nama: string }[] | null;
};

const STATUS_STYLE: Record<string, string> = {
  baru: "bg-amber-100 text-amber-800 border-amber-200",
  diproses: "bg-sky-100 text-sky-800 border-sky-200",
  selesai: "bg-emerald-100 text-emerald-800 border-emerald-200",
};

async function BerandaContent() {
  const [{ data: semuaLaporan }, { data: daftarKategori }] = await Promise.all([
    supabaseAdmin
      .from("laporan")
      .select(
        "id, kode, judul, lokasi, status, dukungan, kategori:kategori_id(nama)",
      )
      .order("id", { ascending: false }),
    supabaseAdmin
      .from("kategori")
      .select("id, nama")
      .order("nama", { ascending: true }),
  ]);

  const rows = (semuaLaporan ?? []) as LaporanRingkas[];
  const totalLaporan = rows.length;
  const jumlahBaru = rows.filter((r) => r.status === "baru").length;
  const jumlahDiproses = rows.filter((r) => r.status === "diproses").length;
  const jumlahSelesai = rows.filter((r) => r.status === "selesai").length;
  const laporanTerbaru = rows.slice(0, 6);

  return (
    <main className="mx-auto max-w-6xl space-y-10 px-4 py-10">
      {/* Hero Section */}
      <section className="rounded-3xl border border-pink-100 bg-white p-6 shadow-sm sm:p-10">
        <div className="max-w-2xl space-y-4">
          <span className="inline-block rounded-full bg-pink-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#ec4899]">
            LaporKu • Fasilitas Sekolah
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Laporkan Kerusakan Fasilitas Sekolah dengan Cepat & Transparan
          </h1>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
            Kirim laporan fasilitas kelas, laboratorium, toilet, atau area
            sekolah, pantau status perbaikannya secara real-time menggunakan
            kode pelacakan, dan dukung laporan prioritas bersama.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/lapor"
              className="rounded-xl bg-[#ec4899] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-pink-600"
            >
              + Buat Laporan Baru
            </Link>
            <Link
              href="/lacak"
              className="rounded-xl border border-pink-200 bg-pink-50/60 px-5 py-3 text-sm font-semibold text-pink-700 transition hover:bg-pink-100"
            >
              Lacak Kode Laporan
            </Link>
            <Link
              href="/laporan"
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Lihat Semua Laporan
            </Link>
          </div>
        </div>

        {/* Kartu Statistik */}
        <div className="mt-8 grid gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-pink-100 bg-[#fffafc] p-4">
            <p className="text-xs font-semibold text-slate-500">
              Total Laporan
            </p>
            <p className="mt-1 text-2xl font-extrabold text-slate-900">
              {totalLaporan}
            </p>
          </div>
          <div className="rounded-2xl border border-amber-100 bg-amber-50/50 p-4">
            <p className="text-xs font-semibold text-amber-800">Baru Masuk</p>
            <p className="mt-1 text-2xl font-extrabold text-amber-900">
              {jumlahBaru}
            </p>
          </div>
          <div className="rounded-2xl border border-sky-100 bg-sky-50/50 p-4">
            <p className="text-xs font-semibold text-sky-800">
              Sedang Diproses
            </p>
            <p className="mt-1 text-2xl font-extrabold text-sky-900">
              {jumlahDiproses}
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
            <p className="text-xs font-semibold text-emerald-800">Selesai</p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-900">
              {jumlahSelesai}
            </p>
          </div>
        </div>
      </section>

      {/* Kategori Fasilitas */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">
            Kategori Fasilitas
          </h2>
          <Link
            href="/lapor"
            className="text-sm font-semibold text-[#ec4899] hover:underline"
          >
            Pilih saat melapor →
          </Link>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {(daftarKategori ?? []).map((kat) => (
            <Link
              key={kat.id}
              href={`/laporan?kategori=${kat.id}`}
              className="rounded-full border border-pink-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-[#ec4899] hover:bg-pink-50 hover:text-[#ec4899]"
            >
              {kat.nama}
            </Link>
          ))}
        </div>
      </section>

      {/* Laporan Terbaru */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Laporan Terbaru</h2>
          <Link
            href="/laporan"
            className="text-sm font-semibold text-[#ec4899] hover:underline"
          >
            Lihat semua →
          </Link>
        </div>

        {laporanTerbaru.length === 0 ? (
          <div className="rounded-2xl border border-pink-100 bg-white p-8 text-center text-sm text-slate-500">
            Belum ada laporan masuk. Jadilah yang pertama melaporkan fasilitas
            yang perlu diperbaiki.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {laporanTerbaru.map((item) => {
              const namaKategori = Array.isArray(item.kategori)
                ? (item.kategori[0]?.nama ?? "Umum")
                : (item.kategori?.nama ?? "Umum");
              const kodeTampil = item.kode ?? `LP-${item.id}`;

              return (
                <Link
                  key={item.id}
                  href={`/laporan/${kodeTampil}`}
                  className="flex flex-col justify-between rounded-2xl border border-pink-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-pink-300"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-pink-50 px-2.5 py-0.5 font-mono text-xs font-bold text-pink-700">
                        {kodeTampil}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          STATUS_STYLE[item.status] ??
                          "border-slate-200 bg-slate-100 text-slate-700"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <h3 className="mt-3 line-clamp-2 text-base font-bold text-slate-900">
                      {item.judul}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {namaKategori} • 📍 {item.lokasi}
                    </p>
                  </div>

                  <div className="mt-4 border-t border-slate-100 pt-3 text-xs font-semibold text-pink-700">
                    👍 {item.dukungan} Dukungan
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-6xl px-4 py-10 text-sm text-slate-500">
          Memuat beranda LaporKu...
        </main>
      }
    >
      <BerandaContent />
    </Suspense>
  );
}
