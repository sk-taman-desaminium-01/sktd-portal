"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { pastikanBoleh, domainRasmi } from "./akses";
import { klienTulis } from "./supabase-pelayan";
import { PERANAN, perananBolehDiberi, sembunyiBaris, type Peranan } from "./peranan";
import { hantar, emelIkutPeranan } from "./notifikasi";
import { sahUuid } from "./sah";
import { JAWATAN_PENTADBIR, KOD_JAWATAN } from "@/data/jawatan-pentadbir";

export interface BarisAkses {
  id: string;
  nama: string;
  email: string | null;
  peranan: Peranan;
  dibenarkan: boolean;
  /** Jawatan pentadbir (GURU BESAR, PK1 …). null bila belum ditetapkan atau SQL belum dijalankan. */
  jawatan_pentadbir?: string | null;
}

/** SQL `20261216_jawatan_pentadbir.sql` belum dijalankan? */
const tiadaKolumJawatan = (e: unknown) => /jawatan_pentadbir/.test(String(e instanceof Error ? e.message : e));

export async function senaraiAkses(): Promise<BarisAkses[]> {
  const saya = await pastikanBoleh("urus_akses");
  const db = klienTulis();
  const susun = "order=dibenarkan.desc,peranan.asc,nama.asc";
  const semua = (await db
    .minta(`pbd_guru?select=id,nama,email,peranan,dibenarkan,jawatan_pentadbir&${susun}`)
    .catch((e) => {
      if (!tiadaKolumJawatan(e)) throw e;
      return db.minta(`pbd_guru?select=id,nama,email,peranan,dibenarkan&${susun}`);
    })) as BarisAkses[];

  // Keahlian jawatankuasa admin dirahsiakan daripada bukan-mutlak.
  // Ditapis di PELAYAN, bukan dengan CSS — baris yang ditapis di pelayar
  // tetap sampai ke pelayar dalam payload RSC (peraturan keras #12).
  return semua.filter((b) => !sembunyiBaris(saya.peranan, b.peranan));
}

/**
 * Hasil satu tindakan.
 *
 * `senarai` dibawa balik bersama supaya pelayar boleh mengemas kini skrin
 * daripada data itu sendiri, tanpa bergantung kepada render semula pelayan.
 * Bergantung kepada render semula pernah memberi "Minified React error #441"
 * kepada admin: kegagalan dalam render itu memantul balik sebagai penolakan
 * panggilan tindakan, dengan mesej React yang tidak bermakna kepada sesiapa.
 */
export type Hasil = { ok: boolean; mesej: string; senarai?: BarisAkses[] };

/** Baca senarai untuk dipulangkan bersama hasil. Tidak melontar. */
async function senaraiSelepasUbah(): Promise<BarisAkses[] | undefined> {
  try {
    return await senaraiAkses();
  } catch {
    // Kegagalan di sini tidak boleh membatalkan tindakan yang SUDAH berjaya.
    // Pelayar akan kekal memapar senarai lamanya, dan mesej kejayaan tetap
    // memberitahu apa yang berlaku.
    return undefined;
  }
}

/**
 * Menyembunyikan baris di UI bukan kawalan keselamatan. Tindakan pelayan boleh
 * dipanggil terus dengan ID yang diketahui, jadi akaun berperanan `admin`
 * mesti dilindungi semula di sini. Admin Mutlak sahaja boleh mengubahnya.
 */
async function sasaranBolehDiubah(
  db: ReturnType<typeof klienTulis>, id: string, perananSaya: string | null,
): Promise<boolean> {
  const sasaran = (await db.minta(
    `pbd_guru?select=peranan&id=eq.${encodeURIComponent(id)}&limit=1`,
  )) as { peranan: Peranan }[];
  return sasaran[0]?.peranan !== "admin" || perananSaya === "admin_mutlak";
}

const MESEJ_SASARAN_DILINDUNGI = "Rekod itu tidak dijumpai atau tidak boleh diubah.";

