/**
 * Jawatan pentadbir (keputusan pemilik 16 Dis 2026): ditetapkan admin dalam
 * Senarai Akses bagi peranan `pentadbir`. eRPH SKTD membacanya untuk mengisi
 * Nama pengesah secara automatik. Kod sama dengan senarai Pengesahan e-RPH KPM.
 */
export const JAWATAN_PENTADBIR = [
  { kod: "GURU BESAR", nama: "Guru Besar" },
  { kod: "PK1", nama: "Penolong Kanan Pentadbiran" },
  { kod: "PKHEM", nama: "Penolong Kanan Hal Ehwal Murid" },
  { kod: "PKKO", nama: "Penolong Kanan Kokurikulum" },
  { kod: "PK PETANG", nama: "Penolong Kanan Petang" },
  { kod: "PK PEND KHAS", nama: "Penolong Kanan Pendidikan Khas" },
] as const;

export const KOD_JAWATAN = JAWATAN_PENTADBIR.map((j) => j.kod) as readonly string[];
