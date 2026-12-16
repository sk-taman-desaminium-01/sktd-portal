import type { MetadataRoute } from "next";
import { AWALAN, aset } from "@/lib/laluan";

/**
 * Manifest app portal — Portal boleh dipasang ke telefon & desktop guru.
 *
 * ALAMAT BERVERSI (`app-N.webmanifest`), BUKAN `manifest.webmanifest`:
 * Worker sktd.edu.my (sktd-web/worker) menyimpan fail manifest SEHARI di tepi
 * Cloudflare dan dalam pelayar. Pembetulan manifest di alamat yang sama tidak
 * sampai kepada guru sehingga cache tamat (16 Dis 2026: app desktop terus
 * dibuka sebagai pop-up kerana manifest lama). Setiap kali kandungan di bawah
 * diubah, NAIKKAN nombor folder ini DAN `MANIFEST` dalam app/layout.tsx.
 * `id` kekal supaya app yang sudah dipasang dikemas kini, bukan digandakan.
 */
function manifest(): MetadataRoute.Manifest {
  return {
    name: "Portal Kakitangan SKTD",
    short_name: "Portal SKTD",
    description: "Portal kakitangan SK Taman Desaminium",
    // Tanpa `id`, menukar start_url kemudian dianggap app BERBEZA dan
    // pengguna mendapat ikon kedua di skrin utama.
    id: `${AWALAN}/`,
    // TANPA "/" di hujung: Next mengalihkan `/portal/` → `/portal` (308). Dengan
    // scope `/portal/`, halaman `/portal` jatuh LUAR skop dan app yang dipasang
    // dibuka sebagai tetingkap pop-up pelayar (aduan pemilik 16 Dis 2026).
    start_url: AWALAN,
    scope: AWALAN,
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    categories: ["education", "productivity"],
    shortcuts: [
      { name: "eRPM Panitia", short_name: "eRPM", url: `${AWALAN}/erpm` },
      { name: "Urus Laman", short_name: "Urus", url: `${AWALAN}/admin` },
    ],
    /* TIADA KUNCI ORIENTASI.
       `orientation: "portrait"` pernah ditetapkan di sini. Ia memaksa app
       kekal menegak walaupun peranti diputar — dan itu menyakitkan tepat di
       tempat landskap paling membantu: grid jadual waktu, dan laman KPM
       berreka-bentuk desktop yang dibuka dari hab. Guru memutar telefon,
       tiada apa berlaku, dan kandungan kekal terpotong.
       "any" mengembalikan keputusan itu kepada pengguna. */
    orientation: "any",
    background_color: "#0b2545",
    theme_color: "#0b2545",
    lang: "ms",
    icons: [
      { src: aset("/ikon-192.png"), sizes: "192x192", type: "image/png" },
      { src: aset("/ikon-512.png"), sizes: "512x512", type: "image/png" },
      { src: aset("/ikon-maskable-512.png"), sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

export const dynamic = "force-static";

export function GET() {
  return new Response(JSON.stringify(manifest()), {
    headers: { "Content-Type": "application/manifest+json; charset=utf-8" },
  });
}
