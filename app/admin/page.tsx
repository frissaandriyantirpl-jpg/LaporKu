import Link from "next/link";
import { redirect } from "next/navigation";
import { logoutAdminAction } from "@/app/actions/auth";
import {
  hapusKategoriAction,
  hapusLaporanAdminAction,
  tambahKategoriAction,
  updateLaporanAdminAction,
} from "@/app/actions/laporan";
import { isAdminAuthenticated } from "@/lib/auth";
import { supabase, supabaseAdmin } from "@/lib/supabase";

type KategoriRow = {
  id: number;
  nama: string;
};

type LaporanRow = {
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

function getStatusBadgeClass(status: LaporanRow["status"]) {
  switch (status) {
    case "selesai":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "diproses":
      return "bg-amber-50 text-amber-700 border-amber-200";
    default:
      return "bg-pink-50 text-pink-700 border-pink-200";
  }
}

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    redirect("/admin/login");
  }

  const db = supabaseAdmin ?? supabase;

  const [{ data: kategoriData }, { data: laporanData }] = await Promise.all([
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

  const categories = (kategoriData ?? []) as KategoriRow[];
  const reports = (laporanData ?? []) as LaporanRow[];

  const countBaru = reports.filter((r) => r.status === "baru").length;
  const countDiproses = reports.filter((r) => r.status === "diproses").length;
  const countSelesai = reports.filter((r) => r.status === "selesai").length;

  return (
    <main className="min-h-screen bg-pink-50/60 text-slate-900">
      <header className="border-b border-pink-100 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-pink-600">
              LaporKu • Dashboard Petugas
            </p>
            <h1 className="text-2xl font-bold text-slate-900">
              Panel Kelola Laporan & Kategori
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/"
              className="rounded-xl border border-pink-200 bg-pink-50 px-4 py-2 text-sm font-semibold text-pink-700 transition hover:bg-pink-100"
            >
              ← Beranda Publik
            </Link>
            <form
              action={async () => {
                "use server";
                await logoutAdminAction();
                redirect("/admin/login");
              }}
            >
              <button
                type="submit"
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Keluar
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 pt-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-pink-100 bg-white p-4 shadow-xs">
            <p className="text-xs font-medium text-slate-500">Total Laporan</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {reports.length}
            </p>
          </div>
          <div className="rounded-2xl border border-pink-100 bg-white p-4 shadow-xs">
            <p className="text-xs font-medium text-pink-600">Baru</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {countBaru}
            </p>
          </div>
          <div className="rounded-2xl border border-pink-100 bg-white p-4 shadow-xs">
            <p className="text-xs font-medium text-amber-600">Diproses</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {countDiproses}
            </p>
          </div>
          <div className="rounded-2xl border border-pink-100 bg-white p-4 shadow-xs">
            <p className="text-xs font-medium text-emerald-600">Selesai</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              {countSelesai}
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-3">
        <section className="space-y-5 lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-900">
            Daftar Laporan ({reports.length})
          </h2>

          {reports.length === 0 ? (
            <div className="rounded-2xl border border-pink-100 bg-white p-6 text-sm text-slate-600">
              Belum ada laporan yang masuk.
            </div>
          ) : (
            <div className="space-y-4">
              {reports.map((item) => {
                const namaKategori = Array.isArray(item.kategori)
                  ? (item.kategori[0]?.nama ?? "Umum")
                  : (item.kategori?.nama ?? "Umum");

                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-pink-100 bg-white p-5 shadow-xs"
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
                          className={`rounded-lg border px-2.5 py-1 text-xs font-semibold capitalize ${getStatusBadgeClass(item.status)}`}
                        >
                          {item.status}
                        </span>
                        <span className="text-xs text-slate-500">
                          👍 {item.dukungan} dukungan
                        </span>
                      </div>

                      <form
                        action={async () => {
                          "use server";
                          await hapusLaporanAdminAction(item.id);
                        }}
                      >
                        <button
                          type="submit"
                          className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                        >
                          Hapus
                        </button>
                      </form>
                    </div>

                    <h3 className="mt-3 text-base font-bold text-slate-900">
                      {item.judul}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Lokasi: <strong>{item.lokasi}</strong> • Pelapor:{" "}
                      <strong>{item.pelapor}</strong>
                    </p>
                    <p className="mt-2 text-sm text-slate-700">
                      {item.deskripsi}
                    </p>

                    <form
                      action={async (formData) => {
                        "use server";
                        await updateLaporanAdminAction(formData);
                      }}
                      className="mt-4 space-y-3 border-t border-slate-100 pt-4"
                    >
                      <input type="hidden" name="id" value={String(item.id)} />

                      <div className="grid gap-3 sm:grid-cols-3">
                        <div>
                          <label
                            htmlFor={`status-${item.id}`}
                            className="block text-xs font-medium text-slate-700"
                          >
                            Status
                          </label>
                          <select
                            id={`status-${item.id}`}
                            name="status"
                            defaultValue={item.status}
                            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-200"
                          >
                            <option value="baru">baru</option>
                            <option value="diproses">diproses</option>
                            <option value="selesai">selesai</option>
                          </select>
                        </div>

                        <div className="sm:col-span-2">
                          <label
                            htmlFor={`tanggapan-${item.id}`}
                            className="block text-xs font-medium text-slate-700"
                          >
                            Tanggapan Petugas
                          </label>
                          <input
                            id={`tanggapan-${item.id}`}
                            name="tanggapan"
                            type="text"
                            defaultValue={item.tanggapan ?? ""}
                            placeholder="Tulis catatan tindak lanjut petugas..."
                            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-200"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="rounded-xl bg-pink-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-pink-700"
                      >
                        Simpan Perubahan
                      </button>
                    </form>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <aside className="space-y-5">
          <h2 className="text-lg font-bold text-slate-900">
            Kelola Kategori ({categories.length})
          </h2>

          <div className="rounded-2xl border border-pink-100 bg-white p-5 shadow-xs">
            <form
              action={async (formData) => {
                "use server";
                await tambahKategoriAction(formData);
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                name="nama"
                required
                minLength={2}
                placeholder="Nama kategori baru..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-200"
              />
              <button
                type="submit"
                className="shrink-0 rounded-xl bg-pink-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-pink-700"
              >
                + Tambah
              </button>
            </form>

            <ul className="mt-4 divide-y divide-slate-100">
              {categories.map((kat) => (
                <li
                  key={kat.id}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <span className="font-medium text-slate-800">{kat.nama}</span>
                  <form
                    action={async () => {
                      "use server";
                      await hapusKategoriAction(kat.id);
                    }}
                  >
                    <button
                      type="submit"
                      className="text-xs font-semibold text-rose-600 transition hover:text-rose-700"
                    >
                      Hapus
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </main>
  );
}
