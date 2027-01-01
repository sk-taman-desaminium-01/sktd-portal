import "server-only";
import { klienTulis } from "./supabase-pelayan";
import { pengguna } from "./akses";
import { boleh } from "./peranan";
import { kelasBolehSunting } from "./guru-kelas";

/**
 * ePBD — pentaksiran bilik darjah.
 *
 * ALIRAN SEBENAR DI SEKOLAH, dan setiap keputusan di bawah datang daripadanya:
 *
 *   GURU SUBJEK  mengisi TP setiap murid bagi subjeknya sahaja
 *        ↓
 *   GURU KELAS   menyemak slip kelasnya, menulis ulasan, dan mencetaknya
 *        ↓
 *   IBU BAPA     menerima slip
 *
 * 🔴 KEBENARAN DIKUATKUASAKAN DI SINI, BUKAN DI UI.
 * Dalam repo `gpi`, `/api/slip/*` TIADA semakan per-kelas — ia selamat
 * setakat ini hanya kerana tersembunyi dalam tab admin. Sebaik ePBD
 * membukanya kepada semua guru, persembunyian itu bukan lagi benteng.
 * Maka setiap fungsi di bawah menyemak sendiri, dan tiada satu pun
 * bergantung pada pemanggilnya sudah menyemak.
 *
 * DUA NILAI SAHAJA, dan itu keputusan pengguna (17 Sep 2026): Tahap
 * Penguasaan (TP 1–6) dan gred sumatif (A–E). UASA Tahun 6 disimpan dan
 * dicetak pada slipnya sendiri apabila pentadbir membukanya.
 *
 * Penandaan Standard Prestasi setiap SP TIDAK dibuat di sini — itu kerja
 * eRPM, app berasingan setiap panitia. Membinanya semula dalam ePBD
 * bermakna guru menanda perkara yang sama dua kali dalam dua sistem.
 *
 * TP TIDAK PERNAH DIKIRA AUTOMATIK. Ia ditaip guru subjek sendiri, kerana
 * tahap penguasaan ialah pertimbangan profesional, bukan purata.
 */

export interface Murid {
  pendaftaran_id: string;
  murid_id: string;
  nama: string;
  no_kp: string | null;
  tahun: number;
  kelas: string;
  status: string;
}

export interface Nilai {
  pendaftaran_id: string;
  subjek: string;
  tp: number | null;
  sumatif: string | null;
  uasa: string | null;
  oleh: string | null;
  dikemaskini: string | null;
}

/** UASA ialah mod sementara Tahun 6, berasingan daripada sumatif PBD. */
export async function adakahUasaAktif(tahunSesi: number, tahun: number): Promise<boolean> {
  if (tahun !== 6) return false;
  try {
    const db = klienTulis();
    const baris = (await db.minta(
      `pbd_uasa_tetapan?select=aktif&tahun_sesi=eq.${tahunSesi}&tahun=eq.6&limit=1`,
    )) as { aktif: boolean }[];
    return baris[0]?.aktif === true;
  } catch {
    return false;
  }
}

export async function tetapUasaAktif(tahunSesi: number, aktif: boolean): Promise<void> {
  const db = klienTulis();
  await db.minta("pbd_uasa_tetapan?on_conflict=tahun_sesi,tahun", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({ tahun_sesi: tahunSesi, tahun: 6, aktif, dikemaskini: new Date().toISOString() }),
  });
}

export interface TugasSubjek {
  subjek: string;
  tahun: number;
  kelas: string;
}

/* ------------------------------------------------------------------ sesi */

/**
 * Sesi persekolahan semasa: yang AKTIF; kalau tiada, yang terbaharu.
 * ("aktif" < "tutup", jadi susunan status meletakkannya dahulu. Dahulu ia
 * mengambil tahun terbesar sahaja, jadi patah balik ke 2026 tetap memaparkan 2027.)
 *
 * Sesi yang `tutup` menolak SEMUA tulisan. Tanpa kunci ini, satu import
 * tersilap tahun boleh menulis ganti keputusan tahun lepas yang sudah
 * diedarkan kepada ibu bapa — dan tiada sesiapa akan perasan sehingga
 * seseorang mencetak semula slip lama.
 */
