"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { isAdminAuthenticated } from "@/lib/auth";

export type AdminActionState = {
  error?: string;
  success?: string;
};

export type PerbaruiLaporanState = {
  ok?: boolean;
  message?: string;
};

export async function updateStatusLaporanAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return { error: "Sesi admin tidak valid. Silakan login ulang." };
  }

  const id = Number(formData.get("id"));
  const status = String(formData.get("status") ?? "").trim();
  const tanggapan = String(formData.get("tanggapan") ?? "").trim();

  if (!id || Number.isNaN(id)) {
    return { error: "ID laporan tidak valid." };
  }

  if (!["baru", "diproses", "selesai"].includes(status)) {
    return { error: "Status laporan tidak valid." };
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
    return { error: error.message || "Gagal memperbarui laporan." };
  }

  revalidatePath("/");
  revalidatePath("/laporan");
  revalidatePath("/lacak");
  revalidatePath("/admin");
  if (updated?.kode) {
    revalidatePath(`/laporan/${updated.kode}`);
  }

  return { success: "Status dan tanggapan berhasil disimpan." };
}

export async function tambahKategoriAction(
  _prevState: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return { error: "Sesi admin tidak valid." };
  }

  const nama = String(formData.get("nama") ?? "").trim();
  if (!nama || nama.length < 2) {
    return { error: "Nama kategori minimal 2 karakter." };
  }

  const { error } = await supabaseAdmin.from("kategori").insert({ nama });
  if (error) {
    return { error: error.message || "Gagal menambahkan kategori." };
  }

  revalidatePath("/");
  revalidatePath("/lapor");
  revalidatePath("/laporan");
  revalidatePath("/admin");

  return { success: `Kategori "${nama}" berhasil ditambahkan.` };
}

export async function hapusKategoriAction(id: number): Promise<void> {
  const authed = await isAdminAuthenticated();
  if (!authed || !id) return;

  await supabaseAdmin.from("kategori").delete().eq("id", id);

  revalidatePath("/");
  revalidatePath("/lapor");
  revalidatePath("/laporan");
  revalidatePath("/admin");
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

  if (!id || Number.isNaN(id)) {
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