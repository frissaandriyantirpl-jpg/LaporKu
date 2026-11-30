import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase-admin";

type LaporanBeranda = {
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

export default async function HomePage() {
  const [{ data: semua }, { data: kategoriList }, { data: terbaru }] =
    await Promise.all([
      supabaseAdmin.from("laporan").select("status"),
      supabaseAdmin.from("kategori").select("id, nama").order("nama"),
      supabaseAdmin
        .from("laporan")
        .select(
          "id, kode, judul, lokasi, status, dukungan, kategori:kategori_id(nama)",
        )
        .order("dibuat", { ascending: false })
        .limit(6),
    ]);

  const total = semua?.length ?? 0;
  const baru = semua?.filter((item) => item.status === "baru").length ?? 0;
  const diproses =
    semua?.filter((item) => item.status === "diproses").length ?? 0;
  const selesai =
    semua?.filter((item) => item.status === "selesai").length ?? 0;

  const listTerbaru = (terbaru ?? []) as LaporanBeranda[];

  return (
    <main className="mx-auto max-w-6xl space-y-10 px-4 py-10">
      <section className="rounded-3xl border border-pink-100 bg-gradient-to-br from-white via-pink-50/70 to-pink-100/40 p-6 shadow-sm sm:p-10">
        <span className="inline-block rounded-full bg-pink-100 px-3.5 py-1 text-xs font-semibold text-pink-700">
          LaporKu • Fasilitas Sekolah
        </span>
        <h1 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Laporkan Kerusakan Fasilitas Sekolah Secara Cepat & Terbuka
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Kirim pengaduan fasilitas rusak, catat kode laporan untuk memantau
          perkembangan perbaikan, dan dukung laporan agar segera
          ditindaklanjuti.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/lapor"
            className="rounded-xl bg-[#ec4899] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-pink-600"
          >
            + Buat Laporan
          </Link>
          <Link
            href="/lacak"
            className="rounded-xl border border-pink-200 bg-white px-5 py-3 text-sm font-semibold text-pink-700 transition hover:bg-pink-50"
          >
            Lacak Kode Laporan
          </Link>
          <Link
            href="/laporan"
            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Jelajahi Daftar Laporan
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-pink-100 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-slate-500">Total Laporan</p>
          <p className="mt-1 text-3xl font-extrabold text-slate-900">{total}</p>
        </div>
        <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium text-amber-700">Baru Masuk</p>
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

      {kategoriList && kategoriList.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-bold text-slate-900">
            Filter Cepat Berdasarkan Kategori
          </h2>
          <div className="flex flex-wrap gap-2">
            {kategoriList.map((kat) => (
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

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Laporan Terbaru</h2>
          <Link
            href="/laporan"
            className="text-sm font-semibold text-[#ec4899] hover:underline"
          >
            Lihat semua →
          </Link>
        </div>

        {listTerbaru.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-pink-200 bg-white p-8 text-center text-sm text-slate-500">
            Belum ada laporan. Klik{" "}
            <Link
              href="/lapor"
              className="font-semibold text-[#ec4899] underline"
            >
              Buat Laporan
            </Link>{" "}
            untuk mengirim laporan pertama.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {listTerbaru.map((item) => {
              const namaKategori = Array.isArray(item.kategori)
                ? (item.kategori[0]?.nama ?? "Umum")
                : (item.kategori?.nama ?? "Umum");
              const targetHref = item.kode
                ? `/laporan/${item.kode}`
                : "/laporan";

              return (
                <Link
                  key={item.id}
                  href={targetHref}
                  className="flex flex-col justify-between rounded-2xl border border-pink-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-pink-300"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded bg-pink-50 px-2.5 py-0.5 font-mono text-xs font-bold text-pink-700">
                        {item.kode ?? `LP-${item.id}`}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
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
                      📍 {item.lokasi} • {namaKategori}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                    <span className="font-semibold text-[#ec4899]">
                      👍 {item.dukungan} dukungan
                    </span>
                    <span>Buka detail →</span>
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