export async function sesiSemasa(): Promise<{ tahun_sesi: number; status: string } | null> {
  const db = klienTulis();
  const baris = (await db.minta(
    "pbd_sesi?select=tahun_sesi,status&order=status.asc,tahun_sesi.desc&limit=1",
  )) as { tahun_sesi: number; status: string }[];
  return baris[0] ?? null;
}

/* ------------------------------------------------------------- kebenaran */

export interface Kuasa {
  emel: string;
  /** Pentadbir ke atas — semua kelas, semua subjek. */
  penuh: boolean;
  /** Kelas yang orang ini jadi GURU KELAS. Null bermakna semua kelas. */
  kelasSendiri: string[] | null;
  /** Tugasan guru subjek bagi sesi ini. */
  tugas: TugasSubjek[];
}

/**
 * Apa yang pengguna semasa BOLEH sentuh.
 *
 * Dipanggil oleh setiap fungsi tulis dan setiap fungsi baca yang membawa
 * data murid. Ia sengaja mengembalikan data, bukan boolean: skrin perlu
 * tahu kelas MANA untuk dipapar, dan menghitungnya dua kali dengan logik
 * berbeza ialah cara dua jawapan bercanggah muncul.
 */
export async function kuasaPbd(): Promise<Kuasa | null> {
  const saya = await pengguna();
  if (!saya?.peranan) return null;

  const penuh = boleh(saya.peranan, "lihat_data_murid") &&
    boleh(saya.peranan, "urus_guru_kelas");

  const sesi = await sesiSemasa();
  let tugas: TugasSubjek[] = [];
  if (sesi) {
    const db = klienTulis();
    tugas = (await db.minta(
      `pbd_guru_subjek?select=subjek,tahun,kelas&emel=eq.${encodeURIComponent(saya.emel)}` +
        `&tahun_sesi=eq.${sesi.tahun_sesi}&order=tahun.asc,kelas.asc`,
    )) as TugasSubjek[];
  }

  return {
    emel: saya.emel,
    penuh,
    kelasSendiri: await kelasBolehSunting(),
    tugas,
  };
}

/** Label kelas seperti dipapar: "3 AMANAH". */
export function labelKelas(tahun: number, kelas: string): string {
  return tahun === 0 ? kelas.trim() : `${tahun} ${kelas}`.trim();
}

/** Boleh MENULIS nilai subjek ini bagi kelas ini? */
export function bolehTulisNilai(k: Kuasa, tahun: number, kelas: string, subjek: string): boolean {
  if (k.penuh) return true;
  return k.tugas.some(
    (t) => t.subjek === subjek && t.tahun === tahun && sama(t.kelas, kelas),
  );
}

/**
 * Boleh MELIHAT seluruh slip kelas ini?
 *
 * Guru kelas melihat SEMUA subjek kelasnya — itu tugasnya: menyemak dan
 * mengedarkan slip. Guru subjek pula hanya melihat subjeknya sendiri, dan
 * fungsi ini memulangkan false untuk mereka.
 */
export function bolehLihatKelas(k: Kuasa, tahun: number, kelas: string): boolean {
  if (k.penuh) return true;
  if (k.kelasSendiri === null) return true;
  return k.kelasSendiri.some((x) => sama(x, labelKelas(tahun, kelas)));
}

function sama(a: string, b: string): boolean {
  const n = (t: string) => t.toUpperCase().replace(/[^A-Z0-9]+/g, " ").trim();
  return n(a) === n(b);
}

/* ------------------------------------------------------------------ murid */

