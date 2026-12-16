-- Jawatan pentadbir dalam Senarai Akses (16 Dis 2026). Idempoten.
-- Dibaca oleh eRPH SKTD untuk Nama pengesah automatik. Satu jawatan = satu orang.
alter table pbd_guru add column if not exists jawatan_pentadbir text;
create unique index if not exists uq_pbd_guru_jawatan_pentadbir
  on pbd_guru (jawatan_pentadbir) where jawatan_pentadbir is not null;
notify pgrst, 'reload schema';
