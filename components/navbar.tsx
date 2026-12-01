import Link from "next/link";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-pink-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3.5">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ec4899] font-bold text-white shadow-sm">
            LK
          </span>
          <div>
            <p className="text-base font-bold leading-none text-slate-900">
              LaporKu
            </p>
            <p className="text-[11px] text-slate-500">
              Pelaporan Fasilitas Sekolah
            </p>
          </div>
        </Link>

        <nav className="flex flex-wrap items-center gap-1.5 sm:gap-3 text-sm font-medium">
          <Link
            href="/"
            className="rounded-lg px-2.5 py-1.5 text-slate-600 transition hover:bg-pink-50 hover:text-[#ec4899]"
          >
            Beranda
          </Link>
          <Link
            href="/laporan"
            className="rounded-lg px-2.5 py-1.5 text-slate-600 transition hover:bg-pink-50 hover:text-[#ec4899]"
          >
            Daftar Laporan
          </Link>
          <Link
            href="/lacak"
            className="rounded-lg px-2.5 py-1.5 text-slate-600 transition hover:bg-pink-50 hover:text-[#ec4899]"
          >
            Lacak Kode
          </Link>
          <Link
            href="/lapor"
            className="rounded-xl bg-[#ec4899] px-3.5 py-1.5 font-semibold text-white shadow-sm transition hover:bg-pink-600"
          >
            + Buat Laporan
          </Link>
          <Link
            href="/admin"
            className="rounded-xl border border-pink-200 bg-pink-50/60 px-3 py-1.5 text-xs font-semibold text-pink-700 transition hover:bg-pink-100"
          >
            Panel Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}