export async function tambahAkses(data: FormData): Promise<Hasil> {
  const saya = await pastikanBoleh("urus_akses");

  const nama = String(data.get("nama") ?? "").trim();
  const email = String(data.get("email") ?? "").trim().toLowerCase();
  const peranan = String(data.get("peranan") ?? "guru") as Peranan;

  if (!nama) return { ok: false, mesej: "Nama diperlukan." };
  if (!email) return { ok: false, mesej: "Emel diperlukan." };
  if (!PERANAN.includes(peranan)) return { ok: false, mesej: "Peranan tidak sah." };
  // Hanya admin mutlak boleh melantik admin. Mesejnya sengaja sama dengan
  // peranan yang memang tidak wujud — jika tidak, ia mengesahkan bahawa
  // lapisan yang lebih tinggi wujud.
  if (!perananBolehDiberi(saya.peranan).includes(peranan)) {
    return { ok: false, mesej: "Peranan tidak sah." };
  }

  // Sekolah guna emel rasmi; membenarkan emel luar membuka pintu belakang.
  // Peraturan domain hidup di SATU tempat sahaja (`domainRasmi` dalam
  // akses.ts). Menyalinnya ke sini pernah menyebabkan skrin log masuk dan
  // borang ini tidak sependapat tentang emel yang sama.
  if (!domainRasmi(email)) {
    return { ok: false, mesej: "Hanya emel MOE dibenarkan (domain mesti mengandungi \"moe\")." };
  }
  // NOTA: emel admin mutlak SENGAJA tidak disekat di sini.
  // Menolaknya dengan mesej khas akan memberitahu sesiapa yang cuba bahawa
  // emel itu istimewa — iaitu tepat apa yang kita mahu rahsiakan. Baris yang
  // ditulis tidak memberi atau menarik apa-apa kuasa: `pengguna()` membaca
  // env DAHULU, jadi status mutlak tidak pernah datang dari jadual ini.

  const db = klienTulis();
  try {
    await db.minta("pbd_guru", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify({ nama, email, peranan, dibenarkan: true }),
    });
  } catch (e) {
    return { ok: false, mesej: e instanceof Error ? e.message : "Gagal menambah." };
  }
  // Baca DAHULU, revalidatePath KEMUDIAN. Membaca data permintaan (kuki
  // Clerk, melalui senaraiAkses) SELEPAS menandakan laluan untuk disegarkan
  // menyebabkan render pelayan gagal, dan kegagalan itu sampai kepada admin
  // sebagai "Minified React error #441" tanpa sebarang petunjuk.
  const senarai = await senaraiSelepasUbah();
  revalidatePath("/admin/akses");
  return { ok: true, mesej: `${nama} ditambah sebagai ${peranan}.`, senarai };
}

export async function tukarPeranan(id: string, peranan: Peranan): Promise<Hasil> {
  sahUuid(id);
  const saya = await pastikanBoleh("urus_akses");
  if (!perananBolehDiberi(saya.peranan).includes(peranan)) {
    return { ok: false, mesej: "Peranan tidak sah." };
  }
  // MESTI menangkap: tindakan pelayan yang MELONTAR tidak pernah memulangkan
  // Hasil, jadi pemanggil di pelayar tidak pernah mematikan keadaan "sibuk"
  // dan SETIAP butang pada skrin tersekat berdetik. Ralat mesti pulang
  // sebagai nilai, bukan sebagai lontaran.
  try {
    const db = klienTulis();
    if (!(await sasaranBolehDiubah(db, id, saya.peranan))) {
      return { ok: false, mesej: MESEJ_SASARAN_DILINDUNGI };
    }
    await db.minta(`pbd_guru?id=eq.${id}`, {
      method: "PATCH",
      body: JSON.stringify({ peranan }),
    });
    // Jawatan pentadbir hanya bermakna bagi peranan pentadbir.
    if (peranan !== "pentadbir") {
      await db.minta(`pbd_guru?id=eq.${id}`, { method: "PATCH", body: JSON.stringify({ jawatan_pentadbir: null }) })
        .catch((e) => { if (!tiadaKolumJawatan(e)) throw e; });
    }
  } catch (e) {
    return { ok: false, mesej: e instanceof Error ? e.message : "Gagal menukar peranan." };
  }
  const senarai = await senaraiSelepasUbah();
  revalidatePath("/admin/akses");
  return { ok: true, mesej: "Peranan dikemas kini.", senarai };
}