/**
 * Murid dalam satu kelas bagi satu sesi.
 *
 * Peraturan keras #1: TIADA `.limit()` mentah. Satu kelas ialah 30-40 murid
 * hari ini, tetapi corak yang sama digunakan untuk seluruh sekolah di bawah,
 * dan had lalai 1,000 pernah memotong 87% data dua kali dalam projek lain.
 */
export async function muridKelas(
  tahunSesi: number, tahun: number, kelas: string,
): Promise<Murid[]> {
  const db = klienTulis();
  const KEPING = 500;
  const keluar: Murid[] = [];
  for (let mula = 0; ; mula += KEPING) {
    const keping = (await db.minta(
      `pbd_pendaftaran?select=id,murid_id,tahun,kelas,status,pbd_murid(nama,no_kp)` +
        `&tahun_sesi=eq.${tahunSesi}&tahun=eq.${tahun}` +
        `&kelas=eq.${encodeURIComponent(kelas)}` +
        `&status=in.(aktif,pindah_masuk,ulang)` +
        `&order=id.asc&offset=${mula}&limit=${KEPING}`,
    )) as {
      id: string; murid_id: string; tahun: number; kelas: string; status: string;
      pbd_murid: { nama: string; no_kp: string | null } | null;
    }[];

    for (const b of keping) {
      keluar.push({
        pendaftaran_id: b.id,
        murid_id: b.murid_id,
        nama: b.pbd_murid?.nama ?? "(nama tiada)",
        no_kp: b.pbd_murid?.no_kp ?? null,
        tahun: b.tahun,
        kelas: b.kelas,
        status: b.status,
      });
    }
    if (keping.length < KEPING) break;
  }
  // Disusun di sini, bukan dalam pertanyaan: nama berada dalam jadual
  // bersarang, dan PostgREST tidak boleh menyusun ikutnya.
  return keluar.sort((a, b) => a.nama.localeCompare(b.nama, "ms"));
}

/**
 * Betulkan butiran seorang murid.
 *
 * Nama tersalah eja dan No. KP tersalah taip berlaku pada setiap import,
 * kerana sumbernya ialah senarai yang ditaip manusia. Tanpa cara
 * membetulkannya di skrin, jalan keluar satu-satunya ialah memadam kelas
 * dan mengimport semula — dan itu memusnahkan nilai PBD yang sudah diisi.
 */
export async function suntingMurid(
  muridId: string, ubah: { nama?: string; no_kp?: string | null; jantina?: string | null },
): Promise<void> {
  const db = klienTulis();
  const badan: Record<string, unknown> = {};
  if (ubah.nama !== undefined) {
    const n = ubah.nama.trim();
    // Peraturan keras #2: medan kosong BUKAN padam. Nama kosong ialah
    // kesilapan borang, bukan hasrat.
    if (n.length < 3) throw new Error("Nama terlalu pendek.");
    badan.nama = n.toUpperCase();
  }
  if (ubah.no_kp !== undefined) {
    const k = (ubah.no_kp ?? "").replace(/\D/g, "");
    if (k !== "" && k.length !== 12) throw new Error("No. KP mesti 12 digit.");
    badan.no_kp = k === "" ? null : k;
  }
  if (ubah.jantina !== undefined) badan.jantina = ubah.jantina;
  if (Object.keys(badan).length === 0) return;

  await db.minta(`pbd_murid?id=eq.${encodeURIComponent(muridId)}`, {
    method: "PATCH",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify(badan),
  });
}

/**
 * Buang seorang murid dari kelas.
 *
 * Pendaftaran DIBUANG, rekod murid KEKAL. Murid yang dimasukkan ke kelas
 * yang salah perlu dikeluarkan dari kelas itu — bukan dihapuskan dari
 * sekolah. Kalau nilai PBD sudah diisi bagi pendaftaran itu, operasi
 * berhenti: markah tanpa murid ialah kerosakan yang tiada butang boleh
 * pulihkan.
 */
