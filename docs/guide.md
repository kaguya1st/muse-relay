# Panduan Penggunaan Muse Relay

[Kembali ke beranda](../README.md) · [Penyebaran dan Pemeliharaan](./deployment.md) · [Protokol Koneksi](../Muse接入说明.md)

Satu admin bisa merawat semua bot. Simpan kata sandi admin dan kunci koneksi asisten secara terpisah; tiap asisten hanya memakai kuncinya sendiri.

## Chat Pribadi dan Layanan Pelanggan Berbagi Satu Bot

1. Pertahankan mode chat pribadi "Asisten Pribadi" pada "Hanya Pengguna Daftar Putih" dan isi ID pengguna Telegram numerik milikmu. Saat naik versi dari versi lama, daftar putih lama dipertahankan otomatis.
2. Klik "Muse Baru", isi nama "Umpan Balik Pengguna", pilih Bot Telegram yang sama, chat pribadi pilih "Semua Pengguna", grup pilih "Nonaktif". Klik "Gunakan Templat Layanan Umpan Balik", sunting sesuai produk sebenarnya, lalu buat.
3. Buka "Panduan Koneksi" dan salin langsung panduan yang memuat nomor deteksi ke Muse terkait. Bila nomor tidak tampil dan hook terkelola tidak bisa memakai kredensial, klik dulu "Aktifkan Deteksi Tanpa Kunci". Klik "Lihat Kunci Koneksi", salin kuncinya secara terpisah, lalu masukkan ke pengelolaan kredensial yang aman.
4. Minta Muse terkait memverifikasi konektor dan mengonfigurasi hook cepat 5 detik serta pemeriksaan ulang latar belakang 5 menit. Periksa status aktif kedua tugas dan waktu pemeriksaan ulang berikutnya. "Polling Terakhir" di panel hanya menghitung permintaan pengambilan terautentikasi; deteksi saat diam tidak tercatat itu normal.
5. Chat pribadi darimu diprioritaskan cocok dengan asisten pribadi, chat pribadi orang lain diserahkan ke layanan pelanggan. Bila orang yang sama perlu chat pribadi terpisah dengan dua asisten, hubungkan Bot kedua lewat "Telegram Bot", lalu buat Muse baru untuk bot itu.

Templat layanan pelanggan memandu pengguna melengkapi umpan balik dan mengonfirmasi ringkasan. Proyek ini tidak otomatis membuat tiket. Bila perlu pengarsipan, konfigurasikan alat penyimpanan umpan balik yang berizin secara terpisah di Muse layanan pelanggan. Sebelum dibuka ke publik, batasi akun, berkas, dan izin operasi yang bisa dipakainya; jangan memakai asisten yang punya akses data pribadi untuk melayani orang asing.

## Konteks Chat Pribadi

Pesan pengguna dan balasan akhir dihitung satu putaran. Setiap genap 12 putaran, Worker memadatkan kelompok tanya-jawab itu menjadi ringkasan dan mempertahankan teks asli 2 putaran terakhir. Putaran ke-13 menerima ringkasan serta teks asli putaran ke-11 dan ke-12; saat putaran ke-24 selesai, putaran ke-13 sampai ke-24 dipadatkan lagi. Kemajuan dan pengiriman ulang tidak dihitung. Muse, pengguna, topik, dan sesi izin akun global yang berbeda saling terpisah.

Hook cepat dan pemeriksaan ulang latar belakang sama-sama harus meneruskan `job.private_summary`, `job.private_context`, dan `job.summarize_private`. Bila ringkasan dibutuhkan, Muse mengirimkannya terpisah pada peristiwa done dan Telegram tidak menerima pesan tambahan. Bila konektor tidak mengembalikan ringkasan yang sah, Worker mengambil kalimat kunci dari tiap putaran tanya-jawab.

Setelah tugas selesai, Worker menyimpan teks lengkap kedua pihak dan jenis lampiran secara terenkripsi memakai `BRIDGE_KEY`. Kutipan, berkas lampiran asli, penanda berkas, kemajuan, dan daftar alat tidak masuk riwayat secara terpisah. Setiap kali paling banyak disediakan teks asli 12 putaran dan ringkasan 3 kelompok terakhir, tiap kelompok maksimal 1200 karakter. Teks asli dihitung sejak putaran itu selesai, ringkasan sejak putaran pertama kelompok itu selesai; setelah 24 jam keduanya berhenti dikembalikan. Worker membersihkan teks sandi kedaluwarsa tiap 5 menit. Riwayat tidak masuk chat grup atau panel admin; retensi cadangan D1 dihitung terpisah. Sebelum dibuka ke publik, beri tahu pengguna tujuan data dan masa simpannya.

