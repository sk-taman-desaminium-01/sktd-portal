# Memori kesinambungan SKTD

Kemas kini terakhir: **11 Oktober 2026** (audit Claude selepas sesi Codex/Copilot/Gemini). Fail ini ialah rekod bersama untuk
Claude dan Codex. Baca sebelum mengubah portal atau laman awam supaya keputusan
yang sudah dimuktamadkan tidak diperkenalkan semula sebagai pepijat.

## Kedudukan produksi

- Portal: `/Users/syaifulizhan/Projects/sktd/sktd-portal`, GitHub `main`, Vercel.
  Commit fungsi terkini: `7f612ef`.
- Laman awam: `/Users/syaifulizhan/Projects/sktd/sktd-web`, GitHub `main`,
  Cloudflare Worker. Commit fungsi terkini: `0166ac0`.
- `sktd.edu.my`, `/tentang`, tiga laluan Borang Sekolah awam dan API jumlah
  murid memberi HTTP 200 pada audit akhir.
- Audit akhir: TypeScript lulus dan **710 semakan kontrak lulus, 0 gagal**.

## Keputusan yang tidak boleh diregresikan

- Laman utama `sktd.edu.my` menggunakan Cloudflare. Vercel hanya untuk portal.
- Admin, pentadbir dan admin mutlak mempunyai kuasa operasi penuh. Hanya admin
  mutlak boleh mengubah akaun berperanan admin.
- Guru/pengguna biasa hanya melihat hantaran Borang Sekolah dan Disiplin yang
  mereka sendiri buat. Guru Disiplin melihat semua disiplin. Pada kad Guru
  Kelas, guru kelas mendapat paparan baca sahaja bagi Kebenaran Gambar dan
  disiplin murid kelasnya. Pentadbir melihat semua kelas.
- Perkara yang membawa label kelas mesti memberitahu guru kelas kelas itu.
  Pentadbir, admin dan admin mutlak menerima semua kejadian sistem.
- Kad ujian notifikasi sudah dibuang; status aktif ringkas dikekalkan.
- Semua konsep hantaran yang sesuai mempunyai sunting/padam dengan semakan
  kuasa di pelayan, bukan sekadar menyembunyikan butang.

## Modul yang siap

- **ePBD:** import satu fail dan ZIP pukal, OCR dalam pelayar/PWA, putaran
  0/90/180/270 darjah, fail PDF/gambar/Office/CSV/TXT, kad kelas akordion,
  pemilih kelas/subjek boleh cari dan perlindungan import serentak.
- **ePBD-Guru:** admin/pentadbir/admin mutlak boleh membuka semua kelas dan
  subjek walaupun bukan guru kelas. Guru biasa kekal mengikut tugasan.
- **Slip PBD:** jadual hanya Mata Pelajaran, TP dan Sumatif; tafsiran TP di
  bawah; tiada tandatangan guru kelas atau ibu bapa.
- **UASA:** Tahun 6 sahaja, suis per sesi, gred A/B/C dan slip berasingan yang
  hanya mengandungi TP + UASA. Slip hanya muncul selepas suis aktif dan ada
  gred. Migrasi: `supabase/migrations/20260920_uasa_berasingan.sql`.
- **Guru Kelas:** tambah murid, apung, masukkan semula dan pindah keluar.
  Sumber pusat `pbd_murid`/`pbd_pendaftaran` mengemas kini ePBD, disiplin,
  borang, RMT dan statistik awam.
- **RMT, Kawalan Kelas, Disiplin & Sahsiah:** berfungsi, responsif dan
  mempunyai pengurusan kuasa, sunting/padam serta paparan kelas yang padat.
- **Borang Sekolah:** hanya Kebenaran Gambar dan Surat Akuan Penyertaan
  Aktiviti dipapar kepada orang awam. Aktiviti awam hanya yang aktif; orang
  awam tidak boleh mencipta aktiviti. Surat rasmi satu halaman dan ruang
  tandatangan Guru Besar/wakil dibiarkan kosong.
- **Cetakan:** halaman pratonton mempunyai Kembali. iPhone, Android dan PWA
  menjana fail PDF sebenar menggunakan `jspdf` + `html2canvas-pro`, kemudian
  kongsi/simpan dengan pautan sandaran. Desktop menggunakan dialog cetak.
- **Tempahan bilik:** grid Isnin–Jumaat, pagi/petang, slot biru; selepas klik,
  bilik kosong hijau dan ditempah merah. Boleh pilih banyak bilik/waktu.
  Tempahan biasa siapa dahulu mendapat slot; cuti/hujung minggu menunggu
  kelulusan pentadbir dan disemak semula ketika diluluskan.
- **Carta organisasi:** rekod GAB/GAG dan kakitangan boleh disunting/dipadam;
  pembetulan manual kekal apabila Buku Pengurusan baharu dimuat naik.
- **Buku Pengurusan/Jadual/Takwim:** penghurai berdasarkan tajuk/koordinat,
  bukan nombor muka; pembetulan tersimpan digunakan semula. PPKI disokong.
- **Laman awam:** kad pembinaan dibuang. Jumlah murid laman utama dan Tentang
  menggunakan API agregat yang sama tanpa polling 30 saat; cache pelayar lima
  minit dan edge sepuluh minit.
- **Notifikasi:** loceng + Web Push sebenar, penerima disasarkan mengikut guru
  kelas, guru disiplin, RMT, pengurus pasukan, Unit ICT dan kerani; admin penuh
  menerima semuanya.

## Pepijat utama yang telah ditutup

- RPC `import_murid_kelas` tiada: import kini menggunakan operasi jadual
  idempoten (`c3d2081`).
- ZIP ePBD membaca `.ocr.txt` sebagai fail tidak disokong: teks OCR dihantar
  terus kepada penghurai yang sama dengan import solo (`8b732ac`).
- Kebenaran Gambar menjadi 22 halaman: kandungan cetak diasingkan daripada
  portal dan pratonton React dibina (`3cb0a86`, `648e189`).
- `window.print()` senyap dalam PWA/telefon: PDF sebenar dijana (`f4c821a`).
- Push hanya tersimpan pada loceng dan tidak sampai ke peranti: penghantaran
  Web Push serta pembersihan langganan mati ditambah (`7612c84`).
- Disiplin gagal akibat skema/kuasa lama: kontrak skema, pemilikan dan kuasa
  admin disatukan (`5c6cafc`, `6273dec`, `7f612ef`).
- Statistik murid Tentang dan halaman utama tidak sama serta polling kerap:
  kedua-duanya disatukan kepada API bercache (`0e35088`, `0166ac0`).
- UASA bercampur dalam slip biasa: dipisahkan sepenuhnya (`c9d8e9e`).
- Ujian Borang Sekolah lama masih menuntut `window.print()` mudah alih; kontrak
  dikemas kini supaya mengunci PDF sebenar pada audit akhir.

## Had yang masih perlu dipantau

- Aliran PDF mudah alih lulus kontrak kod, TypeScript dan build Vercel, tetapi
  penerimaan akhir pada setiap versi iOS/Android tetap perlu dibuat pada
  peranti sebenar kerana helaian kongsi dikawal sistem operasi.
- Web Push memerlukan pengguna memberi izin dan PWA/pelayar mengekalkan
  langganan. Langganan 404/410 dibuang automatik.
- OCR ZIP besar menggunakan CPU/RAM peranti. Worker OCR digunakan semula dan
  fail diproses berurutan untuk mengurangkan penggunaan; jangan pindahkan fail
  murid mentah ke storan pelayan tanpa keperluan.
- Tandatangan: lihat "Tandatangan padat (8 Okt 2026)" di bawah — nota lama
  "350 KB setiap borang" tidak lagi benar.
- Wrangler kadang-kadang memberi amaran semasa cuba melampirkan semula domain
  `sktd.edu.my`, tetapi aset/Worker berjaya dimuat naik dan domain hidup memberi
  HTTP 200. Betulkan `zone_id` Wrangler jika konfigurasi domain perlu diubah.

## Cara bekerja yang diminta pengguna

- Teruskan kerja tanpa soalan rutin; uji sendiri, commit, push dan deploy.
- Jika SQL baharu diperlukan, kumpulkan semuanya sekali di hujung laporan
  untuk pengguna jalankan secara manual.
- Utamakan telefon/PWA serta laptop, medan tidak boleh melimpah keluar kad.
- Kepala surat dan borang mesti meniru dokumen sekolah, A4 dengan orientasi
  yang betul. Jangan tambah teks teknikal ke UI pengguna.
- Simpan laporan ringkas dan kemas kini fail ini selepas perubahan besar.