/**
 * Tarik balik akses. SENGAJA tidak memadam baris.
 *
 * Peraturan keras #2: medan kosong ≠ padam. Memadam orang juga membuang
 * jejak siapa pernah ada akses — dan itu maklumat yang audit perlukan.
 * Jadi kita tetapkan `dibenarkan = false`; orangnya kekal dalam rekod.
 */
/**
 * TOLAK permohonan — baris dibuang terus daripada jadual.
 *
 * ⚠️ INI SATU-SATUNYA TEMPAT DALAM PORTAL YANG MEMADAM REKOD ORANG.
 * Di tempat lain kami menegakkan "kosong ≠ padam" dan menyimpan rekod untuk
 * audit (lihat `tarikAkses`). Pengecualian ini diminta secara khusus: senarai
 * menunggu ialah ruang kerja harian, dan permohonan yang jelas salah — akaun
 * peribadi, orang luar — mesti boleh dibersihkan supaya senarai itu kekal
 * boleh dibaca.
 *
 * HAD YANG MESTI DIKETAHUI: penolakan TIDAK KEKAL. Kalau orang yang sama log
 * masuk sekali lagi, `pengguna()` tidak menemui baris mereka dan menulis satu
 * baris menunggu yang baharu — jadi mereka muncul semula. Untuk penolakan
 * yang kekal, jadual perlu satu lajur status, iaitu perubahan skema.
 */
export async function tolakAkses(id: string): Promise<Hasil> {
  sahUuid(id);
  const saya = await pastikanBoleh("urus_akses");
  try {
    const db = klienTulis();
    if (!(await sasaranBolehDiubah(db, id, saya.peranan))) {
      return { ok: false, mesej: MESEJ_SASARAN_DILINDUNGI };
    }
    const baris = (await db.minta(`pbd_guru?id=eq.${id}`, {
      method: "DELETE",
      headers: { Prefer: "return=representation" },
    })) as { nama: string; dibenarkan: boolean }[] | null;

    if (!Array.isArray(baris) || baris.length === 0) {
      return { ok: false, mesej: "Rekod itu tidak dijumpai — mungkin ia sudah dibuang. Muat semula halaman." };
    }
    const senarai = await senaraiSelepasUbah();
    revalidatePath("/admin/akses");
    return {
      ok: true,
      mesej: `Permohonan ${baris[0].nama} ditolak dan dibuang dari senarai.`,
      senarai,
    };
  } catch (e) {
    return { ok: false, mesej: e instanceof Error ? e.message : "Gagal menolak permohonan." };
  }
}