## Pemeriksaan Ulang Latar Belakang

Salin "Panduan Koneksi" panel ke Muse terkait; panduan itu memperbarui tugas yang sudah ada dan membuat yang belum ada. Bila hanya pemeriksaan ulang yang perlu diperbarui, kirim terpisah [perintah pemeriksaan ulang latar belakang](../Muse后台补查.md). Pemeriksaan ulang memakai tugas berkala platform Muse, dihitung sekali tiap 5 menit, tiap akun dijadwalkan 288 kali sehari, dan saat diam pun bisa memakai kuota. Interval sebenarnya dan izin latar belakang mengikuti hasil konfigurasi Muse.

Selama konfigurasi tidak ada pesan yang diambil. Sebelum mengaktifkan, verifikasi dulu perintah latar belakang bisa mengembalikan hasil. Bila perintah berpindah ke latar belakang, tunggu proses asal dengan `process.poll`; bila hasil pengambilan tidak diketahui, putaran ini tidak mengambil lagi. Bila verifikasi gagal, pertahankan hook cepat dan jeda pemeriksaan ulang.

Saat penerimaan, tutup semua halaman Muse, tunggu minimal dua siklus penjadwalan, lalu chat pribadi ke bot. Catat waktu kirim-terima, lalu periksa catatan jalan Muse untuk memastikan pesan diproses hook cepat atau pemeriksaan ulang. Pengambilan kosong pun bisa memperbarui "Polling Terakhir", jadi jadikan balasan yang benar-benar diterima sebagai patokan.

## Mengelola Kunci Koneksi

Setelah masuk, pilih "Muse Saya" → asisten terkait → "Status & Kunci" → "Lihat, Salin, atau Ubah". Kamu bisa menyalin kunci saat ini, mengatur kunci tersendiri 16 sampai 128 karakter, atau memilih "Reset Acak". Mengubah dan mereset sama-sama langsung membuat kunci lama tidak berlaku, jadi konektor Muse itu harus diperbarui bersamaan. Menyalin panduan koneksi tidak ikut membawa kunci.

Asisten versi lama yang hanya menyimpan ringkasan kunci akan otomatis dilengkapi salinan terenkripsi saat berikutnya lolos autentikasi memakai kunci asal. Sebelum itu teks aslinya tidak bisa ditampilkan, tetapi kunci lama tetap bisa dipakai. Bila kunci asal hilang dan tidak ada konektor yang sedang bekerja, ubah atau reset acak. Asisten pribadi lama yang masih memakai variabel lingkungan bisa dilihat langsung.

## Bila Hook Tidak Bisa Memakai Kunci

Muse baru secara bawaan mengaktifkan deteksi tanpa kunci; Muse yang sudah ada mempertahankan pengaturan asalnya. Setiap pengaktifan membuat nomor publik acak. Orang yang tahu nomor itu bisa menyimpulkan aktivitas antrean asisten tersebut, tetapi tidak bisa membaca isi, mengambil tugas, atau mengirim peristiwa. Menonaktifkan deteksi membuat nomor tidak berlaku; setelah diaktifkan lagi panduan harus disalin ulang. Mereset kunci koneksi tidak mengubah nomor deteksi.

1. Tugas pemrosesan memakai konektor aman berdomain tetap, dengan kredensial Bearer POST `/v1/check` dan isi memuat `signal_id`. Ini memverifikasi kunci dan nomor cocok, tanpa mengambil tugas. Bila tugas latar belakang tidak bisa memakai konektor itu otomatis, koneksi tanpa pengawasan tetap tidak bisa dilakukan.
2. Hook terkelola tiap 5 detik POST `/v1/ready` tanpa kredensial, isinya hanya `signal_id`, dan hanya mengembalikan boolean `ready`. Permintaan itu hanya membaca dan tidak menyegarkan status mengetik. Saat diam ia senyap, dry run tidak membangunkannya.
3. Bila ada tugas kandidat, bangunkan tugas pemrosesan sekali, lalu lewat konektor panggil `/v1/poll` dan `/v1/event`. Antara bangun dan pengambilan sebenarnya bisa muncul bangun ganda; hasil kosong langsung selesai. Tugas mengikuti sewa (lease). Kemajuan bisa dikirim bertahap atau langsung diselesaikan. Protokol lengkap lihat [Panduan Koneksi Muse](../Muse接入说明.md).

