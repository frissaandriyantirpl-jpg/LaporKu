// app/admin/page.tsx
import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { logoutAdminAction } from "@/app/actions/auth";
import AdminLaporanRow from "@/components/admin-laporan-row";
import AdminKategoriPanel from "@/components/admin-kategori-panel";

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    redirect("/login");
  }

  const [{ data: laporanData }, { data: kategoriData }] = await Promise.all([
    supabaseAdmin
      .from("laporan")
      .select(
        "id, kode, judul, lokasi, pelapor, deskripsi, status, tanggapan, dukungan, kategori:kategori_id(nama)",
      )
      .order("dibuat", { ascending: false }),
    supabaseAdmin.from("kategori").select("id, nama").order("nama"),
  ]);

  const daftarLaporan = laporanData ?? [];
  const daftarKategori = kategoriData ?? [];

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#ec4899]">
            LaporKu • Dashboard Petugas
          </p>
          <h1 className="text-2xl font-bold text-slate-900">Panel Admin</h1>
        </div>

        <form action={logoutAdminAction}>
          <button
            type="submit"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
          >
            Keluar / Logout
          </button>
        </form>
      </div>

      <AdminKategoriPanel kategoriList={daftarKategori} />

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          Daftar Pengaduan Masuk ({daftarLaporan.length})
        </h2>

        {daftarLaporan.length === 0 ? (
          <div className="rounded-2xl border border-pink-100 bg-white p-8 text-center text-sm text-slate-500">
            Belum ada laporan masuk.
          </div>
        ) : (
          <div className="space-y-4">
            {daftarLaporan.map((item) => (
              <AdminLaporanRow key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
