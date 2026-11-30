"use server";

import { revalidatePath } from "next/cache";
import { isAdminAuthenticated } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";

export async function dukungLaporanAction(laporanId: number) {
  if (!supabaseAdmin) {
    return { error: "Klien server Supabase belum terkonfigurasi." };
  }

  if (!Number.isInteger(laporanId) || laporanId <= 0) {
    return { error: "ID laporan tidak valid." };
  }

  const { data: current, error: fetchError } = await supabaseAdmin
    .from("laporan")
    .select("id, dukungan, kode")
    .eq("id", laporanId)
    .single();

  if (fetchError || !current) {
    return { error: "Laporan tidak ditemukan." };
  }

  const nextDukungan = (current.dukungan ?? 0) + 1;

  const { error: updateError } = await supabaseAdmin
    .from("laporan")
    .update({ dukungan: nextDukungan })
    .eq("id", laporanId);

  if (updateError) {
    return { error: "Gagal menambahkan dukungan." };
  }

  revalidatePath("/");
  if (current.kode) {
    revalidatePath(`/laporan/${current.kode}`);
  }

  return { ok: true };
}

export type BuatLaporanState = {
  error?: string;
  kode?: string;
};

export async function buatLaporanAction(
  _prevState: BuatLaporanState,
  formData: FormData,
): Promise<BuatLaporanState> {
  if (!supabaseAdmin) {
    return { error: "Klien server Supabase belum terkonfigurasi." };
  }

  const judul = String(formData.get("judul") ?? "").trim();
  const kategoriId = Number(formData.get("kategori_id"));
  const lokasi = String(formData.get("lokasi") ?? "").trim();
  const pelapor = String(formData.get("pelapor") ?? "").trim();
  const deskripsi = String(formData.get("deskripsi") ?? "").trim();

  if (judul.length < 5) {
    return { error: "Judul laporan minimal 5 karakter." };
  }
  if (!Number.isInteger(kategoriId) || kategoriId <= 0) {
    return { error: "Silakan pilih kategori laporan." };
  }
  if (lokasi.length < 3) {
    return { error: "Lokasi kejadian minimal 3 karakter." };
  }
  if (pelapor.length < 2) {
    return { error: "Nama pelapor minimal 2 karakter." };
  }
  if (deskripsi.length < 10) {
    return { error: "Deskripsi laporan minimal 10 karakter." };
  }

  const { count, error: countError } = await supabaseAdmin
    .from("laporan")
    .select("id", { count: "exact", head: true })
    .eq("pelapor", pelapor)
    .eq("status", "baru");

  if (countError) {
    return { error: "Gagal memeriksa batas laporan aktif pelapor." };
  }

  if ((count ?? 0) >= 3) {
    return {
      error:
        "Batas tercapai: pelapor yang sama maksimal memiliki 3 laporan berstatus 'baru'.",
    };
  }

  const { data, error: insertError } = await supabaseAdmin
    .from("laporan")
    .insert({
      judul,
      kategori_id: kategoriId,
      lokasi,
      pelapor,
      deskripsi,
      status: "baru",
      dukungan: 0,
    })
    .select("kode")
    .single();

  if (insertError) {
    return { error: `Gagal menyimpan laporan: ${insertError.message}` };
  }

  revalidatePath("/");
  return { kode: data?.kode ?? "Tersimpan" };
}

// --- TAMBAHAN AKSI ADMIN DI BAWAH INI ---

export async function updateLaporanAdminAction(formData: FormData) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return { error: "Akses ditolak. Silakan login admin terlebih dahulu." };
  }

  if (!supabaseAdmin) {
    return { error: "Klien server Supabase belum terkonfigurasi." };
  }

  const id = Number(formData.get("id"));
  const status = String(formData.get("status") ?? "").trim();
  const tanggapan = String(formData.get("tanggapan") ?? "").trim();

  if (!Number.isInteger(id) || id <= 0) {
    return { error: "ID laporan tidak valid." };
  }

  if (!["baru", "diproses", "selesai"].includes(status)) {
    return { error: "Status laporan tidak valid." };
  }

  const { data: updated, error } = await supabaseAdmin
    .from("laporan")
    .update({
      status,
      tanggapan: tanggapan.length > 0 ? tanggapan : null,
    })
    .eq("id", id)
    .select("kode")
    .single();

  if (error) {
    return { error: `Gagal memperbarui laporan: ${error.message}` };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  if (updated?.kode) {
    revalidatePath(`/laporan/${updated.kode}`);
  }

  return { ok: true };
}

export async function hapusLaporanAdminAction(id: number) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return { error: "Akses ditolak. Silakan login admin terlebih dahulu." };
  }

  if (!supabaseAdmin) {
    return { error: "Klien server Supabase belum terkonfigurasi." };
  }

  if (!Number.isInteger(id) || id <= 0) {
    return { error: "ID laporan tidak valid." };
  }

  const { data: deleted, error } = await supabaseAdmin
    .from("laporan")
    .delete()
    .eq("id", id)
    .select("kode")
    .single();

  if (error) {
    return { error: `Gagal menghapus laporan: ${error.message}` };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  if (deleted?.kode) {
    revalidatePath(`/laporan/${deleted.kode}`);
  }

  return { ok: true };
}

export async function tambahKategoriAction(formData: FormData) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return { error: "Akses ditolak. Silakan login admin terlebih dahulu." };
  }

  if (!supabaseAdmin) {
    return { error: "Klien server Supabase belum terkonfigurasi." };
  }

  const nama = String(formData.get("nama") ?? "").trim();
  if (nama.length < 2) {
    return { error: "Nama kategori minimal 2 karakter." };
  }

  const { error } = await supabaseAdmin.from("kategori").insert({ nama });
  if (error) {
    return { error: `Gagal menambah kategori: ${error.message}` };
  }

  revalidatePath("/");
  revalidatePath("/lapor");
  revalidatePath("/admin");
  return { ok: true };
}

export async function hapusKategoriAction(id: number) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return { error: "Akses ditolak. Silakan login admin terlebih dahulu." };
  }

  if (!supabaseAdmin) {
    return { error: "Klien server Supabase belum terkonfigurasi." };
  }

  if (!Number.isInteger(id) || id <= 0) {
    return { error: "ID kategori tidak valid." };
  }

  const { error } = await supabaseAdmin.from("kategori").delete().eq("id", id);
  if (error) {
    return {
      error:
        "Gagal menghapus kategori. Pastikan kategori tidak sedang dipakai laporan.",
    };
  }

  revalidatePath("/");
  revalidatePath("/lapor");
  revalidatePath("/admin");
  return { ok: true };
}
