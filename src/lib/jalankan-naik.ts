/**
 * NAIK TAHUN: baca, rancang, tulis.
 *
 * `minta` diterima sebagai hujah supaya fail ini diuji penuh tanpa pangkalan
 * data (`npm run uji:naik`).
 *
 * KENAPA IA SELAMAT
 *  · TAMBAH SAHAJA. Tiada satu pun DELETE. Rekod sesi lama tidak disentuh.
 *  · SESI DITUKAR PALING AKHIR, selepas setiap murid disahkan ada dalam sesi
 *    baharu. Gagal di tengah → sekolah masih berjalan pada sesi lama, dan
 *    menekan semula menyambung kerja yang tinggal.
 *  · Guru kelas yang sudah ditetapkan dalam sesi baharu tidak ditimpa.
 */
import { gerakKelas, rancangNaik, type Pendaftaran, type RancanganNaik } from "../data/naik-tahun.ts";
import { palingHampir, samaOrang } from "../data/padan-nama.ts";
import { semuaKelas, semuaKelasPPKI } from "../data/kelas.ts";

export type Minta = (laluan: string, init?: RequestInit) => Promise<unknown>;

interface BarisGuru { guru_id: string; tahun: number; kelas: string; peranan: string }
interface Orang { id: string; nama: string | null }
interface BarisRmt { murid_id: string | null; tahun: number; kelas: string; nama: string; no_kp: string | null }

/** Tugasan sekolah yang kekal orangnya sehingga ditukar. */
const TUGASAN_DIBAWA = ["guru_rmt", "guru_disiplin", "pengurus_pasukan"];
const AKTIF = "status=in.(aktif,pindah_masuk,ulang)";

export interface PerluSemak { kelas: string; namaBuku: string; hampir: string | null }

export interface Rancangan {
  dari: number;
  ke: number;
  murid: RancanganNaik;
  gerak: { label: string; bil: number }[];
  guru: BarisGuru[];
  guruSediaAda: number;
  perluSemak: PerluSemak[];
  tugasan: BarisGuru[];
  rmt: BarisRmt[];
  /** Kelas destinasi yang belum ada dalam senarai kelas sekolah. */
  kelasTakDikenali: string[];
}

export function labelKelas(tahun: number, kelas: string): string {
  return tahun === 0 ? kelas : `${tahun} ${kelas}`;
}

function pecahLabel(label: string): { tahun: number; kelas: string } {
  const m = /^([1-6])\s+(.+)$/.exec(label);
  return m ? { tahun: Number(m[1]), kelas: m[2] } : { tahun: 0, kelas: label };
}

async function semua<T>(minta: Minta, laluan: string): Promise<T[]> {
  const keluar: T[] = [];
  for (let mula = 0; ; mula += 500) {
    const keping = (await minta(`${laluan}&limit=500&offset=${mula}`)) as T[];
    keluar.push(...keping);
    if (keping.length < 500) return keluar;
  }
}

/** Guru kelas sesi baharu: buku dahulu; kelas tiada dalam buku → guru naik bersama kelasnya. */
export function rancangGuru(
  buku: { kelas: string; guru: string }[], lama: BarisGuru[], sedia: BarisGuru[], orang: Orang[],
): { guru: BarisGuru[]; perluSemak: PerluSemak[] } {
  const kunci = (b: BarisGuru) => labelKelas(b.tahun, b.kelas);
  const siap = new Set(sedia.filter((b) => b.peranan === "guru_kelas").map(kunci));
  const dalamBuku = new Set(buku.map((b) => b.kelas));
  const kelasSah = new Set(semuaKelas());
  const aktif = new Set(orang.map((o) => o.id));
  const guru: BarisGuru[] = [];
  const perluSemak: PerluSemak[] = [];

  for (const b of buku) {
    if (siap.has(b.kelas)) continue;
    const padan = orang.filter((o) => o.nama && samaOrang(o.nama, b.guru));
    if (padan.length === 1) {
      guru.push({ guru_id: padan[0].id, ...pecahLabel(b.kelas), peranan: "guru_kelas" });
    } else {
      const nama = orang.map((o) => o.nama ?? "").filter(Boolean);
      perluSemak.push({ kelas: b.kelas, namaBuku: b.guru, hampir: palingHampir(b.guru, nama) });
    }
  }
  for (const l of lama) {
    if (l.peranan !== "guru_kelas" || l.tahun < 1 || l.tahun > 5 || !aktif.has(l.guru_id)) continue;
    const naik = { ...l, tahun: l.tahun + 1 };
    if (dalamBuku.has(kunci(naik)) || siap.has(kunci(naik)) || !kelasSah.has(kunci(naik))) continue;
    guru.push(naik);
  }
  return { guru, perluSemak };
}

