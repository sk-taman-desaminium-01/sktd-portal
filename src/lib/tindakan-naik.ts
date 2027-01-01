"use server";

import { revalidatePath } from "next/cache";
import { pastikanBoleh } from "./akses";
import { klienTulis } from "./supabase-pelayan";
import { barisSeksyen, senaraiDokumen, seksyenDokumen } from "./pengurusan";
import { bacaRancangan, jalankanNaik, patahBalik, type PerluSemak } from "./jalankan-naik";
import { ialahSeksyenGuruKelas, pasanganGuruKelas } from "@/data/guru-kelas-buku";
import { hariIniMY } from "@/data/tarikh-my";

export interface KeadaanNaik {
  /** Sesi yang sedang digunakan. */
  sesi: number;
  /** "sedia" = boleh dinaikkan · "siap" = sudah tahun ini · "tunggu" = tiada buku. */
  keadaan: "sedia" | "siap" | "tunggu";
  dari: number;
  ke: number;
  bolehPatahBalik: boolean;
  naik: number;
  tamat: number;
  ditolak: number;
  guru: number;
  guruSediaAda: number;
  tugasan: number;
  rmt: number;
  gerak: { label: string; bil: number }[];
  kelasTakDikenali: string[];
  perluSemak: PerluSemak[];
}

export type HasilNaik = { ok: boolean; mesej: string };

async function guruDariBuku(tahun: number): Promise<{ kelas: string; guru: string }[]> {
  const buku = (await senaraiDokumen()).find((d) => d.tahun === tahun);
  if (!buku) return [];
  const seksyen = (await seksyenDokumen(buku.id)).filter(ialahSeksyenGuruKelas);
  const baris = await Promise.all(seksyen.map((s) => barisSeksyen(s.id)));
  return pasanganGuruKelas(baris.flat().map((b) => b.sel ?? []));
}

/**
 * Tahun asal dan sasaran ditentukan DI SINI, bukan dihantar pelayar.
 * Sasaran tidak pernah melebihi tahun kalendar, jadi menekan dua kali pada
 * 2027 tidak boleh menghasilkan sesi 2028.
 */
async function sesiNaik(): Promise<{ sesi: number; dari: number; ke: number; adaLama: boolean }> {
  const baris = (await klienTulis().minta(
    "pbd_sesi?select=tahun_sesi,status&order=tahun_sesi.desc",
  )) as { tahun_sesi: number; status: string }[];
  const sesi = baris.find((b) => b.status === "aktif")?.tahun_sesi;
  if (!sesi) throw new Error("Tiada sesi persekolahan aktif.");
  const tahunIni = Number(hariIniMY().slice(0, 4));
  const ke = Math.min(sesi + 1, Math.max(tahunIni, sesi));
  return { sesi, ke, dari: ke - 1, adaLama: baris.some((b) => b.tahun_sesi === ke - 1) };
}

export async function keadaanNaik(): Promise<KeadaanNaik> {
  await pastikanBoleh("urus_guru_kelas");
  const { sesi, dari, ke, adaLama } = await sesiNaik();
  const buku = await guruDariBuku(ke);
  const r = await bacaRancangan(klienTulis().minta, buku, dari, ke);
  return {
    sesi, dari, ke,
    keadaan: sesi === ke ? "siap" : buku.length === 0 ? "tunggu" : "sedia",
    bolehPatahBalik: sesi === ke && adaLama,
    naik: r.murid.naik.length, tamat: r.murid.tamat.length, ditolak: r.murid.ditolak.length,
    guru: r.guru.length, guruSediaAda: r.guruSediaAda, tugasan: r.tugasan.length, rmt: r.rmt.length,
    gerak: r.gerak, kelasTakDikenali: r.kelasTakDikenali, perluSemak: r.perluSemak,
  };
}

function gagal(e: unknown): HasilNaik {
  return { ok: false, mesej: e instanceof Error ? e.message : "Gagal. Cuba lagi." };
}

export async function naikTahunTindakan(): Promise<HasilNaik> {
  try {
    await pastikanBoleh("urus_guru_kelas");
    const { sesi, dari, ke } = await sesiNaik();
    if (sesi === ke) return { ok: false, mesej: `Sesi ${ke} sudah digunakan.` };
    const buku = await guruDariBuku(ke);
    if (buku.length === 0) return { ok: false, mesej: `Muat naik Buku Pengurusan ${ke} dahulu.` };
    const r = await jalankanNaik(klienTulis().minta, buku, dari, ke);
    revalidatePath("/", "layout");
    return {
      ok: true,
      mesej: `Siap. ${r.murid.naik.length + r.murid.sudahAda.length} murid dan ` +
        `${r.guru.length + r.guruSediaAda} guru kelas kini dalam sesi ${ke}.`,
    };
  } catch (e) {
    return gagal(e);
  }
}

export async function patahBalikTindakan(): Promise<HasilNaik> {
  try {
    await pastikanBoleh("urus_guru_kelas");
    const { sesi, dari, ke, adaLama } = await sesiNaik();
    if (sesi !== ke || !adaLama) return { ok: false, mesej: "Tiada naik tahun untuk dipatah balik." };
    await patahBalik(klienTulis().minta, dari, ke);
    revalidatePath("/", "layout");
    return { ok: true, mesej: `Kembali ke sesi ${dari}. Tiada apa dipadam.` };
  } catch (e) {
    return gagal(e);
  }
}
