import "server-only";
import { cache } from "react";
import { bacaSemua } from "./baca-semua";
import { kelasBolehSunting } from "./guru-kelas";
import { tahunSesiAktif } from "./sesi-aktif";

/**
 * Murid yang No. KP penuhnya boleh dilihat pengguna semasa.
 * `null` = semua (admin & pentadbir); set = murid kelas sendiri.
 *
 * Dibaca daripada PENDAFTARAN, bukan label kelas pada senarai aktiviti:
 * label itu boleh disunting pengurus, jadi ia tidak boleh menentukan kuasa.
 */
export const muridNampakKp = cache(async (): Promise<Set<string> | null> => {
  const kelas = await kelasBolehSunting();
  if (kelas === null) return null;
  if (kelas.length === 0) return new Set();
  const sesi = await tahunSesiAktif();
  const senarai = await Promise.all(kelas.map((label) => {
    const m = /^([1-6])\s+(.+)$/.exec(label);
    return bacaSemua<{ murid_id: string }>(
      `pbd_pendaftaran?select=murid_id&tahun_sesi=eq.${sesi}&status=in.(aktif,pindah_masuk,ulang)` +
        `&tahun=eq.${m ? m[1] : 0}&kelas=eq.${encodeURIComponent(m ? m[2] : label)}&order=id.asc`,
    );
  }));
  return new Set(senarai.flat().map((b) => b.murid_id));
});