/** Baca sahaja. Tidak menulis apa-apa. */
export async function bacaRancangan(
  minta: Minta, buku: { kelas: string; guru: string }[], dari: number, ke: number,
): Promise<Rancangan> {
  const daftar = (sesi: number, tapis: string) => semua<Pendaftaran>(minta,
    `pbd_pendaftaran?select=murid_id,tahun,kelas,aliran&tahun_sesi=eq.${sesi}${tapis}&order=murid_id.asc`);
  const guruSesi = (sesi: number) => semua<BarisGuru>(minta,
    `pbd_guru_kelas?select=guru_id,tahun,kelas,peranan&tahun_sesi=eq.${sesi}` +
      "&order=tahun.asc,kelas.asc,peranan.asc,guru_id.asc");
  const rmtSesi = (sesi: number, tapis: string) => semua<BarisRmt>(minta,
    `pbd_rmt_murid?select=murid_id,tahun,kelas,nama,no_kp&tahun_sesi=eq.${sesi}${tapis}&order=id.asc`);

  const [lama, sasaran, guruLama, guruBaharu, orang, rmtLama, rmtBaharu] = await Promise.all([
    // Sesi sasaran dibaca TANPA tapis status: murid yang sudah dipindah keluar jangan dihidupkan semula.
    daftar(dari, `&${AKTIF}`), daftar(ke, ""), guruSesi(dari), guruSesi(ke),
    semua<Orang>(minta, "pbd_guru?select=id,nama&dibenarkan=eq.true&order=id.asc"),
    rmtSesi(dari, "&aktif=eq.true"), rmtSesi(ke, ""),
  ]);

  const murid = rancangNaik(lama, dari, ke, sasaran.map((x) => x.murid_id));
  const { guru, perluSemak } = rancangGuru(buku, guruLama, guruBaharu, orang);

  const tugasSedia = new Set(guruBaharu.map((b) => `${b.peranan}|${b.kelas}`));
  const tugasan = guruLama.filter((b) =>
    TUGASAN_DIBAWA.includes(b.peranan) && !tugasSedia.has(`${b.peranan}|${b.kelas}`));

  const tempat = new Map(sasaran.map((x) => [x.murid_id, { tahun: x.tahun, kelas: x.kelas }]));
  for (const n of murid.naik) tempat.set(n.murid_id, { tahun: n.ke, kelas: n.kelas });
  const rmtSedia = new Set(rmtBaharu.map((r) => r.murid_id));
  const rmt = rmtLama.flatMap((r) => {
    const kini = r.murid_id ? tempat.get(r.murid_id) : undefined;
    return kini && !rmtSedia.has(r.murid_id) ? [{ ...r, ...kini }] : [];
  });

  const kelasSah = new Set([...semuaKelas(), ...semuaKelasPPKI()]);
  const kelasTakDikenali = [...new Set(murid.naik.map((n) => labelKelas(n.ke, n.kelas)))]
    .filter((k) => !kelasSah.has(k)).sort();

  return {
    dari, ke, murid, gerak: gerakKelas(murid), guru, perluSemak, tugasan, rmt, kelasTakDikenali,
    guruSediaAda: guruBaharu.filter((b) => b.peranan === "guru_kelas").length,
  };
}

async function tambah(minta: Minta, jadual: string, baris: object[]): Promise<void> {
  for (let i = 0; i < baris.length; i += 200) {
    await minta(jadual, {
      method: "POST",
      headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
      body: JSON.stringify(baris.slice(i, i + 200)),
    });
  }
}

async function tukarSesi(minta: Minta, sesi: number, status: "aktif" | "tutup"): Promise<void> {
  await minta(`pbd_sesi?tahun_sesi=eq.${sesi}`, {
    method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ status }),
  });
}

async function tukarStatusMurid(minta: Minta, id: string[], dari: string, ke: string): Promise<void> {
  for (let i = 0; i < id.length; i += 100) {
    await minta(`pbd_murid?id=in.(${id.slice(i, i + 100).join(",")})&status=eq.${dari}`, {
      method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ status: ke }),
    });
  }
}

export async function jalankanNaik(
  minta: Minta, buku: { kelas: string; guru: string }[], dari: number, ke: number,
): Promise<Rancangan> {
  const r = await bacaRancangan(minta, buku, dari, ke);
  if (r.murid.naik.length + r.murid.sudahAda.length === 0) {
    throw new Error(`Tiada murid dijumpai dalam sesi ${dari}. Tiada apa diubah.`);
  }

  // "tutup" dahulu: sesi baharu belum dipakai sesiapa sehingga semuanya lengkap.
  await tambah(minta, "pbd_sesi?on_conflict=tahun_sesi", [{ tahun_sesi: ke, status: "tutup" }]);
  await tambah(minta, "pbd_pendaftaran?on_conflict=murid_id,tahun_sesi", r.murid.naik.map((n) => ({
    murid_id: n.murid_id, tahun_sesi: ke, tahun: n.ke, kelas: n.kelas, aliran: n.aliran || "perdana", status: "aktif",
  })));
  await tambah(minta, "pbd_guru_kelas", [...r.guru, ...r.tugasan].map((g) => ({
    guru_id: g.guru_id, tahun_sesi: ke, tahun: g.tahun, kelas: g.kelas, subjek: "", peranan: g.peranan,
  })));
  await tambah(minta, "pbd_rmt_murid?on_conflict=tahun_sesi,murid_id", r.rmt.map((m) => ({
    ...m, tahun_sesi: ke, aktif: true,
  })));

  const semak = await bacaRancangan(minta, buku, dari, ke);
  const belum = semak.murid.naik.length + semak.guru.length + semak.tugasan.length + semak.rmt.length;
  if (belum > 0) {
    throw new Error(`${belum} rekod belum masuk ke sesi ${ke}. Sesi ${dari} masih digunakan. Tekan sekali lagi.`);
  }

  await tukarStatusMurid(minta, r.murid.tamat, "aktif", "tamat");
  await tukarSesi(minta, ke, "aktif");
  await tukarSesi(minta, dari, "tutup");
  return r;
}

/** Kembali ke sesi lama. TIADA apa dipadam: rekod sesi baharu menunggu sehingga dinaikkan semula. */
export async function patahBalik(minta: Minta, dari: number, ke: number): Promise<void> {
  const tahun6 = await semua<{ murid_id: string }>(minta,
    `pbd_pendaftaran?select=murid_id&tahun_sesi=eq.${dari}&tahun=eq.6&${AKTIF}&order=murid_id.asc`);
  await tukarSesi(minta, dari, "aktif");
  await tukarSesi(minta, ke, "tutup");
  await tukarStatusMurid(minta, tahun6.map((m) => m.murid_id), "tamat", "aktif");
}