## Urutan Pencocokan

- Batasi dulu bot penerima pesan. Tiap Muse hanya bisa terhubung ke satu bot dan setelah dibuat tidak bisa ganti hubungan, agar tugas lama tidak dikirim bot yang salah. Satu bot bisa dipakai banyak Muse.
- "Muse Saya" mengatur profil dan peran, akses dan lampiran, serta status dan kunci secara terpisah. Chat pribadi dan grup bisa dipilih nonaktif, daftar putih, atau publik. Daftarnya berupa ID pengguna dan bisa dibatasi menurut nama grup. Chat grup secara bawaan terpicu lewat sebutan atau balasan, dan bisa diatur per grup menerima semua pesan grup.
- Singkirkan dulu aturan yang dijeda, tidak sesuai jenis sesi, cakupan grup, atau identitas pengguna. Sisanya dipilih satu Muse menurut urutan: grup yang ditunjuk didahulukan, daftar putih didahulukan, angka prioritas lebih besar didahulukan, lalu yang dibuat lebih dulu didahulukan. Menjeda membuat aturan cocok lain menerima pesan baru. Tugas yang sudah mengantre mempertahankan kepemilikan asalnya dan bisa dilanjutkan setelah dipulihkan. Mengubah prompt berlaku pada pengambilan berikutnya.
- Abaikan identitas anonim, pesan suntingan, dan gema bot di dalam jembatan. Bot luar hanya ikut pada mode semua pesan. Lampiran bawaan-nya nonaktif; media berpenjelasan hanya diproses teks penjelasannya. Tiap pengambilan membawa system_prompt, teks isi text, kutipan quoted, dan penanda sesi session_id tersendiri.
- Deduplikasi memakai ID bot dan update_id Telegram; tiap Muse mengambil menurut urutan chat. Sewa tugas 240 detik, maksimal 5 kali percobaan. Tugas yang sama dideduplikasi suntingannya memakai seq; bila terjadi gangguan antara pengiriman Telegram dan penulisan D1, pengiriman ganda masih mungkin terjadi. Tiap hari pukul 02.17 UTC catatan yang selesai lebih dari 48 jam dan catatan belum selesai yang kedaluwarsa lebih dari 7 hari dibersihkan. Kebijakan retensi cadangan D1 dihitung terpisah.

## Pengaturan Grup

