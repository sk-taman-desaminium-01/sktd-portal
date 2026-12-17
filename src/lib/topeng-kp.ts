/**
 * Topeng No. KP / MyKid.
 *
 * Keputusan pemilik (18 Dis 2026): No. KP KEKAL disimpan, tetapi nombor penuh
 * hanya untuk admin, pentadbir, guru kelas bagi murid kelasnya sendiri, dan
 * pemilik nombor itu. Orang lain menerima empat digit akhir sahaja.
 * Topeng mesti dikenakan di PELAYAN, sebelum data dihantar ke pelayar.
 */
const AWALAN = "••••••-••-";

export function topengKp(kp: string): string;
export function topengKp(kp: string | null): string | null;
export function topengKp(kp: string | null): string | null {
  return kp ? AWALAN + kp.slice(-4) : kp;
}

export function bertopeng(kp: string | null | undefined): boolean {
  return !!kp?.startsWith(AWALAN);
}

/** Kunci padanan paparan: empat digit akhir boleh berulang, jadi nama disertakan. */
export function kunciKp(kp: string, nama: string): string {
  return bertopeng(kp) ? `${kp}|${nama}` : kp;
}