export async function buangPendaftaran(pendaftaranId: string): Promise<void> {
  const db = klienTulis();
  const nilai = (await db.minta(
    `pbd_nilai?select=subjek&pendaftaran_id=eq.${encodeURIComponent(pendaftaranId)}&limit=1`,
  )) as { subjek: string }[];
  if (nilai.length > 0) {
    throw new Error(
      "Murid ini sudah ada nilai PBD yang diisi guru. Buang nilai itu dahulu, " +
        "atau tukar kelasnya dan bukan membuangnya.",
    );
  }
  await db.minta(`pbd_pendaftaran?id=eq.${encodeURIComponent(pendaftaranId)}`, {
    method: "DELETE",
    headers: { Prefer: "return=minimal" },
  });
}

/** Pindahkan murid ke kelas lain tanpa kehilangan nilainya. */
export async function tukarKelasMurid(
  pendaftaranId: string, tahun: number, kelas: string,
): Promise<void> {
  const db = klienTulis();
  await db.minta(`pbd_pendaftaran?id=eq.${encodeURIComponent(pendaftaranId)}`, {
    method: "PATCH",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({ tahun, kelas }),
  });
}

/** Semua kelas yang ada murid dalam sesi ini. */
export async function kelasBerisi(
  tahunSesi: number,
): Promise<{ tahun: number; kelas: string; bil: number }[]> {
  const db = klienTulis();
  const KEPING = 1000;
  const kira = new Map<string, { tahun: number; kelas: string; bil: number }>();
  for (let mula = 0; ; mula += KEPING) {
    const keping = (await db.minta(
      `pbd_pendaftaran?select=tahun,kelas&tahun_sesi=eq.${tahunSesi}` +
        `&status=in.(aktif,pindah_masuk,ulang)&order=id.asc&offset=${mula}&limit=${KEPING}`,
    )) as { tahun: number; kelas: string }[];
    for (const b of keping) {
      const kunci = `${b.tahun}|${b.kelas}`;
      const ada = kira.get(kunci);
      if (ada) ada.bil++;
      else kira.set(kunci, { tahun: b.tahun, kelas: b.kelas, bil: 1 });
    }
    if (keping.length < KEPING) break;
  }
  return [...kira.values()].sort(
    (a, b) => a.tahun - b.tahun || a.kelas.localeCompare(b.kelas, "ms"),
  );
}

/* ------------------------------------------------------------------ nilai */

/** Nilai bagi satu set pendaftaran. Kosong bila senarai kosong. */
export async function nilaiPendaftaran(ids: string[], subjek?: string): Promise<Nilai[]> {
  if (ids.length === 0) return [];
  const db = klienTulis();
  const keluar: Nilai[] = [];
  // Dipecah: URL `in.(...)` dengan 40 uuid sudah panjang; seluruh sekolah
  // akan melebihi had panjang URL dan gagal dengan ralat yang tidak
  // menyebut sebabnya.
  const KEPING = 60;
  for (let i = 0; i < ids.length; i += KEPING) {
    const senarai = ids.slice(i, i + KEPING).join(",");
    const tapis = subjek ? `&subjek=eq.${encodeURIComponent(subjek)}` : "";
    keluar.push(...((await db.minta(
      `pbd_nilai?select=*&pendaftaran_id=in.(${senarai})${tapis}`,
    )) as Nilai[]));
  }
  return keluar;
}

/**
 * Simpan TP dan sumatif bagi SATU subjek, banyak murid.
 *
 * ⚠️ MEDAN KOSONG BUKAN PADAM (peraturan keras #2). Corak "kosong = padam"
 * pernah memusnahkan TP yang guru sudah masukkan: satu skrin dimuat separuh,
 * disimpan, dan setiap medan yang belum dimuat menjadi kosong di pangkalan
 * data. Di sini, `undefined` bermakna "jangan sentuh" dan hanya `null`
 * yang ditulis sebagai kosong — dan `null` hanya datang apabila guru
 * benar-benar mengosongkan medan itu.
 */
