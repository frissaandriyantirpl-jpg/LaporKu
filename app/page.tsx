import Link from "next/link";
import { dukungLaporanAction } from "@/app/actions/laporan";
import { supabase, supabaseAdmin } from "@/lib/supabase";

type PageProps = {
  searchParams: Promise<{
    q?: string;
    kategori?: string;
    status?: string;
  }>;
};

type KategoriItem = {
  id: number;
  nama: string;
};

type LaporanItem = {
  id: number;
  kode: string | null;
  kategori_id: number;
  judul: string;
  deskripsi: string;
  lokasi: string;
  pelapor: string;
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

export default async function HomePage({ searchParams }: PageProps) {
  const params = await searchParams;
  const q = (params.q ?? "").trim().toLowerCase();
  const kategoriFilter = params.kategori ?? "";
  const statusFilter = params.status ?? "";

  const db = supabaseAdmin ?? supabase;

  const [{ data: kategoriList }, { data: laporanList, error }] =
    await Promise.all([
      supabase
        .from("kategori")
        .select("id, nama")
        .order("nama", { ascending: true }),
      db
        .from("laporan")
        .select(
          "id, kode, kategori_id, judul, deskripsi, lokasi, pelapor, status, tanggapan, dukungan, dibuat, kategori:kategori_id(nama)",
        )
        .order("dibuat", { ascending: false }),
    ]);

  const categories = (kategoriList ?? []) as KategoriItem[];
  const allReports = (laporanList ?? []) as LaporanItem[];

  const totalCount = allReports.length;
  const baruCount = allReports.filter((r) => r.status === "baru").length;
  const diprosesCount = allReports.filter(
    (r) => r.status === "diproses",
  ).length;
  const selesaiCount = allReports.filter((r) => r.status === "selesai").length;

  const filteredReports = allReports.filter((item) => {
    if (kategoriFilter && String(item.kategori_id) !== kategoriFilter) {
      return false;
    }
    if (statusFilter && item.status !== statusFilter) {
      return false;
    }
    if (q) {
      const namaKat = Array.isArray(item.kategori)
        ? (item.kategori[0]?.nama ?? "")
        : (item.kategori?.nama ?? "");
      const hay =
        `${item.kode ?? ""} ${item.judul} ${item.deskripsi} ${item.lokasi} ${item.pelapor} ${namaKat}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <main className="min-h-screen bg-pink-50/60 text-slate-900">
      <header className="border-b border-pink-100 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-pink-600">
              LaporKu • Fasilitas & Keluhan
            </p>
            <h1 className="text-2xl font-bold text-slate-900">
              Papan Laporan Publik
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/lapor"
              className="rounded-xl bg-pink-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-pink-700"
            >
              + Buat Laporan
            </Link>
            <Link
              href="/admin"
              className="rounded-xl border border-pink-200 bg-pink-50 px-4 py-2 text-sm font-semibold text-pink-700 transition hover:bg-pink-100"
            >
              Panel Admin
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-pink-100 bg-white p-4">
            <p className="text-xs font-medium text-slate-500">Total Laporan</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {totalCount}
            </p>
          </div>
          <div className="rounded-2xl border border-pink-100 bg-white p-4">
            <p className="text-xs font-medium text-amber-700">Baru</p>
            <p className="mt-1 text-2xl font-bold text-amber-700">
              {baruCount}
            </p>
          </div>
          <div className="rounded-2xl border border-pink-100 bg-white p-4">
            <p className="text-xs font-medium text-sky-700">Diproses</p>
            <p className="mt-1 text-2xl font-bold text-sky-700">
              {diprosesCount}
            </p>
          </div>
          <div className="rounded-2xl border border-pink-100 bg-white p-4">
            <p className="text-xs font-medium text-emerald-700">Selesai</p>
            <p className="mt-1 text-2xl font-bold text-emerald-700">
              {selesaiCount}
            </p>
          </div>
        </section>

        <form
          method="GET"
          className="grid gap-3 rounded-2xl border border-pink-100 bg-white p-4 sm:grid-cols-4"
        >
          <input
            type="text"
            name="q"
            defaultValue={params.q ?? ""}
            placeholder="Cari kode (LP-0001), judul, lokasi..."
            className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-200 sm:col-span-2"
          />

          <select
            name="kategori"
            defaultValue={kategoriFilter}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-200"
          >
            <option value="">Semua Kategori</option>
            {categories.map((kat) => (
              <option key={kat.id} value={String(kat.id)}>
                {kat.nama}
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            <select
              name="status"
              defaultValue={statusFilter}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-200"
            >
              <option value="">Semua Status</option>
              <option value="baru">Baru</option>
              <option value="diproses">Diproses</option>
              <option value="selesai">Selesai</option>
            </select>
            <button
              type="submit"
              className="shrink-0 rounded-xl bg-pink-600 px-4 py-2 text-sm font-semibold text-white hover:bg-pink-700"
            >
              Filter
            </button>
          </div>
        </form>

        {error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            Gagal memuat data laporan dari Supabase: {error.message}
          </div>
        ) : filteredReports.length === 0 ? (
          <div className="rounded-2xl border border-pink-100 bg-white p-8 text-center text-sm text-slate-600">
            Tidak ada laporan yang cocok dengan filter saat ini.
          </div>
        ) : (
          <section className="space-y-4">
            {filteredReports.map((item) => {
              const namaKategori = Array.isArray(item.kategori)
                ? (item.kategori[0]?.nama ?? "Umum")
                : (item.kategori?.nama ?? "Umum");
              const kodeHref = item.kode ? `/laporan/${item.kode}` : "#";

              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-pink-100 bg-white p-5 shadow-xs transition hover:border-pink-200"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-pink-50 px-2.5 py-1 font-mono text-xs font-semibold text-pink-700">
                        {item.kode ?? `ID-${item.id}`}
                      </span>
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        {namaKategori}
                      </span>
                      <span
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold capitalize ${
                          STATUS_STYLE[item.status] ??
                          "border-slate-200 bg-slate-100 text-slate-700"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <span className="text-xs text-slate-500">
                      Lokasi:{" "}
                      <strong className="text-slate-700">{item.lokasi}</strong>
                    </span>
                  </div>

                  <h2 className="mt-3 text-lg font-bold text-slate-900">
                    <Link href={kodeHref} className="hover:text-pink-600">
                      {item.judul}
                    </Link>
                  </h2>

                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {item.deskripsi}
                  </p>

                  {item.tanggapan ? (
                    <div className="mt-3 rounded-xl border border-pink-100 bg-pink-50/70 px-3.5 py-2.5 text-xs text-slate-700">
                      <span className="font-semibold text-pink-700">
                        Tanggapan Petugas:
                      </span>{" "}
                      {item.tanggapan}
                    </div>
                  ) : null}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5 text-xs text-slate-500">
                    <span>
                      Pelapor:{" "}
                      <strong className="text-slate-700">{item.pelapor}</strong>
                    </span>

                    <div className="flex items-center gap-2.5">
                      <form
                        action={async () => {
                          "use server";
                          await dukungLaporanAction(item.id);
                        }}
                      >
                        <button
                          type="submit"
                          className="rounded-xl border border-pink-200 bg-pink-50 px-3 py-1.5 text-xs font-semibold text-pink-700 transition hover:bg-pink-100"
                        >
                          👍 Dukung ({item.dukungan})
                        </button>
                      </form>

                      {item.kode ? (
                        <Link
                          href={kodeHref}
                          className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                          Detail →
                        </Link>
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}
