import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { isAdminAuthenticated } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { logoutAdminAction } from "@/app/actions/auth";
import AdminKategoriPanel, {
  type KategoriRow,
} from "@/components/admin-kategori-panel";
import AdminLaporanRow, {
  type AdminLaporanItem,
} from "@/components/admin-laporan-row";

type RawLaporan = {
  id: number;
  kode: string | null;
  judul: string;
  lokasi: string;
  pelapor: string | null;
  deskripsi: string;
  status: "baru" | "diproses" | "selesai";
  tanggapan: string | null;
  dukungan: number;
  kategori: { nama: string } | { nama: string }[] | null;
};

async function AdminContent() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    redirect("/admin/login");
  }

  const [{ data: kategoriRows }, { data: laporanRows }] = await Promise.all([
    supabaseAdmin
      .from("kategori")
      .select("id, nama")
      .order("nama", { ascending: true }),
    supabaseAdmin
      .from("laporan")
      .select(
        "id, kode, judul, lokasi, pelapor, deskripsi, status, tanggapan, dukungan, kategori:kategori_id(nama)",
      )
      .order("id", { ascending: false }),
  ]);

  const kategoriList = (kategoriRows ?? []) as KategoriRow[];
  const laporanList: AdminLaporanItem[] = (
    (laporanRows ?? []) as RawLaporan[]
  ).map((item) => ({
    id: item.id,
    kode: item.kode,
    judul: item.judul,
    lokasi: item.lokasi,
    pelapor: item.pelapor,
    deskripsi: item.deskripsi,
    status: item.status,
    tanggapan: item.tanggapan,
    dukungan: item.dukungan,
    kategori_nama: Array.isArray(item.kategori)
      ? (item.kategori[0]?.nama ?? "Umum")
      : (item.kategori?.nama ?? "Umum"),
  }));

  const countBaru = laporanList.filter((l) => l.status === "baru").length;
  const countDiproses = laporanList.filter(
    (l) => l.status === "diproses",
  ).length;
  const countSelesai = laporanList.filter((l) => l.status === "selesai").length;

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-10 text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#ec4899]">
            LaporKu • Dashboard Petugas
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Panel Admin
          </h1>
          <p className="text-sm text-slate-600">
            Kelola kategori fasilitas, perbarui status laporan, dan tulis
            tanggapan resmi.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/laporan"
            className="rounded-xl border border-pink-200 bg-white px-4 py-2 text-xs font-semibold text-pink-700 hover:bg-pink-50"
          >
            Lihat Halaman Publik
          </Link>
          <form action={logoutAdminAction}>
            <button
              type="submit"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Keluar
            </button>
          </form>
        </div>
      </div>

      {/* Ringkasan Statistik */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-pink-100 bg-white p-4 shadow-sm">
          <p className="text-xs text-slate-500">Total Laporan</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">
            {laporanList.length}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-100 bg-amber-50/60 p-4">
          <p className="text-xs text-amber-800">Baru</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-900">
            {countBaru}
          </p>
        </div>
        <div className="rounded-2xl border border-sky-100 bg-sky-50/60 p-4">
          <p className="text-xs text-sky-800">Diproses</p>
          <p className="mt-1 text-2xl font-extrabold text-sky-900">
            {countDiproses}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
          <p className="text-xs text-emerald-800">Selesai</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-900">
            {countSelesai}
          </p>
        </div>
      </div>

      <AdminKategoriPanel kategoriAwal={kategoriList} />

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          Kelola Laporan Masuk ({laporanList.length})
        </h2>

        {laporanList.length === 0 ? (
          <div className="rounded-2xl border border-pink-100 bg-white p-8 text-center text-sm text-slate-500">
            Belum ada laporan masuk.
          </div>
        ) : (
          <div className="space-y-4">
            {laporanList.map((lap) => (
              <AdminLaporanRow key={lap.id} laporan={lap} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-6xl px-4 py-10 text-sm text-slate-500">
          Memuat panel admin...
        </main>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