export async function simpanNilai(
  subjek: string,
  masuk: { pendaftaran_id: string; tp?: number | null; sumatif?: string | null; uasa?: string | null }[],
  oleh: string,
): Promise<number> {
  const bersih = masuk.filter((m) => m.tp !== undefined || m.sumatif !== undefined || m.uasa !== undefined);
  if (bersih.length === 0) return 0;

  const db = klienTulis();
  const sedia = await nilaiPendaftaran(bersih.map((m) => m.pendaftaran_id), subjek);
  const lama = new Map(sedia.map((n) => [n.pendaftaran_id, n]));

  const muatan = bersih.map((m) => {
    const l = lama.get(m.pendaftaran_id);
    const baris: Record<string, unknown> = {
      pendaftaran_id: m.pendaftaran_id,
      subjek,
      tp: m.tp === undefined ? (l?.tp ?? null) : m.tp,
      sumatif: m.sumatif === undefined ? (l?.sumatif ?? null) : m.sumatif,
      oleh,
      dikemaskini: new Date().toISOString(),
    };
    // Jangan sebut lajur UASA pada simpanan PBD biasa. Ini memastikan TP dan
    // sumatif terus berfungsi sementara migrasi UASA belum dijalankan.
    if (m.uasa !== undefined) baris.uasa = m.uasa;
    return baris;
  });

  const KEPING = 200;
  for (let i = 0; i < muatan.length; i += KEPING) {
    await db.minta("pbd_nilai?on_conflict=pendaftaran_id,subjek", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify(muatan.slice(i, i + KEPING)),
    });
  }
  return muatan.length;
}

/* ----------------------------------------------------------------- ulasan */

export async function ulasanKelas(ids: string[]): Promise<Map<string, string>> {
  if (ids.length === 0) return new Map();
  const db = klienTulis();
  const peta = new Map<string, string>();
  const KEPING = 60;
  for (let i = 0; i < ids.length; i += KEPING) {
    const baris = (await db.minta(
      `pbd_ulasan?select=pendaftaran_id,ulasan&pendaftaran_id=in.(${ids.slice(i, i + KEPING).join(",")})`,
    )) as { pendaftaran_id: string; ulasan: string | null }[];
    for (const b of baris) if (b.ulasan) peta.set(b.pendaftaran_id, b.ulasan);
  }
  return peta;
}

export async function simpanUlasan(
  pendaftaranId: string, ulasan: string, oleh: string,
): Promise<void> {
  const db = klienTulis();
  await db.minta("pbd_ulasan?on_conflict=pendaftaran_id", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({
      pendaftaran_id: pendaftaranId,
      ulasan: ulasan.trim() || null,
      oleh,
      dikemaskini: new Date().toISOString(),
    }),
  });
}

/* ------------------------------------------------------------ guru subjek */

export async function tugasanSubjek(
  tahunSesi: number,
): Promise<{ id: string; emel: string; subjek: string; tahun: number; kelas: string }[]> {
  const db = klienTulis();
  return (await db.minta(
    `pbd_guru_subjek?select=*&tahun_sesi=eq.${tahunSesi}&order=tahun.asc,kelas.asc,subjek.asc`,
  )) as { id: string; emel: string; subjek: string; tahun: number; kelas: string }[];
}

export async function tetapGuruSubjek(
  tahunSesi: number, emel: string, subjek: string, tahun: number, kelas: string,
): Promise<void> {
  const db = klienTulis();
  await db.minta("pbd_guru_subjek?on_conflict=emel,subjek,tahun_sesi,tahun,kelas", {
    method: "POST",
    headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
    body: JSON.stringify({
      emel: emel.trim().toLowerCase(), subjek, tahun_sesi: tahunSesi, tahun, kelas,
    }),
  });
}

export async function buangGuruSubjek(id: string): Promise<void> {
  const db = klienTulis();
  await db.minta(`pbd_guru_subjek?id=eq.${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: { Prefer: "return=minimal" },
  });
}