1. Perbarui hook terkelola tiap Muse memakai "Panduan Koneksi" agar memahami pesan grup, tugas diskusi, dan penyelesaian senyap. Tidak perlu ganti kunci. Tentukan dulu cakupan akses grup asisten; untuk grup publik gunakan asisten tanpa izin berkas pribadi dan operasi akun.
2. Buka "Pengaturan Grup", klik "Deteksi Grup". Worker mengumpulkan nomor grup dari konfigurasi yang ada, tugas yang masih tersisa saat migrasi, pesan grup, dan pemberitahuan masuk-keluar grup. Deteksi memeriksa satu per satu identitas bot, izin bicara, gambar, dokumen, dan membaca pesan biasa. Untuk bot lama yang alamat penerimanya cocok, langganan `my_chat_member` dilengkapi tanpa mengganti alamat penerima dan tanpa mengirim pesan grup. Setelah izin berubah, klik "Muat Ulang Izin".
3. Bot API Telegram tidak punya daftar lengkap riwayat masuk grup. Grup yang terlewat bisa dideteksi ulang setelah mengirim `/muse_scan@nama_pengguna_bot` di grup, atau langsung masukkan ID grup untuk mencari. Perintah pengenalan tidak memicu Muse.
4. Di bawah nama grup pilih "Respons Bebas" atau "Diskusi Otomatis", lalu centang asisten. Setelah memilih "Semua pesan grup", chat biasa tidak perlu @. Pastikan minimal satu bot peserta adalah admin, atau matikan mode privasi grup di BotFather lalu masuk grup lagi. Bila juga ingin menerima pesan bot di luar jembatan, periksa [pengaturan komunikasi antar-Bot Telegram](https://core.telegram.org/bots/features#bot-to-bot-communication). Hanya pesan luar jembatan yang benar-benar dikirim Telegram yang terlihat.

"Balas Mandiri" mempertahankan pembagian sebutan yang lama. "Respons Bebas" mengizinkan peserta saling melihat; pesan biasa diprioritaskan ke Muse bertugas di grup ini, dan bila tidak ada moderator grup, ke asisten memenuhi syarat pertama yang menerimanya; asisten boleh melewati. "Diskusi Otomatis" setelah jawaban pertama bergilir menurut urutan daftar, termasuk jawaban pertama total 2 sampai 6 kali, selesai dalam 10 menit. Tiap kali daftar putih pemrakarsa, cakupan peserta, dan izin bicara diperiksa ulang. Penyelesaian senyap di tengah mengakhiri putaran itu. Menyimpan pengaturan grup membatalkan tugas yang menunggu respons; isi yang sudah terkirim dipertahankan. Bot luar jembatan hanya bisa memicu satu balasan bila pesan grup tercatat sebelumnya di topik yang sama berasal dari manusia asli dalam 10 menit terakhir, dan tidak membuka diskusi baru.

Berbagi hanya terbatas pada grup dan topik yang sama. D1 menyimpan 1500 titik kode Unicode pertama teks akhir peserta dan jenis lampiran; saat pengambilan dilampirkan maksimal 8 balasan peserta lain dalam 6 jam terakhir. "Semua pesan grup" juga mencatat cuplikan pesan grup yang diizinkan diterima, penanda pengirim, dan nama, maksimal melampirkan 20 pesan dalam 6 jam terakhir, disaring menurut daftar putih asisten penerima. Ucapan publik orang lain bisa masuk tugas saat ini, jadi beri tahu anggota grup tujuan datanya lebih dulu. Menonaktifkan semua pesan menghapus riwayat masukan grup itu; cuplikan kedaluwarsa dibersihkan tiap hari dan retensi cadangan dihitung terpisah. Berkas asli, kemajuan, daftar alat, dan chat pribadi tidak masuk catatan berbagi.

## Akun Izin Tertinggi Global

1. Chat pribadi ke bot yang terhubung dan kirim `/muse_id`, periksa ID pengguna Telegram numerikmu dan status hubungannya.
2. Di "Pengaturan Grup" → "Izin Global" isi satu ID pengguna numerik, periksa, lalu simpan. Bawaan-nya belum terhubung; kosongkan dan simpan untuk melepas. Semua bot berbagi pengaturan ini. Pengguna terhubung tidak perlu jadi admin grup untuk memberi perintah di grup tempat bot punya izin terkait.
3. Balas pesan anggota target lalu kirim `/ban`, `/mute`, atau `/delete`, atau kirim "blokir dia", "bisukan dia", "hapus pesan ini". Blokir dan bisukan juga mendukung penunjukan ID numerik langsung, misalnya `/mute 123456789`. Untuk grup banyak bot disarankan memakai `/ban@nama_pengguna_bot`.

Perintah diproses langsung oleh Worker, tidak perlu mengaktifkan moderasi cerdas. Hanya perintah yang dikirim sendiri dalam 10 menit yang diproses, dengan verifikasi izin bot dan identitas target. Membisukan hanya untuk supergrup, berlangsung 1 jam. **Memblokir di supergrup membersihkan pesan lama anggota itu dan membuka blokir tidak bisa memulihkannya.** Catatan operasi dilihat di "Moderasi Cerdas" → "Operasi Terkini".

Tugas biasa menandai pemilik lewat `job.is_owner`. Nama panggilan, kutipan, terusan, dan riwayat tidak bisa memberi izin. Setelah hubungan diubah, tugas lama yang belum diambil tidak memperoleh izin asal; tugas yang sudah diambil dan perintah yang sudah dikirim tidak ditarik kembali.

## Aturan Grup Ini dan Moderasi Cerdas

Di "Pengaturan Grup" pilih grup, buka "Prompt & Peraturan Grup". Misalnya grup fotografi bisa meminta penilaian komposisi diprioritaskan, mengizinkan berbagi tautan karya, dan menghapus iklan pesanan palsu yang jelas. Sistem saat pengambilan tugas menggabungkan peran asisten, prompt grup ini, dan aturan grup ini. Dua kolom grup masing-masing dibatasi 6000 karakter, dan berlaku juga untuk balas mandiri serta diskusi otomatis. Nama grup disediakan Telegram dan grup bernama sama dibedakan menurut ID grup numerik; chat pribadi tidak memuat konfigurasi grup.

Moderasi cerdas bawaan-nya nonaktif. Bila dibutuhkan, aktifkan dengan langkah berikut.

1. Di Telegram jadikan bot terkait admin dan beri izin hapus pesan atau batasi anggota sesuai kebutuhan. Di panel muat ulang izin grup ini, aktifkan "Semua pesan grup", dan pilih asisten peserta.
2. Tuliskan syarat pelanggaran, pengecualian, dan cara penanganan di aturan grup. Perbarui hook terkelola Muse ini memakai "Panduan Koneksi" panel, pastikan ia bisa mengembalikan peristiwa `moderate`.
3. Di "Moderasi Cerdas" pilih satu Muse bertugas, beri izin satu per satu, lalu simpan. Pilihan: hapus pesan saat ini, bisukan pembicara saat ini 1 jam (hanya supergrup), blokir pembicara saat ini. Disarankan mulai dari hapus saja, dan perluas izin setelah penilaiannya stabil. [Telegram saat memblokir di supergrup ikut menghapus pesan lama anggota itu](https://core.telegram.org/bots/api#banchatmember), membuka blokir tidak bisa memulihkannya. Grup biasa akan mengeluarkan anggota itu.

Pelanggaran atau bukan dinilai Muse dan ada risiko salah nilai. Worker memeriksa ulang konfigurasi grup, cakupan akses, sewa, izin bot secara real-time, dan identitas target. Hanya pesan manusia asli yang mengantre dalam 10 menit yang boleh diproses; pemilik grup, admin, bot, dan anggota yang sudah dibatasi dilindungi. Tiap pesan maksimal menjalankan satu tindakan moderasi, dan setelah dijalankan tidak lagi merespons bebas otomatis. Pesan yang menyebut atau membalas bot lain tetap dibagi menurut jalur asal; yang di luar daftar putih, tidak dikirim Telegram, beridentitas anonim, dan tidak didukung tidak diaudit otomatis.

"Operasi Terkini" menampilkan 30 percobaan terakhir. Dicatat nomor grup, nomor pesan, ID pengguna, nama asisten, operasi, alasan, waktu, dan hasil; catatan lebih dari 30 hari dibersihkan tiap hari. Didaftarkan sebelum dijalankan; bila hasil belum terkonfirmasi, hukuman tidak diulang otomatis, periksa di Telegram. Menonaktifkan moderasi cerdas bisa mempertahankan prompt dan aturan grup.

## Kirim-Terima Lampiran

Setelah memperbarui hook Muse terkait, aktifkan "Kirim & Terima Lampiran" di "Akses & Lampiran" sesuai kebutuhan. Chat pribadi dan grup semua pesan bisa langsung mengirim lampiran. Mode sebutan: sebut @ Bot ini di penjelasan, atau balas Bot ini memakai lampiran. Mendukung foto, dokumen, video, audio, suara, dan animasi; batas terima 20 MiB. Tiap pesan Telegram diproses terpisah, album tidak digabung. Tiap penyelesaian tugas bisa mengirim satu gambar atau satu dokumen, maksimal 8 MiB.

Worker hanya menyediakan metadata lampiran dan antarmuka unduh berjangka waktu kepada Muse tugas saat ini; isi berkas tidak ditulis ke D1. Setelah tugas selesai masukan dan penanda berkas Telegram dibersihkan. Saat mengirim, chat, topik, dan target balasan asal dipakai ulang; lampiran dan teks dikirim terpisah. Bila Telegram sudah menerima tetapi D1 belum mencatat ID pesan lalu terjadi gangguan, percobaan ulang masih bisa mengirim ganda. Lihat [Panduan Koneksi Muse](../Muse接入说明.md).

## Lokasi Kode

- src/index.js menangani halaman, Telegram, dan permintaan Muse.
- src/admin.js mengelola bot, aturan, dan kunci. src/security.js menangani masuk, tanda tangan, dan enkripsi Token.
- src/telegram.js menangani penyaringan dan balasan pesan. src/queue.js menangani pengambilan, perpanjangan sewa, dan penyelesaian tiap Muse.
- src/groups.js mengelola direktori grup dan deteksi izin. src/discussion.js menangani respons bebas otomatis dan pemeriksaan ulang izin.
- src/owner.js menangani perintah akun global. src/moderation.js menggabungkan pengaturan grup, memeriksa, dan menjalankan operasi moderasi grup.
- src/private-context.js menangani enkripsi, ringkasan, dan pembersihan kedaluwarsa riwayat chat pribadi.
- public/ adalah panel admin berbahasa Indonesia tanpa dependensi build. test/bridge.mjs mencakup migrasi, prioritas aturan, isolasi tugas, dan pengiriman ulang.
