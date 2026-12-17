# Perlindungan No. KP (keputusan pemilik, 18 Dis 2026)

No. KP **kekal disimpan**. Nombor penuh hanya untuk admin, pentadbir, guru kelas (murid kelasnya
sendiri), pemilik nombor, Guru RMT (murid RMT) dan pembina borang aktiviti (murid dalam borangnya). Orang lain menerima `••••••-••-1234`. Topeng dikenakan di pelayan.

| Laluan | Nombor penuh | Bertopeng |
|---|---|---|
| RMT (senarai & kehadiran) | admin, pentadbir, Guru RMT, guru kelas murid itu | guru lain |
| Borang aktiviti: peserta, akuan, cetakan | admin, pentadbir, guru kelas murid itu, pengurus yang membina borang | pengurus lain |
| Borang aktiviti: carian murid | admin, pentadbir, guru kelas murid itu | semua pengurus |
| Guru Kelas | guru kelas itu, admin, pentadbir | - |
| Admin PBD | admin, pentadbir | - |
| e-Keberhasilan | PYD sendiri | semua yang lain |

- Kuasa ditentukan oleh **pendaftaran** murid (`src/lib/kp-akses.ts`), bukan label kelas aktiviti yang boleh disunting.
- Pengurus masih boleh menampal No. KP baharu dan membetulkan nombor; medan kosong bermakna nombor asal kekal.
- Carian No. KP separa ditolak bagi bukan-pentadbir supaya nombor tidak boleh diteka digit demi digit.
- Ujian: `npm run uji:topeng-kp`.
