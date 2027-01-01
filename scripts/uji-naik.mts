/**
 * Ujian naik tahun — SESI PERCUBAAN tanpa pangkalan data.
 *
 * Pengguna meminta percubaan sebelum 1 Januari 2027. Ini percubaannya:
 * seluruh keputusan naik tahun dijalankan atas sekolah rekaan yang berbentuk
 * sama seperti SKTD — enam tahun, kelas bernama sifat, murid Tahun 6 yang
 * tamat — dan disemak baris demi baris.
 */
import { jalankanNaik, patahBalik, bacaRancangan, type Minta } from "../src/lib/jalankan-naik.ts";
import { pasanganGuruKelas, ialahSeksyenGuruKelas } from "../src/data/guru-kelas-buku.ts";
import { kesanJenis } from "../src/data/seksyen-pengurusan.ts";
import { semuaKelas } from "../src/data/kelas.ts";
import { palingHampir, samaOrang } from "../src/data/padan-nama.ts";
import { rancangNaik, gerakKelas, type Pendaftaran } from "../src/data/naik-tahun.ts";

let lulus = 0;
const gagal: string[] = [];
const uji = (n: string, syarat: boolean, nota = "") => {
  if (syarat) lulus++; else gagal.push(`${n}${nota ? ` — ${nota}` : ""}`);
};
const sama = (n: string, a: unknown, b: unknown) =>
  uji(n, JSON.stringify(a) === JSON.stringify(b), `dapat ${JSON.stringify(a)}, jangka ${JSON.stringify(b)}`);

/* Sekolah percubaan: 6 tahun × 2 kelas × 3 murid. */
const KELAS = ["DEDIKASI", "USAHA"];
const sekolah: Pendaftaran[] = [];
for (let tahun = 1; tahun <= 6; tahun++) {
  for (const kelas of KELAS) {
    for (let n = 1; n <= 3; n++) {
      sekolah.push({ murid_id: `m-${tahun}${kelas[0]}${n}`, tahun, kelas, aliran: "" });
    }
  }
}
uji("sekolah percubaan 36 murid", sekolah.length === 36);

const r = rancangNaik(sekolah, 2026, 2027);

sama("30 naik, 6 tamat", [r.naik.length, r.tamat.length], [30, 6]);
uji("tiada yang ditolak", r.ditolak.length === 0);
uji("Tahun 6 tidak dinaikkan", !r.naik.some((x) => x.dari === 6));
uji("tiada murid menjadi Tahun 7", !r.naik.some((x) => x.ke > 6));
sama("taburan selepas naik ialah Tahun 2–6, 6 orang setiap satu",
  r.taburan, [2, 3, 4, 5, 6].map((tahun) => ({ tahun, bil: 6 })));
uji("Tahun 1 kosong dan dikatakan",
  r.taburan.every((t) => t.tahun !== 1) &&
  r.amaran.some((a) => a.includes("Tahun 1 kekal kosong")));
uji("kelas kekal namanya", r.naik.every((x) => KELAS.includes(x.kelas)));
sama("10 pergerakan kelas (5 tahun × 2 kelas)", gerakKelas(r).length, 10);
uji("setiap pergerakan 3 murid", gerakKelas(r).every((g) => g.bil === 3));

/* Tekan dua kali: kali kedua mesti tidak melakukan apa-apa. */
const kedua = rancangNaik(sekolah, 2026, 2027, r.naik.map((x) => x.murid_id));
sama("larian kedua tidak menaikkan sesiapa", kedua.naik.length, 0);
uji("larian kedua mengatakan mereka dilangkau",
  kedua.sudahAda.length === 30 &&
  kedua.amaran.some((a) => a.includes("DILANGKAU")));
uji("Tahun 6 tetap dikira tamat pada larian kedua", kedua.tamat.length === 6);

/* Data rosak: setiap satu ditolak dengan sebab, bukan menggagalkan larian. */
const rosak = rancangNaik([
  { murid_id: "a", tahun: 3, kelas: "DEDIKASI", aliran: "" },
  { murid_id: "b", tahun: 3, kelas: "", aliran: "" },
  { murid_id: "c", tahun: 0, kelas: "DEDIKASI", aliran: "" },
  { murid_id: "d", tahun: 7, kelas: "DEDIKASI", aliran: "" },
  { murid_id: "a", tahun: 4, kelas: "USAHA", aliran: "" },
], 2026, 2027);
sama("hanya satu murid sah dinaikkan", rosak.naik.length, 1);
sama("empat baris ditolak", rosak.ditolak.length, 4);
uji("tiada kelas dilaporkan", rosak.ditolak.some((x) => x.sebab.includes("Tiada kelas")));
uji("tahun luar julat dilaporkan", rosak.ditolak.filter((x) => x.sebab.includes("bukan 1–6")).length === 2);
uji("pendua dilaporkan", rosak.ditolak.some((x) => x.sebab.includes("lebih sekali")));
uji("murid sah tetap diproses walaupun ada baris rosak",
  rosak.naik[0]?.murid_id === "a" && rosak.naik[0]?.ke === 4);

