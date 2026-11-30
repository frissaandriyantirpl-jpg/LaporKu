"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase-admin";

export type BuatLaporanState = {
  error?: string;
  kode?: string;
};

function generateKodeLaporan(nextNumber: number): string {
  return `LP-${String(nextNumber).padStart(4, "0")}`;
}

export async function buatLaporanAction(
  _prevState: BuatLaporanState,
  formData: FormData,
): Promise<BuatLaporanState> {
  const judul = String(formData.get("judul") ?? "").trim();
  const kategoriRaw = String(formData.get("kategori_id") ?? "").trim();
  const lokasi = String(formData.get("lokasi") ?? "").trim();
  const pelapor = String(formData.get("pelapor") ?? "").trim();
  const deskripsi = String(formData.get("deskripsi") ?? "").trim();

  const kategori_id = Number(kategoriRaw);

  if (!judul || judul.length < 3) {
    return { error: "Judul laporan minimal 3 karakter." };
  }
  if (!kategori_id || Number.isNaN(kategori_id)) {
    return { error: "Silakan pilih kategori kerusakan terlebih dahulu." };
  }
  if (!lokasi) {
    return { error: "Lokasi kerusakan wajib diisi." };
  }
  if (!deskripsi || deskripsi.length < 5) {
    return { error: "Deskripsi detail minimal 5 karakter." };
  }

  const { data: terakhir } = await supabaseAdmin
    .from("laporan")
    .select("id")
    .order("id", { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextNum = (terakhir?.id ?? 0) + 1;
  let kode = generateKodeLaporan(nextNum);

  const { data: inserted, error } = await supabaseAdmin
    .from("laporan")
    .insert({
      kode,
      judul,
      kategori_id,
      lokasi,
      pelapor: pelapor || "Anonim",
      deskripsi,
      status: "baru",
      dukungan: 0,
      tanggapan: null,
    })
    .select("id, kode")
    .single();

  if (error || !inserted) {
    return {
      error: error?.message || "Gagal menyimpan laporan ke database.",
    };
  }

  if (!inserted.kode) {
    kode = generateKodeLaporan(inserted.id);
    await supabaseAdmin.from("laporan").update({ kode }).eq("id", inserted.id);
  } else {
    kode = inserted.kode;
  }

  revalidatePath("/");
  revalidatePath("/laporan");
  revalidatePath("/lacak");
  revalidatePath("/admin");

  return { kode };
}

export async function dukungLaporanAction(
  laporanId: number,
  kode?: string | null,
): Promise<void> {
  if (!laporanId || Number.isNaN(laporanId)) return;

  const { data: existing } = await supabaseAdmin
    .from("laporan")
    .select("dukungan, kode")
    .eq("id", laporanId)
    .single();

  if (!existing) return;

  const nextDukungan = (existing.dukungan ?? 0) + 1;

  await supabaseAdmin
    .from("laporan")
    .update({
      dukungan: nextDukungan,
      diperbarui: new Date().toISOString(),
    })
    .eq("id", laporanId);

  revalidatePath("/");
  revalidatePath("/laporan");
  revalidatePath("/lacak");
  if (kode || existing.kode) {
    revalidatePath(`/laporan/${kode || existing.kode}`);
  }
}
