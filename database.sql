-- 1. TABEL KATEGORI
create table if not exists public.kategori (
  id bigint generated always as identity primary key,
  nama text not null unique
    constraint kategori_nama_panjang check (char_length(nama) between 3 and 30)
);

-- 2. TABEL LAPORAN
create table if not exists public.laporan (
  id bigint generated always as identity primary key,
  kode text unique,
  kategori_id bigint not null references public.kategori(id) on delete restrict,
  judul text not null
    constraint laporan_judul_panjang check (char_length(judul) between 5 and 80),
  deskripsi text not null
    constraint laporan_deskripsi_panjang check (char_length(deskripsi) between 10 and 500),
  lokasi text not null
    constraint laporan_lokasi_panjang check (char_length(lokasi) between 3 and 60),
  pelapor text not null
    constraint laporan_pelapor_panjang check (char_length(pelapor) between 3 and 40),
  status text not null default 'baru'
    constraint laporan_status_valid check (status in ('baru', 'diproses', 'selesai')),
  tanggapan text,
  dukungan integer not null default 0
    constraint laporan_dukungan_nonnegatif check (dukungan >= 0),
  dibuat timestamptz not null default now(),
  diperbarui timestamptz not null default now(),
  constraint laporan_selesai_wajib_tanggapan check (
    status <> 'selesai'
    or (tanggapan is not null and char_length(trim(tanggapan)) >= 10)
  )
);

-- 3. TRIGGER PEMBENTUK KODE LP-0001 DARI ID
create or replace function public.set_kode_laporan()
returns trigger
language plpgsql
as $$
begin
  new.kode := 'LP-' || lpad(new.id::text, 4, '0');
  return new;
end;
$$;

drop trigger if exists trg_set_kode_laporan on public.laporan;
create trigger trg_set_kode_laporan
before insert on public.laporan
for each row
execute function public.set_kode_laporan();

-- 4. TRIGGER ATURAN BISNIS LAPORAN (MAKS 3 'baru' PER PELAPOR & STATUS MAJU SAJA)
create or replace function public.enforce_aturan_laporan()
returns trigger
language plpgsql
as $$
declare
  jumlah_baru integer;
begin
  if tg_op = 'INSERT' then
    if new.status = 'baru' then
      select count(*)
      into jumlah_baru
      from public.laporan
      where lower(trim(pelapor)) = lower(trim(new.pelapor))
        and status = 'baru';

      if jumlah_baru >= 3 then
        raise exception 'Batas maksimal 3 laporan berstatus baru per pelapor telah tercapai.';
      end if;
    end if;
    new.dibuat := coalesce(new.dibuat, now());
    new.diperbarui := now();
    return new;
  end if;

  if tg_op = 'UPDATE' then
    if old.status = 'baru' and new.status not in ('baru', 'diproses') then
      raise exception 'Status dari baru hanya boleh berpindah ke diproses.';
    elsif old.status = 'diproses' and new.status not in ('diproses', 'selesai') then
      raise exception 'Status dari diproses hanya boleh berpindah ke selesai.';
    elsif old.status = 'selesai' and new.status <> 'selesai' then
      raise exception 'Laporan berstatus selesai tidak dapat diubah kembali statusnya.';
    end if;

    if new.status = 'baru' and lower(trim(new.pelapor)) <> lower(trim(old.pelapor)) then
      select count(*)
      into jumlah_baru
      from public.laporan
      where id <> old.id
        and lower(trim(pelapor)) = lower(trim(new.pelapor))
        and status = 'baru';

      if jumlah_baru >= 3 then
        raise exception 'Batas maksimal 3 laporan berstatus baru per pelapor telah tercapai.';
      end if;
    end if;

    new.diperbarui := now();
    return new;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_enforce_aturan_laporan on public.laporan;
create trigger trg_enforce_aturan_laporan
before insert or update on public.laporan
for each row
execute function public.enforce_aturan_laporan();

-- 5. AKTIFKAN RLS & ATUR HAK AKSES SESUAI TABEL E1
alter table public.kategori enable row level security;
alter table public.laporan enable row level security;

-- Hapus policy lama jika dijalankan ulang
drop policy if exists "Publik hanya boleh baca kategori" on public.kategori;
create policy "Publik hanya boleh baca kategori"
on public.kategori
for select
to anon
using (true);

