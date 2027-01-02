// Tarik eRPH SKTD (repo persendirian sk-taman-desaminium-01/erph-sktd) ke dalam portal sebelum `next build`.
// Sumber: folder tempatan ../erph-sktd, atau tarball GitHub dengan env ERPH_REPO_TOKEN.
// Hasil (di-gitignore, TIDAK masuk repo awam ini): src/app/erph, src/lib/erph, erph-statik/.
// Gagal → amaran sahaja; portal tetap build tanpa eRPH (laluan /erph tiada sehingga build seterusnya berjaya menarik).
import { cpSync, existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";

const akar = resolve(import.meta.dirname, "..");
const SASARAN = [join(akar, "src/app/erph"), join(akar, "src/lib/erph"), join(akar, "erph-statik")];

async function sumber() {
  const tempatan = resolve(akar, "..", "erph-sktd");
  if (existsSync(join(tempatan, "portal/src"))) return tempatan;
  const token = process.env.ERPH_REPO_TOKEN;
  if (!token) return null;
  const res = await fetch("https://api.github.com/repos/sk-taman-desaminium-01/erph-sktd/tarball/main", {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "User-Agent": "sktd-portal-build" },
  });
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  const tmp = mkdtempSync(join(tmpdir(), "erph-"));
  writeFileSync(join(tmp, "repo.tgz"), Buffer.from(await res.arrayBuffer()));
  execFileSync("tar", ["-xzf", "repo.tgz"], { cwd: tmp });
  const dir = readdirSync(tmp).find((f) => f !== "repo.tgz");
  return join(tmp, dir);
}

try {
  const src = await sumber();
  if (!src) {
    console.warn("[tarik-erph] Tiada ../erph-sktd dan tiada ERPH_REPO_TOKEN — build tanpa eRPH.");
  } else {
    for (const s of SASARAN) rmSync(s, { recursive: true, force: true });
    cpSync(join(src, "portal/src/app/erph"), SASARAN[0], { recursive: true });
    cpSync(join(src, "portal/src/lib/erph"), SASARAN[1], { recursive: true });
    cpSync(join(src, "statik"), SASARAN[2], { recursive: true });
    cpSync(join(src, "web/shim.js"), join(SASARAN[2], "shim.js"));
    // pdf.js (pakej unpdf portal, tanpa worker) untuk Import jadual PDF — dimuat hanya bila guru memilih PDF.
    const pdfjs = join(akar, "node_modules/unpdf/dist/pdfjs.mjs");
    if (existsSync(pdfjs)) cpSync(pdfjs, join(SASARAN[2], "pustaka/pdfjs.mjs"));
    // Tesseract.js: PDF jadual tanpa huruf ("Microsoft Print to PDF") dibaca sebagai gambar dalam pelayar guru.
    const ocr = join(akar, "node_modules/tesseract.js/dist/tesseract.esm.min.js");
    if (existsSync(ocr)) cpSync(ocr, join(SASARAN[2], "pustaka/tesseract.mjs"));
    console.log(`[tarik-erph] eRPH SKTD disalin dari ${src.includes("erph-sktd") && !src.startsWith(tmpdir()) ? src : "GitHub"}.`);
  }
} catch (e) {
  console.warn(`[tarik-erph] Gagal menarik eRPH (${e.message}) — build tanpa eRPH.`);
}
