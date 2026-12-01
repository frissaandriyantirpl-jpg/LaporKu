import Link from "next/link";
import { Suspense } from "react";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { dukungLaporanAction } from "@/app/actions/laporan";

type Props = {
  searchParams: Promise<{
    status?: string;
    kategori?: string;
    q?: string;
    sort?: string;
  }>;
};

type KategoriRelasi = { nama: string } | { nama: string }[] | null;

type ItemLaporan = {
  id: number;
  kode: string | null;
  judul: string;
  deskripsi: string | null;
  lokasi: string;
  pelapor: string | null;
  status: "baru" | "diproses" | "selesai";
  tanggapan: string | null;
  dukungan: number;
  kategori_id: number;
  kategori: KategoriRelasi;
};

type KategoriOpsi = {
  id: number;
  nama: string;
};

const STATUS_BADGE: Record<string, string> = {
  baru: "bg-amber-100 text-amber-800 border-amber-200",
  diproses: "bg-sky-100 text-sky-800 border-sky-200",
  selesai: "bg-emerald-100 text-emerald-800 border-emerald-200",
};

const STATUS_TABS = [
  { key: "semua", label: "Semua" },
  { key: "baru", label: "Baru" },
  { key: "diproses", label: "Diproses" },
  { key: "selesai", label: "Selesai" },
];

function ambilNamaKategori(kategori: KategoriRelasi): string {
  if (Array.isArray(kategori)) {
    return kategori[0]?.nama ?? "Umum";
  }
  return kategori?.nama ?? "Umum";
}