grant select on table public.kategori to anon;

-- Untuk laporan: tidak ada policy untuk anon sehingga kunci publik tidak punya akses

-- 6. DATA CONTOH FIKTIF (5 KATEGORI & 10 LAPORAN CAMPURAN STATUS)
insert into public.kategori (nama) values
  ('Pendingin Ruangan'),
  ('Proyektor & Audio'),
  ('Sanitasi & Air'),
  ('Mebel Kelas'),
  ('Jaringan & Listrik')
on conflict (nama) do nothing;

insert into public.laporan (kategori_id, judul, deskripsi, lokasi, pelapor, status, tanggapan, dukungan)
select
  k.id,
  v.judul,
  v.deskripsi,
  v.lokasi,
  v.pelapor,
  v.status,
  v.tanggapan,
  v.dukungan
from (
  values
    ('Pendingin Ruangan', 'AC ruang kelas XII RPL 1 tidak dingin', 'Unit AC dinding bagian depan menyala namun hembusan udara terasa hangat sejak pagi.', 'Ruang XII RPL 1', 'Raka Pratama', 'baru', null, 3),
    ('Proyektor & Audio', 'Proyektor lab komputer buram', 'Tampilan proyektor tampak redup dan kurang fokus saat menampilkan materi presentasi.', 'Lab Komputer 1', 'Nadia Kusuma', 'baru', null, 5),
    ('Sanitasi & Air', 'Keran wastafel di selasar menetes', 'Keran air sebelah kiri terus meneteskan air meskipun sudah ditutup rapat.', 'Selasar Gedung B', 'Dimas Saputra', 'baru', null, 2),
    ('Mebel Kelas', 'Kursi siswa goyang di ruang X', 'Salah satu kursi kayu di barisan tengah kakinya longgar dan tidak rata di lantai.', 'Ruang X PPLG', 'Alya Rahmawati', 'diproses', 'Sedang dijadwalkan perbaikan rangka kursi oleh petugas.', 1),
    ('Jaringan & Listrik', 'Stopkontak dekat meja guru longgar', 'Steker charger laptop sering terlepas karena lubang stopkontak terasa longgar.', 'Ruang XI RPL 1', 'Bima Nugroho', 'diproses', 'Teknisi sedang menyiapkan penggantian stopkontak baru.', 4),
    ('Pendingin Ruangan', 'Remote AC ruang perpustakaan hilang', 'Remote kontrol AC tidak ditemukan di meja petugas sejak kegiatan literasi pekan lalu.', 'Perpustakaan', 'Siti Nurhaliza', 'diproses', 'Sedang dicari unit pengganti yang kompatibel.', 0),
    ('Proyektor & Audio', 'Kabel HDMI proyektor terputus', 'Gambar dari laptop tidak muncul di layar proyektor karena konektor HDMI bermasalah.', 'Ruang Multimedia', 'Fajar Setiawan', 'selesai', 'Kabel HDMI sudah diganti baru dan diuji coba normal.', 6),
    ('Sanitasi & Air', 'Saluran pembuangan air tersumbat', 'Air menggenang lambat surut di area cuci tangan setelah jam istirahat pertama.', 'Area Kantin', 'Citra Lestari', 'selesai', 'Saluran pembuangan sudah dibersihkan dan aliran lancar.', 7),
    ('Mebel Kelas', 'Meja guru di ruang XII berderit', 'Permukaan meja bagian atas sedikit bergeser dan berbunyi saat ditopang beban.', 'Ruang XII RPL 2', 'Hendra Wijaya', 'selesai', 'Sekrup penyangga sudah dikencangkan kembali oleh petugas.', 2),
    ('Jaringan & Listrik', 'Lampu neon ruang pertemuan mati', 'Satu lampu utama di bagian tengah ruangan tidak menyala saat saklar ditekan.', 'Ruang Rapat', 'Dewi Anggraini', 'selesai', 'Lampu neon dan starter sudah diganti dengan yang baru.', 3)
) as v(nama_kategori, judul, deskripsi, lokasi, pelapor, status, tanggapan, dukungan)
join public.kategori k on k.nama = v.nama_kategori
where not exists (
  select 1 from public.laporan l where l.judul = v.judul
);