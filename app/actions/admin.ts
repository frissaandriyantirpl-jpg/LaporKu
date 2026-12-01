"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { isAdminAuthenticated } from "@/lib/auth";

export type PerbaruiLaporanState = {
  ok?: boolean;
  message?: string;
};

export async function tambahKategoriAction(
  _prevState: PerbaruiLaporanState,
  formData: FormData
): Promise<PerbaruiLaporanState> {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return { ok: false, message: "Sesi admin tidak valid." };
  }

  const nama = String(formData.get("nama") ?? "").trim();
  if (nama.length < 3 || nama.length > 30) {
    return { ok: false, message: "Nama kategori harus terdiri dari 3–30 karakter." };
  }

  const { error } = await supabaseAdmin.from("kategori").insert({ nama });
  if (error) {
    return {
      ok: false,
      message: `Gagal menambahkan kategori: ${error.message}`,
    };
  }

  revalidatePath("/");
  revalidatePath("/lapor");
  revalidatePath("/laporan");
  revalidatePath("/admin");

  return { ok: true, message: `Kategori "${nama}" berhasil ditambahkan.` };
}

export async function hapusKategoriAction(
  id: number,
): Promise<PerbaruiLaporanState> {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return { ok: false, message: "Sesi admin tidak valid. Silakan login ulang." };
  }
  if (!Number.isSafeInteger(id) || id <= 0) {
    return { ok: false, message: "ID kategori tidak valid." };
  }

  const { error } = await supabaseAdmin
    .from("kategori")
    .delete()
    .eq("id", id)
    .select("id")
    .single();

  if (error) {
    return {
      ok: false,
      message: `Gagal menghapus kategori: ${error.message}`,
    };
  }

  revalidatePath("/");
  revalidatePath("/lapor");
  revalidatePath("/laporan");
  revalidatePath("/admin");

  return { ok: true, message: "Kategori berhasil dihapus." };
}

export async function perbaruiLaporanAction(
  _prevState: PerbaruiLaporanState,
  formData: FormData
): Promise<PerbaruiLaporanState> {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return { ok: false, message: "Sesi admin tidak valid. Silakan login ulang." };
  }

  const id = Number(formData.get("id"));
  const status = String(formData.get("status") ?? "").trim();
  const tanggapan = String(formData.get("tanggapan") ?? "").trim();

  if (!Number.isSafeInteger(id) || id <= 0) {
    return { ok: false, message: "ID laporan tidak valid." };
  }

  if (!["baru", "diproses", "selesai"].includes(status)) {
    return { ok: false, message: "Status laporan tidak valid." };
  }

  const { data: updated, error } = await supabaseAdmin
    .from("laporan")
    .update({
      status,
      tanggapan: tanggapan || null,
      diperbarui: new Date().toISOString(),
    })
    .eq("id", id)
    .select("kode")
    .single();

  if (error) {
    return {
      ok: false,
      message: error.message || "Gagal memperbarui laporan.",
    };
  }

  revalidatePath("/");
  revalidatePath("/laporan");
  revalidatePath("/lacak");
  revalidatePath("/admin");
  if (updated?.kode) {
    revalidatePath(`/laporan/${updated.kode}`);
  }

  return { ok: true, message: "Status dan tanggapan berhasil diperbarui." };
}

export async function hapusLaporanAction(
  id: number,
): Promise<PerbaruiLaporanState> {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return { ok: false, message: "Sesi admin tidak valid. Silakan login ulang." };
  }
  if (!Number.isSafeInteger(id) || id <= 0) {
    return { ok: false, message: "ID laporan tidak valid." };
  }

  const { data: deleted, error } = await supabaseAdmin
    .from("laporan")
    .delete()
    .eq("id", id)
    .select("kode")
    .single();

  if (error) {
    return {
      ok: false,
      message: `Gagal menghapus laporan: ${error.message}`,
    };
  }

  revalidatePath("/");
  revalidatePath("/laporan");
  revalidatePath("/lacak");
  revalidatePath("/admin");
  if (deleted?.kode) {
    revalidatePath(`/laporan/${deleted.kode}`);
  }

  return { ok: true, message: "Laporan berhasil dihapus." };
}