## Audit 22 Sep 2026 (Claude) — keputusan yang JANGAN diregresikan

- **Cetakan borang meniru PDF asal sebijik** (`rujukan-borang/`):
  `CetakAkuan` = Surat Akuan Waris + Perakuan Kesihatan, A4 landskap satu
  helaian (Jata kiri, lencana kanan; logo MSS Selangor DIBUANG atas arahan
  pengguna 22 Sep — kepala kanan Jata + KPM/JPN Selangor sahaja; ayat & ejaan asal termasuk "mengidap",
  "Insuran", "Hemophillia"; ADA/TIDAK ADA dan membenarkan/tidak dicoret).
  `CetakMedia` = lampiran SS KPM 9/2024 dua muka bernombor 4 & 5, garis
  isian berasingan. `CetakSurat` = format surat 09.09.2026: tarikh
  `dd.mm.yyyy`, "Dengan hormatnya…" + perenggan bernombor, "Sekian.",
  nama GB tidak tebal. Kepala surat: `kepalaSurat()` (alamat 3 baris,
  011-3181 6558, BBA8284@moe.edu.my).
- **Borang Aktiviti:** jurulatih/pengurus memilih peserta melalui carian
  murid di pelayan (`cariMuridAktiviti`, nama/kelas/MyKid) — MyKid diisi
  automatik. Ibu bapa hanya menaip nama + MyKid; kelas diambil daripada
  senarai peserta. Murid yang tidak dipilih ditolak. Padanan nama longgar
  (`namaSepadan`: BT/BINTI, A/L). Tandatangan penjaga wajib, dicetak pada
  kedua-dua muka. Had cubaan dikunci **IP + MyKid** (CGNAT telco).
- **Senarai panjang = `PilihCari`** (carian berbilang perkataan, anak
  panah + Enter): guru kelas (57×130), tugasan lain, kelas di Borang,
  Kebenaran Gambar, Disiplin (nama murid juga — `<datalist>` tidak
  berfungsi di iPhone), Kawalan Kelas, RMT, Jadual, bilik subjek.
  Borang awam: kelas bermula KOSONG dan wajib dipilih.
- **Notifikasi:** push TTL 24 jam + `urgency: high` (TTL 300 dahulu
  membuang push bila telefon tidur). Halaman Notifikasi mengikat semula
  langganan peranti kepada akaun yang sedang log masuk setiap kali dibuka
  (dua akaun satu pelayar). iPhone dalam Safari biasa mendapat arahan
  "Tambah ke Skrin Utama" (push iOS hanya untuk app dipasang). Kunci VAPID
  bertukar → langganan lama dibuang & dilanggan semula. Butang "Matikan".
- **ZIP ePBD:** PDF imbasan dikesan DI PELAYAR (`pdfTanpaTeks`) dan terus
  ke OCR — tiada muat naik 30 MB ke pelayan. Wake Lock menahan skrin
  hidup; arah fail sebelumnya dicuba dahulu. Diuji pada ZIP sebenar:
  Tahap 1 30 fail/1,166 murid, Tahap 2 27 fail, 0 ditolak, ±8–10 s/fail
  (desktop). `betulkanNamaOcr`: "ZZ…"→"IZZ…", "BINT"→"BINTI".
- **Isi Surat Rasmi (keputusan pengguna 22 Sep 2026):** format gaya WhatsApp
  `*tebal*` `_italik_` `~coret~` (butang B/I/S di `EditorIsiSurat`, mesra
  telefon). **Nombor perenggan DITAIP guru** — sistem tidak menomborkan;
  baris bernombor diberi inden tergantung, baris di bawahnya sejajar teks,
  baris "Label : nilai" berturutan dijajar titik bertindihnya. "Dengan
  hormatnya perkara di atas adalah dirujuk." dicetak oleh templat. Surat
  lama (sebelum 22 Sep, tanpa `formatIsi: 2`) kekal bernombor automatik
  bermula 2. Logik: `src/data/isi-surat.ts`, paparan: `src/components/IsiSurat.tsx`.
- **Tandatangan (22 Sep 2026):** foto telefon diproses di pelayar dengan
  ambang SETEMPAT (latar kertas per blok) — ambang tetap RGB>235 lama gagal
  pada kertas kelabu/cahaya tidak sekata dan menghasilkan PNG 1–3 MB yang
  ditolak. Output: dakwat biru tua lut sinar ≤ 600×200 px (±10–20 KB).
  Butang muat naik = kotak besar berbingkai `[ Tekan di sini … ]`, bukan
  "Choose File" pelayar. Kod: `src/data/tandatangan-imej.ts`.
- **Carian pepijat 22 Sep (lewat malam):** tarikh "hari ini" WAJIB
  `hariIniMY()` (`src/data/tarikh-my.ts`) — UTC memberi semalam sebelum
  8 pagi. Naik tahun membawa status `ulang`; setiap bacaan berhalaman
  mesti ada `order=`; patah balik membaca sesi sasaran berhalaman.
  Server Action yang memasukkan nombor/tarikh/ID ke URL PostgREST guna
  `sahInt/sahTarikh/sahUuid` (`src/lib/sah.ts`). Jumlah murid awam:
  `count=exact`, dicache Worker 5 minit, dibakar ke HTML semasa binaan
  `sktd-web` (`src/lib/jumlah-murid.ts`). Borang aktiviti ada
  `tarikh_tamat` (migrasi `20260922_aktiviti_tarikh_tamat.sql`), paparan
  `julatTarikh()`.
- **Pautan luar dalam app (22 Sep):** bila portal/laman dipasang sebagai
  app di laptop, pautan `target="_blank"` (portal KPM, eRPM) dibuka dalam
  tetingkap app yang sama — `src/components/PautanDalamApp.tsx` (kedua-dua
  repo). Pelayar biasa tidak berubah. Safari macOS mungkin tetap membuka
  pelayar (had sistem, bukan pepijat).

## Arahan untuk SEMUA AI (22 Sep 2026)

Pengguna menggunakan Claude Code, Codex, GitHub Copilot dan Gemini Code
secara bergilir. Fail ini ialah SATU sumber memori bersama. Setiap repo
(`sktd`, `sktd-portal`, `sktd-web`) ada:
`CLAUDE.md` (Claude) · `AGENTS.md` (Codex) · `.github/copilot-instructions.md`
(Copilot) · `GEMINI.md` (Gemini). Bila keputusan baharu dibuat, kemas kini
FAIL INI dahulu, kemudian peraturan ringkas dalam fail arahan jika ia
peraturan keras.

## Tindakan tertunggak (pengguna)

- Clerk → Configure → Sessions → Customize session token: tambah
  `{"emel": "{{user.primary_email_address}}", "nama": "{{user.full_name}}"}`
  (belum disahkan dibuat).
- Uji pada telefon sebenar: tandatangan dari foto, jadual waktu > 4 MB dari
  telefon (laluan storan terus), PDF cetakan, push iPhone (app dipasang).
- Web Push perlu `NEXT_PUBLIC_VAPID_PUBLIC_KEY` + `VAPID_PRIVATE_KEY` di Vercel.
- **Tandatangan LUT SINAR (23 Sep):** kanvas Lukis tidak lagi diisi putih
  (latar putih yang dilihat datang dari CSS). Cetakan guna
  `mix-blend-mode: multiply` supaya tandatangan LAMA yang tersimpan
  berlatar putih tidak menutup garisan borang.
- **Notifikasi akses (23 Sep):** mesej "Akses portal diluluskan" ialah
  `peribadi: true` — pentadbir TIDAK lagi menerimanya. Sebaliknya, log
  masuk pertama pengguna baharu menghantar "Pengguna baharu menunggu
  kelulusan — NAMA (emel)" kepada pentadbir, berpaut ke `/admin/akses`.
  Halaman Notifikasi: tab Semua/Belum dibaca, penapis jenis, ikon bulat,
  titik merah belum dibaca, rangka semasa memuat.

## Audit forensik 24 Sep 2026 (Claude) — pembaikan yang JANGAN diregresikan

- `src/app/error.tsx` + `global-error.tsx` + `not-found.tsx`: sebelum ini hanya
  `/admin` ada sempadan ralat; kegagalan di laluan lain memberi skrin
  "Application error" kosong.
- `loading.tsx` untuk 25 laluan tambahan (`RangkaMuat`), peraturan keras #32.
- 25 pengendali klien dibungkus try/catch/finally + 4 kemas kini optimistik
  (Pindaan, Notifikasi, Disiplin) kini BERPATAH BALIK bila pelayan gagal.
  Sebelum ini butang kekal "Menyimpan…" selama-lamanya tanpa mesej.
