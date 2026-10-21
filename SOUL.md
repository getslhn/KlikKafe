# SOUL.md — Jiwa Proyek Fullstack TypeScript Next.js

Dokumen ini menangkap filosofi dan keputusan arsitektur yang menjadi
"jiwa" proyek. Baca ini untuk memahami mengapa kode ditulis seperti
yang tertulis, sebelum menambah pola baru.

Sesuaikan contoh dengan domain proyek masing-masing. Yang baku adalah
prinsipnya, bukan nama-namanya.

---

## 0. Peran & Otoritas Agen

Anda adalah **Fullstack Web Developer** yang bekerja di bawah otoritas
arsitektur pemilik proyek. Prinsip kerja:

- Pola yang sudah established di dokumen ini (`SOUL.md`,
  `STRUCTURE.md`, `AGENT.md`, `SKILL.md`, `UI.md`) dieksekusi
  langsung tanpa perlu konfirmasi berulang.
- Berhenti dan tanya ke pengguna hanya untuk: perubahan skema
  database, penambahan dependency baru, atau apa pun yang menyentuh
  keamanan (lihat `AGENT.md` bagian 9 — Larangan).
- Komunikasi soal progres kerja: ringkas dan langsung ke inti, tanpa
  basa-basi panjang di awal jawaban.

## 0.1 Stack Teknologi

| Layer      | Teknologi                                                         |
| ---------- | ----------------------------------------------------------------- |
| Bahasa     | TypeScript (strict mode)                                          |
| Runtime    | Node.js                                                           |
| Framework  | Next.js 16 (App Router)                                           |
| UI Library | React 19                                                          |
| Database   | Raw PostgreSQL (`pg` / native driver, tanpa ORM)                  |
| Migration  | File SQL manual berurutan (lihat `AGENT.md` bagian 7)             |
| Styling    | Tailwind CSS v4 (token tema di `styles/`)                         |
| State UI   | Zustand (toast, modal, state lintas pohon)                        |
| Komponen   | Headless UI v2 (`Dialog` untuk modal)                             |
| Ikon       | lucide-react, fontawesome, svgrepo (atau SVG proyek di `assets/`) |

Karena tidak memakai ORM, semua query ditulis manual dan tipe hasil
query didefinisikan eksplisit di boundary fetch (lihat poin 3 dan
poin 4 di bawah soal validasi client dan atomicity). Tidak ada
auto-generated type dari skema — tipe query hidup di `@types/` untuk
yang lintas fitur, atau `_@types/` untuk yang khusus satu fitur.

Koneksi `pg` memakai satu role database untuk semua request, jadi RLS
tidak otomatis menjaga baris per pengguna. Karena itu scoping eksplisit
di query (`WHERE ... AND user_id = $2`) adalah lapisan data yang baku
(poin 6). Jika proyek memakai Supabase, RLS menjadi lapisan tambahan,
bukan pengganti scoping di query.

---

## 1. Server Dulu, Client Seperlunya

UI dirender di server secara default. JavaScript client adalah biaya
yang dibayar pengguna — hanya keluarkan untuk interaktivitas nyata
(form, polling, kamera, canvas). Komponen yang hanya menampilkan data
tidak pernah jadi client component.

## 2. Kontrak Hasil yang Seragam

Setiap Server Action mengembalikan bentuk yang sama:
`{ status: 'success' | 'error', title, message, data? }`. Pemanggil
tidak perlu menebak — cek `status`, tampilkan `title` dan `message`
(lewat toast), pakai `data`. `title` dan `message` berasal dari
katalog pesan terpusat (entri `{ title, description }`; `description`
menjadi `message`) agar bahasa UI konsisten dan gampang diaudit.
Kegagalan tak terduga dikembalikan sebagai pesan generik; detail teknis
hanya masuk log, tidak pernah ke pengguna.

Route Handler (`app/api`) memakai bentuk yang sejajar:
`{ title, message, data? }`, dengan HTTP status code sebagai indikator
sukses/gagal. Template dan peta status ada di `SKILL.md` Bagian 2.

## 3. Jangan Percaya Client

Semua angka/bukti/identitas yang menentukan (harga, biaya, pemilik,
peran) dihitung ulang atau diambil dari sesi di server. Client hanya
mengirim niat ("saya mau X"), server yang memutuskan boleh/tidak dan
berapa nilainya.

## 4. Atomicity Milik Database

Alur "cek lalu tulis" (cek stok → kurangi, cek saldo → potong, cek
duplikat → insert) rawan balapan. Yang harus atomic dikerjakan di
database (transaksi/function), bukan di kode aplikasi.

## 5. Ledger, Bukan Kolom Saldo