/* Sesi songsang dan sesi melangkau. */
uji("sesi songsang diberi amaran",
  rancangNaik(sekolah, 2027, 2026).amaran.some((a) => a.includes("mesti lebih lewat")));
uji("melangkau sesi diberi amaran",
  rancangNaik(sekolah, 2026, 2028).amaran.some((a) => a.includes("Melangkau")));
uji("melangkau sesi tetap naik SATU tahun sahaja",
  rancangNaik(sekolah, 2026, 2028).naik.every((x) => x.ke === x.dari + 1));

/* Sekolah kosong. */
const kosong = rancangNaik([], 2026, 2027);
uji("sekolah kosong tidak menghempas",
  kosong.naik.length === 0 && kosong.amaran.some((a) => a.includes("Tiada murid")));

/* ================= Larian penuh atas pangkalan data olok-olok =================
   Nama rekaan semuanya: repo ini awam. */
type B = Record<string, unknown>;
function olok(gagalPada = "") {
  const db: Record<string, B[]> = {
    pbd_sesi: [{ tahun_sesi: 2026, status: "aktif" }],
    pbd_guru: [], pbd_guru_kelas: [], pbd_murid: [], pbd_pendaftaran: [], pbd_rmt_murid: [],
  };
  const unik: Record<string, string[]> = {
    pbd_sesi: ["tahun_sesi"], pbd_pendaftaran: ["murid_id", "tahun_sesi"],
    pbd_guru_kelas: ["guru_id", "tahun_sesi", "tahun", "kelas", "subjek", "peranan"],
    pbd_rmt_murid: ["tahun_sesi", "murid_id"],
  };
  const log: string[] = [];
  let rosak = gagalPada;
  const minta: Minta = async (laluan, init) => {
    const [jadual, q = ""] = laluan.split("?");
    const par = [...new URLSearchParams(q)];
    const kena = (r: B) => par.every(([k, v]) => {
      if (["select", "order", "limit", "offset", "on_conflict"].includes(k)) return true;
      if (v.startsWith("eq.")) return String(r[k]) === v.slice(3);
      if (v.startsWith("in.(")) return v.slice(4, -1).split(",").includes(String(r[k]));
      throw new Error(`tapis tidak disokong: ${k}=${v}`);
    });
    const kaedah = init?.method ?? "GET";
    if (kaedah === "GET") {
      const g = (k: string, d: number) => Number(par.find((x) => x[0] === k)?.[1] ?? d);
      return structuredClone(db[jadual].filter(kena).slice(g("offset", 0), g("offset", 0) + g("limit", 1000)));
    }
    log.push(`${kaedah} ${jadual}`);
    if (rosak === jadual) { rosak = ""; throw new Error("talian putus"); }
    const badan = JSON.parse(String(init!.body));
    if (kaedah === "PATCH") { for (const r of db[jadual].filter(kena)) Object.assign(r, badan); return null; }
    if (kaedah !== "POST") throw new Error(`kaedah tidak dijangka: ${kaedah}`);
    for (const r of badan as B[]) {
      if (!db[jadual].some((x) => unik[jadual].every((k) => x[k] === r[k]))) db[jadual].push(r);
    }
    return null;
  };
  return { db, minta, log };
}
function sekolahPenuh(gagalPada = "") {
  const o = olok(gagalPada);
  semuaKelas().filter((k) => k !== "4 MAJU").forEach((label, i) => {
    const tahun = Number(label[0]), kelas = label.slice(2);
    o.db.pbd_guru.push({ id: `g${i}`, nama: `CONTOH${i} BINTI UJIAN${i} KPM-Guru`, dibenarkan: true });
    o.db.pbd_guru_kelas.push({ guru_id: `g${i}`, tahun_sesi: 2026, tahun, kelas, subjek: "", peranan: "guru_kelas" });
    for (let n = 0; n < 40; n++) {
      const id = `m${i}-${n}`;
      o.db.pbd_murid.push({ id, status: "aktif" });
      o.db.pbd_pendaftaran.push({ murid_id: id, tahun_sesi: 2026, tahun, kelas, aliran: "perdana", status: n === 39 ? "ulang" : "aktif" });
      if (n === 0) o.db.pbd_rmt_murid.push({ id: `r${i}`, murid_id: id, tahun_sesi: 2026, tahun, kelas, nama: "X", no_kp: null, aktif: true });
    }
  });
  o.db.pbd_murid.push({ id: "pp", status: "aktif" });
  o.db.pbd_pendaftaran.push({ murid_id: "pp", tahun_sesi: 2026, tahun: 0, kelas: "PPKI LILY", aliran: "ppki", status: "aktif" });
  o.db.pbd_guru_kelas.push({ guru_id: "g3", tahun_sesi: 2026, tahun: 0, kelas: "SEKOLAH", subjek: "", peranan: "guru_disiplin" });
  return o;
}
const BUKU = [
  { kelas: "1 NILAM", guru: "CONTOH50 BINTI UJIAN50" },
  { kelas: "4 MAJU", guru: "CONTOH51 BINTI UJIAN51" },
  { kelas: "2 NILAM", guru: "CONTOH52 BINTI UJIAN52" },
  { kelas: "3 NILAM", guru: "TIADA BINTI DALAM PORTAL" },
];
const sesi = (o: ReturnType<typeof olok>, t: number) => o.db.pbd_sesi.find((s) => s.tahun_sesi === t)?.status;
const daftar = (o: ReturnType<typeof olok>, t: number) => o.db.pbd_pendaftaran.filter((p) => p.tahun_sesi === t);
{
  const o = sekolahPenuh();
  const asal = structuredClone(o.db);
  await bacaRancangan(o.minta, BUKU, 2026, 2027);
  sama("larian kering tidak menulis", o.log, []);
  const r = await jalankanNaik(o.minta, BUKU, 2026, 2027);
  sama("48 kelas × 40 murid + 1 PPKI naik", daftar(o, 2027).length, 48 * 40 + 1);
  const bil = (t: number, k: string) => daftar(o, 2027).filter((p) => p.tahun === t && p.kelas === k).length;
  sama("nama kelas kekal, 4 MAJU terisi, Tahun 1 kosong", [bil(2, "NILAM"), bil(4, "MAJU"), bil(1, "NILAM")], [40, 40, 0]);
  sama("tiada kelas tak dikenali", r.kelasTakDikenali, []);
  uji("PPKI ikut ke 2027", daftar(o, 2027).some((p) => p.murid_id === "pp" && p.kelas === "PPKI LILY"));
  const guru = (t: number, k: string) => o.db.pbd_guru_kelas
    .filter((g) => g.tahun_sesi === 2027 && g.peranan === "guru_kelas" && g.tahun === t && g.kelas === k).map((g) => g.guru_id);
  const lama = (t: number, k: string) => asal.pbd_guru_kelas
    .find((g) => g.peranan === "guru_kelas" && g.tahun === t && g.kelas === k)!.guru_id;
  sama("buku mengatasi anjakan", [guru(1, "NILAM"), guru(4, "MAJU"), guru(2, "NILAM")], [["g50"], ["g51"], ["g52"]]);
  sama("kelas tiada dalam buku: guru naik bersama kelas", guru(5, "AMANAH"), [lama(4, "AMANAH")]);
  sama("nama tak sepadan: kosong dan dilaporkan", [guru(3, "NILAM"), r.perluSemak.map((p) => p.kelas)], [[], ["3 NILAM"]]);
  uji("guru disiplin dibawa", o.db.pbd_guru_kelas.some((g) => g.tahun_sesi === 2027 && g.peranan === "guru_disiplin"));
  sama("RMT dibawa kecuali Tahun 6", o.db.pbd_rmt_murid.filter((x) => x.tahun_sesi === 2027).length, 48);
  sama("sesi bertukar", [sesi(o, 2026), sesi(o, 2027)], ["tutup", "aktif"]);
  sama("Tahun 6 tamat", o.db.pbd_murid.filter((m) => m.status === "tamat").length, 360);
  for (const j of ["pbd_pendaftaran", "pbd_guru_kelas", "pbd_rmt_murid"]) {
    sama(`${j} 2026 tidak berubah`, o.db[j].filter((x) => x.tahun_sesi === 2026), asal[j]);
  }
  uji("tiada DELETE, tiada jadual eRPH", o.log.every((l) => !/DELETE|erph/.test(l)));

  const saiz = JSON.stringify(Object.values(o.db).map((x) => x.length));
  await patahBalik(o.minta, 2026, 2027);
  sama("patah balik: 2026 aktif, tiada tamat, tiada baris hilang",
    [sesi(o, 2026), sesi(o, 2027), o.db.pbd_murid.filter((m) => m.status === "tamat").length, JSON.stringify(Object.values(o.db).map((x) => x.length))],
    ["aktif", "tutup", 0, saiz]);
  daftar(o, 2027)[0].status = "pindah_keluar";
  await jalankanNaik(o.minta, BUKU, 2026, 2027);
  sama("naik semula: tiada pendua", JSON.stringify(Object.values(o.db).map((x) => x.length)), saiz);
  sama("murid pindah keluar tidak dihidupkan", daftar(o, 2027)[0].status, "pindah_keluar");
}
for (const jadual of ["pbd_pendaftaran", "pbd_guru_kelas", "pbd_rmt_murid", "pbd_murid"]) {
  const o = sekolahPenuh(jadual);
  let ralat = "";
  await jalankanNaik(o.minta, BUKU, 2026, 2027).catch((e: Error) => { ralat = e.message; });
  sama(`putus di ${jadual}: 2026 masih aktif`, [ralat, sesi(o, 2026), sesi(o, 2027)], ["talian putus", "aktif", "tutup"]);
  await jalankanNaik(o.minta, BUKU, 2026, 2027);
  sama(`putus di ${jadual}: tekan semula melengkapkan`, [sesi(o, 2027), daftar(o, 2027).length], ["aktif", 48 * 40 + 1]);
}
{
  const o = olok();
  let ralat = "";
  await jalankanNaik(o.minta, BUKU, 2026, 2027).catch((e: Error) => { ralat = e.message; });
  uji("sekolah tanpa murid: berhenti tanpa menulis", ralat.includes("Tiada murid") && o.log.length === 0);
}

