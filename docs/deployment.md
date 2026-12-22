# Penyebaran dan Pemeliharaan

[Kembali ke beranda](../README.md) · [Panduan Penggunaan](guide.md) · [Protokol Koneksi Muse](../Muse接入说明.md)

## Penyebaran Pertama

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/aozorae/muse-telegram-bridge)

1. Masuk ke Cloudflare dan hubungkan GitHub. Pilih repositori dan nama Worker, pastikan tidak bentrok dengan layanan yang sudah ada.
2. Di bagian sumber daya D1 buat basis data kosong dan pertahankan nama binding `DB`. UUID serba nol di templat hanya penampung; panduan penyebaran akan menuliskan informasi sumber daya milik pengguna ke konfigurasi yang dihasilkan. Tidak perlu mengisi ID akun di repositori hulu.
3. Isi dua Secret pada tabel di bawah di halaman penyebaran. Bila panduan tidak memintanya, lengkapi di **Settings → Variables and Secrets** pada Worker dengan tipe Secret lalu sebarkan. Jangan menaruh nilainya di repositori, log build, atau chat.
4. Pastikan perintah penyebarannya `npm run deploy`. Perintah itu menerapkan [migrasi](../migrations) menurut urutan nama berkas, dan setelah berhasil menerbitkan Worker serta panel statis. Tidak perlu mengimpor SQL secara terpisah.
5. Buka panel memakai alamat HTTPS final. Bila ingin memakai domain khusus, hubungkan domainnya dulu, lalu hubungkan bot dan salin panduan koneksi Muse dari domain itu.

| Secret | Cara Mengatur | Catatan |
| --- | --- | --- |
| `ADMIN_PASSWORD` | Kata sandi acak kuat yang dibuat pengelola kata sandi | Dipakai masuk panel. Menggantinya membuat sesi yang ada tidak berlaku |
| `BRIDGE_KEY` | Jalankan `openssl rand -hex 32` secara terpisah, atau buat string acak 64 karakter dengan pengelola kata sandi | Melindungi Token Bot, salinan kunci Muse, Webhook, dan riwayat chat pribadi. Cadangkan terpisah dari basis data dan pertahankan saat pembaruan |

Penggunaan pertama tidak perlu mengatur `BOT_TOKEN`, `WEBHOOK_SECRET`, atau `MUSE_KEY`. Ketiga variabel lingkungan itu hanya untuk kompatibilitas instans satu bot versi awal. Bot dan asisten baru semuanya dikonfigurasi lewat panel.

## Penyebaran Lewat Baris Perintah

Bila sudah menyebarkan lewat tombol, rawat konfigurasi di repositori hasil buatanmu sendiri dan lewati langkah pembuatan basis data di bawah. Penyebaran manual dimulai dari klon baru dengan Node.js 24.

```sh
npm ci
npm test
npx wrangler login
npx wrangler d1 create my-relay-db
```

Salin [wrangler.jsonc](../wrangler.jsonc) menjadi `wrangler.local.jsonc`. Di salinan itu atur nama Worker milikmu, lalu ubah `database_name` dan `database_id` pada satu-satunya binding `DB` menjadi informasi basis data yang baru dibuat. Bila Wrangler bertanya apakah berkas asal boleh ditulis ulang otomatis, pilih tidak. Semua perintah di bawah memakai salinan itu agar konfigurasi pribadi tidak terkirim ke hulu.

```sh
npx wrangler d1 migrations apply DB --remote --config wrangler.local.jsonc
npx wrangler secret put BRIDGE_KEY --config wrangler.local.jsonc
npx wrangler secret put ADMIN_PASSWORD --config wrangler.local.jsonc
npx wrangler deploy --keep-vars --config wrangler.local.jsonc
```

Masukkan nilai pada prompt interaktif perintah Secret. Bila muncul pemberitahuan Worker belum ada, buat setelah memastikan itu nama baru pilihanmu sendiri. `.dev.vars` hanya untuk pengembangan di komputer sendiri; lingkungan produksi diatur terpisah.

## Pembaruan dan Cadangan

