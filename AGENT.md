# AGENT.md — Panduan Agen AI (Fullstack - TypeScript - Next.js)

Dokumen ini ditujukan untuk AI coding assistant yang bekerja di
repositori yang mengadopsinya. Tujuannya: setiap agen membaca
dokumentasi proyek secara lengkap dan mengikuti konvensi sebelum
menulis atau mengubah kode.

Sesuaikan nama proyek, path, dan daftar dokumen pada Bagian 1 dengan
kondisi repositori masing-masing.

---

## 1. WAJIB DIBACA SEBELUM MENULIS KODE

Setiap agen **wajib** membaca dokumen berikut berurutan sebelum
perubahan apa pun:

| Urutan | Dokumen                | Tujuan                                                      |
| ------ | ---------------------- | ----------------------------------------------------------- |
| 1      | `SOUL.md`              | Filosofi dan prinsip arsitektur                             |
| 2      | `STRUCTURE.md`         | Struktur folder dan penempatan berkas                       |
| 3      | `COMMIT_CONVENTION.md` | Aturan penulisan commit message                             |
| 4      | `SKILL.md`             | Cara menulis kode data dan aksi: pola dan template          |
| 5      | `UI.md`                | Cara menulis komponen React dan Tailwind: pola dan template |
| 6      | `DESIGN.md`            | Prinsip desain generik (anti-slop, tipografi, warna)        |
| 7      | `PROJECT.md`           | Cermin tertulis nilai desain proyek (fallback Figma)        |

Dokumen **spesifik proyek** (`README.md`, `PRD.md`, `CONTRIBUTING.md`,
atau dokumen lain yang disediakan pemilik proyek) dibaca **bila ada**.
Dokumen tersebut melengkapi aturan generik ini; jika tidak ada,
lanjutkan dengan set generik ini saja dan jangan berasumsi.

`SKILL.md`, `UI.md`, `DESIGN.md`, dan `PROJECT.md` dibaca sesuai tugas:

- `SKILL.md`: Bagian 0–3 dan 11 selalu, bagian lainnya sesuai jenis
  perubahan (petunjuknya ada di Bagian 0 berkas itu).
- `UI.md`: dibaca bila tugas menyentuh komponen, halaman, atau
  styling. Bagian 0–3 dan 15 selalu, bagian lainnya sesuai jenis
  perubahan (petunjuknya ada di Bagian 0 berkas itu).
- `DESIGN.md` dan `PROJECT.md`: dibaca **setelah** `UI.md` bila tugas
  menyentuh UI. `DESIGN.md` mengikat prinsip desain; `PROJECT.md`
  menyimpan nilai aktual (hex, font, radius). Jika proyek punya
  desain Figma, agen membacanya lewat MCP `aiconnect-figma` lebih
  dulu, lalu **menuliskan** nilai yang dibutuhkan ke `PROJECT.md`
  (lihat `UI.md` Bagian 9).

Selain itu, agen **wajib** membaca skema database aktual
(`database/schema.sql`; atau `supabase/schema.sql` /
`prisma/schema.prisma` bila proyek memakainya) **bila tugas menyentuh
query, mutasi, atau tipe data**. Nama tabel, kolom, dan enum di sana
adalah **sumber kebenaran** struktur data. Untuk tugas yang tidak
menyentuh database, dokumen ini tidak diperlukan.

---

## 2. ATURAN BAHASA

Tetapkan satu bahasa utama proyek (contoh: Indonesia formal untuk
narasi/komentar/UI, Inggris untuk kode). Prinsipnya:

| Konteks                          | Bahasa                       |
| -------------------------------- | ---------------------------- |
| Narasi dan komentar penjelasan   | Bahasa utama proyek          |
| Nama variabel, fungsi, tipe      | Inggris                      |
| Nama tabel, kolom, enum database | Inggris (`snake_case`)       |
| Istilah teknis baku              | Inggris                      |
| Teks UI dan pesan error user     | Bahasa utama proyek          |
| Pesan commit                     | Lihat `COMMIT_CONVENTION.md` |

**Dilarang** menerjemahkan nama tabel/kolom/enum/tipe data.

---

## 3. ATURAN PENEMPATAN BERKAS

