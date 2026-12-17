"use client";

import { useEffect, useRef, useState } from "react";
import Link from "@/components/Pautan";
import {
  ciptaAktiviti, tambahPesertaAktiviti, pesertaAktiviti, jawapanAktiviti, tutupAktiviti,
  suntingAktiviti, padamAktiviti, padamJawapanAktiviti, cariMuridAktiviti, tambahPesertaPilih,
  buangPesertaAktiviti, suntingPesertaAktiviti,
} from "@/lib/borang-aktiviti";
import { julatTarikh, akuanLewat, type AktivitiBorang, type JawapanAktiviti } from "@/data/borang-aktiviti";
import CetakAkuan from "@/components/CetakAkuan";
import { bertopeng, kunciKp } from "@/lib/topeng-kp";

type Peserta = { murid_id: string; nama: string; no_kp: string; kelas: string; baharu?: boolean };

/** [medan, label, jenis, wajib, lebar penuh] — tarikh mula & tamat bersebelahan. */
const MEDAN: [keyof AktivitiBorang, string, string, boolean, boolean][] = [
  ["nama", "Nama program", "text", true, true],
  ["tarikh", "Tarikh mula", "date", true, false],
  ["tarikh_tamat", "Tarikh tamat (jika lebih sehari)", "date", false, false],
  ["masa", "Masa (cth: 7.30 PAGI HINGGA 5.00 PETANG)", "text", true, true],
  ["tempat", "Tempat", "text", true, false],
  ["anjuran", "Anjuran", "text", true, false],
  ["tutup", "Tarikh tutup jawapan ibu bapa", "date", true, false],
];

const kelasInput = "mt-1 block w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2 text-sm";

