'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import {
  createAdminSession,
  destroyAdminSession,
  isAdminAuthenticated,
} from '@/lib/auth';
import { supabaseAdmin } from '@/lib/supabase-admin';

const URUTAN_STATUS: Record<string, number> = {
  baru: 1,
  diproses: 2,
  selesai: 3,
};

export async function loginAdminAction(
  _prevState: { error?: string },
  formData: FormData
): Promise<{ error?: string }> {
  const password = String(formData.get('password') || '');
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminPassword || password !== adminPassword) {
    return { error: 'Kata sandi admin salah.' };
  }

  await createAdminSession();
  redirect('/admin');
}

export async function logoutAdminAction() {
  await destroyAdminSession();
  redirect('/login');
}

export async function perbaruiLaporanAction(
  id: number,
  _prevState: { ok?: boolean; message?: string },
  formData: FormData
): Promise<{ ok?: boolean; message?: string }> {
  if (!(await isAdminAuthenticated())) {
    return { ok: false, message: 'Akses ditolak. Silakan login sebagai admin.' };
  }

  const statusBaru = String(formData.get('status') || '').trim();
  const tanggapan = String(formData.get('tanggapan') || '').trim();

  if (!['baru', 'diproses', 'selesai'].includes(statusBaru)) {
    return { ok: false, message: 'Status tidak valid.' };
  }

  const { data: saatIni, error: fetchErr } = await supabaseAdmin
    .from('laporan')
    .select('status, kode')
    .eq('id', id)
    .single();

  if (fetchErr || !saatIni) {
    return { ok: false, message: 'Laporan tidak ditemukan.' };
  }

  if (URUTAN_STATUS[statusBaru] < URUTAN_STATUS[saatIni.status]) {
    return {
      ok: false,
      message: `Status tidak boleh mundur dari "${saatIni.status}" ke "${statusBaru}".`,
    };
  }

  if (statusBaru === 'selesai' && tanggapan.length < 10) {
    return {
      ok: false,
      message: 'Status "selesai" wajib disertai tanggapan minimal 10 karakter.',
    };
  }

  const { error: updateErr } = await supabaseAdmin
    .from('laporan')
    .update({
      status: statusBaru,
      tanggapan: tanggapan.length > 0 ? tanggapan : null,
    })
    .eq('id', id);

  if (updateErr) {
    return { ok: false, message: 'Gagal memperbarui laporan.' };
  }

  revalidatePath('/admin');
  revalidatePath(`/admin/laporan/${id}`);
  revalidatePath('/laporan');
  revalidatePath(`/laporan/${saatIni.kode}`);
  revalidatePath('/');

  return { ok: true, message: 'Perubahan laporan berhasil disimpan.' };
}

export async function hapusLaporanAction(id: number) {
  if (!(await isAdminAuthenticated())) {
    redirect('/login');
  }

  await supabaseAdmin.from('laporan').delete().eq('id', id);

  revalidatePath('/admin');
  revalidatePath('/laporan');
  revalidatePath('/');
  redirect('/admin');
}

export async function tambahKategoriAction(
  _prevState: { ok?: boolean; message?: string },
  formData: FormData
): Promise<{ ok?: boolean; message?: string }> {
  if (!(await isAdminAuthenticated())) {
    return { ok: false, message: 'Akses ditolak. Silakan login terlebih dahulu.' };
  }

  const nama = String(formData.get('nama') || '').trim();
  if (nama.length < 3 || nama.length > 30) {
    return { ok: false, message: 'Nama kategori wajib 3–30 karakter.' };
  }

  const { error } = await supabaseAdmin.from('kategori').insert({ nama });

  if (error) {
    if (error.code === '23505') {
      return { ok: false, message: 'Nama kategori tersebut sudah terdaftar.' };
    }
    return { ok: false, message: 'Gagal menambahkan kategori.' };
  }

  revalidatePath('/admin/kategori');
  revalidatePath('/lapor');
  revalidatePath('/laporan');
  return { ok: true, message: `Kategori "${nama}" berhasil ditambahkan.` };
}

export async function hapusKategoriAction(
  kategoriId: number
): Promise<{ ok: boolean; message: string }> {
  if (!(await isAdminAuthenticated())) {
    return { ok: false, message: 'Akses ditolak. Silakan login terlebih dahulu.' };
  }

  const { count, error: cekErr } = await supabaseAdmin
    .from('laporan')
    .select('id', { count: 'exact', head: true })
    .eq('kategori_id', kategoriId);

  if (cekErr) {
    return { ok: false, message: 'Gagal memeriksa penggunaan kategori.' };
  }

  if ((count ?? 0) > 0) {
    return {
      ok: false,
      message: `Kategori tidak dapat dihapus karena masih digunakan oleh ${count} laporan.`,
    };
  }

  const { error: delErr } = await supabaseAdmin
    .from('kategori')
    .delete()
    .eq('id', kategoriId);

  if (delErr) {
    return {
      ok: false,
      message: 'Kategori tidak dapat dihapus karena masih terkait dengan data laporan.',
    };
  }

  revalidatePath('/admin/kategori');
  revalidatePath('/lapor');
  revalidatePath('/laporan');
  return { ok: true, message: 'Kategori berhasil dihapus.' };
}