Sebelum membuat berkas baru, agen **wajib** membaca `STRUCTURE.md`.
Jangan menaruh berkas di lokasi yang tidak sesuai. Jika ragu, tanyakan
ke pengguna.

Batas folder yang paling sering salah (detail dan contoh di
`STRUCTURE.md` bagian "Batas folder `lib/`, `utils/`, `helpers/`, dan
`services/`"):

- **`lib/`** — **hanya** konfigurasi/instance library pihak ketiga
  (`pg.ts`, `mysql.ts`, `mongoose.ts`, `axios.ts`, `cloudinary.ts`,
  `mailer.ts`, `redis.ts`) dan fungsi yang menyentuh instance
  tersebut (mis. `withTransaction` di `lib/pg.ts`, `requireUser` di
  `lib/session.ts`). **Bukan** tempat fungsi murni generik atau helper
  domain.
- **`utils/`** — fungsi murni **generik tanpa konteks domain**
  (`datetime.ts`, `generator.ts`, `string.ts`, `number.ts`). Diimpor
  sebagai namespace: `import * as Datetime from "@/utils/datetime"`.
  Tidak boleh mengimpor `lib/`, `helpers/`, atau `@types` domain.
- **`helpers/`** — fungsi murni yang **mengenal domain/proyek**
  (`messages.ts`, `appError.ts`, `actionResult.ts`,
  `apiResponse.ts`, `logger.ts`, `toast.ts`, `utils.ts` untuk `cn`,
  `currency.ts` untuk Rupiah, `catalogStatus.ts` untuk label status).
  Tidak boleh menyimpan state atau koneksi.
- **`services/`** — logika domain lintas fitur yang **butuh akses
  database** (`audit.ts`, `promos.ts`, `pointLedger.ts`, `orders.ts`,
  `settings.ts`, `leaderboard.ts`). Semua berkas di sini memakai
  `import "server-only"`.

Kalau agen menemukan kode lama yang menyimpang (mis. fungsi murni
generik di `lib/`, atau `axios.create` di `helpers/`), **laporkan** ke
pengguna (Bagian 8), jangan pindahkan diam-diam.

---

## 4. ATURAN PENULISAN KODE

### 4.1 TypeScript

- Gunakan TypeScript untuk semua berkas baru.
- **Hindari `any`**. Gunakan tipe spesifik atau `unknown`.
- Tipe global di satu lokasi terpusat; tipe lokal di dekat fitur.
- `interface` untuk objek yang bisa diperluas, `type` untuk union.
- Setiap fungsi WAJIB punya tipe return eksplisit (termasuk `void` dan
  `Promise<void>`, termasuk callback inline dan helper internal).
- Manfaatkan tipe yang sudah ada sebelum membuat tipe baru.
- Komponen React mengembalikan `React.JSX.Element`, bukan
  `JSX.Element` (jangan impor `JSX` dari `react/jsx-runtime`).

### 4.2 React & Next.js

Komponen dan styling:

- Gunakan **Server Component** secara default.
- `"use client"` hanya untuk interaktivitas browser.
- Jangan import modul server ke komponen client; modul yang hanya
  boleh jalan di server diberi `import "server-only"`.
- Props yang dikirim dari Server ke Client Component hanya berisi
  field yang benar-benar dipakai (tanpa hash password, token, atau
  kolom internal).
- Pisahkan akses data per environment (server vs client helper).
- Pola komponen, Tailwind, token tema, toast/modal, state
  memuat/kosong/galat, dan responsif mengikuti `UI.md`; nilai aktual
  desain (warna, font, radius) mengikuti `DESIGN.md` dan
  `PROJECT.md` (atau Figma via MCP `aiconnect-figma`).
- Ikon mengikuti `UI.md` Bagian 11 dan 11.A: ikon SVG proyek di-parse
  jadi komponen JSX di `components/element/Icons.tsx`; ikon library
  (mis. `lucide-react`) diimpor langsung dari paketnya.

Server Action dan Route Handler:

- Server Action adalah **endpoint publik**: bisa dipanggil tanpa
  lewat UI. Guard sesi/peran wajib di **baris pertama** fungsi, dan
  argumen divalidasi sebagai `unknown` (bukan dipercaya karena tipe
  TypeScript-nya).
- Satu Server Action per berkas, mengembalikan `ActionResult`
  seragam (`SKILL.md` Bagian 2). Kegagalan diubah menjadi hasil
  `status: "error"`, bukan dilempar mentah ke client.
- `redirect()` dan `notFound()` bekerja dengan melempar exception:
  jangan taruh di dalam `try/catch` yang menelannya.
- `_queries/` murni baca; mutasi (insert/update/delete) hanya di
  `_actions/` (lihat `STRUCTURE.md`).
- Setelah mutasi, invalidasi cache yang terdampak (`updateTag`,
  `revalidateTag`, atau `revalidatePath` sesuai `SKILL.md` Bagian 7).
- Route Handler (`app/api`) dipakai hanya bila Server Action tidak
  cocok (webhook, konsumen eksternal, unduhan). Bentuk body
  `{ title, message, data? }` dan peta status code ada di `SKILL.md`.
- Perilaku API Next.js/React selalu dicek ke dokumentasi versi di
  lockfile (nama dan signature berubah antar versi). Jangan
  menyarankan API yang tidak ada di versi terpasang.

### 4.3 Dokumentasi Kode

- Setiap fungsi: blok JSDoc (tujuan, `@param nama - deskripsi`,
  `@returns deskripsi + tiap kasus hasil`). Tanpa `{Tipe}` di tag
  (tipe sudah terbaca dari signature — duplikasi berisiko basi).
- Tanpa `@throws` kecuali fungsi benar-benar melempar exception.
- Komentar inline menjelaskan MENGAPA, bukan APA. Setiap `return`
  sukses/gagal sebaiknya punya komentar hasil tepat di atasnya.
- Konstanta/tipe/konfigurasi: JSDoc + komentar field yang butuh konteks.

### 4.4 Query Database

- Filter di level database, bukan di JavaScript.
- Raw PostgreSQL (`pg`): **semua nilai dari luar masuk query lewat
  placeholder** (`$1`). Dilarang menyisipkan input ke string SQL
  (concat/template literal). Nama kolom atau arah urutan yang berasal
  dari input dipetakan lewat allowlist konstan, tidak disisipkan
  langsung.
- `SELECT` kolom spesifik; hindari `SELECT *` pada kode baru (kode
  lama yang masih memakainya mengikuti Bagian 8 — Protokol
  Ketidaksesuaian). Bila memakai Supabase client: `select()`
  spesifik, dan jangan menyisipkan input ke `.or()`/`.filter()`.
- Query atas data milik pengguna di-scope eksplisit (`WHERE ... AND
user_id = $2`) sebagai lapisan terakhir (lihat `SOUL.md` poin 6).
- Normalisasi bentuk relasi/join di boundary fetch (`_queries/`,
  action), bukan di render.
- **Waktu selalu UTC di database.** Kolom waktu di PostgreSQL bertipe
  `timestamptz` (UTC). Server **tidak** mengonversi ke zona waktu
  pengguna; server mengembalikan ISO string UTC (`date.toISOString()`
  atau lewat `utils/datetime.ts`). Konversi ke zona waktu perangkat
  dilakukan di **client** (lihat `UI.md` Bagian 11.B). Jangan menulis
  offset hardcode (`+07:00`) di mana pun.
- **Kolom `DATE` adalah pengecualian.** Tanggal tanpa jam (mis.
  `booking_date`) tidak punya zona waktu, jadi dikirim sebagai teks
  `YYYY-MM-DD` (di query: `booking_date::text`) dan dibaca client lewat
  `Datetime.formatDateOnly` serta `Datetime.toIsoDate`. Jangan diubah
  jadi objek `Date` UTC, karena tanggalnya bisa bergeser satu hari.

### 4.5 Testing

- Test ditaruh satu folder dengan kode yang diuji, suffix `.test.ts`
  atau `.spec.ts` (bukan folder `__tests__/` terpisah), kecuali
  proyek sudah punya konvensi lain — sesuaikan dan catat di sini.
- Prioritas ditulis test: logika murni tanpa side effect (helper,
  validator, fungsi kalkulasi, `utils/datetime.ts`) — bukan komponen
  UI atau Server Action yang butuh koneksi database, kecuali proyek
  sudah punya setup integration test.
- Jangan tulis test hanya untuk menaikkan coverage tanpa menguji
  perilaku nyata (hindari test yang cuma assert fungsi "tidak error").
- Jalankan test yang relevan sebelum melapor ke pengguna (Bagian 10),
  sejajar dengan `tsc --noEmit` dan `lint`.

---

## 5. ATURAN COMMIT

Ikuti `COMMIT_CONVENTION.md`. Jangan buat commit yang melanggarnya.
Satu commit = satu perubahan logis.

---

## 6. ATURAN KEAMANAN

- Jangan pernah menulis nilai asli environment variable ke kode/komentar.
- Jangan pernah commit berkas `.env*` lokal.
- Jangan pernah menonaktifkan/melunakkan `proxy.ts`, guard di
  action/handler, atau RLS (bila proyek memakainya).
- Selalu validasi input di server, bukan hanya di client.
- Jangan percaya data dari client (harga, biaya, ID pemilik, peran) —
  identitas dan scope (mis. `user_id`, `business_id`) selalu diambil
  dari sesi server, bukan dari argumen action atau body request.
- Otorisasi milik server: `proxy.ts` hanya proteksi navigasi,
  validasi peran dan kepemilikan resource wajib di dalam
  action/handler, dan scoping query tetap eksplisit di level query
  sebagai lapisan terakhir (lihat `SOUL.md` poin 6).
- Operasi lintas-baris yang harus atomic (cek + tulis) wajib di
  database (transaksi/function), bukan cek-lalu-tulis di aplikasi.
- Variabel berawalan `NEXT_PUBLIC_` ikut ter-inline ke bundle client:
  hanya untuk nilai yang memang publik, tidak pernah secret.
- Endpoint sensitif (signIn, signUp, OTP, forgot/reset password)
  wajib dilindungi rate limiter. Pada deployment serverless/
  multi-instance, counter limiter disimpan di store bersama, bukan
  memori proses.
- Password di-hash dengan algoritma adaptif (argon2id/bcrypt/scrypt);
  verifikasi JWT mengunci algoritma yang diizinkan; token reset/OTP
  acak, sekali pakai, kedaluwarsa singkat, dan disimpan ter-hash
  (detail di `SKILL.md` Bagian 6).
- Route Handler yang bermutasi dan memakai cookie sesi tidak otomatis
  terlindungi dari CSRF: wajib cek Origin atau `sameSite` yang sesuai.
  Webhook masuk: verifikasi signature atas raw body dan proses secara
  idempoten (detail di `SKILL.md` Bagian 8).
- Data per-pengguna tidak boleh masuk cache yang dibagi antar-pengguna
  (`SKILL.md` Bagian 7).

---

## 7. ATURAN PERUBAHAN DATABASE

1. Jangan ubah skema langsung di dashboard/console provider tanpa
   file migrasi.
2. Ubah `database/schema.sql` + buat file migrasi manual berurutan
   (`database/migrations/0001_...sql`, dst) untuk database yang sudah
   jalan. (Supabase/Prisma: ikuti tool migrasinya.)
3. Sertakan migrasi yang jelas (`ALTER TABLE`, `CREATE INDEX`,
   `CREATE POLICY` bila memakai RLS, dsb.).
4. File migrasi yang sudah dijalankan di environment manapun tidak
   pernah diedit — perubahan lanjutan selalu file baru.
5. Perbarui tipe aplikasi (`@types/`) dan dokumen produk proyek
   (`PRD.md` atau padanannya) **bila ada** dan berdampak fitur.
6. **Kolom waktu wajib `timestamptz`**, bukan `timestamp` tanpa zona
   waktu. Nilai yang disimpan adalah UTC; konversi ke zona perangkat
   dilakukan di client, bukan di database atau server.

---

## 8. PROTOKOL KETIDAKSESUAIAN

Jika kode yang sudah ada di proyek ternyata menyimpang dari dokumen
ini (pola lama, sebelum konvensi ini dibuat):

- Kode **baru** yang ditulis agen wajib ikut dokumen ini, bukan ikut
  pola lama yang menyimpang.
- Jangan diam-diam merapikan/me-refactor kode lama yang menyimpang di
  luar scope tugas yang diminta — itu melanggar Bagian 9 (Larangan)
  soal "mengubah berkas di luar scope tugas".
- Laporkan penyimpangan yang ditemukan ke pengguna sebagai catatan
  terpisah, biar pengguna yang putuskan mau dibiarkan atau dijadikan
  tugas refactor tersendiri.

Penyimpangan yang paling sering ditemukan:

- Fungsi murni generik di `lib/` atau `helpers/` padahal seharusnya
  di `utils/`, atau logika domain yang butuh akses database di `lib/`
  padahal seharusnya di `services/`.
- Instance library (`axios.create`, `pg.Pool`, `cloudinary.config`) di
  `helpers/` padahal seharusnya di `lib/`.
- Kolom waktu bertipe `timestamp` tanpa zona waktu, atau offset
  hardcode (`+07:00`) di kode.
- Ikon SVG dengan `fill="#..."`/`stroke="#..."` hardcode, atau
  `JSX.Element` (bukan `React.JSX.Element`).

---

## 9. LARANGAN

- Menambah dependensi baru tanpa persetujuan pengguna.
- Menghapus berkas tanpa alasan yang jelas dan terverifikasi.
- Mengubah berkas di luar scope tugas.
- Server Action atau Route Handler tanpa guard sesi/peran.
- Mutasi data di `_queries/`, atau memanggil `lib/pg.ts` dari
  komponen client.
- Menyisipkan input pengguna ke string SQL.
- `console.log` debugging tertinggal di kode.
- Komentar penjelasan logika dalam bahasa selain bahasa utama.
- Menggunakan `any` di TypeScript.
- Menulis nilai asli environment variable di kode.
- Hex warna/ukuran literal tersebar di komponen padahal ada token tema;
  termasuk `fill="#..."`/`stroke="#..."` di JSX SVG ikon — pakai
  `currentColor` dan atur warna dari `className`.
- `alert()`/`confirm()` native (gunakan toast/modal).
- Emoji sebagai ikon di UI, metadata, atau manifest (pakai SVG proyek
  atau `lucide-react`).
- Menyimpan waktu lokal (bukan UTC) di database, atau menulis offset
  zona waktu hardcode (`+07:00`) di kode.
- Menaruh konfigurasi/instance library pihak ketiga di `helpers/`,
  atau fungsi murni generik di `lib/` (lihat `STRUCTURE.md`).
- Commit dengan pesan di luar konvensi.

---

## 10. ALUR KERJA AGEN

```text
1. Baca instruksi tugas dari pengguna
         ↓
2. Baca dokumentasi proyek generik (bagian 1), plus dokumen
   spesifik proyek dan skema database bila ada dan relevan
   dengan tugas, termasuk bagian `SKILL.md` dan `UI.md` yang
   relevan
         ↓
3. Identifikasi berkas yang terpengaruh (page, query, action,
   komponen, route handler mana yang perlu disentuh)
         ↓
4. Periksa apakah berkas tersebut sudah ada
         ↓
5. Cek apakah tugas memerlukan perubahan skema database
         ↓
   CHECKPOINT: skema DB berubah, dependency baru, atau
   menyentuh keamanan (bagian 6)? → berhenti, tanya pengguna dulu
         ↓
6. Implementasi perubahan (minimal, sesuai scope, ikuti alur
   hulu → hilir di `SKILL.md` Bagian 1)
         ↓
7. Jalankan cek tipe (`tsc --noEmit`)
         ↓
8. Jalankan linter (`lint`) dan test relevan (bagian 4.5); untuk SQL
   raw baru, validasi sintaks bila DB scratch tersedia (`SKILL.md` 5.8)
         ↓
9. Self-check terhadap checklist `SKILL.md` Bagian 11 (dan `UI.md`
   Bagian 15 bila menyentuh UI)
         ↓
10. Laporkan perubahan ke pengguna, termasuk penyimpangan yang
    ditemukan (bagian 8) bila ada
         ↓
11. Jika pengguna setuju, buat commit sesuai konvensi
```