export async function tarikAkses(id: string, dibenarkan: boolean): Promise<Hasil> {
  sahUuid(id);
  const saya = await pastikanBoleh("urus_akses");
  try {
    const db = klienTulis();
    if (!(await sasaranBolehDiubah(db, id, saya.peranan))) {
      return { ok: false, mesej: MESEJ_SASARAN_DILINDUNGI };
    }
    const baris = (await db.minta(`pbd_guru?id=eq.${id}`, {
      method: "PATCH",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify({ dibenarkan }),
    })) as { id: string; nama: string; email: string | null }[];

    // PostgREST memulangkan senarai KOSONG bila tiada baris sepadan — dan
    // status HTTPnya tetap 200. Tanpa semakan ini, "tiada apa berubah"
    // dilaporkan sebagai kejayaan, iaitu tepat apa yang berlaku: butang
    // ditekan, mesej hijau muncul, orang itu tidak bergerak ke mana-mana.
    if (!Array.isArray(baris) || baris.length === 0) {
      return { ok: false, mesej: "Rekod itu tidak dijumpai — mungkin ia sudah dibuang. Muat semula halaman." };
    }

    // Orang yang baru diluluskan diberitahu. Sebelum ini mereka menunggu
    // tanpa tahu bila ia berlaku, dan bertanya kepada pentadbir — iaitu
    // kerja yang notifikasi wujud untuk hapuskan.
    // GURU KELAS DITAG SERTA-MERTA, kalau buku pengurusan berkata begitu
    // dan kelas itu masih kosong. Tanpa ini pentadbir perlu ingat menekan
    // "Tag dari Buku" selepas setiap kelulusan — dan guru yang terlepas
    // tidak boleh menyunting jadual kelasnya tanpa tahu sebabnya.
    //
    // Dalam `after()`: kelulusan TIDAK boleh menunggu buku dibaca, dan tag
    // yang gagal tidak boleh menggagalkan kelulusan.
    if (dibenarkan && baris[0]?.nama) {
      const { id: idGuru, nama: namaGuru } = baris[0];
      after(async () => {
        const { tagSatuGuru } = await import("./tag-guru-kelas");
        await tagSatuGuru(idGuru, namaGuru);
      });
    }

    if (dibenarkan && baris[0]?.email) {
      await hantar({
        penerima: [baris[0].email],
        jenis: "akses",
        tajuk: "Akses portal diluluskan",
        teks: "Anda kini boleh menggunakan Portal Kakitangan SKTD.",
        pautan: "/",
        oleh: null,
        // Mesej untuk ORANG ITU sahaja — pentadbir tidak perlu membaca
        // "Anda telah diluluskan" tentang akaun orang lain.
        peribadi: true,
      });
    }

    const senarai = await senaraiSelepasUbah();
    revalidatePath("/admin/akses");
    return {
      ok: true,
      mesej: dibenarkan
        ? `${baris[0].nama} kini dibenarkan masuk.`
        : `Akses ${baris[0].nama} ditarik. Rekod dikekalkan untuk audit.`,
      senarai,
    };
  } catch (e) {
    return { ok: false, mesej: e instanceof Error ? e.message : "Gagal mengemas kini akses." };
  }
}

/**
 * Tetapkan jawatan seorang pentadbir (keputusan pemilik 16 Dis 2026). eRPH
 * SKTD membacanya untuk mengisi Nama pengesah. Satu jawatan dipegang seorang
 * sahaja: pemegang lain mesti dikosongkan dahulu (tiada pertukaran senyap).
 */
export async function tetapJawatanPentadbir(id: string, jawatan: string | null): Promise<Hasil> {
  sahUuid(id);
  await pastikanBoleh("urus_akses");
  if (jawatan !== null && !KOD_JAWATAN.includes(jawatan)) return { ok: false, mesej: "Jawatan tidak sah." };
  try {
    const db = klienTulis();
    const [sasaran] = (await db.minta(`pbd_guru?select=peranan&id=eq.${id}&limit=1`)) as { peranan: Peranan }[];
    if (sasaran?.peranan !== "pentadbir") return { ok: false, mesej: "Jawatan hanya untuk peranan Pentadbir." };
    if (jawatan) {
      const pemegang = (await db.minta(
        `pbd_guru?select=id,nama&jawatan_pentadbir=eq.${encodeURIComponent(jawatan)}&id=neq.${id}&limit=1`,
      )) as { id: string; nama: string }[];
      if (pemegang[0]) {
        const nama = JAWATAN_PENTADBIR.find((j) => j.kod === jawatan)?.nama ?? jawatan;
        return { ok: false, mesej: `${nama} sudah dipegang oleh ${pemegang[0].nama}. Kosongkan jawatan itu dahulu.` };
      }
    }
    await db.minta(`pbd_guru?id=eq.${id}`, { method: "PATCH", body: JSON.stringify({ jawatan_pentadbir: jawatan }) });
  } catch (e) {
    if (tiadaKolumJawatan(e)) return { ok: false, mesej: "Jalankan supabase/migrations/20261216_jawatan_pentadbir.sql di Supabase dahulu." };
    return { ok: false, mesej: e instanceof Error ? e.message : "Gagal menyimpan jawatan." };
  }
  const senarai = await senaraiSelepasUbah();
  revalidatePath("/admin/akses");
  return { ok: true, mesej: "Jawatan disimpan.", senarai };
}