- **Instans dari tombol** · Cadangkan D1 dan dua Secret sebelum memperbarui; saat menggabungkan perubahan hulu, pertahankan nama Worker dan binding D1 hasil buatanmu. Workers Builds memakai `npm run deploy` untuk migrasi bertahap dan penerbitan.
- **Instans baris perintah** · Setelah memperbarui kode dan dependensi, terbitkan dengan perintah migrasi dan penyebaran ber-`--config` di atas. Secret yang sudah diatur tidak perlu diisi ulang.
- **Instans awal yang menjalankan SQL manual** · Bila tidak ada catatan `d1_migrations` yang sesuai, jangan langsung menerapkan seluruh rantai migrasi ke basis data yang sudah ada. Periksa dulu struktur tabel, migrasi lama, dan cadangan pada salinannya agar tabel tidak dibuat dobel. Proyek lama boleh tetap memakai cara penyebaran asalnya.
- **Ganti domain** · Masuk di alamat baru, hubungkan ulang tiap bot, lalu perbarui tujuan konektor dan hook tiap Muse. Panduan yang dibuat dari alamat lama tidak berpindah otomatis.

### Naik Versi dari Rilis Sumber Terbuka Pertama

Pertahankan nama Worker, binding basis data, dan Secret milikmu. Lewat alur pembaruan di atas terapkan `0007_owner.sql` lalu `0008_private_context.sql` secara berurutan, kemudian terbitkan Worker versi baru. Akun global awalnya belum terhubung, dan pesan lama yang sudah dibersihkan tidak diisi kembali. Chat pribadi yang selesai setelah pembaruan akan disimpan terenkripsi mengikuti aturan [konteks chat pribadi](guide.md#konteks-chat-pribadi), jadi beri tahu pengguna lebih dulu.

Bila memakai berkas konfigurasi terpisah, samakan `triggers` dengan [wrangler.jsonc](../wrangler.jsonc) versi baru. Penjadwal itu membersihkan teks sandi chat pribadi yang kedaluwarsa tiap 5 menit, dan catatan kedaluwarsa lain tiap hari pukul 02.17 UTC. Pemeriksaan ulang latar belakang Telegram dijadwalkan oleh Muse; panduan koneksi panel perlu disalin ulang ke tiap Muse agar bisa dikonfigurasi, dan memperbarui Worker tidak mengubah hook yang sudah ada.

## Pertanyaan yang Sering Diajukan

**Bisa masuk tetapi tidak melihat bot apa pun, apakah normal?**

Basis data baru tidak punya akun, bot, atau asisten bawaan. Klik "Telegram Bot" di kiri bawah dan hubungkan bot pertama memakai Token BotFather milikmu. Bila instans yang sudah ada tiba-tiba kosong, periksa binding D1 dulu dan jangan menghubungkan bot berulang kali.

**Masuk menampilkan konfigurasi kurang, atau mengembalikan 503.**

Periksa dua Secret runtime sudah diatur dan berlaku, nama binding D1 adalah `DB`, dan migrasi di log penyebaran berhasil. Periksa juga apakah repositori hasil buatan masih menyimpan ID basis data serba nol.

**Bot menerima pesan, tetapi Muse tidak membalas.**

Periksa dulu daftar putih dan cakupan chat pribadi / grup. Bila jumlah menunggu naik, periksa hook, domain tujuan konektor, dan kuncinya. Deteksi tanpa kunci `/v1/ready` tidak memperbarui "Polling Terakhir". Hanya tugas pemrosesan yang memakai kredensial memanggil `/v1/poll` yang akan mengambil pesan. `/v1/check` bisa dipakai memeriksa nomor deteksi dan kredensial; lihat [protokol koneksi](../Muse接入说明.md).

**Bagaimana melaporkan kerusakan?**

Saat membuat Issue, sertakan langkah reproduksi, kode kesalahan, dan potongan log yang sudah disamarkan. Tutupi token, kunci koneksi, Cookie, nomor deteksi, isi chat asli, dan penanda pengguna.

Referensi [tombol penyebaran Cloudflare](https://developers.cloudflare.com/workers/platform/deploy-buttons/) · [migrasi D1](https://developers.cloudflare.com/d1/reference/migrations/) · [Worker Secrets](https://developers.cloudflare.com/workers/configuration/secrets/)
