import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/navbar";

export const metadata: Metadata = {
  title: "LaporKu — Pelaporan Kerusakan Fasilitas Sekolah",
  description:
    "Aplikasi pelaporan kerusakan sarana dan prasarana sekolah berbasis Next.js dan Supabase.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="flex min-h-screen flex-col bg-[#fffafc] text-slate-900 antialiased">
        <Navbar />
        <div className="flex-1">{children}</div>
        <footer className="border-t border-pink-100 bg-white py-5 text-center text-xs text-slate-500">
          LaporKu • Sistem Informasi Pelaporan Kerusakan Fasilitas Sekolah
        </footer>
      </body>
    </html>
  );
}