async function DaftarLaporanContent({ searchParams }: Props) {
  const { status, kategori, q, sort } = await searchParams;
  const activeStatus = (status || "semua").toLowerCase();
  const activeKategori = kategori ? Number(kategori) : null;
  const keyword = (q || "").trim();
  const activeSort = (sort || "terbaru").toLowerCase();

  const [{ data: kategoriRows }, { data: semuaStatusRows }] = await Promise.all(
    [
      supabaseAdmin
        .from("kategori")
        .select("id, nama")
        .order("nama", { ascending: true }),
      supabaseAdmin.from("laporan").select("status"),
    ],
  );

  const kategoriList = (kategoriRows ?? []) as KategoriOpsi[];
  const statusRows = (semuaStatusRows ?? []) as { status: string }[];

  const totalSemua = statusRows.length;
  const totalBaru = statusRows.filter((r) => r.status === "baru").length;
  const totalDiproses = statusRows.filter(
    (r) => r.status === "diproses",
  ).length;
  const totalSelesai = statusRows.filter((r) => r.status === "selesai").length;

  let query = supabaseAdmin
    .from("laporan")
    .select(
      "id, kode, judul, deskripsi, lokasi, pelapor, status, tanggapan, dukungan, kategori_id, kategori:kategori_id(nama)",
    );

  if (["baru", "diproses", "selesai"].includes(activeStatus)) {
    query = query.eq("status", activeStatus);
  }

  if (activeKategori && !Number.isNaN(activeKategori)) {
    query = query.eq("kategori_id", activeKategori);
  }

  if (keyword) {
    query = query.or(
      `judul.ilike.%${keyword}%,lokasi.ilike.%${keyword}%,kode.ilike.%${keyword}%,deskripsi.ilike.%${keyword}%`,
    );
  }

  if (activeSort === "dukungan") {
    query = query
      .order("dukungan", { ascending: false })
      .order("id", { ascending: false });
  } else if (activeSort === "terlama") {
    query = query.order("id", { ascending: true });
  } else {
    query = query.order("id", { ascending: false });
  }

  const { data: laporanRows } = await query;
  const daftarLaporan = (laporanRows ?? []) as ItemLaporan[];

  const punyaFilterAktif =
    ["baru", "diproses", "selesai"].includes(activeStatus) ||
    Boolean(activeKategori && !Number.isNaN(activeKategori)) ||
    Boolean(keyword) ||
    activeSort !== "terbaru";

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-10 text-slate-900">
      {/* Header Halaman */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#ec4899]">
            LaporKu • Publikasi Pengaduan
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Daftar Laporan
          </h1>
          <p className="text-sm text-slate-600">
            Pantau status perbaikan fasilitas sekolah, cari laporan tertentu,
            dan berikan dukungan untuk prioritas penanganan.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/lacak"
            className="rounded-xl border border-pink-200 bg-white px-4 py-2.5 text-sm font-semibold text-pink-700 transition hover:bg-pink-50"
          >
            Lacak Kode
          </Link>
          <Link
            href="/lapor"
            className="rounded-xl bg-[#ec4899] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-pink-600"
          >
            + Buat Laporan
          </Link>
        </div>
      </div>

      {/* Ringkasan Singkat Status */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-pink-100 bg-white px-4 py-3 shadow-2xs">
          <p className="text-xs text-slate-500">Total Laporan</p>
          <p className="mt-0.5 text-xl font-extrabold text-slate-900">
            {totalSemua}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-100 bg-amber-50/60 px-4 py-3">
          <p className="text-xs text-amber-800">Baru</p>
          <p className="mt-0.5 text-xl font-extrabold text-amber-900">
            {totalBaru}
          </p>
        </div>
        <div className="rounded-2xl border border-sky-100 bg-sky-50/60 px-4 py-3">
          <p className="text-xs text-sky-800">Diproses</p>
          <p className="mt-0.5 text-xl font-extrabold text-sky-900">
            {totalDiproses}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 px-4 py-3">
          <p className="text-xs text-emerald-800">Selesai</p>
          <p className="mt-0.5 text-xl font-extrabold text-emerald-900">
            {totalSelesai}
          </p>
        </div>
      </div>

      {/* Tab Filter Status Cepat */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => {
            const params = new URLSearchParams();
            if (tab.key !== "semua") params.set("status", tab.key);
            if (activeKategori && !Number.isNaN(activeKategori)) {
              params.set("kategori", String(activeKategori));
            }
            if (keyword) params.set("q", keyword);
            if (activeSort !== "terbaru") params.set("sort", activeSort);

            const href = params.toString()
              ? `/laporan?${params.toString()}`
              : "/laporan";
            const isActive = activeStatus === tab.key;

            return (
              <Link
                key={tab.key}
                href={href}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? "border-[#ec4899] bg-[#ec4899] text-white"
                    : "border-pink-200 bg-white text-slate-700 hover:bg-pink-50 hover:text-[#ec4899]"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>

        <p className="text-xs font-medium text-slate-500">
          Menampilkan{" "}
          <strong className="text-slate-800">{daftarLaporan.length}</strong>{" "}
          laporan
        </p>
      </div>

      {/* Form Pencarian, Filter Kategori & Urutan */}
      <form
        method="GET"
        action="/laporan"
        className="grid gap-3 rounded-2xl border border-pink-100 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5"
      >
        <input
          type="text"
          name="q"
          defaultValue={keyword}
          placeholder="Cari judul, lokasi, atau kode..."
          className="rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2 text-sm text-slate-900 focus:border-[#ec4899] focus:bg-white focus:outline-none lg:col-span-2"
        />

        <select
          name="status"
          defaultValue={activeStatus}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#ec4899] focus:outline-none"
        >
          <option value="semua">Semua Status</option>
          <option value="baru">Baru</option>
          <option value="diproses">Diproses</option>
          <option value="selesai">Selesai</option>
        </select>

        <select
          name="kategori"
          defaultValue={activeKategori ? String(activeKategori) : ""}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#ec4899] focus:outline-none"
        >
          <option value="">Semua Kategori</option>
          {kategoriList.map((kat) => (
            <option key={kat.id} value={kat.id}>
              {kat.nama}
            </option>
          ))}
        </select>

        <div className="flex gap-2">
          <select
            name="sort"
            defaultValue={activeSort}
            className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#ec4899] focus:outline-none"
          >
            <option value="terbaru">Terbaru</option>
            <option value="dukungan">Dukungan Terbanyak</option>
            <option value="terlama">Terlama</option>
          </select>

          <button
            type="submit"
            className="rounded-xl bg-[#ec4899] px-4 py-2 text-sm font-semibold text-white transition hover:bg-pink-600"
          >
            Terapkan
          </button>
        </div>
      </form>

      {punyaFilterAktif && (
        <div className="flex justify-end">
          <Link
            href="/laporan"
            className="text-xs font-semibold text-[#ec4899] hover:underline"
          >
            × Reset semua filter
          </Link>
        </div>
      )}

      {/* Hasil Daftar Laporan */}
      {daftarLaporan.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-pink-200 bg-white p-10 text-center text-sm text-slate-500">
          Tidak ada laporan yang cocok dengan filter atau pencarian saat ini.{" "}
          <Link
            href="/laporan"
            className="font-semibold text-[#ec4899] underline"
          >
            Tampilkan semua laporan
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {daftarLaporan.map((item) => {
            const namaKategori = ambilNamaKategori(item.kategori);
            const kodeTampil = item.kode ?? `LP-${item.id}`;

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-pink-100 bg-white p-5 shadow-sm transition hover:border-pink-200"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-pink-50 px-2.5 py-0.5 font-mono text-xs font-bold text-pink-700">
                        {kodeTampil}
                      </span>
                      <span className="rounded bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                        {namaKategori}
                      </span>
                    </div>

                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                        STATUS_BADGE[item.status] ??
                        "border-slate-200 bg-slate-100 text-slate-700"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <Link
                    href={`/laporan/${kodeTampil}`}
                    className="mt-3 block text-lg font-bold text-slate-900 transition hover:text-[#ec4899]"
                  >
                    {item.judul}
                  </Link>

                  <p className="mt-1 text-xs text-slate-500">
                    📍 {item.lokasi} • Pelapor: {item.pelapor || "Anonim"}
                  </p>

                  {item.deskripsi && (
                    <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {item.deskripsi}
                    </p>
                  )}

                  {item.tanggapan && item.tanggapan.trim() !== "" && (
                    <div className="mt-3 rounded-xl border border-pink-100 bg-pink-50/60 px-3 py-2 text-xs text-slate-700">
                      <span className="font-bold text-pink-700">
                        Tanggapan:
                      </span>{" "}
                      <span className="line-clamp-2">{item.tanggapan}</span>
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                  <form
                    action={async () => {
                      "use server";
                      await dukungLaporanAction(item.id, item.kode);
                    }}
                  >
                    <button
                      type="submit"
                      className="rounded-lg border border-pink-200 bg-pink-50 px-3 py-1.5 text-xs font-semibold text-pink-700 transition hover:bg-pink-100"
                    >
                      👍 Dukung ({item.dukungan})
                    </button>
                  </form>

                  <Link
                    href={`/laporan/${kodeTampil}`}
                    className="text-xs font-semibold text-[#ec4899] hover:underline"
                  >
                    Detail & Tanggapan →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}

export default function DaftarLaporanPage({ searchParams }: Props) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-6xl px-4 py-10 text-sm text-slate-500">
          Memuat daftar laporan...
        </main>
      }
    >
      <DaftarLaporanContent searchParams={searchParams} />
    </Suspense>
  );
}