export default function Panel({ senarai, skop }: { senarai: AktivitiBorang[]; skop: string[] }) {
  const [semua, setSemua] = useState(senarai);
  const [pilih, setPilih] = useState<AktivitiBorang | null>(null);
  const [peserta, setPeserta] = useState<Peserta[]>([]);
  const [jawapan, setJawapan] = useState<JawapanAktiviti[]>([]);
  const [teks, setTeks] = useState("");
  const [semak, setSemak] = useState<Peserta[] | null>(null);
  const [nota, setNota] = useState("");
  const [sibuk, setSibuk] = useState(false);
  const [cetak, setCetak] = useState<JawapanAktiviti | null>(null);
  const [cetakSemua, setCetakSemua] = useState(false);

  async function laksana(kerja: () => Promise<void>, gagal: string) {
    setSibuk(true);
    setNota("");
    try { await kerja(); } catch (e) { setNota(e instanceof Error ? e.message : gagal); } finally { setSibuk(false); }
  }

  const nilai = (fd: FormData, k: string) => String(fd.get(k) ?? "");

  /**
   * BUKAN `<form action>`: React 19 MENGOSONGKAN borang selepas setiap
   * tindakan — termasuk bila pelayan menolaknya. Pengurus yang tersilap
   * tarikh tutup kehilangan semua yang ditaip, mesej ralat terpapar di luar
   * borang yang sudah tertutup, dan skrin kelihatan seperti aktiviti sudah
   * dicipta. Ibu bapa kemudian tidak menjumpai apa-apa. Borang hanya
   * dikosongkan bila aktiviti BENAR-BENAR tersimpan.
   */
  const [ralatCipta, setRalatCipta] = useState("");
  const cipta = async (borang: HTMLFormElement) => {
    const fd = new FormData(borang);
    const tarikh = nilai(fd, "tarikh"), tamat = nilai(fd, "tarikh_tamat"), tutupJawapan = nilai(fd, "tutup");
    setRalatCipta("");
    if (tutupJawapan > tarikh) { setRalatCipta("Tarikh tutup jawapan ibu bapa mesti SAMA atau SEBELUM tarikh mula aktiviti."); return; }
    if (tamat && tamat < tarikh) { setRalatCipta("Tarikh tamat mesti sama atau selepas tarikh mula."); return; }
    setSibuk(true);
    setNota("");
    let rekod: AktivitiBorang | undefined;
    try {
      const r = await ciptaAktiviti({
        nama: nilai(fd, "nama"), tarikh, tarikh_tamat: tamat || null,
        masa: nilai(fd, "masa"), tempat: nilai(fd, "tempat"),
        anjuran: nilai(fd, "anjuran"), tutup: tutupJawapan, skop: nilai(fd, "skop"),
      });
      if (!r.ok || !r.rekod) { setRalatCipta(r.mesej || "Aktiviti TIDAK disimpan. Cuba lagi."); return; }
      rekod = r.rekod;
    } catch (e) {
      setRalatCipta(`Aktiviti TIDAK disimpan: ${e instanceof Error ? e.message : "sambungan gagal"}. Muat semula halaman dan cuba lagi.`);
      return;
    } finally { setSibuk(false); }
    borang.reset();
    setSemua((s) => [rekod!, ...s]);
    await buka(rekod);
    setNota("Aktiviti dicipta dan dibuka kepada ibu bapa. Tambah peserta di bawah — hanya murid dalam senarai peserta boleh diisi akuannya.");
  };

  async function muatSemula(a: AktivitiBorang) {
    const [p, j] = await Promise.all([pesertaAktiviti(a.id), jawapanAktiviti(a.id)]);
    setPeserta(p);
    setJawapan(j);
  }

  const buka = (a: AktivitiBorang) => laksana(async () => {
    setCetak(null); setCetakSemua(false); setSemak(null); setTeks("");
    await muatSemula(a);
    setPilih(a);
  }, "Gagal membaca aktiviti.");

  const importPeserta = (simpan: boolean) => laksana(async () => {
    if (!pilih) return;
    const r = await tambahPesertaAktiviti(pilih.id, teks, simpan);
    setNota(r.mesej);
    if (r.ok && r.peserta) {
      if (simpan) { setPeserta(await pesertaAktiviti(pilih.id)); setSemak(null); setTeks(""); } else setSemak(r.peserta);
    }
  }, "Gagal import.");

  const tutup = () => laksana(async () => {
    if (!pilih) return;
    await tutupAktiviti(pilih.id);
    setSemua((s) => s.map((a) => (a.id === pilih.id ? { ...a, aktif: false } : a)));
    setPilih({ ...pilih, aktif: false });
    setNota("Borang ditutup. Rekod dan cetakan kekal.");
  }, "Gagal menutup borang.");

  const sunting = (fd: FormData) => laksana(async () => {
    if (!pilih) return;
    const r = await suntingAktiviti(pilih.id, {
      nama: nilai(fd, "nama"), tarikh: nilai(fd, "tarikh"), tarikh_tamat: nilai(fd, "tarikh_tamat") || null,
      masa: nilai(fd, "masa"), tempat: nilai(fd, "tempat"), anjuran: nilai(fd, "anjuran"), tutup: nilai(fd, "tutup"),
      skop: nilai(fd, "skop") || undefined,
    });
    setNota(r.mesej);
    if (r.ok && r.rekod) { setPilih(r.rekod); setSemua((s) => s.map((a) => (a.id === r.rekod!.id ? r.rekod! : a))); }
  }, "Gagal menyunting aktiviti.");

  const padam = () => {
    if (!pilih || !window.confirm(`Padam ${pilih.nama} bersama peserta dan jawapannya?`)) return;
    void laksana(async () => {
      await padamAktiviti(pilih.id);
      setSemua((s) => s.filter((a) => a.id !== pilih.id));
      setPilih(null);
      setNota("Aktiviti dipadam.");
    }, "Gagal memadam aktiviti.");
  };

  const padamJawapan = (j: JawapanAktiviti) => {
    if (!pilih || !window.confirm(`Padam jawapan ${j.data.muridNama}?`)) return;
    void laksana(async () => {
      await padamJawapanAktiviti(pilih.id, j.id);
      setJawapan((s) => s.filter((x) => x.id !== j.id));
      setCetak(null);
      setNota("Jawapan dipadam.");
    }, "Gagal memadam jawapan.");
  };

  const buangPeserta = (p: Peserta) => {
    if (!pilih || !window.confirm(`Buang ${p.nama} daripada senarai peserta?`)) return;
    void laksana(async () => {
      const r = await buangPesertaAktiviti(pilih.id, p.murid_id);
      setNota(r.mesej);
      if (r.ok) setPeserta((s) => s.filter((x) => x.murid_id !== p.murid_id));
    }, "Gagal membuang peserta.");
  };

  const [suntingPeserta, setSuntingPeserta] = useState<string | null>(null);
  /** Menu ⋯ dipapar SEBARIS di bawah peserta, bukan terapung: senarai ini boleh ditatal (overflow-auto) dan menu terapung akan terpotong. */
  const [menuPeserta, setMenuPeserta] = useState<string | null>(null);
  /** Jawapan mana sedang disunting (id jawapan). */
  const [suntingJawapan, setSuntingJawapan] = useState<string | null>(null);
  /**
   * Satu simpanan, dua paparan dikemas: senarai peserta dan akuan diterima.
   * Pelayan hanya menukar nama/kelas/MyKid — data lain ibu bapa kekal.
   */
  const simpanMurid = (muridId: string, fd: FormData) => {
    if (!pilih) return;
    void laksana(async () => {
      const r = await suntingPesertaAktiviti(pilih.id, muridId, { nama: nilai(fd, "nama"), no_kp: nilai(fd, "no_kp"), kelas: nilai(fd, "kelas") });
      setNota(r.mesej);
      if (!r.ok || !r.peserta) return;
      const baru = r.peserta;
      setPeserta((s) => s.map((x) => (x.murid_id === muridId ? baru : x)));
      if (r.akuanDikemas) setJawapan(await jawapanAktiviti(pilih.id));
      setSuntingPeserta(null); setSuntingJawapan(null);
    }, "Gagal mengemas kini murid.");
  };

  const muridHantar = new Set(jawapan.map((j) => j.murid_id).filter(Boolean));
  const kpHantar = new Set(jawapan.map((j) => kunciKp(j.data.muridKp, j.data.muridNama)));
  const sudahHantar = (p: Peserta) => muridHantar.has(p.murid_id) || kpHantar.has(kunciKp(p.no_kp, p.nama));
  const lewat = new Set(jawapan.filter((j) => akuanLewat(j.dicipta, pilih?.tutup)).flatMap((j) => [j.murid_id ?? "", kunciKp(j.data.muridKp, j.data.muridNama)]));
  const ChipLewat = () => <span className="ml-1 shrink-0 rounded-full bg-[#fdecec] px-2 py-0.5 text-[11px] font-semibold text-[#8f2424]">Lewat</span>;

  return (
    <div className="mt-5 space-y-5">
      <details className="rounded-xl border border-slate-200 bg-white p-4">
        <summary className="cursor-pointer font-bold text-navy-800">+ Cipta aktiviti baharu</summary>
        <form onSubmit={(e) => { e.preventDefault(); void cipta(e.currentTarget); }} className="mt-4 grid gap-3 sm:grid-cols-2">
          <fieldset disabled={sibuk} className="contents">
            {MEDAN.map(([k, l, t, wajib, penuh]) => (
              <label key={k} className={`min-w-0 text-sm font-semibold text-navy-800${penuh ? " sm:col-span-2" : ""}`}>{l}
                <input required={wajib} type={t} name={k} maxLength={500} className={kelasInput} />
              </label>
            ))}
            <label className="min-w-0 text-sm font-semibold text-navy-800">Pasukan / skop
              <select name="skop" className={kelasInput}>{skop.map((s) => <option key={s}>{s}</option>)}</select>
              <span className="mt-1 block text-[11px] font-normal text-slate-500">Label pasukan aktiviti ini. Semua pengurus pasukan yang dilantik (mana-mana sukan/kelab) boleh melihat dan mengurus semua aktiviti.</span>
            </label>
            <button disabled={sibuk} className="min-h-11 self-end rounded-lg bg-navy-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{sibuk ? "Menyimpan…" : "Cipta aktiviti"}</button>
            {ralatCipta && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-800 sm:col-span-2">{ralatCipta}</p>}
          </fieldset>
        </form>
      </details>

      {nota && <p role="status" className="rounded-xl border border-navy-700/20 bg-navy-50 p-3 text-sm text-navy-800">{nota}</p>}

      <ul className="space-y-2">
        {semua.map((a) => (
          <li key={a.id}>
            <button disabled={sibuk} onClick={() => void buka(a)}
              className={`w-full rounded-xl border bg-white p-4 text-left transition hover:border-navy-700 ${pilih?.id === a.id ? "border-navy-700 ring-1 ring-navy-700" : "border-slate-200"}`}>
              <b className="text-navy-800">{a.nama}</b>
              <span className="mt-0.5 block text-sm text-slate-500">{julatTarikh(a.tarikh, a.tarikh_tamat, false)} · {a.skop} · {a.aktif ? "Dibuka" : "Ditutup"}</span>
            </button>
          </li>
        ))}
        {semua.length === 0 && <li className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500">Belum ada aktiviti. Cipta yang pertama di atas.</li>}
      </ul>

      {pilih && (
        <section className="min-w-0 space-y-5 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <div>
            <h2 className="text-xl font-bold text-navy-800">{pilih.nama}</h2>
            <p className="mt-1 text-sm text-slate-500">{peserta.length} peserta dipilih · {jawapan.length} akuan diterima</p>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
            <Link prefetch={false} href={`/kebenaran/${pilih.id}`} target="_blank" className="font-semibold text-navy-700 underline">Pautan untuk ibu bapa ↗</Link>
            {pilih.aktif && <button disabled={sibuk} onClick={() => void tutup()} className="underline">Tutup penerimaan borang</button>}
            <button disabled={sibuk} onClick={padam} className="text-[#8f2424] underline">Padam aktiviti</button>
          </div>

          <details>
            <summary className="cursor-pointer text-sm font-semibold text-navy-800">Sunting butiran aktiviti</summary>
            <form key={pilih.id} onSubmit={(e) => { e.preventDefault(); void sunting(new FormData(e.currentTarget)); }} className="mt-3 grid gap-3 sm:grid-cols-2">
              {MEDAN.map(([k, l, t, wajib, penuh]) => (
                <label key={k} className={`min-w-0 text-xs font-semibold text-slate-600${penuh ? " sm:col-span-2" : ""}`}>{l}
                  <input required={wajib} name={k} type={t} defaultValue={String(pilih[k] ?? "")} className={kelasInput} />
                </label>
              ))}
              <label className="min-w-0 text-xs font-semibold text-slate-600">Pasukan / skop
                <select name="skop" defaultValue={pilih.skop} className={kelasInput}>
                  {[...new Set([pilih.skop, ...skop])].map((k) => <option key={k} value={k}>{k}</option>)}
                </select>
              </label>
              <button disabled={sibuk} className="min-h-11 self-end rounded-lg bg-navy-800 px-4 py-2 text-sm font-semibold text-white">Simpan pindaan</button>
            </form>
          </details>

          {/* ---------------- pilih peserta ---------------- */}
          <div className="rounded-xl border border-slate-200 p-3 sm:p-4">
            <h3 className="font-bold text-navy-800">Pilih peserta</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Taip nama atau kelas murid, kemudian tekan nama untuk menambah. No. MyKid diisi
              automatik daripada daftar ePBD. Hanya murid dalam senarai ini boleh diisi borangnya oleh ibu bapa.
            </p>
            <CariMurid aktivitiId={pilih.id} sudah={new Set(peserta.map((p) => p.murid_id))} sibuk={sibuk}
              tambah={(ids) => laksana(async () => {
                const r = await tambahPesertaPilih(pilih.id, ids);
                setNota(r.mesej);
                if (r.ok) setPeserta(await pesertaAktiviti(pilih.id));
              }, "Gagal menambah peserta.")} />

            <ol className="mt-3 max-h-80 divide-y divide-slate-100 overflow-auto rounded-lg border border-slate-100">
              {peserta.map((p, i) => (
                suntingPeserta === p.murid_id ? (
                <li key={p.murid_id} className="px-3 py-3 text-sm">
                  <BorangSuntingMurid nama={p.nama} noKp={p.no_kp} kelas={p.kelas} sibuk={sibuk} adaAkuan={sudahHantar(p)}
                    onSimpan={(fd) => simpanMurid(p.murid_id, fd)} onBatal={() => setSuntingPeserta(null)} />
                </li>
                ) : (
                <li key={p.murid_id} className="flex flex-wrap items-center gap-2 px-3 py-2 text-sm">
                  <span className="w-6 shrink-0 text-right text-xs text-slate-500">{i + 1}.</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-navy-800">{p.nama}</span>
                    <span className="block text-xs text-slate-500">{p.kelas} · {p.no_kp}</span>
                  </span>
                  {sudahHantar(p)
                    ? <span className="flex shrink-0 items-center"><span className="rounded-full bg-[#eef8f2] px-2 py-0.5 text-[11px] font-semibold text-[#167a4b]">Diterima</span>{(lewat.has(p.murid_id) || lewat.has(kunciKp(p.no_kp, p.nama))) && <ChipLewat />}</span>
                    : <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-500">Menunggu</span>}
                  <button disabled={sibuk} onClick={() => setMenuPeserta((m) => (m === p.murid_id ? null : p.murid_id))}
                    aria-label={`Pilihan untuk ${p.nama}`} aria-expanded={menuPeserta === p.murid_id}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xl leading-none text-slate-600 hover:bg-slate-100">⋯</button>
                  {menuPeserta === p.murid_id && (
                    <span className="flex basis-full justify-end gap-2 pt-1">
                      <button disabled={sibuk} onClick={() => { setMenuPeserta(null); setSuntingPeserta(p.murid_id); }} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-navy-800">✎ Sunting nama / MyKid / kelas</button>
                      <button disabled={sibuk} onClick={() => { setMenuPeserta(null); buangPeserta(p); }} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-[#8f2424]">Buang</button>
                    </span>
                  )}
                </li>
                )
              ))}
              {peserta.length === 0 && <li className="px-3 py-3 text-sm text-slate-500">Belum ada peserta.</li>}
            </ol>

            <details className="mt-3">
              <summary className="cursor-pointer text-xs font-semibold text-slate-600">Atau tampal senarai (nama + No. KP) secara pukal — termasuk murid baharu</summary>
              <p className="mt-2 text-xs text-slate-500">Satu murid sebaris: nama dan No. KP (cth. <i>AHMAD BIN ALI 160101101234</i>). Murid dalam daftar ePBD diisi automatik dengan nama &amp; kelas rasmi; yang tiada ditambah sebagai MURID BAHARU.</p>
              <textarea disabled={sibuk} value={teks} onChange={(e) => { setTeks(e.target.value); setSemak(null); }} rows={5}
                className="mt-2 w-full min-w-0 rounded-lg border border-slate-300 p-2 text-sm" aria-label="Senarai peserta" />
              <button disabled={sibuk || !teks.trim()} onClick={() => void importPeserta(false)} className="mt-2 rounded-lg border border-slate-300 px-3 py-2 text-sm">Semak senarai</button>
              {semak && (
                <div className="mt-3">
                  <ol className="max-h-60 list-decimal overflow-auto pl-6 text-sm">{semak.map((p) => (
                    <li key={p.murid_id} className="py-0.5">{p.nama} · {p.kelas} · {p.no_kp}
                      {p.baharu && <span className="ml-1 rounded-full bg-[#fdf3dc] px-2 py-0.5 text-[11px] font-semibold text-[#7a5a12]">Baharu — tiada dalam ePBD</span>}</li>
                  ))}</ol>
                  <button disabled={sibuk} onClick={() => void importPeserta(true)} className="mt-3 rounded-lg bg-navy-800 px-3 py-2 text-sm text-white">Sahkan peserta</button>
                </div>
              )}
            </details>
          </div>

          {/* ---------------- jawapan ---------------- */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold text-navy-800">Akuan diterima dan cetakan</h3>
              {jawapan.length > 0 && (
                <button onClick={() => { setCetak(null); setCetakSemua(true); }}
                  className="min-h-10 rounded-lg bg-navy-800 px-3 py-2 text-sm font-semibold text-white">
                  🖨 Cetak semua ({jawapan.length})
                </button>
              )}
            </div>
            <ul className="mt-2 divide-y divide-slate-100">
              {jawapan.map((j) => (
                <li key={j.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <span className="min-w-0 text-sm">
                    <b className="text-navy-800">{j.data.muridNama}</b> · {j.data.kelas}{akuanLewat(j.dicipta, pilih.tutup) && <ChipLewat />}
                    <small className={`block ${j.data.bersetuju ? "text-[#167a4b]" : "text-[#8f2424]"}`}>{j.data.bersetuju ? "Membenarkan" : "Tidak membenarkan"}</small>
                  </span>
                  <span className="flex gap-3">
                    {j.murid_id && <button disabled={sibuk} onClick={() => setSuntingJawapan(suntingJawapan === j.id ? null : j.id)} className="text-sm font-semibold text-navy-700 underline">Betulkan nama/kelas/MyKid</button>}
                    <button onClick={() => { setCetakSemua(false); setCetak(j); }} className="text-sm font-semibold text-navy-700 underline">Buka cetakan</button>
                    <button disabled={sibuk} onClick={() => padamJawapan(j)} className="text-sm text-[#8f2424] underline">Padam</button>
                  </span>
                  {suntingJawapan === j.id && j.murid_id && (
                    <div className="basis-full">
                      <BorangSuntingMurid nama={j.data.muridNama} noKp={j.data.muridKp} kelas={j.data.kelas} sibuk={sibuk} adaAkuan
                        onSimpan={(fd) => simpanMurid(j.murid_id!, fd)} onBatal={() => setSuntingJawapan(null)} />
                    </div>
                  )}
                </li>
              ))}
              {jawapan.length === 0 && <li className="py-3 text-sm text-slate-500">Belum ada akuan diterima.</li>}
            </ul>
          </div>
          {cetakSemua && jawapan.length > 0 && (
            <div>
              <p className="text-sm text-slate-600">Pratonton {jawapan.length} akuan — satu helaian A4 bagi setiap murid, ikut susunan diterima.</p>
              <CetakAkuan aktiviti={pilih} senarai={jawapan.map((j) => ({ data: j.data, tarikh: j.dicipta }))} />
            </div>
          )}
          {!cetakSemua && cetak && <CetakAkuan aktiviti={pilih} data={cetak.data} tarikh={cetak.dicipta} />}
        </section>
      )}
    </div>
  );
}

/** Carian murid di pelayan dengan tunda 250 ms; pilih berbilang, tambah sekali gus. */
function CariMurid({ aktivitiId, sudah, sibuk, tambah }: {
  aktivitiId: string; sudah: Set<string>; sibuk: boolean; tambah: (ids: string[]) => Promise<void>;
}) {
  const [q, setQ] = useState("");
  const [hasil, setHasil] = useState<Peserta[]>([]);
  const [dipilih, setDipilih] = useState<Map<string, Peserta>>(new Map());
  const [mencari, setMencari] = useState(false);
  const [ralat, setRalat] = useState("");
  const giliran = useRef(0);

  useEffect(() => {
    const t = q.trim();
    const no = ++giliran.current;
    if (t.length < 2) return;
    const tunda = setTimeout(() => {
      setMencari(true);
      void cariMuridAktiviti(aktivitiId, t).then((r) => {
        if (no !== giliran.current) return;
        setHasil(r.murid);
        setRalat(r.ok ? "" : r.mesej);
      }).finally(() => { if (no === giliran.current) setMencari(false); });
    }, 250);
    return () => clearTimeout(tunda);
  }, [q, aktivitiId]);

  function togol(p: Peserta) {
    setDipilih((m) => {
      const b = new Map(m);
      if (b.has(p.murid_id)) b.delete(p.murid_id); else b.set(p.murid_id, p);
      return b;
    });
  }

  const papar = q.trim().length >= 2 ? hasil : [];

  return (
    <div className="mt-3">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama murid, kelas atau No. MyKid…"
        aria-label="Cari murid" autoComplete="off" className="block w-full min-w-0 rounded-lg border border-slate-300 px-3 py-2.5 text-sm" />
      {ralat && <p className="mt-2 text-xs text-[#8f2424]">{ralat}</p>}
      {q.trim().length >= 2 && (
        <ul className="mt-1 max-h-72 overflow-auto rounded-lg border border-slate-200 bg-white shadow-sm">
          {mencari && papar.length === 0 && <li className="px-3 py-2 text-sm text-slate-500">Mencari…</li>}
          {!mencari && papar.length === 0 && <li className="px-3 py-2 text-sm text-slate-500">Tiada murid sepadan.</li>}
          {papar.map((p) => {
            const ada = sudah.has(p.murid_id);
            const ya = dipilih.has(p.murid_id);
            return (
              <li key={p.murid_id}>
                <button type="button" disabled={ada} onClick={() => togol(p)}
                  className={`flex w-full items-center gap-3 px-3 py-2 text-left text-sm ${ada ? "cursor-default opacity-50" : ya ? "bg-navy-50" : "hover:bg-slate-50"}`}>
                  <span aria-hidden="true" className={`grid h-5 w-5 shrink-0 place-items-center rounded border text-[11px] ${ya || ada ? "border-navy-700 bg-navy-700 text-white" : "border-slate-300"}`}>{ya || ada ? "✓" : ""}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-navy-800">{p.nama}</span>
                    <span className="block text-xs text-slate-500">{p.kelas} · {p.no_kp || "tiada No. MyKid"}{ada ? " · sudah dalam senarai" : ""}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {dipilih.size > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {[...dipilih.values()].map((p) => (
            <span key={p.murid_id} className="inline-flex max-w-full items-center gap-1 rounded-full bg-navy-50 px-2.5 py-1 text-xs text-navy-800">
              <span className="truncate">{p.nama}</span>
              <button type="button" onClick={() => togol(p)} aria-label={`Batal pilih ${p.nama}`} className="text-slate-500">✕</button>
            </span>
          ))}
          <button type="button" disabled={sibuk}
            onClick={() => void tambah([...dipilih.keys()]).then(() => { setDipilih(new Map()); setQ(""); setHasil([]); })}
            className="min-h-10 rounded-lg bg-navy-800 px-4 text-sm font-semibold text-white disabled:opacity-50">
            Tambah {dipilih.size} peserta
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Borang kecil betulkan nama / No. MyKid / kelas — dipakai di senarai
 * peserta DAN di senarai akuan diterima (aduan ejaan ibu bapa).
 */
function BorangSuntingMurid({ nama, noKp, kelas, sibuk, adaAkuan, onSimpan, onBatal }: {
  nama: string; noKp: string; kelas: string; sibuk: boolean; adaAkuan: boolean;
  onSimpan: (fd: FormData) => void; onBatal: () => void;
}) {
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSimpan(new FormData(e.currentTarget)); }} className="mt-2 grid gap-2 rounded-lg bg-slate-50 p-3 sm:grid-cols-[1fr_9rem_7rem]">
      <label className="min-w-0 text-xs font-semibold text-navy-800">Nama murid
        <input name="nama" defaultValue={nama} required minLength={2} maxLength={200} className={kelasInput} />
      </label>
      <label className="min-w-0 text-xs font-semibold text-navy-800">No. MyKid (tanpa -)
        <input name="no_kp" defaultValue={bertopeng(noKp) ? "" : noKp} required={!bertopeng(noKp)}
          placeholder={bertopeng(noKp) ? `Kekal ${noKp}` : undefined} inputMode="numeric" pattern="[0-9 \-]{12,14}" title="12 digit" className={kelasInput} />
      </label>
      <label className="min-w-0 text-xs font-semibold text-navy-800">Kelas
        <input name="kelas" defaultValue={kelas} required maxLength={100} className={kelasInput} />
      </label>
      <div className="flex gap-2 sm:col-span-3">
        <button disabled={sibuk} className="rounded-lg bg-navy-800 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">{sibuk ? "Menyimpan…" : "Simpan"}</button>
        <button type="button" disabled={sibuk} onClick={onBatal} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">Batal</button>
      </div>
      <p className="text-xs text-slate-500 sm:col-span-3">
        {adaAkuan
          ? "Akuan sudah diterima: hanya nama, kelas dan No. MyKid dalam akuan itu ditukar. Butiran penjaga, jawapan kesihatan dan tandatangan KEKAL — ibu bapa tidak perlu mengisi semula. Nilai lama direkodkan."
          : "Hanya senarai peserta aktiviti ini dibetulkan. Daftar murid ePBD tidak berubah."}
      </p>
    </form>
  );
}
