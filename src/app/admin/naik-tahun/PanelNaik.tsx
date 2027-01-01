"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "@/components/Pautan";
import {
  naikTahunTindakan, patahBalikTindakan, type HasilNaik, type KeadaanNaik,
} from "@/lib/tindakan-naik";

/** Satu skrin, satu butang besar. Pengguna utamanya GB dan PK1. */
export default function PanelNaik({ k }: { k: KeadaanNaik }) {
  const router = useRouter();
  const [tanya, setTanya] = useState<"naik" | "balik" | null>(null);
  const [sibuk, setSibuk] = useState(false);
  const [hasil, setHasil] = useState<HasilNaik | null>(null);

  const tiadaAkaun = k.perluSemak.filter((p) => !p.hampir);
  const lainEjaan = k.perluSemak.filter((p) => p.hampir);

  async function jalan(tindakan: () => Promise<HasilNaik>) {
    setSibuk(true);
    try {
      setHasil(await tindakan());
      router.refresh();
    } catch {
      setHasil({ ok: false, mesej: "Sambungan terputus. Muat semula halaman ini untuk melihat keadaan sebenar." });
    } finally {
      setSibuk(false);
      setTanya(null);
    }
  }

  return (
    <div className="mt-4 space-y-5 text-base leading-relaxed text-navy-800">
      {hasil && (
        <p role="status" className={`rounded-xl border p-4 font-semibold ${
          hasil.ok ? "border-[#b9dfca] bg-[#e5f4ec] text-[#14603c]" : "border-[#e9c4c4] bg-[#fdf1f1] text-[#8f2b2b]"}`}>
          {hasil.mesej}
        </p>
      )}

      {k.keadaan === "siap" && (
        <p className="rounded-xl border border-garis bg-white p-5 text-lg font-bold">
          Sekolah sedang menggunakan sesi {k.sesi}.
        </p>
      )}

      {k.keadaan === "tunggu" && (
        <p className="rounded-xl border border-garis bg-white p-5">
          Muat naik{" "}
          <Link href="/admin/pengurusan" className="font-semibold underline">Buku Pengurusan {k.ke}</Link> dahulu.
        </p>
      )}

      {k.keadaan === "sedia" && (
        <section className="rounded-xl border border-garis bg-white p-5">
          <h2 className="text-lg font-bold">{k.dari} → {k.ke}</h2>
          <dl className="mt-3 divide-y divide-garis">
            <Baris nama="Murid naik kelas" nilai={k.naik} />
            <Baris nama="Murid Tahun 6 tamat" nilai={k.tamat} />
            <Baris nama={`Guru kelas ikut Buku Pengurusan ${k.ke}`} nilai={k.guru + k.guruSediaAda} />
            <Baris nama="Murid RMT" nilai={k.rmt} />
            <Baris nama="Murid Tahun 1" nilai="Daftar kemudian" />
          </dl>
          {k.gerak.length > 0 && (
            <details className="mt-3">
              <summary className="cursor-pointer py-2 font-semibold">Lihat setiap kelas</summary>
              <ul className="mt-1 space-y-1 text-sm text-slate-600">
                {k.gerak.map((g) => <li key={g.label}>{g.label}: {g.bil} murid</li>)}
              </ul>
            </details>
          )}
          {k.ditolak > 0 && (
            <p className="mt-3 text-[#8f2b2b]">{k.ditolak} murid tiada kelas yang sah dan tidak akan dinaikkan.</p>
          )}
          {k.kelasTakDikenali.length > 0 && (
            <p className="mt-3 text-[#8f2b2b]">Kelas belum ada dalam sistem: {k.kelasTakDikenali.join(", ")}</p>
          )}

          <div className="mt-5">
            {tanya === "naik" ? (
              <Sahkan
                soalan={`Naikkan ${k.naik} murid ke sesi ${k.ke}? Rekod ${k.dari} kekal disimpan.`}
                ya="Ya, naikkan" sibuk={sibuk}
                onYa={() => void jalan(naikTahunTindakan)} onBatal={() => setTanya(null)}
              />
            ) : (
              <button onClick={() => setTanya("naik")}
                className="w-full rounded-xl bg-navy-700 px-5 py-4 text-lg font-bold text-white hover:bg-navy-800">
                Naikkan ke {k.ke}
              </button>
            )}
          </div>
        </section>
      )}

      {k.keadaan !== "tunggu" && k.perluSemak.length > 0 && (
        <section className="rounded-xl border border-[#e9d9ae] bg-[#fdf9f0] p-5 text-sm">
          <h2 className="text-base font-bold text-[#7a5a12]">{k.perluSemak.length} kelas belum ada guru kelas dalam portal</h2>
          {tiadaAkaun.length > 0 && (
            <>
              <p className="mt-2">
                <b>Belum ada akaun portal.</b> Guru ini akan masuk sendiri selepas aksesnya diluluskan.
              </p>
              <ul className="mt-2 space-y-1">
                {tiadaAkaun.map((p) => <li key={p.kelas}><b>{p.kelas}</b>: {p.namaBuku}</li>)}
              </ul>
            </>
          )}
          {lainEjaan.length > 0 && (
            <>
              <p className="mt-4"><b>Ejaan nama berbeza.</b> Pilih guru selepas naik tahun.</p>
              <ul className="mt-2 space-y-2">
                {lainEjaan.map((p) => (
                  <li key={p.kelas}>
                    <b>{p.kelas}</b>: {p.namaBuku}
                    <span className="block text-slate-600">Dalam portal: {p.hampir}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {k.keadaan === "siap" && (
            <Link href="/admin/guru-kelas"
              className="mt-4 inline-block rounded-lg border border-navy-700 bg-white px-4 py-3 text-base font-semibold">
              Pilih guru kelas
            </Link>
          )}
        </section>
      )}

      {k.bolehPatahBalik && (tanya === "balik" ? (
        <Sahkan soalan={`Kembali ke sesi ${k.dari}? Tiada apa dipadam.`} ya="Ya, kembali" sibuk={sibuk}
          onYa={() => void jalan(patahBalikTindakan)} onBatal={() => setTanya(null)} />
      ) : (
        <button onClick={() => setTanya("balik")} className="py-2 text-sm text-slate-600 underline">
          Kembali ke sesi {k.dari}
        </button>
      ))}
    </div>
  );
}

function Baris({ nama, nilai }: { nama: string; nilai: number | string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-3">
      <dt>{nama}</dt>
      <dd className="text-right font-bold">{typeof nilai === "number" ? nilai.toLocaleString("ms-MY") : nilai}</dd>
    </div>
  );
}

function Sahkan({ soalan, ya, sibuk, onYa, onBatal }: {
  soalan: string; ya: string; sibuk: boolean; onYa: () => void; onBatal: () => void;
}) {
  return (
    <div className="rounded-xl border border-navy-700 bg-navy-50 p-4">
      <p className="font-semibold">{soalan}</p>
      <div className="mt-3 flex flex-wrap gap-3">
        <button onClick={onYa} disabled={sibuk}
          className="rounded-lg bg-navy-700 px-5 py-3 font-bold text-white disabled:opacity-60">
          {sibuk ? "Sedang berjalan…" : ya}
        </button>
        <button onClick={onBatal} disabled={sibuk}
          className="rounded-lg border border-garis bg-white px-5 py-3 font-semibold disabled:opacity-60">
          Batal
        </button>
      </div>
    </div>
  );
}
