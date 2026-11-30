import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase-admin";

type LaporanRingkas = {
  id: number;
  kode: string | null;
  judul: string;
  lokasi: string;
  status: "baru" | "diproses" | "selesai";
  dukungan: number;
  dibuat: string;
  kategori: { nama: string } | { nama: string }[] | null;
};

const STATUS_BADGE: Record<string, string> = {
  baru: "bg-amber-100 text-amber-800 border-amber-200",
  diproses: "bg-sky-100 text-sky-800 border-sky-200",
  selesai: "bg-emerald-100 text-emerald-800 border-emerald-200",
};

export default async function HomePage() {
  const [{ data: semuaLaporan }, { data: daftarKategori }, { data: terbaru }] =
    await Promise.all([
      supabaseAdmin.from("laporan").select("status"),
      supabaseAdmin.from("kategori").select("id, nama").order("nama"),
      supabaseAdmin
        .from("laporan")
        .select(
          "id, kode, judul, lokasi, status, dukungan, dibuat, kategori:kategori_id(nama)",
        )
        .order("dibuat", { ascending: false })
        .limit(6),
    ]);

  const total = semuaLaporan?.length ?? 0;
  const baru = semuaLaporan?.filter((l) => l.status === "baru").length ?? 0;
  const diproses =
    semuaLaporan?.filter((l) => l.status === "diproses").length ?? 0;
  const selesai =
    semuaLaporan?.filter((l) => l.status === "selesai").length ?? 0;

  const laporanTerbaru = (terbaru ?? []) as LaporanRingkas[];

  return (
    <main className="mx-auto max-w-6xl space-y-10 px-4 py-10">
      {/* Hero */}
      <section className="rounded-3xl border border-pink-100 bg-gradient-to-br from-white via-pink-50/60 to-pink-100/40 p-6 shadow-sm sm:p-10">
        <span className="inline-block rounded-full bg-pink-100 px-3 py-1 text-xs font-semibold text-pink-700">
          Layanan Pengaduan Sarana & Prasarana
        </span>
        <h1 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Laporkan Kerusakan Fasilitas Sekolah dengan Cepat & Transparan
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Temukan kursi rusak, AC mati, keran bocor, atau proyektor bermasalah?
          Kirimkan laporan, pantau proses perbaikan dengan kode unik, dan dukung
          laporan prioritas lainnya.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/lapor"
            className="rounded-xl bg-[#ec4899] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-pink-600"
          >
            + Buat Laporan Kerusakan
          </Link>
          <Link
            href="/lacak"
            className="rounded-xl border border-pink-200 bg-white px-5 py-3 text-sm font-semibold text-pink-700 transition hover:bg-pink-50"
          >
            Lacak Status Kode
          </Link>
          <Link
            href="/laporan"
            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Lihat Semua Laporan
          </Link>
        </div>
      </section>

      {/* Statistik Status */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Total Laporan</p>
          <p className="mt-1 text-3xl font-extrabold text-slate-900">{total}</p>
        </div>
        <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-amber-700">Status Baru</p>
          <p className="mt-1 text-3xl font-extrabold text-amber-600">{baru}</p>
        </div>
        <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-sky-700">Sedang Diproses</p>
          <p className="mt-1 text-3xl font-extrabold text-sky-600">
            {diproses}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-emerald-700">Selesai</p>
          <p className="mt-1 text-3xl font-extrabold text-emerald-600">
            {selesai}
          </p>
        </div>
      </section>

      {/* Filter Cepat Kategori */}
      {daftarKategori && daftarKategori.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900">
            Kategori Fasilitas
          </h2>
          <div className="flex flex-wrap gap-2">
            {daftarKategori.map((kat) => (
              <Link
                key={kat.id}
                href={`/laporan?kategori=${kat.id}`}
                className="rounded-full border border-pink-200 bg-white px-4 py-1.5 text-xs font-semibold text-pink-700 transition hover:bg-pink-50"
              >
                {kat.nama}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Laporan Terbaru */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Laporan Terbaru</h2>
          <Link
            href="/laporan"
            className="text-sm font-semibold text-pink-600 hover:underline"
          >
            Lihat semua →
          </Link>
        </div>

        {laporanTerbaru.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-pink-200 bg-white p-8 text-center text-sm text-slate-500">
            Belum ada laporan masuk. Jadilah yang pertama melaporkan kerusakan
            fasilitas!
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {laporanTerbaru.map((item) => {
              const namaKategori = Array.isArray(item.kategori)
                ? (item.kategori[0]?.nama ?? "Umum")
                : (item.kategori?.nama ?? "Umum");

              return (
                <Link
                  key={item.id}
                  href={`/laporan/${item.kode}`}
                  className="flex flex-col justify-between rounded-2xl border border-pink-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-pink-300"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-pink-50 px-2.5 py-0.5 font-mono text-xs font-bold text-pink-700">
                        {item.kode}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                          STATUS_BADGE[item.status] ??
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
                      📍 {item.lokasi} • {namaKategori}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                    <span className="font-semibold text-pink-600">
                      👍 {item.dukungan} dukungan
                    </span>
                    <span>Detail →</span>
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