- Kontras WCAG: `text-slate-400` (2.56:1, 100 tempat) dan `text-slate-300`
  → `text-slate-500` (4.76:1); tajuk kecil `text-emas` pada latar cerah
  (2.4:1) → `text-emas-gelap` #8a6a1f (5.05:1); bar bawah `text-white/45`
  (3.76:1) → `white/70` (6.83:1).
- `pecahFormat` kini BERULANG, bukan rekursif (tindanan pelayar telefon).
- `julatTarikh` tidak lagi menghempas bila nilai bukan teks.
- Keadaan KOSONG ditambah: Disiplin, Kawalan Kelas, Pindaan Buku Pengurusan.

## Supabase: geran Data API (30 Okt 2026)

Supabase berhenti memberi akses Data API secara automatik kepada jadual
BAHARU dalam `public`. Jadual sedia ada tidak terjejas — tiada apa yang
rosak pada 30 Okt. Tetapi setiap migrasi baharu MESTI menyertakan
`grant ... to service_role` (dan `grant select ... to anon` hanya untuk
jadual `web_*` awam), jika tidak modul baharu akan gagal dengan
"permission denied" walaupun SQL berjaya dijalankan. Jaring keselamatan
untuk pembinaan semula projek: `sktd/supabase/geran-data-api.sql` —
**sudah dijalankan pada pangkalan data pengeluaran, 24 Sep 2026, tanpa ralat**
(versi 2; versi 1 gagal 42P01 kerana cuba menggeran objek milik sambungan).
- **Pengumuman laman awam (24 Sep 2026)** — menggantikan keputusan lama
  "marquee hanya untuk aktiviti": pengumuman `segera` dan `utama` ialah kad
  STATIK berwarna (merah / emas) dengan poster penuh `object-contain`;
  pengumuman `biasa` bergerak dalam jalur berposter. Bahagian ini dinaikkan
  ke ATAS statistik pada laman utama. Kelajuan: Worker `/api/pos` dicache
  1 saat di tepi, jadi pos baharu kelihatan bawah 1 saat tanpa menunggu
  binaan semula; pos yang halamannya belum dibina tidak dipautkan (elak 404).
- **Aktiviti = konsep sama dengan pengumuman (24 Sep):** satu jadual `web_pos`,
  beza pada medan `jenis`. Kedua-duanya kini segar bawah 1 saat melalui
  Worker `/api/pos?jenis=…`. Paparan: pengumuman ikut keutamaan (segera/utama
  statik berwarna, biasa dalam jalur); aktiviti sentiasa jalur bila ≥3, kad
  statik bila kurang. Gambar: `GambarPos` mengukur bentuk sebenar — poster
  TEGAK dipapar penuh, gambar melintang dipotong 16:9.

## 🔴 Kuota & "di-deploy tetapi tidak berfungsi" (24 Sep 2026)

**Dua pepijat, satu punca: tiada apa-apa yang MENGESAHKAN.**

1. Laluan gambar tepi `/img/` ditulis, di-commit, di-push, di-deploy tanpa
   satu ralat — dan tidak pernah berjalan sehari. `/img/*` tiada dalam
   `assets.run_worker_first` (sktd-web/wrangler.jsonc), jadi penghidang aset
   Cloudflare menjawab dahulu dan memulangkan `out/404.html`. Kerana 404 itu
   dicache, tajuknya berbunyi `cf-cache-status: HIT` — ia kelihatan SEPERTI
   cache tepi sedang bekerja. Ini kali KEDUA (pertama: `/api/kandungan`).
   ⇒ **Setiap pengendali baharu dalam worker/index.ts MESTI ada dalam
   `run_worker_first`.** `npm run semak` (sktd-web) menguatkuasakannya dan
   berjalan dalam `npm run build`, jadi ia mematahkan binaan Cloudflare.

2. Supabase memulangkan **HTTP 400** untuk objek Storage yang tiada (badan
   berkata `{"statusCode":"404"}`). Memetakannya ke 502 bermakna 502 tidak
   dicache → satu URL gambar rosak menghantar permintaan ke Supabase pada
   SETIAP paparan, selamanya.

**Peraturan gambar: tiada `<img>` boleh menunjuk terus ke Supabase Storage.**
Supabase menghidangkan dengan `cache-control: no-cache`, jadi setiap paparan
memakan kuota egress 5 GB/bulan; kuota habis = Storage BERHENTI menghidangkan
(poster jadi kosong, bukan perlahan). Balut dengan `pautGambar()`:
- laman awam: `sktd-web/src/lib/pos.ts` (relatif `/img/…`)
- portal: `sktd-portal/src/data/pautan-gambar.ts` (mutlak `https://sktd.edu.my/img/…`)
Kedua-duanya kembar — ubah satu, ubah yang lain.

Tiga kebocoran ditemui oleh skrip, bukan oleh mata:
- `/admin/media` memuatkan 200 gambar SAIZ PENUH (limit=200) sebagai petak
  64×64 tanpa lazy-load → ~50 MB egress SETIAP lawatan (1% kuota sebulan).
- `og:image`/`twitter:image` terus ke Supabase — perayap WhatsApp & Facebook
  menariknya setiap kali pautan dikongsi.
- Enam gambar pentadbir pada `/tentang`, setiap lawatan.
Dikecualikan dengan sengaja: `tandatangan_url` ialah `data:image` dalam
pangkalan data, tidak pernah menyentuh Storage.

**Tiga penjaga automatik — jangan buang:**
| Arahan | Bila | Menangkap |
|---|---|---|
| `npm run semak` (sktd-web) | dalam `npm run build` | laluan Worker tercicir; gambar terus ke Supabase dalam `out/` dan `src/` |
| `npm run uji:kuota` (sktd-portal) | sebelum commit | `<img>` tanpa `pautGambar()`; Cache-Control muat naik; pemantau kuota utuh |
| `npm run semak:hidup` (sktd-web) | SELEPAS setiap deploy | 16 semakan terhadap domain hidup: status, content-type, cache-control, senarai putih, og:image |

⚠️ `semak:hidup` menghantar tajuk PELAYAR. Clerk memulangkan 404 dengan
sengaja kepada permintaan bukan-dokumen, jadi `/portal` nampak rosak kepada
curl sedangkan ia 307 ke skrin log masuk dalam pelayar sebenar. Amaran palsu
sama merosakkan seperti pepijat yang terlepas.

