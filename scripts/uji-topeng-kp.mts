/**
 * Kontrak perlindungan No. KP (keputusan pemilik 18 Dis 2026).
 * Mengunci dua perkara: topeng tidak membocorkan digit lain, dan setiap
 * laluan yang menghantar No. KP kepada bukan-pentadbir masih melaluinya.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { bertopeng, kunciKp, topengKp } from "../src/lib/topeng-kp.ts";

const KP = ["160101", "10", "1234"].join("");
const t = topengKp(KP);
assert.equal(t.replace(/\D/g, ""), "1234", "hanya empat digit akhir boleh kelihatan");
assert.ok(bertopeng(t) && !bertopeng(KP) && !bertopeng(null) && !bertopeng(""));
assert.equal(topengKp(null), null);
assert.equal(kunciKp(KP, "A"), KP);
assert.notEqual(kunciKp(t, "A"), kunciKp(t, "B"), "empat digit akhir sama, murid berlainan");

const aktiviti = readFileSync("src/lib/borang-aktiviti.ts", "utf8");
const fungsi = (nama: string) => {
  const mula = aktiviti.indexOf(`export async function ${nama}(`);
  assert.ok(mula >= 0, `${nama} tiada`);
  const tamat = aktiviti.indexOf("\nexport async function ", mula + 1);
  return aktiviti.slice(mula, tamat < 0 ? undefined : tamat);
};
for (const nama of ["pesertaAktiviti", "jawapanAktiviti", "cariMuridAktiviti", "suntingPesertaAktiviti"]) {
  const badan = fungsi(nama);
  assert.ok(badan.includes("muridNampakKp()") && /topeng(Kp|Akuan)\(/.test(badan), `${nama} menghantar No. KP tanpa topeng`);
}
assert.ok(/topengKp\(m\.no_kp\)/.test(readFileSync("src/lib/rmt.ts", "utf8")), "roster RMT menghantar No. KP tanpa topeng");
console.log("Topeng No. KP: semua semakan lulus.");