/* Buku 2027: tajuk berbeza, "BIL." bertitik, dan tajuk TAHUN 2 yang terbuang. */
const kepala = ["BIL.", "KELAS", "GURU KELAS", "GURU PEMBANTU / PPM"];
sama("buku 2027: tahun yang hilang dikenal semula", pasanganGuruKelas([
  ["", "", "TAHUN 1", ""], kepala,
  ["1.", "DEDIKASI", "AMINAH BINTI CONTOH", "PEMBANTU BIN SATU"], ["11.", "SUNFLOWER", "BUNGA BINTI CONTOH", ""],
  ["", "", "PENYELARAS : SESIAPA", ""],
  ["1.", "DEDIKASI", "FATIMAH BINTI CONTOH", "PEMBANTU BIN DUA"], ["4..", "AMANAH", "ZAINAB BINTI CONTOH", ""],
  ["", "", "TAHUN 3", ""], kepala, ["1.", "DEDIKASI", "HALIM BIN CONTOH", ""],
]).map((p) => `${p.kelas}=${p.guru.split(" ")[0]}`),
["1 DEDIKASI=AMINAH", "PPKI SUNFLOWER=BUNGA", "2 DEDIKASI=FATIMAH", "2 AMANAH=ZAINAB", "3 DEDIKASI=HALIM"]);
sama("tajuk 2027 dikenali", kesanJenis("SENARAI NAMA GURU KELAS 2027")?.kod, "gurukelas");
uji("seksyen tersimpan lama ditemui melalui tajuk", ialahSeksyenGuruKelas({ kod: "guru", tajuk: "SENARAI NAMA GURU KELAS 2027" }));

