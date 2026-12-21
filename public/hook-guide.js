export function hookGuide(origin, id, signal) {
  return `Silakan langsung konfigurasikan dan aktifkan dua tugas untuk Muse saat ini. Atur hook cepat telegram-${id} dengan poll_interval_secs=5, dan sekaligus atur “Pemeriksaan Ulang Latar Belakang Telegram” yang berjalan setiap 5 menit. Jika sudah ada, perbarui di tempat; jangan membuat duplikat dan jangan mengubah akun lain. Hanya akses ${origin}, dilarang mengikuti pengalihan (redirect). Jangan mengirim pesan uji, dan selama konfigurasi serta dry run jangan mengambil tugas. Kunci hanya boleh dimasukkan melalui pengelolaan kredensial yang aman; dilarang memasukkannya ke chat, isi tugas, skrip, log, atau URL. Semua permintaan menggunakan POST, dan selain unggahan lampiran semuanya menggunakan application/json.

Konektor dan hook cepat
Tugas pemrosesan setelah dibangunkan dan pemeriksaan ulang latar belakang memakai konektor aman milik Muse saat ini yang sama, yang akan menyuntikkan Authorization: Bearer <MUSE_KEY> ke domain tetap di atas. Gunakan kembali kredensial yang sudah ada; jika belum ada, minta saya memasukkannya secara aman. Pastikan secara terpisah bahwa kedua jenis tugas dapat memanggil /v1/poll dan /v1/event tanpa pengawasan. Jika tidak dapat mengirim balik secara otomatis, jangan aktifkan tugas yang bersangkutan dan jelaskan izin apa yang kurang. Jika biner atau formulir tidak didukung, aktifkan hanya kemampuan teks.
${fastHook(origin, id, signal)}

Pemeriksaan Ulang Latar Belakang Telegram
Gunakan fitur tugas berkala platform Muse, cari dan perbarui “Pemeriksaan Ulang Latar Belakang Telegram” di akun saat ini; buat baru hanya jika belum ada. Jalankan setiap 5 menit sepanjang hari; jika platform membatasinya, pilih interval tersedia yang paling mendekati dan beri tahu saya. Jangan menggantinya dengan pengingat chat, hook kedua, pengatur waktu halaman web, atau proses yang terus berjalan. Simpan alamat tetap, konektor, langkah-langkah pelaksanaan berikut, dan aturan pemrosesan lengkap ke dalam tugas berkala atau instruksi bersama yang dapat diakses di latar belakang, agar tetap dapat dijalankan secara mandiri setelah semua halaman web ditutup.

Pada setiap putaran, langsung gunakan konektor untuk POST /v1/poll satu kali dengan isi {}, tanpa menunggu dibangunkan oleh hook dan tanpa memeriksa /v1/ready terlebih dahulu. Jika job bernilai null, akhiri dengan diam, jangan mengirim peristiwa atau notifikasi. Jika ada tugas, proses satu job ini sesuai aturan di bawah, dan dilarang menyerahkannya ke alur yang akan mengambilnya kembali. Jangan meneruskan konten Telegram ke chat utama Muse.
Saat menjalankan perintah asisten, gunakan yield_ms=90000 untuk poll, yield_ms=45000 untuk event, serta yield_ms=120000 untuk file dan event-file. Jika perintah berpindah ke latar belakang, wajib gunakan process.poll untuk menunggu proses yang sama selesai dan membaca hasilnya; jangan mengakhiri putaran ini untuk menunggu notifikasi, dan jangan mengirim ulang perintah. Jika pengambilan tugas kehabisan waktu atau hasilnya tidak diketahui, jangan mengambil lagi pada putaran ini, tunggu penjadwalan berikutnya. Jika autentikasi pemeriksaan ulang gagal, jeda hanya pemeriksaan ulangnya dan beri tahu saya.

Sebelum mengaktifkan atau melanjutkan pemeriksaan ulang, verifikasi penantian dan pengambilan hasil di lingkungan latar belakang yang sama dengan perintah penundaan tanpa efek samping. Jika verifikasi gagal, pertahankan hook cepat, jeda pemeriksaan ulang, dan jelaskan alasannya. Setelah konfigurasi, baca kembali kedua tugas, lalu laporkan secara terpisah verifikasi konektor, dry run, status pengaktifan, interval pemeriksaan ulang yang sebenarnya, serta waktu dan zona waktu pelaksanaan berikutnya. Jika balasan setelah halaman ditutup belum terverifikasi, nyatakan hal itu dengan jelas.

Aturan pemrosesan yang dipakai bersama oleh kedua tugas`;
}

function fastHook(origin, id, signal) {
  if (!signal) return `Hanya berlaku untuk lingkungan tempat hook dapat menggunakan kredensial dengan aman. Jika hook tidak memiliki kredensial, minta saya mengaktifkan deteksi tanpa kunci di panel lalu menyalin ulang petunjuknya. Saat dijalankan secara resmi, hook menggunakan Authorization: Bearer <MUSE_KEY> untuk meminta /v1/poll dengan isi {}. Jika job bernilai null, diam saja; jika tidak, serahkan job lengkapnya ke satu tugas pemrosesan dan jangan mengambilnya lagi. Dry run langsung diakhiri dengan diam.`;

  const body = JSON.stringify({ signal_id: signal });
  return `Hook deteksi tidak menggunakan kredensial apa pun. Nomor deteksi adalah pengenal publik, bukan kunci. Di lingkungan tugas pemrosesan dan pemeriksaan ulang masing-masing, gunakan konektor untuk POST /v1/check dengan isi ${body}, dan aktifkan tugas yang bersangkutan hanya setelah ok dan enabled keduanya bernilai true. Kode 403 berarti nomor dan kredensial tidak cocok atau deteksi sudah dimatikan.

Skrip deteksi berikut hanya memanggil /v1/ready yang publik; jangan mengonfigurasikan konektor untuknya atau menambahkan header otorisasi. Dry run boleh melakukan deteksi baca-saja tetapi tidak boleh melakukan wake. Sesuaikan dengan antarmuka platform yang sebenarnya. Jika penggabungan pembangunan berulang yang belum diproses didukung, aktifkan fitur itu.

#!/usr/bin/env bash
set -euo pipefail
source "$HATCH_HOOK_RUNTIME"
reply=$(curl -q -fsS --max-time 4 -H 'Content-Type: application/json' --data '${body}' '${origin}/v1/ready') || { silent "check failed"; exit 0; }
if [[ "\${HATCH_HOOK_DRY_RUN:-0}" == 1 ]]; then silent "dry run"; exit 0; fi
if [[ "$reply" == '{"ready":true}' ]]; then wake "telegram-${id}" "check queue"; else silent "idle"; fi

Setelah menerima pembangunan, tugas pemrosesan menggunakan konektor aman di atas untuk POST /v1/poll satu kali dengan isi {}. Deteksi tidak mengambil tugas dan mungkin membangunkan berulang kali. Jika job bernilai null, akhiri dengan diam dan jangan mengirim peristiwa. Jika kehabisan waktu, tunggu penjadwalan berikutnya dan jangan mengambil secara berulang dalam lingkaran.`;
}