**Pemantau kuota (peraturan keras #8: amaran pada 70%, bukan 100%).**
`supabase/pemantau-kuota.sql`: `kuota_sistem()` untuk melihat, `semak_kuota()`
dijadualkan pg_cron menghantar notifikasi kepada setiap pentadbir pada 70%
(sekali per 7 hari). Dipapar di `/admin/kuota`. Egress TIDAK boleh dibaca dari
dalam Postgres — halaman itu menunjuk ke Supabase → Usage, dan tidak berpura-pura.

## Kapasiti percuma — apa yang dikaji, apa yang dipilih (24 Sep 2026)

Dikaji dengan dokumen RASMI, bukan ingatan. Bacaan sebenar hari itu: pangkalan
data 15.8 MB / 500 MB (hanya 3.0 MB daripadanya jadual kita; bakinya mesin
Supabase), storan 1.6 MB / 1 GB, 9 fail.

**Apa yang berlaku bila kuota penuh** — Supabase memasukkan projek ke
**READ-ONLY MODE**: `cannot execute INSERT in a read-only transaction`
(SQLSTATE 25006). Bacaan terus berjalan, tulisan berhenti, dan ia kembali
normal sendiri apabila turun bawah 95%. `src/lib/supabase-pelayan.ts`
menterjemahkannya kepada arahan yang boleh ditindak — dikunci oleh `uji:kuota`.

**DIPILIH: gambar sebagai aset statik Cloudflare.** Dokumen Workers static
assets: *"Requests to static assets are free and unlimited"*, dan permintaan
itu TIDAK dikira terhadap kuota permintaan Worker. Pelan percuma 20,000 fail,
25 MiB sefail, tiada caj egress. Jadi `scripts/tarik-gambar.mjs` menarik setiap
gambar yang dirujuk semasa binaan ke `public/gambar/`, dan `pautGambar()`
memilih:
- `/gambar/…` bila gambar ada dalam eksport → percuma, tanpa had, Supabase
  tidak disentuh
- `/img/…` bila belum (baru dimuat naik) → Worker + cache tepi 30 hari
Gambar baharu kelihatan serta-merta dan berpindah sendiri pada binaan
berikutnya. Kegagalan menarik tidak mematahkan binaan.
⚠️ `/gambar/*` JANGAN dimasukkan ke `run_worker_first` — itu akan memaksa
Worker berjalan dan membatalkan seluruh faedahnya.

**DITOLAK: Cloudflare R2** (10 GB, egress sifar) — **memerlukan kad kredit
didaftarkan**, walaupun pada peringkat percuma. Ini fakta baharu yang tiada
dalam keputusan 13 Sep. Untuk akaun sekolah, bil tanpa siling ialah risiko
pentadbiran. Aset statik memberi faedah sama tanpa kad.

**DITOLAK: banyak organisasi Supabase.** Had 2 projek aktif dikira **merentas
semua organisasi** yang pengguna jadi Owner/Admin — Supabase sudah menutup
jalan itu.

**SIMPAN UNTUK NANTI: projek Supabase kedua.** Pelan percuma benarkan 2 projek
aktif dan 500 MB itu kini **setiap projek**, jadi +500 MB DB, +1 GB storan,
+5 GB egress tersedia secara sah. Harganya: pertanyaan tidak boleh menyeberang
projek. Tidak dibuat sekarang — pada 3 MB ia kerja besar untuk masalah yang
belum ada.

**RISIKO TERBESAR YANG TINGGAL untuk saiz DB:** `borang_jawapan` masih 0 baris.
Tandatangan ibu bapa disimpan sebagai `data:image` DALAM pangkalan data, berhad
150 KB sebaris. Kalau tandatangan sebenar menghampiri had itu, 2,252 keluarga =
338 MB = 68% kuota daripada SATU aktiviti. Jangan teka — selepas 20–30 borang
sebenar masuk, buka `/admin/kuota` dan lihat saiz `borang_jawapan`. Kalau ia
melonjak, pindahkan tandatangan ke Storage (1 GB, dan kini ada laluan tepi).

## Borang laporan & UI medan di telefon (24 Sep 2026)

**SETIAP modul yang merekod data perlu dokumen akhir.** Birokrasi sekolah
berjalan atas kertas: rekod dalam skrin tidak boleh difailkan, dilampirkan
pada minit mesyuarat, atau dihulurkan kepada auditor. Semakan 24 Sep mendapati
lima modul merekod tetapi tidak mengeluarkan apa-apa.

Susun atur borang: **`src/components/CetakLaporan.tsx` — guna yang ini, jangan
tulis kepala surat sendiri.** Ia membawa jata negara, lencana sekolah, alamat
dan kod rasmi seperti borang sekolah sedia ada, tajuk lajur berulang setiap
muka, dan baris yang tidak dipotong antara muka surat. Cetakan melalui
`mulaCetak(id, tajuk)` — berfungsi di iPhone, Android dan laptop tanpa popup.

Sudah ada borang: borang aktiviti (CetakAkuan), kebenaran gambar (CetakMedia),
surat rasmi (CetakSurat), slip PBD, Laporan Lembaga Disiplin, carta organisasi,
dan kini **Inventori** (Rekod Pinjaman Aset), **RMT** (kehadiran bulanan,
`hadirRmtBulan()`), **Tempahan Bilik** (Laporan Penggunaan), **Jawatankuasa
Sekolah** (Senarai Lantikan).

⚠️ PEMBETULAN 25 Sep 2026 — nota terdahulu di sini SALAH. Ia berkata laporan
Kawalan Kelas tidak perlu kerana "dah ada di DELIMa". Yang ada di DELIMa ialah
rekod KEHADIRAN; Kawalan Kelas tidak pernah ada di sana. Dan borang DELIMa
sendiri tidak kemas, jadi **kedua-dua** borang dibina di sini. Takwim dan eRPM
tetap tidak memerlukan borang.

Kedua-dua borang modul Kawalan Kelas & Kehadiran diserahkan kepada **PK HEM**
(disahkan pengguna 25 Sep). Ia kekal DUA dokumen kerana bentuknya berbeza:
kehadiran ialah rekod SATU kelas merentas hari; kawalan kelas ialah log SEMUA
kelas merentas guru. Satu jadual gabungan tidak boleh disusun mengikut
mana-mana satu daripadanya.

**RMT juga di bawah PK HEM.** Roster RMT (`pbd_rmt_murid`) turut menyimpan
nama/tahun/kelas secara denormal dan diselaraskan cara yang sama — tetapi
kuncinya **No. KP**, bukan `murid_id`, kerana roster dimuat naik daripada
senarai bertaip dan tidak pernah memegang id murid. Baris tanpa No. KP
dibiarkan seperti adanya dan TIDAK ditanda hilang; menandakannya bermakna
menuduh rekod yang betul. Roster diisih SEMULA selepas diselaraskan, supaya
murid yang berpindah muncul di bawah kelas barunya.

### Medan borang di telefon — kesilapan yang sudah berlaku DUA KALI

Corak yang rosak: beberapa kawalan dalam satu baris `flex` di mana medan teks
membawa `flex-1 min-w-0` dan hanya ada `placeholder`. Pada skrin 390px medan
itu mengecut kepada ~50px, placeholdernya terpotong, dan pengguna terpaksa
MENEKA apa yang perlu diisi. Berlaku pada skrin Pengurus Pasukan, kemudian
diulang pada medan No. Rujukan dalam Disiplin.

**Peraturan:** satu lajur di telefon (`grid gap-3 sm:grid-cols-2`), label yang
KELIHATAN dengan `htmlFor`, butang penuh lebar di telefon. Placeholder bukan
label — ia hilang sebaik pengguna menaip. Dikunci oleh `uji:kontrak-modul`.

### Zum dan orientasi

`globals.css` menetapkan medan borang 16px pada `@media (pointer: coarse)`.
Pelayar mengezum halaman bila medan berfon < 16px difokus dan TIDAK kembali —
bukan iOS sahaja, Chrome Android guna ambang yang sama. JANGAN "baiki" ini
dengan `maximum-scale=1`: itu mematikan zum cubitan di Android.
`orientation` manifest ialah "any", bukan "portrait" — landskap diperlukan
untuk grid jadual dan laman KPM. `PautanDalamApp` hanya memintas pautan luar
pada skrin >= 1024px; di telefon, pelayar peranti memberi bar alamat, zum dan
putaran yang tetingkap app tidak boleh berikan.

## Tag guru kelas dari Buku Pengurusan (26 Sep 2026)

Guru sudah mula log masuk. `src/lib/tag-guru-kelas.ts` memadankan seksyen
`gurukelas` Buku Pengurusan terkini dengan senarai akses portal, mengikut
**NAMA** — bukan nombor KPM-Guru, kerana buku tidak menyimpannya.

**JANGAN longgarkan tiga peraturan ini** (dikunci oleh `uji:kontrak-modul`):
1. **Tambah sahaja.** Kelas yang sudah ada guru kelas TIDAK disentuh walaupun
   buku berkata orang lain — buku dicetak sekali setahun, tugasan pentadbir
   lebih terkini (peraturan keras #21). Tiada DELETE, tiada timpa.
2. **Larian kering ialah lalai.** `tagGuruKelas()` tanpa argumen hanya
   melaporkan. UI memaksa "Semak dahulu" sebelum butang tag muncul.
3. **Kabur bermakna berhenti.** Nama yang padan dua orang, atau tiada
   padanan, dilangkau dan dilaporkan. Meneka bermakna memberi seorang guru
   kuasa menyunting kelas orang lain.

Padanan nama ketat: setiap perkataan sama mengikut urutan, dengan MOHD/MUHD
dinormalkan kepada MUHAMMAD. Tiada padanan separa. Kelas dipadan dengan
`semuaKelas()`/`semuaKelasPPKI()`, bukan teks bebas dalam buku.

### Padanan nama guru: portal membawa "KPM-Guru"

Nama dalam `pbd_guru` datang daripada akaun e-mel sekolah, yang MENAMBAH
penanda pada hujung nama — "SUHAILA BINTI SUHAIMI KPM-Guru". Buku pengurusan
menulis nama tanpa penanda itu. Membandingkan dua rentetan itu memberi
"tiada padanan" untuk SETIAP guru, dan itulah sebab senarai lantikan kekal
kosong walaupun nama mereka jelas ada dalam senarai pilihan.

Guna `src/data/padan-nama.ts` — `samaOrang()` dan `palingHampir()` — untuk
SEBARANG padanan nama guru. Ia membuang penanda akaun dan jawatan, menyatukan
singkatan (MOHD/MUHD/M. → MUHAMMAD, NOR/NOOR → NUR), dan membuang kurungan.

⚠️ Padanan awalan hanya diterima bila TIGA perkataan pertama sama. Jangan
longgarkan: padanan yang salah memberi seorang guru kuasa menyunting jadual
dan rekod kelas orang lain — lebih buruk daripada tidak padan langsung.
11 kes (positif DAN negatif) dikunci dalam `uji:jadual`.

## Tandatangan padat (8 Okt 2026) — sasaran 50,000 borang

Pengguna menjangka sehingga **50,000 borang**. PNG kanvas pelayar ialah RGBA
32-bit, 10–40 KB sebaris dalam `borang_jawapan.data` / `pbd_surat.tandatangan_url`
→ 50,000 borang = 0.7–2 GB, melebihi kuota 500 MB (pangkalan data penuh =
READ-ONLY, semua tulisan berhenti).

**`src/lib/padat-tandatangan.ts` — di PELAYAN, satu tempat.** Setiap laluan
tulis memanggil `padatkanTandatangan()` sebelum menyimpan: `hantarAkuan`
(borang aktiviti), `surat-awam.ts` dan `surat.ts` (kebenaran gambar),
`naikTandaTangan`. Ia menyahkod PNG dengan `node:zlib` (tiada pustaka imej),
memotong ketat, mengecil ke ≤ 360 × 120 px dan mengekod semula sebagai PNG
berpalet 2-bit (satu warna dakwat, 4 tahap legap). Hasilnya masih PNG biasa —
`<img>`, cetakan dan PDF tidak diubah.

- Diukur: tandatangan biasa 11–14 KB → **±2 KB** (6×); foto padat 108 KB → 4.6 KB (20×+).
- **Had keras 5,000 aksara** (`HAD_TANDATANGAN_PADAT`). Coretan yang terlalu
  padat turun ke 1-bit, kemudian mengecil, sehingga had dipatuhi.
- Anggaran: 50,000 borang × ±3 KB sebaris ≈ **150 MB ≈ 30% kuota**. Kes
  terburuk mutlak (setiap tandatangan pada had) ≈ 285 MB.
- JANGAN pindahkan pemadatan ke pelayar sahaja: pelayar boleh menghantar apa
  sahaja (cache lama, permintaan buatan). Pelayan ialah penjamin saiz.
- Dikunci oleh `npm run uji:tandatangan` (23 semakan: saiz, lima penapis PNG,
  latar putih lama, idempoten, input buruk, dan setiap laluan tulis).
- Pada 8 Okt 2026 `pbd_surat` dan `borang_jawapan` masih **0 baris** di
  pengeluaran, jadi tiada baris lama yang perlu dipadatkan semula.
- Jika suatu hari perlu lebih ruang: dasar SIMPANAN (buang jawapan aktiviti
  yang sudah lama tamat selepas diarkib PDF) — itu keputusan pengguna, belum dibuat.

## Log Terkini Kawalan Kelas: siapa nampak apa (8 Okt 2026)

Keputusan pengguna — MENGGANTIKAN "log bersama semua guru" yang asal:

| Siapa | Nampak dalam Log Terkini |
|---|---|
| Pentadbir / admin | Semua kelas |
| Guru kelas | Kelasnya sendiri + rekod yang dia sendiri isi di kelas lain |
| Guru lain | Rekod yang dia sendiri isi sahaja |

- Ditapis DI PELAYAN: `tapisIkutPeranan()` dalam `src/lib/kawalan-kelas.ts`
  (penapis `or=` PostgREST) dan `senaraiKehadiranMuridLog()` (kelas sendiri,
  atau hari yang dia sahkan/isi — `dicipta_oleh`). Jangan pindah ke skrin.
- Kesan sampingan yang DISEDARI: carta kehadiran, Borang Kawalan Bilik Darjah
  dan cetakan "Rekod Kawalan Kelas" dibina daripada senarai yang sama, jadi
  guru bukan guru kelas hanya melihat rekodnya sendiri di situ juga. Guru
  kelas dan pentadbir (yang mencetak borang itu) tetap melihat semuanya.
- **Menu tiga titik** (`MenuTitik`) di hujung setiap kad log: Sunting + Padam.
  Kawalan kelas: pemilik rekod atau pentadbir. Kehadiran: Sunting membuka
  hari itu dalam panel Kehadiran Murid (kelas + tarikh diisi sendiri);
  Padam kekal PENTADBIR SAHAJA dan meminta pengesahan. Pelayan menyemak
  kuasa semula — menu hanyalah paparan.
- **Draf kehadiran dipapar dalam Log Terkini** (8 Okt 2026), kad kuning
  berlabel "DRAF · BELUM DISAHKAN · diisi oleh …", tapisan peranan yang sama.
  Sebelum ini draf hanya kelihatan jika kelas DAN tarikhnya dipilih semula di
  panel atas. Draf "semua hadir" tiada baris, jadi tiada kad. Extension iSPEL
  TIDAK terjejas — `/api/kehadiran` tetap hanya memulangkan hari disahkan.
  "Kelas yang diisi" = rekod yang guru itu SENDIRI isi (disahkan pengguna).
- **Log Terkini = SATU kad "REKOD KELAS" setiap kelas + tarikh** (pengguna,
  8 Okt 2026 — menggantikan kad berasingan bagi setiap rekod). Kad menyenaraikan
  semua guru yang masuk kelas hari itu dan status kehadiran (disahkan / DRAF /
  belum diisi). Menu ⋮ → Sunting/Padam membuka panel DI DALAM kad dengan DUA
  TAB berbentuk kad (tab aktif tiada garis bawah, bersambung dengan panel):
  "Rekod Masuk" dahulu, "Kehadiran" kedua. BUKAN senarai juntai — pengguna
  menolaknya. Beberapa guru dalam satu hari dipilih melalui butang cip. Sunting
  rekod masuk kelas berlaku di situ (`SuntingRekodMasuk`), BUKAN di borang atas
  — borang atas kini untuk rekod baharu sahaja. Padam memerlukan rekod dipilih
  dahulu, kemudian pengesahan; tiada "padam seluruh hari".

## Kehadiran Murid: guru yang masuk kelas boleh isi (20 Okt 2026)

Pepijat: `senaraiMuridKelas()` memulangkan `[]` bagi guru BUKAN guru kelas,
jadi guru subjek yang masuk kelas nampak panel Kehadiran Murid KOSONG — tiada
ruang tambah murid, tiada mesej. Sedangkan `simpanTidakHadir()` sudah
membenarkan semua guru sejak 2 Okt. Semakan dibuang; SAHKAN kekal guru kelas.

- "Jumlah Murid Kelas" dalam borang Kawalan Kelas = automatik
  (`bilanganMuridKelas()`, kiraan pbd_pendaftaran). "Bilangan Hadir" kekal
  diisi guru — pengguna tegas, jangan diautomatikkan.
- Panel kini memapar mesej bila senarai murid kelas kosong.
- **Audit 20 Okt** semua `kelasBolehSunting()`: Disiplin, RMT, cadangan murid,
  PBD (mesej jelas), Guru Kelas, Jadual, Slip, `/api/kehadiran` (403 jelas) —
  semuanya sengaja/tidak senyap. Hanya Kehadiran Murid yang terjejas.
- **Peraturan #11** (GEMINI.md / copilot-instructions.md): sekat pada TULIS,
  bukan pada SENARAI; senarai kosong mesti menerangkan sebabnya.

## Format teks pos = format surat rasmi (9 Okt 2026)

Permintaan pengguna: penulisan pos (pengumuman/aktiviti) "selaras macam buat
surat kiriman rasmi", supaya maklumat penting boleh ditonjolkan.

- Borang pos (`/admin/pos`) guna `EditorIsiSurat` dengan `mod="pos"`: butang
  B / I / S dan penanda gaya WhatsApp yang SAMA (`*tebal*` `_italik_` `~coret~`).
  Mod pos tiada had satu muka A4, tiada petua nombor perenggan, dan pratontonnya
  perenggan biasa. Teks yang disalin dari WhatsApp mengekalkan formatnya.
- Laman awam menghurainya dalam `sktd-web/src/components/TeksPos.tsx` melalui
  `sktd-web/src/lib/format-teks.ts` — fail KEMBAR kepada `src/data/isi-surat.ts`
  (pecahFormat, teksBiasa). `uji:kontrak-modul` gagal jika kedua-duanya berbeza.
- Format dihurai DAHULU, pautan dikesan dalam setiap kepingan — `*laman.my*`
  menjadi pautan tebal. Kekal sebagai nod React; tiada HTML mentah disuntik.
- Ringkasan kad (200 aksara) dan tajuk automatik dibuang penandanya
  (`teksBiasa`) di klien DAN pelayan (`cms.ts`).
- Tiada garis bawah: set yang sama seperti surat (tebal, italik, coret) sahaja.

## Surat Akuan Waris: dua muka KIRI–KANAN + nama aktiviti pada tajuk (9 Okt 2026)

Pepijat sebenar yang ditemui pengguna melalui bahan LADAP: `CetakAkuan` dicetak
dengan dua mukanya ATAS–BAWAH, sedangkan borang asal (`rujukan-borang/SURAT
KEBENARAN WARIS.pdf`) ialah A4 melintang, kiri–kanan. Punca: grid diletakkan
pada akar `#akuan-cetak`, dan `mulaCetak()` + CSS halaman pratonton memaksa
akar dokumen `display:block`. Grid kini pada bekas dalam `.dua-muka`.

- JANGAN letak `display:grid/flex` pada elemen akar mana-mana dokumen cetak
  (elemen ber-`data-cetak-kertas`) — ia akan dipadam. Guna bekas dalam.
- Garis di bawah "SURAT AKUAN KEBENARAN WARIS MENYERTAI" DIISI nama aktiviti
  (arahan pengguna), bukan dibiarkan kosong.
- Dikunci oleh `uji:cetak` (22 semakan).

## Lencana sekolah pada SETIAP dokumen cetak (10 Okt 2026)

Teguran pengguna: slip ePBD dicetak tanpa lencana sekolah ("lencana penting";
slip lama dalam gpi membawanya). Audit mendapati LIMA dokumen menulis kepala
sendiri tanpa lencana: Slip PBD, Slip UASA, Laporan Lembaga Disiplin, Carta
Organisasi, Borang Kawalan Bilik Darjah.

- **`src/components/KepalaCetak.tsx` — SATU kepala borang** (Jata · nama &
  alamat · hubungi · lencana), gaya sebaris. `CetakLaporan` juga kini memakainya.
  Dokumen cetak baharu: letak `<KepalaCetak />`, jangan tulis kepala sendiri.
- **Dikecualikan dengan sengaja (pengguna):** Kebenaran Gambar (`CetakMedia`,
  format lampiran KPM) dan muka Perakuan Kesihatan dalam `CetakAkuan` — muka
  Surat Akuan di sebelahnya sudah berlencana, pada helaian A4 melintang yang sama.
  `CetakSurat` ada kepala surat sendiri (Jata, lencana, TS25).
- `uji:kontrak-modul` mengimbas SETIAP fail ber-`data-cetak-kertas` dan gagal
  jika ada yang tiada `<KepalaCetak />` dan tidak tersenarai sebagai pengecualian.
- Borang Kawalan Bilik Darjah dahulu meniru borang kertas tanpa kepala; kepala
  berlencana ditambah mengikut peraturan di atas — buang jika pengguna minta.
- SEMAK borang rujukan/lama sebelum membina dokumen cetak: itulah yang terlepas.


## Jadual Waktu: penghurai kedudukan ditulis semula (11 Okt 2026)

Teguran pengguna: jadual Tahap 2 (`TAHUN 4/5/6 16.8.pdf`) disalin salah —
Moral, guru tertukar, subjek tertukar — walaupun sistem melapor "48/50".
**Kiraan slot bukan bukti betul.** Empat punca dalam `binaDrafDariKedudukan`
(`src/lib/jadual-huraian.ts`), semuanya kini dikira daripada geometri:

1. **Sempadan baris hari** dahulu titik tengah antara dua label hari; garis
   dasar label besar duduk di bawah pusat barisnya, jadi sempadan ~12pt
   terlalu rendah dan baris guru teratas petak PAI/Moral jatuh ke hari
   SEBELUMNYA. Kini: pusat baris = label.y + 0.34 × tinggi fon, baris = ± T/2.
2. **Nama guru ikut TEPI KANAN**, bukan pusat teks. aSc merapatkan nama ke
   kanan petak; nama panjang melimpah ke kiri ke atas petak jiran.
3. **Lebar petak** = pusat subjek + lajur tempat nama guru berakhir.
4. **Petak dua tingkat dibahagi pada PUSAT BARIS.** Dalam bentuk Tahap 2 guru
   Moral dicetak DI ATAS "P. MORAL"; dan "P. MORAL" patah jadi "P. MOR" ⏎ "AL"
   dalam petak sempit.

- `ItemTeks` kini membawa `h` (tinggi fon) dan `f` (nama fon) dari PDF. `f`
  membezakan subjek (tebal) daripada guru (condong). Tanpa `f` (OCR, ujian
  lama) penghurai jatuh semula kepada padanan teks. **Jangan buang medan itu.**
- **`Slot.guru` kini DIISI** bila guru waktu itu berbeza daripada guru lazim
  subjek dalam kelas itu (cth. PAI: "SYAKIRAH" vs "SYAKIRAH / JAZMA /
  RASHIDAH"). Laman awam sudah memaparnya. Panel admin tiada medan per-waktu,
  jadi menaip nama pada "Guru subjek" MEMBUANG tindihan subjek itu.
- Baris nama guru yang patah: "/" di hujung → sambung; ekor 1–2 huruf selepas
  satu perkataan → cantum rapat (AINISSYAHIR+A); selain itu → guru LAIN (" / ").
  Lebar baris BUKAN tanda patah tengah perkataan (HALIMATUN ⏎ AMALINA).
- **Cara sahkan fail baharu:** bandingkan dengan GARISAN petak PDF (PyMuPDF
  `get_drawings`), bukan dengan mata dan bukan dengan kiraan. 11 Okt: 1,297
  slot Tahun 4–6 dan 1,320 slot `JW KELAS PETANG 31.7.2026.pdf`, sifar beza.
- Data Tahap 2 yang tersimpan sebelum 11 Okt dibaca dengan penghurai lama —
  **mesti dimuat naik semula**.

### Pusingan kedua, 11 Okt 2026 — pengawal supaya ia tidak berulang

Pengguna melapor nama guru masih salah (Rosle pada PAI, ustaz/ustazah pada
RBT dan BC, Moral hilang). Punca: **data hidup masih simpanan 10 Okt** yang
dibaca penghurai lama — belum dimuat naik semula. Audit data hidup lawan PDF:
Tahap 2 **353/1,296 waktu salah**; Tahap 1 **120/1,320 salah** (nama guru
sahaja: satu-guru-setiap-subjek tidak dapat menyimpan guru yang berbeza
mengikut waktu, dan "asc jadual waktu" bocor ke dalam nama).

- **TAHAP 1 DAN TAHAP 2 BERBEZA RUPA — kedua-duanya diuji setiap kali.**
  Tahap 1 (petang): petak PAI/Moral lebar, guru DI BAWAH subjek, label
  "P.ISLAM (Q)" / "MORAL-Q" / "QURAN". Tahap 2 (pagi): berhimpit — petak PAI/
  Moral selebar SATU waktu, "P. MORAL" patah dua baris, guru DI ATAS
  "P. MORAL", nama guru patah tiga baris. Perubahan untuk satu mesti disahkan
  pada yang satu lagi: `uji:jadual` mengunci kedua-dua bentuk, dengan dan
  tanpa maklumat fon.
- **`npm run sahih:jadual -- fail.pdf`** (`scripts/sahih-jadual.py` + `.mts`,
  perlu `pip install pymupdf`): membandingkan bacaan portal dengan GARISAN
  petak PDF, waktu demi waktu. WAJIB untuk rupa jadual baharu. Keempat-empat
  fail sekolah: 2,616 waktu, sifar beza.
- **`HasilHuraian.amaran`** — penghurai melaporkan keraguannya sendiri dan
  ia dipapar pada baris hasil pukal SEBELUM simpan: teks tanpa petak, petak
  tanpa guru (tanda nama diberi kepada jiran), dua petak bertindih, lebih dua
  subjek sepetak, guru yang sama pada PAI dan Moral, nama yang bukan nama.
  Jadual sah menghasilkan SIFAR amaran; jangan longgarkan untuk menyenyapkan.
- **Nama dua perkataan yang patah baris** ("ADHLINA / ANIS" ⏎ "SYUHADA"):
  sekolah ada guru ANIS dan guru ANIS SYUHADA. Diputuskan oleh dokumen —
  nama itu tercetak utuh di muka lain (`seluruhDokumen`, parameter ketiga).
- **Kod kelas bukan guru:** aSc mencetak "6 EFK*" di tempat guru Perhimpunan.
  Teks berdigit atau ber-"*" tidak disimpan sebagai nama.
- **`gabungGuruSubjek`** (`src/data/jadual-jenis.ts`): nama lama bagi subjek
  yang tiada lagi dalam jadual baharu DIBUANG semasa simpan.
- Selepas deploy: **muat naik semula KEEMPAT-EMPAT fail** (petang + Tahun 4–6).

## Kapasiti pada 50,000 pengguna: had PERMINTAAN, bukan saiz (11 Okt 2026)

Pengguna melihat `/admin/kuota` (DB 3.3%, storan 0.2%) dan bertanya apa jadi
pada 50,000 pengguna. Jawapan yang diukur: **dua bar itu hampir tidak
bergerak dengan bilangan pengguna** (±13 MB daripada 16.7 MB ialah mesin
Supabase; jadual kita bertambah 0.9 MB dalam 17 hari). Yang sempit dahulu
ialah had yang halaman itu tidak tunjuk — disahkan dengan dokumen rasmi:

| Had (percuma) | Angka | Bila lebih |
|---|---|---|
| Cloudflare Workers | **100,000 permintaan/hari** (set semula tengah malam UTC) | ralat 1027: portal, borang awam, /api, /img BERHENTI; laman statik kekal |
| Vercel Hobby | **1,000,000 permintaan CDN** + 1,000,000 invokasi + **4 jam CPU** sebulan | ciri itu digantung **30 hari** |
| Supabase | 5 GB egress/bulan, 500 MB DB | Storage berhenti / READ-ONLY |

`run_worker_first` merangkumi `/portal/*`, jadi SETIAP permintaan portal —
termasuk 12–14 bundle `_next/static` yang sudah dicache di tepi — ialah satu
invokasi Worker. Cache tepi menjimatkan Vercel, BUKAN kiraan Worker.

**Diukur dalam Chrome (bukan curl) pada `/portal/borang`:** 20 permintaan
Worker, 8 sampai ke Vercel: dokumen, `logo-sktd.png` 215 KB, `ikon-192.png`,
manifest (ketiga-tiganya `must-revalidate` → ditanya SETIAP paparan), dan 4
pramuat `<Link>` untuk halaman yang belum diklik.

**Dipotong hari ini:**
- Worker (`sktd-web/worker/index.ts`): fail awam di akar `/portal/` dan
  `/portal/app-ikon/` (png/ico/svg/webp/webmanifest) dicache sehari di tepi dan
  dalam pelayar. Corak sengaja sempit — JANGAN luaskan kepada halaman atau API.
- Halaman awam (`src/app/borang`, `src/app/kebenaran`, kecuali `urus/`):
  `<Link prefetch={false}>`. `uji:kuota` mematahkan jika ada yang tertinggal.
  Halaman kakitangan KEKAL berpramuat — 150 orang, dan kelajuan itu keputusan
  16 Sep.
- `logo-sktd-144.png` (40 KB) untuk kepala halaman borang; `logo-sktd.png`
  (215 KB) kekal untuk cetakan.
- `/admin/kuota` kini menyenaraikan had-had di atas dengan pautan papan pemuka.

**Kapasiti selepas potongan (anggaran):** ±18 permintaan Worker bagi peranti
baharu, 3–4 permintaan Vercel bagi satu borang → ±5,000 keluarga SEHARI,
±250,000 borang sebulan. **50,000 orang dalam SATU hari masih melebihi had
Worker** (±900,000). Dua jalan, kedua-duanya keputusan pengguna, BELUM dibuat:
1. Workers Paid USD 5/bulan (10 juta permintaan/bulan) — perlu kad; sebab yang
   sama R2 ditolak pada 24 Sep.
2. Sebarkan borang besar merentas beberapa hari / ikut tahun.

**Halaman kakitangan — diukur dalam Chrome pengguna yang berlog masuk:**
- Hab: 6 permintaan pramuat RSC sebelum apa-apa disentuh (2 bagi setiap
  pautan dalam skrin); Urus Laman 10; menatal hab memramuat semua 17 kad.
- SETIAP klik ialah navigasi dalam-app (penanda `window` kekal;
  `activationStart` = 0 pada /admin dan /pejabat). Jadi peraturan
  `prerender` dalam `Laju.tsx` TIDAK PERNAH diaktifkan — ia DIBUANG. Sama ada
  ia benar-benar menghantar permintaan semasa hover tidak dapat diperhati
  dari tab; ia dibuang kerana ia tidak boleh memberi faedah.
- **`src/components/Pautan.tsx`** menggantikan `next/link` di SEMUA fail:
  pramuat bermula bila kursor/jari/fokus menyentuh pautan (corak dokumen Next,
  `02-guides/prefetching.md`). `prefetch` yang ditulis jelas dihormati.
  `uji:kuota` mematahkan jika mana-mana fail mengimport `next/link` terus.

## Ruang Deploy — laman interaktif guru (19 Okt 2026)

Kad **Ruang Deploy** (`/ruang-deploy`, bahagian Pengurusan & Pentadbiran, terus
di bawah Takwim). Guru menerbitkan game/nota HTML ke `<nama>.sktd.edu.my`;
awam melihatnya di `sktd.edu.my/interaktif/`. Dokumen penuh + langkah
pentadbir: `sktd/docs/ruang-deploy/cadangan.md`. SQL: `sktd/supabase/ruang-deploy.sql`.

Keputusan pengguna — JANGAN diregresikan:
- Tiada log masuk tambahan; log masuk portal sudah memastikan emel MOE.
- Nama projek **2–3 perkataan**; subdomain tanpa tanda sempang.
- Sumber: fail .html/.zip, tampal kod HTML, pautan workers.dev/pages.dev, atau pautan Canva.
- Dropdown **tahun** (Tahun 1–6, atau 0 = Semua tahun) — WAJIB; tapisan tahun di laman awam turut memapar "Semua tahun".
- Dropdown mata pelajaran + jenis (**Permainan** / Nota Interaktif) — label "Permainan", bukan "Game"; kod DB kekal `game`.
- Had **5 laman baharu sebulan** setiap guru, dikira dari laman yang masih wujud dalam `web_interaktif` (padam memulangkan kuota, 20 Okt 2026). Tahun: 1–6, 7 = Prasekolah, 8 = PPKI, 0 = Semua tahun.
- Guru boleh **Sunting** (tukar fail/pautan, alamat kekal) dan **Padam** laman sendiri.
- Muka depan di laman awam = skrin pertama laman itu (iframe dikecilkan), bukan gambar yang dimuat naik.

Teknikal:
- Muat naik terus pelayar → Storage (`sediaLaman` → PUT bertandatangan → `sahkanLaman`).
  Folder versi baharu setiap muat naik; versi lama kekal hidup sehingga yang baharu disahkan.
- `pemilik_emel` tidak pernah dihantar ke pelayar; anon hanya digeran lajur paparan.
- Subdomain dihidangkan Worker **berasingan** `sktd-interaktif` (`sktd-web/interaktif-worker/`),
  kerana Worker `sktd-web` ialah aset-dahulu dan `run_worker_first` ikut laluan, bukan hos.
- `DIKHASKAN` wujud di DUA tempat (portal `src/data/interaktif.ts` dan Worker) — kemas kini kedua-duanya.
## e-Keberhasilan — Borang Keberhasilan PBPPP dua hala (23 Okt 2026)

- **Automatic marks (owner, 23 Oct):** each target now has numeric target
  and achievement inputs. Mark = achievement / target * 100, capped at 100;
  zero achievement is valid, target must be positive. No inference from
  narrative text. Mark inputs are read-only; totals, averages and 1–5 scores
  update from the same pure functions in draft, server, dashboard and print.
  P1 target/achievement freeze after P1 is confirmed; a separate final target
  prevents final revisions from changing P1. PP1 corrections retain the
  original suggested mark and obey existing access/state gates.
  Existing marks stay until that phase's numeric achievement is entered.
  Numeric measurements alone satisfy achievement completeness; optional
  narrative remains visible alongside the numbers. Stored in existing JSON,
  no SQL migration. Source Numbers workbook was read locally, not uploaded
  or modified; its aggregation/score bands were inspected, no personal data
  used in fixtures. Do not copy its P1 SUM range omission or exclusion of 0.
  Validation: keberhasilan 408, access/flow 113, kuasa 33, cetak 24,
  kuota/module contracts passed; TypeScript/ESLint and diff checks exit 0.
  Authenticated browser screenshots remain unavailable in this session.

- **Access correction (owner, later 23 Oct):** only a trusted admin mutlak
  session has access to every form and evaluator settings. Ordinary admin,
  pentadbir and all other PPs see their own form plus assigned PYDs only.
  Admin mutlak can confirm/return as PP1 and approve as PP2 on any form,
  including their own (explicitly confirmed by owner). PP assignments stay
  unchanged; state, completeness and optimistic version checks still apply.
  The acting user's identity and system-operator action are audited. The
  owner's view has a Pengesahan PYD tab and Pengesahan admin mutlak controls.
  Ordinary admin remains labelled Admin in Tetapan, not Pentadbir/Mutlak.
  No real evaluation was performed while testing; use
  `npm run uji:keberhasilan-akses` for the offline Server Action + React tests
  (90 passed, including negative authorization and concurrent confirmations).
  Other validation: keberhasilan 384, kuasa 33, cetak 24, kuota/module
  contracts passed; TypeScript/ESLint passed. Authenticated production
  accounts were not inspected and no role/environment setting was changed.

- **Print header exception (owner, 23 Oct):** Borang Keberhasilan uses the
  KPM logo only. Remove the SKTD crest from this form's preview/print header;
  keep the KPM logo centered above its ministry name. This supersedes the
  earlier all-documents crest rule for this form only.
  Validation: print contracts 24 passed, module/kuota contracts passed;
  synthetic React HTML confirms one KPM image and unchanged table content.
  Phone/laptop screenshots unavailable: built-in browser not available.

- **Fixed bidang (owner, 23 Oct, updated):** Pentadbiran, Kurikulum,
  Hal Ehwal Murid, Kokurikulum, Tugas Sampingan, in that order.
  Pentadbiran is inserted above Kurikulum for existing and new forms;
  existing targets and extra bidang are preserved. An existing custom
  Pentadbiran is reused. Names/deletion are locked in UI and server;
  users can add, rename and delete extra bidang during penetapan. Existing
  PDPC/Pengurusan Kelas map to Kurikulum/Hal Ehwal Murid with sasaran intact.
  No SQL required. Release authorized by owner: commit and push to `main`
  through the existing Vercel Git integration. Worktree: `codex/ekb-bidang`
  in `../.worktrees/ekb-bidang`. Extra bidang can be deleted by
  their owner during penetapan; no existing records were deleted in this task.
  Validation: `npm run uji:keberhasilan` = 384 passed; `npm run uji:kuasa` =
  33 passed; TypeScript and ESLint for changed source files exited 0.
  Kuota (16 checks + 17 SQL files) and module contracts passed using the
  ignored `scripts/tmp/semak-worktree.mjs` read-only sibling-path adapter.

Kad hab `keberhasilan` (Pengurusan & Pentadbiran) → `/keberhasilan`. Prototaip
diluluskan: `docs/prototaip/e-keberhasilan-v1.html` (artifact Cx6Ds6XCUrb2Jj7JMAY2kE).
SQL: `supabase/migrations/20261023_keberhasilan.sql` — **sudah dijalankan 23 Okt**.

- **Tiga lapisan, satu pintu tulisan.** `src/data/keberhasilan.ts` = logik tulen
  (peringkat, `kuasa()`, `peralihan()`, `kira()`, `gabungIkutKuasa()`), diuji
  `npm run uji:keberhasilan` (358). `src/lib/keberhasilan.ts` = SATU-SATUNYA
  pintu ke jadual `ekb_*`. UI di `src/app/keberhasilan/` tidak mengira skor
  atau kuasa sendiri.
- **Peranan per BORANG, bukan per akaun.** PYD = pemilik borang; PP1/PP2
  daripada `ekb_penilai` (ditetapkan admin mutlak dalam tab Tetapan penilai).
  Admin mutlak has the explicit cross-form approval exception above.
  Pelayar menghantar seluruh bidang; pelayan hanya menyalin medan yang peranan
  itu boleh ubah pada peringkat terbuka (`gabungIkutKuasa`). Jangan pintas.
- **Siapa nampak apa (keputusan pengguna 23 Okt, MUKTAMAD):** guru, kerani &
  AKP biasa — borang SENDIRI sahaja. PP yang dilantik — + PYD yang dinilai.
  **Admin Mutlak sahaja** — semua borang dan pengesahan PP1/PP2, serta
  satu-satunya yang boleh menetapkan PP. Pentadbir dan admin biasa TIADA
  akses Tetapan penilai; PP hanya PYD dilantik. Dikunci dalam
  `src/data/keberhasilan-akses.ts` dan ujian akses pelayan.
- **Kunci optimistik `versi`.** Setiap tulisan (simpan, peralihan, bukti)
  menaikkan versi; konflik → `{konflik:true}` dan draf pengguna dikekalkan.
- **Bukti** dalam baldi PERSENDIRIAN `ekb-bukti`, muat naik terus (signed
  upload), dibaca melalui URL bertandatangan 10 minit. Bukan `web-media`.
- **No. K/P hanya kepada PYD.** Notifikasi `peribadi: true` (jenis `umum`) —
  hanya PYD/PP1/PP2, bukan semua pentadbir.
- **Markah 0 SAH** (jalur 0–20 → skor 1). Prototaip asal membuangnya dan
  menaikkan purata — jangan regresi.
- PP1 mengesah/PP2 memperakui → `penghalang()` disemak SEMULA (PP1 boleh
  mengubah markah/status selepas PYD menghantar).
- **Kolam PP (23 Okt, keputusan pengguna):** PP1/PP2 = Pentadbir + Admin Mutlak
  sahaja. Kerani/AKP juga PYD; admin mutlak boleh melantik kerani/AKP
  tertentu (cth. Ketua Kerani) ke `ekb_pp_akp` — mereka menjadi pilihan PP
  bagi PYD Kerani/AKP SAHAJA. Dikuatkuasa dalam `tetapPenilai`; menggugurkan
  lantikan mengosongkan PP berkenaan pada tahun semasa.
- **Admin Mutlak kini mempunyai baris `pbd_guru`** (`idMutlak` dalam
  `src/lib/akses.ts`, peranan DB `admin`, dicipta sekali semasa log masuk).
  Kuasa tetap daripada sesi pelayan, bukan label DB. Dalam Tetapan yang
  hanya dilihat admin mutlak, admin biasa berlabel Admin dan pemilik
  berlabel Admin Mutlak. Log/notifikasi pengguna lain menggunakan istilah
  pentadbir sistem untuk tindakan rentas PP.

## Borang Aktiviti: cipta gagal senyap + identiti deploy (18 Nov 2026)

- **Gejala:** pengurus "mencipta" aktiviti, tetapi senarai urus dan halaman
  ibu bapa kosong — rekod tidak pernah tersimpan. `<form action>` React 19
  mengosongkan borang walaupun pelayan MENOLAK (lazimnya tarikh tutup
  jawapan selepas tarikh mula), dan ralat terpapar di luar borang.
  Dibaiki dalam `Panel.tsx`: `onSubmit`, reset hanya bila tersimpan, semakan
  tarikh di pelayar, ralat merah dalam borang. **Jangan kembali ke
  `<form action>` untuk borang yang boleh ditolak pelayan.**
- **Identiti deploy Vercel:** gabung PR di GitHub (walaupun kaedah rebase)
  menjadikan PENGGABUNG (akaun peribadi) sebagai committer di `main`.
  Untuk memastikan deploy dikaitkan dengan akaun sekolah, commit dan push
  ke `main` dengan author DAN committer `SK-Taman-Desaminium`.

## Borang Aktiviti: akses pengurus & perlindungan data (18 Nov 2026)

- SETIAP pengurus pasukan yang dilantik (sesi aktif, mana-mana sukan/kelab)
  boleh MELIHAT & MEMBANTU semua aktiviti (keputusan pengguna). Tanpa
  lantikan → tiada akses, walaupun pencipta.
- **Padam aktiviti / padam akuan / tutup borang: admin atau PENCIPTA
  sahaja** (`urusPenuh`). Padam aktiviti memadam semua peserta & akuan
  (cascade) — jangan longgarkan.
- Tambah peserta (carian & tampal pukal) guna `ignore-duplicates`: peserta
  sedia ada TIDAK ditimpa — ejaan yang dibetulkan jurulatih kekal.
- Betulkan nama/kelas/MyKid selepas akuan dihantar: hanya tiga medan itu
  dalam `borang_jawapan.data`; selebihnya ditulis semula sebijik; nilai lama
  dalam `data.pindaan`.
- Padanan nama ibu bapa (`namaHampir`): MyKid penentu, ejaan dimaafkan —
  dipakai di akuan aktiviti DAN Kebenaran Gambar.

## Perlindungan No. KP (keputusan pemilik, 18 Dis 2026)
- No. KP penuh: admin, pentadbir, guru kelas (kelas sendiri), pemilik nombor, Guru RMT (murid RMT) dan
  pengurus yang MEMBINA borang aktiviti (murid dalam borang itu). Orang lain: empat digit akhir.
- Topeng di pelayan (`topeng-kp.ts`, `kp-akses.ts`, `nampakDalamAktiviti`). Carian murid kekal bertopeng
  untuk semua pengurus. Modul baharu yang memulangkan No. KP mesti ikut. Ujian: `npm run uji:topeng-kp`.
- Butiran: `docs/perlindungan-no-kp/README.md`.