/* Padanan nama: ruang dan gelaran haji bukan perbezaan; "BINTI MOHD" bukan persamaan. */
uji("ruang dalam nama", samaOrang("MOHAMMAD CONTOHUDDIN BIN ADAM", "MOHAMMAD CONTOH UDDIN BIN ADAM KPM-Guru"));
uji("gelaran HJ", samaOrang("NOOR CONTOH BINTI MOHD UJIAN", "NOOR CONTOH BT HJ MOHD UJIAN KPM-Guru"));
uji("orang berbeza kekal berbeza", !samaOrang("NOR CONTOH BINTI ALI", "NOR CONTOH BINTI UJIAN"));
sama("nama biasa bukan cadangan", palingHampir("NURIN SATU BINTI MOHD RIZAL", ["MUHAMMAD DUA BIN MUHAMMAD"]), null);
sama("salah satu huruf masih dicadangkan", palingHampir("MUHAMMAD AISY CONTOHI BIN UJIAN", ["MUHAMMAD ASY CONTOHI BIN UJIAN"]), "MUHAMMAD ASY CONTOHI BIN UJIAN");

console.log(`\n${lulus} lulus, ${gagal.length} gagal`);
for (const g of gagal) console.log(`  ✗ ${g}`);
process.exit(gagal.length === 0 ? 0 : 1);
