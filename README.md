<p align="center">
  <img src="docs/cover.svg" alt="Muse Relay · Telegram × Cloudflare Workers" width="100%">
</p>

<p align="center"><strong>Gunakan dan kelola beberapa Muse di Telegram.</strong><br>
Chat pribadi otomatis memadatkan konteks, chat grup mendukung diskusi banyak asisten dan moderasi cerdas.</p>

<p align="center">
  <a href="https://deploy.workers.cloudflare.com/?url=https://github.com/aozorae/muse-telegram-bridge"><img src="https://deploy.workers.cloudflare.com/button" alt="Deploy to Cloudflare" height="36"></a>
</p>

<p align="center">
  <a href="docs/deployment.md">Penyebaran dan Pemeliharaan</a>　·　<a href="docs/guide.md">Panduan Penggunaan</a>　·　<a href="Muse接入说明.md">Protokol Koneksi Muse</a>　·　<a href="LICENSE">MIT License</a>
</p>

## Fitur Utama

| Fitur | Cara Kerja |
| --- | --- |
| Pemadatan otomatis chat pribadi | Setiap 12 putaran tanya-jawab otomatis dibuatkan ringkasan. Pada pertanyaan lanjutan putaran ke-13, Muse menerima ringkasan sekaligus teks asli 2 putaran terakhir. |
| Penyimpanan konteks di D1 | Tanya-jawab chat pribadi disimpan terenkripsi di Cloudflare D1, terpisah menurut Muse, pengguna, dan topik. Saat ada pertanyaan lanjutan, konteks 24 jam terakhir dimuat otomatis. |
| Moderasi grup cerdas | Tunjuk Muse yang bertugas untuk tiap grup, beri izin hapus pesan, bisukan, atau blokir secara terpisah; bawaan-nya nonaktif. Setelah akun global terhubung, perintah moderasi juga bisa dikirim dengan membalas langsung pesan target. |
| Diskusi banyak asisten | Tiap grup bisa memilih balas saat disebut, respons bebas, atau diskusi otomatis 2 sampai 6 putaran. Muse peserta diskusi bisa melihat balasan asisten lain di grup dan topik yang sama dalam 6 jam terakhir, maksimal 8 balasan. |
| Pembagian banyak bot | Kelola beberapa Bot Telegram dari panel berbahasa Indonesia. Satu Bot yang sama bisa membagi pesan ke Muse yang berbeda menurut daftar putih pengguna, dan tiap Muse punya kunci serta prompt sendiri. |

![Contoh panel admin, asisten pribadi dan umpan balik pengguna berbagi satu bot, diskusi desain memakai bot lain](docs/panel.png)

## Dari Penyebaran sampai Balasan Pertama

Siapkan satu akun Cloudflare, satu akun GitHub, satu bot yang dibuat lewat [BotFather](https://t.me/BotFather), serta Muse yang bisa menjalankan hook terkelola dan memanggil antarmuka HTTP dengan aman. Relay menerima, membagi, dan meneruskan pesan; jawabannya dibuat oleh Muse yang kamu hubungkan.

1. **[Buka panduan penyebaran Cloudflare](https://deploy.workers.cloudflare.com/?url=https://github.com/aozorae/muse-telegram-bridge)**. Pilih Worker baru dan basis data D1 kosong, pertahankan nama binding `DB` dan perintah penyebaran `npm run deploy`. Penyebaran akan membuat tabel data secara otomatis.
2. **Atur dua Secret**. Buat `ADMIN_PASSWORD` (kata sandi masuk panel) dan `BRIDGE_KEY` (kunci enkripsi, disarankan dibuat dengan `openssl rand -hex 32`) secara terpisah memakai pengelola kata sandi. Cadangkan yang kedua secara terpisah; menggantinya membuat kredensial yang tersimpan tidak bisa didekripsi.
3. **Hubungkan Telegram**. Buka alamat HTTPS hasil penyebaran, masuk, lalu tempel Token Bot di bagian "Telegram Bot". Panel akan mengatur Webhook untukmu.
4. **Buat Muse baru**. Pilih bot, isi ID pengguna Telegram numerik milikmu di "Akses & Lampiran", dan untuk awal pertahankan chat pribadi hanya untuk daftar putih serta grup nonaktif. Muse baru secara bawaan mengaktifkan deteksi tanpa kunci. Setelah dibuat, salin "Panduan Koneksi" untuk Muse, dan masukkan kunci koneksi asisten itu secara terpisah ke pengelolaan kredensial yang aman.
5. **Verifikasi balasan**. Periksa status hook cepat 5 detik dan pemeriksaan ulang latar belakang 5 menit yang dikembalikan Muse, lalu kirim satu chat pribadi ke bot memakai akun daftar putih. Bila pesan terus mengantre, periksa polling terakhir di "Status & Kunci" dan [pertanyaan yang sering diajukan](docs/deployment.md#pertanyaan-yang-sering-diajukan).

> [!IMPORTANT]
> Satu Bot hanya punya satu Webhook. Untuk uji coba buatlah bot pengujian baru; menghubungkan bot yang sudah ada akan mengganti alamat penerima pesannya saat ini. Untuk layanan pelanggan publik, gunakan Muse yang tidak punya izin berkas pribadi dan operasi akun.

## Alur Pesan

```mermaid
sequenceDiagram
    participant T as Telegram
    participant R as Muse Relay
    participant D as D1
    participant M as Muse
    T->>R: Webhook mengirim pesan
    R->>D: Memilih asisten, deduplikasi, lalu mengantrekan
    M->>R: Mengambil tugas dengan kredensial tersendiri
    R->>D: Mengunci tugas itu untuk waktu terbatas
    R-->>M: Isi pesan, peran, dan penanda sesi
    M->>R: Mengembalikan kemajuan atau hasil akhir
    R-->>T: Membalas di chat dan topik asal
```

Setelah tugas selesai, muatan masukan dan penanda berkas di antrean dibersihkan. Chat pribadi menyimpan tanya-jawab terakhir secara terenkripsi, membuat satu ringkasan tiap 12 putaran, dan isi yang lebih tua dari 24 jam tidak lagi dikembalikan. Beri tahu pengguna sebelum membuka layanan publik. Lihat [konteks chat pribadi](docs/guide.md#konteks-chat-pribadi) dan [penjelasan retensi data chat grup](docs/guide.md#pengaturan-grup).

## Pengembangan Lokal

Gunakan Node.js 24 dan jalankan perintah berikut di akar proyek. Salin dulu [`.dev.vars.example`](.dev.vars.example) menjadi `.dev.vars`, lalu isi dua nilai pengujian lokal.

```sh
npm ci
npm test
npm run dev
```

Pengembangan lokal otomatis memigrasi D1 lokal. Pengujian memakai SQLite di memori dan Telegram simulasi, tidak butuh Token asli. Kode dirilis dengan [lisensi MIT](LICENSE); laporan masalah dan perbaikan dipersilakan.

## Tautan Terkait

[LINUX DO](https://linux.do/)