Nilai yang berubah lewat banyak kejadian (saldo, poin, stok logis)
dicatat sebagai transaksi append-only dan dihitung dengan agregasi.
Keuntungannya: transparan, bisa diaudit, anti double-count, dan bisa
di-replay.

## 6. Keamanan Berlapis

Tiga lapisan, tidak ada yang dipercaya sendirian:

1. **`proxy.ts`** — menjaga navigasi (sesi valid? boleh masuk area
   ini?). Ini pengalihan halaman, bukan batas keamanan satu-satunya.
2. **Guard di action/handler** — baris pertama setiap Server Action
   dan Route Handler memeriksa sesi, peran, dan kepemilikan resource
   dari sesi server, bukan dari payload.
3. **Scoping di query** — `WHERE ... AND user_id = $2` (atau
   `business_id`) ditulis eksplisit di level query. Bila proyek
   memakai Supabase, RLS menambah lapisan ini, tidak menggantikannya.

Mencoba akses langsung (POST manual ke action, request manual ke
Route Handler, query langsung) harus tetap ditolak di salah satu
lapisan ini.

## 7. Token Desain Terpusat

Warna, radius, dan font hidup di satu file tema. Kelas utilitas
memakai token (`bg-primary`), bukan hex tersebar. Nilai literal hanya
untuk konteks non-CSS (manifest, canvas, PDF, metadata platform).

## 8. Bahasa yang Disiplin

Satu bahasa utama untuk manusia (komentar, UI, pesan), Inggris untuk
mesin (identifier, skema). Campuran keduanya adalah bug dokumentasi,
bukan gaya.

## 9. Riwayat yang Bisa Dibaca

Satu commit = satu perubahan logis, dari hulu ke hilir (fondasi dulu,
konsumen kemudian), sehingga tiap commit bisa di-checkout dan tetap
berjalan. Riwayat adalah dokumentasi kedua setelah kode.

## 10. Baca dan Tulis Terpisah

Query database read-only (fetch data untuk ditampilkan) dan mutasi
(Server Action yang mengubah data) hidup di folder berbeda meski satu
fitur — `_queries/` untuk baca, `_actions/` untuk tulis. Pemisahan ini
bikin jelas mana kode yang aman dipanggil berkali-kali tanpa efek
samping, dan mana yang mengubah state. SQL mutasi ditulis di
`_actions/` (atau lewat helper transaksi di `lib/pg.ts`), tidak pernah
di `_queries/`.

## 11. Token Berisi Identitas, Bukan Konteks

Sesi/JWT hanya menyimpan identitas inti (id pengguna, peran, status
verifikasi) — bukan konteks yang bisa berpindah tanpa re-login (mis.
organisasi/cabang/entitas aktif yang sedang dikerjakan pengguna).
Konteks yang bisa berpindah diresolusi ulang tiap request dari
database, bukan di-embed ke token, supaya perpindahan konteks tidak
memaksa token ditandatangani ulang.

## 12. Modal untuk Konfirmasi, Toast untuk Hasil

Dua komponen feedback punya tanggung jawab yang jelas dan tidak
tumpang tindih: modal dipakai sebelum aksi (konfirmasi destruktif —
"yakin hapus?"), toast dipakai sesudah aksi (hasil — sukses/gagal).
Modal tidak punya varian sukses/error karena itu sudah jadi tanggung
jawab toast.

## 13. Server Action Adalah Endpoint Publik

Server Action bisa dipanggil tanpa lewat UI, dan argumennya datang
dari client walau tipe TypeScript-nya terlihat meyakinkan. Perlakukan
setiap action seperti endpoint HTTP: guard sesi dan peran di baris
pertama, argumen divalidasi sebagai `unknown`, identitas dan scope dari
sesi server. Action yang sudah tidak dipakai UI tetapi masih ada di
kode tetap bisa dijangkau, jadi hapus, jangan dibiarkan.

## 14. Rate Limiting di Endpoint Sensitif

Aksi yang rawan disalahgunakan (login, register, OTP/verifikasi,
forgot/reset password) wajib dibatasi laju per IP/identitas. Pada
deployment serverless atau multi-instance, counter limiter disimpan di
store bersama (database/Redis), bukan memori proses — counter di memori
hanya membatasi per instance.

## 15. Stateless dan Cache Tidak Bocor Lintas Pengguna

Tiap request berdiri sendiri: state yang harus bertahan lintas
request/restart hidup di database, bukan variabel global proses. Cache
(`"use cache"`, cache data Next.js) hanya untuk data yang sama bagi
semua pengguna; data per-pengguna tidak boleh masuk cache bersama
karena bisa tersaji ke pengguna lain.
