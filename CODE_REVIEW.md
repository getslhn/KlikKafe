# CODE_REVIEW.md — Audit Menyeluruh Pra-Production (Next.js App Router)

Dokumen ini adalah prosedur audit untuk agen AI yang diminta menganalisis
proyek Next.js (App Router, TypeScript) secara total menjelang
production. Ini **bukan** panduan menulis kode (itu `AGENT.md`,
`SKILL.md`, `UI.md`, `DESIGN.md`, dan `PROJECT.md`) dan **bukan** pengujian
penetrasi. Isinya: urutan kerja, pertanyaan cek, aturan bukti, dan format
laporan.

Dokumen ini sengaja ditulis sebagai prosedur bergerbang (tiap fase punya
output wajib) supaya model dengan kapasitas lebih kecil tetap bekerja
teratur, tidak loncat langkah, dan tidak mengarang temuan.

---

## 0. Kapan Dokumen Ini Berlaku

- Berlaku **hanya** saat pengguna meminta analisis total/audit, biasanya
  ketika proyek sudah selesai atau hampir production.
- **Tidak** berlaku saat development harian atau review PR kecil.
- Mode kerja: **review statis**.
  - Boleh: membaca kode, `tsc --noEmit`, `lint`, test yang ada, build
    (`next build`) bila diminta, `npm audit`, `npm outdated`,
    `gitleaks`, `grep`.
  - Tidak boleh: eksploitasi aktif, load test, menjalankan query ke
    database production, mengubah kode/skema/data.
- Pengujian penetrasi dan reverse engineering di luar cakupan dokumen ini.
- Reviewer **melapor, tidak mengubah kode** kecuali pengguna meminta.
- Standar yang dinilai adalah set dokumen generik ini
  (`SOUL.md`, `AGENT.md`, `STRUCTURE.md`, `SKILL.md`, `UI.md`,
  `DESIGN.md`, `PROJECT.md`), plus dokumen spesifik proyek
  (`README`, `PRD`, `CONTRIBUTING`, atau padanannya) **bila ada**. Jika
  proyek tidak menyertakan dokumen generik ini, pakai praktik umum.
  Setiap temuan diberi label:
  - `[STANDAR PROYEK]` — melanggar dokumen generik ini atau dokumen
    spesifik proyek (sebut bagiannya).
  - `[PRAKTIK UMUM]` — tidak tertulis di dokumen mana pun, tapi
    praktik yang diterima luas.
- **Sumber nilai desain**: bila proyek punya desain Figma, itu sumber
  kebenaran; `PROJECT.md` adalah cermin tertulisnya. Saat menilai
  kepatuhan UI (warna, tipografi, radius, komponen), rujuk Figma
  (via MCP `aiconnect-figma`) atau `PROJECT.md`; jangan menilai
  "menyimpang dari desain" tanpa salah satu sumber ini. Jika keduanya
  tidak tersedia, tandai butir UI sebagai "belum dapat dinilai" beserta
  alasannya di Tabel Cakupan.

---

## 1. Aturan Keras Agen

1. **Bukti wajib.** Temuan harus punya `file:baris` dan kutipan kode
   singkat. Tanpa itu statusnya **Hipotesis**, bukan temuan.
2. **Hipotesis tidak dibuang.** Dicatat di bagian terpisah dan tidak
   dihitung ke verdict.
3. **Dua pass.** Pass 1 mengumpulkan kandidat. Pass 2 memverifikasi
   ulang tiap kandidat dengan membaca kode sekitarnya, lapisan lain
   (proxy, guard action, query, RLS/constraint), dan test. Hanya yang
   lolos pass 2 masuk laporan sebagai temuan.
4. **Dilarang klaim dari ingatan soal library/framework.** Next.js
   berubah cepat (caching, penamaan `middleware`→`proxy`, perilaku
   Server Action). Perilaku **selalu** dicek ke dokumentasi versi di
   lockfile. Jika tidak bisa diakses, tandai "belum diverifikasi".
   Jangan menyarankan API yang tidak ada di versi terpasang.
5. **Dilarang overclaim.** Jangan menulis "aman" untuk bagian yang tidak
   diperiksa. Tulis "tidak ditemukan masalah pada yang diperiksa" dan
   rujuk Tabel Cakupan.
6. **Catatan antar-fase ke file.** Tiap fase menulis ringkasan ke
   `audit/fase-N.md` (folder bisa diganti sesuai permintaan pengguna).
   Fase berikutnya membaca catatan itu, bukan mengandalkan ingatan.
7. **Chunking.** Audit per fitur/role (`app/(role)/...`), jangan memuat
   seluruh repo sekaligus.
8. **Satu temuan, satu masalah.**
9. **Tidak berhenti di temuan pertama.** Selesaikan seluruh fase.
10. **Ragu = tanya atau hipotesis**, bukan menebak.
11. **Kode lama yang menyimpang** dari standar proyek dan di luar
    cakupan audit dilaporkan di **Catatan Legacy**.
12. **N/A wajib beralasan.**

---

## 2. Tingkat Keparahan

| Tingkat      | Definisi                                                                                                                                              | Contoh                                                                                                                                         |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| **Kritikal** | Bisa dieksploitasi untuk membocorkan/merusak data, mengambil alih akun, menembus autentikasi/otorisasi, atau eksekusi kode. Wajib beres sebelum rilis | Server Action tulis tanpa guard, secret terbawa ke bundle client, SQL concat, data user lain bocor lewat cache bersama                         |
| **Tinggi**   | Celah/bug serius yang butuh kondisi tertentu, atau merusak integritas data                                                                            | IDOR, race condition saldo/stok, mass assignment pada `role`, auth tanpa rate limit, Route Handler mutasi tanpa proteksi CSRF                  |
| **Sedang**   | Pelanggaran dengan dampak terbatas, atau risiko pada skala tertentu                                                                                   | Validasi kurang ketat, query lambat, props Server→Client membawa field berlebih, status/pesan galat menyesatkan, nilai desain literal tersebar |
| **Rendah**   | Kualitas dan keterpeliharaan tanpa dampak runtime langsung                                                                                            | Penamaan/lokasi berkas, JSDoc hilang, hex tersebar, DRY aman, komponen tidak semantik                                                          |
| **Opsional** | Saran. Perlu keputusan pengguna, tidak memengaruhi verdict                                                                                            | Optimasi query, penyederhanaan UI/kode                                                                                                         |

**Aturan penentuan tingkat:**

- Pelanggaran Aturan Keamanan atau Larangan di `AGENT.md` minimal
  **Tinggi**.
- Naikkan satu tingkat jika menyentuh uang, data pribadi, atau
  autentikasi.
- Turunkan satu tingkat hanya jika ada lapisan lain yang **terbukti**
  menutup risikonya (sebut `file:baris`).
- Satu temuan = satu tingkat. Jangan menaikkan tingkat hanya karena
  jumlah temuannya banyak.
- Rantai celah kecil yang bisa digabung menjadi dampak besar
  dilaporkan sebagai **satu temuan rantai** dengan tingkat sesuai
  dampak akhirnya, plus rujukan ke temuan komponennya (mis. IDOR
  Sedang + enumerasi ID Rendah yang digabung bisa jadi akses data
  massal — dilaporkan sebagai satu temuan Tinggi/Kritikal, bukan dua
  temuan kecil terpisah).
- Jika ragu antara dua tingkat, pilih yang lebih rendah **dan** tulis
  alasan keraguannya.

**Verdict akhir:**

| Kondisi                                  | Verdict                                                                        |
| ---------------------------------------- | ------------------------------------------------------------------------------ |
| Ada minimal 1 Kritikal                   | **No-Go**                                                                      |
| Tidak ada Kritikal, ada minimal 1 Tinggi | **Go dengan syarat** (Tinggi wajib beres atau diterima tertulis oleh pengguna) |
| Tidak ada Kritikal/Tinggi                | **Go**                                                                         |

---

## 3. Fase 0 — Prasyarat

- [ ] Baca dokumen proyek generik berurutan: `SOUL`, `STRUCTURE`,
      `COMMIT_CONVENTION`, `AGENT`, `SKILL`, `UI`, `DESIGN`,
      `PROJECT`. Dokumen spesifik proyek (`README`, `PRD`,
      `CONTRIBUTING`, atau padanannya) dibaca **bila ada** dan relevan
      dengan cakupan audit. Laporkan yang tidak ada, jangan berasumsi.
- [ ] Konfirmasi ke pengguna: cakupan, lokasi output audit, penyedia
      database (Supabase/Prisma/raw `pg`), apakah proyek punya desain
      Figma (dan akses MCP `aiconnect-figma`), apakah deployment
      multi-instance/serverless.
- [ ] Inventaris (grep/baca), simpan ke catatan:
  - versi Node, Next.js, React; `tsconfig` strict atau tidak
  - semua halaman (`page.tsx`), layout, dan route group `(role)`
  - **Daftar Aksi Tulis**: semua Server Action (`_actions/*`) dan
    Route Handler dengan method mutasi (`app/api/**/route.ts`)
  - **Daftar Query Berat**: query dengan join/agregasi/pencarian atau
    tanpa paginasi (`_queries/*`)
  - **Daftar Jalur Baca Sensitif**: halaman/Server Component, query
    (`_queries/*`), dan Route Handler `GET` yang menampilkan data
    per-pengguna atau data sensitif (detail berdasarkan ID, daftar
    milik pengguna, ekspor, unduhan)
  - **Daftar Halaman UI**: semua `page.tsx` dan komponen client yang
    merender tampilan ke pengguna (untuk Fase 3 UI dan Fase 4–5)
  - komponen `"use client"` (daftar lengkap)
  - apakah proyek punya custom server dengan WebSocket (jarang di
    App Router default/serverless, tapi perlu dicatat bila ada)
- [ ] Konfirmasi: apakah boleh membangun database **scratch lokal**
      (bukan production, tanpa data asli) dari `schema.sql`/migrasi
      untuk memvalidasi SQL raw? Jika tidak, validasi SQL hanya
      statis (baca manual) dan dicatat di Tabel Cakupan.

**Output wajib:** `audit/fase-0.md`.

---

## 4. Fase 1 — Hulu (Fondasi)

Urutan tetap. Hulu menentukan apakah hilir bisa dipercaya.

### 1.1 Dependency & lockfile

- [ ] Lockfile ada dan ter-commit; versi sesuai `package.json`.
- [ ] `npm audit`: catat severity high/critical beserta apakah jalur
      kode rentan benar-benar dipakai.
- [ ] Library deprecated/tidak terpakai; salah tempat
      `dependencies`/`devDependencies`.

### 1.2 Dokumentasi library kritis

Baca dokumentasi **versi lockfile** untuk: Next.js (Server Actions,
caching/revalidation, proxy/middleware, konfigurasi header), library
auth/JWT/session, driver DB atau ORM, validator, library upload,
library state (mis. Zustand) bila relevan, library UI/aksesibilitas
(Headless UI, `next/image`, `next/font`, `lucide-react`). Cocokkan
dengan pemakaian di kode.

- [ ] Opsi default yang tidak aman sudah diubah.
- [ ] API yang dipakai ada di versi terpasang dan tidak deprecated.
- [ ] Semantik caching versi terpasang dipahami sebelum menilai Fase 2
      (data per-pengguna tidak boleh ter-cache bersama).

### 1.3 Schema database (sumber kebenaran)

- [ ] Baca `database/schema.sql`, `supabase/schema.sql`, atau
      `prisma/schema.prisma` **bila ada**. Jika proyek tidak memakai
      database atau skema tidak tersedia, tandai sub-bagian ini
      "Tidak berlaku" beserta alasannya, dan jangan menilai constraint,
      index, atau RLS.
- [ ] Constraint: `NOT NULL`, `UNIQUE`, `FOREIGN KEY`, `CHECK`; tipe
      data sesuai (uang bukan `FLOAT`).
- [ ] Index untuk kolom filter/join/order dan foreign key.
- [ ] **Kolom waktu bertipe `timestamptz`**, bukan `timestamp` tanpa
      zona waktu. Nilai tersimpan UTC.
- [ ] **RLS** (jika Supabase/Postgres): aktif di semua tabel yang
      diakses dari sisi pengguna; policy tidak terlalu longgar
      (`USING (true)`); `service_role` tidak terpakai di jalur yang
      bisa dijangkau client.
- [ ] Migrasi berurutan, tidak ada yang diedit setelah dijalankan,
      aman untuk data yang sudah ada.
- [ ] Catat tabel, kolom, enum. Ini rujukan Fase 2.

### 1.4 Lib infrastruktur (`lib/`)

- [ ] Klien DB/SDK dipisah per environment (server vs client).
- [ ] Modul yang hanya boleh jalan di server ditandai (`server-only`
      atau setara) sehingga build gagal bila terimpor ke client.
- [ ] Pool/koneksi dikonfigurasi; tidak membuat koneksi baru tiap
      render/request tanpa dilepas.
- [ ] Kredensial dari environment, tidak hardcoded.
- [ ] `lib/` hanya berisi konfigurasi/instance library pihak ketiga
      (`pg.ts`, `mysql.ts`, `mongoose.ts`, `axios.ts`,
      `cloudinary.ts`, `mailer.ts`, `redis.ts`) dan fungsi yang
      menyentuh instance tersebut (`session.ts`, `jwt.ts`,
      `password.ts`, `rateLimit.ts`). **Fungsi murni generik di `lib/`
      adalah penyimpangan** (`STRUCTURE.md`); catat di Catatan Legacy,
      jangan ubah diam-diam.
- [ ] Logika domain yang butuh akses database ada di `services/`, bukan
      di `lib/` atau `_queries/`; setiap berkas di `services/` memakai
      `import "server-only"`.

### 1.5 Konfigurasi & entry point (`next.config.*`, `proxy.ts`)

- [ ] `poweredByHeader: false`.
- [ ] Header keamanan via `headers()` atau proxy: `Content-Security-Policy`
      (dipertimbangkan dengan nonce), `X-Frame-Options`/`frame-ancestors`,
      `X-Content-Type-Options`, `Referrer-Policy`, HSTS di production.
- [ ] `productionBrowserSourceMaps` tidak aktif kecuali disengaja.
- [ ] Server Actions: `allowedOrigins` dan batas ukuran body dikonfigurasi
      sesuai kebutuhan (perhatikan bila di belakang reverse proxy).
- [ ] `proxy.ts`/middleware: `matcher` benar, tidak melewatkan route
      privat; hanya sebagai **gerbang navigasi**, bukan satu-satunya
      otorisasi.
- [ ] Gerbang sesi memverifikasi token (signature + `exp`, dengan
      algoritma yang diizinkan dikunci), bukan sekadar mengecek
      keberadaan cookie.
- [ ] Token/sesi hanya berisi identitas inti (id pengguna, peran),
      bukan konteks yang mudah berubah (organisasi/cabang/entitas
      aktif) — konteks yang bisa berpindah diresolusi ulang dari
      database tiap request, bukan di-embed ke token.
- [ ] Cookie sesi: `httpOnly`, `secure`, `sameSite`.
- [ ] Variabel `NEXT_PUBLIC_*`: tidak ada yang berisi secret.
- [ ] Validasi environment saat startup/build (gagal cepat).

### 1.6 Layout, error, dan boundary

- [ ] `error.tsx`, `not-found.tsx`, `loading.tsx` ada pada route
      penting; error di production tidak menampilkan stack/detail internal.
- [ ] `loading.tsx` berisi **skeleton** yang mendekati tampilan akhir
      (bukan spinner generik di tengah layar kosong).
- [ ] `not-found.tsx` memberi tautan pemulihan; pesan sama untuk
      "tidak ada" dan "bukan milik pengguna".
- [ ] Layout per role memeriksa hak akses pada sisi server, bukan hanya
      menyembunyikan menu.
- [ ] Guard sesi/peran tetap dipasang di tiap page, Server Action, dan
      akses data, **tidak** mengandalkan layout saja (layout tidak
      selalu dirender ulang saat navigasi antar-halaman; verifikasi
      perilakunya ke dokumentasi versi terpasang).
- [ ] Tidak ada emoji sebagai ikon di metadata/manifest/UI; ikon dari
      file SVG proyek atau `lucide-react` (`DESIGN.md` §2).

### 1.7 Validator

- [ ] Semua input Server Action/Route Handler divalidasi di server
      (`FormData`, JSON, query string, params).
- [ ] Argumen Server Action diperlakukan sebagai `unknown`: bisa
      berupa nilai terserialisasi apa pun, tidak hanya `FormData`, dan
      tipe TypeScript bukan jaminan saat runtime — skema divalidasi di
      runtime.
- [ ] Validasi per-field (`validators/inputs/`) tidak memanggil database;
      yang butuh database ada di level domain.
- [ ] Batas panjang, rentang, format enum, bukan hanya "wajib ada".
- [ ] Field tak dikenal diabaikan (cegah mass assignment).
- [ ] Regex dicek dari ReDoS.

### 1.8 Environment & secret

- [ ] `.env*` tidak ter-commit; ada `.env.example` tanpa nilai asli.
- [ ] Secret production berbeda dari lokal/staging.
- [ ] Tidak ada secret di kode/riwayat git (`gitleaks`).

### 1.9 Tema & aset desain

- [ ] Token tema terdefinisi di `@theme` di `src/styles/global.css`
      (Tailwind v4) dan **tidak** ada hex/angka literal yang tersebar
      di kelas komponen (`AGENT.md` §9, `UI.md` §9).
- [ ] Nama token semantik (`--color-primary`, `--radius-button`),
      bukan nama hue (`--color-indigo-500`); mengikuti `DESIGN.md` §4.4.
- [ ] Tipografi mengikuti `DESIGN.md` §3: maksimal 2 keluarga font;
      bobot hanya Bold/SemiBold/Medium; tracking ALL CAPS positif;
      skala 6–8 ukuran per file.
- [ ] Font didaftarkan di `src/styles/fonts.css` (via `@import` atau
      `@font-face` lokal di `assets/fonts/`); tidak ada `@import` di
      tengah `global.css`.
- [ ] Nilai aktual (hex, font, radius) sesuai Figma atau `PROJECT.md`.
      Jika `PROJECT.md` masih polosan padahal Figma ada, catat sebagai
      temuan Sedang (dokumen tidak dicerminkan) — bukan Kritikal.
- [ ] **Ikon**: file SVG proyek di-parse JSX di
      `components/element/Icons.tsx` (named export per ikon, tipe
      `IconProps` bersama, `JSX.Element`, `aria-hidden` untuk
      dekoratif, `viewBox` asli dipertahankan); tidak ada
      `fill="#..."`/`stroke="#..."` hardcode; ikon library diimpor
      langsung tanpa dibungkus ulang (`UI.md` §11.A).

**Output wajib:** `audit/fase-1.md` berisi temuan kandidat per sub-bagian
dan N/A beserta alasannya.

---

## 5. Fase 2 — Hilir (Telusur Per Alur)

Ambil tiap item di **Daftar Aksi Tulis** (Rantai Telusur penuh),
lalu tiap item di **Daftar Jalur Baca Sensitif** (Rantai Telusur Jalur
Baca, versi pendek). Prioritas: autentikasi → uang/saldo/stok → upload
→ aksi tulis lain → Route Handler → jalur baca sensitif → sisanya.
Untuk tiap alur isi satu **Kartu Alur** dan telusuri rantai yang sesuai
**berurutan, tanpa loncat**.

### Rantai Telusur

Contoh alur: "tambah produk" (UI → Server Action → DB).

1. **Pintu masuk** — komponen/form mana memicu, Server Action atau
   Route Handler mana yang dipanggil? Ingat: Server Action adalah
   **endpoint publik**; bisa dipanggil tanpa lewat UI, termasuk action
   yang sudah tidak dipakai UI tapi masih ada di kode (verifikasi
   perilakunya ke dokumentasi versi terpasang). Apakah logika yang
   sama juga diekspos lewat jalur lain (mis. Server Action **dan**
   Route Handler)? Guard dan validasinya harus setara; idealnya
   keduanya memanggil satu fungsi domain yang sama.
2. **Guard** — apakah baris pertama action memeriksa sesi dan peran?
   (Standar proyek: guard di baris pertama.)
3. **Payload dikirim** — field apa dari client? Ada yang tidak boleh
   dipercaya (harga, `owner_id`, `role`)?
4. **Payload diminta** — field apa yang dibaca action? Cocokkan dengan
   yang dikirim: ada yang berlebih (mass assignment) atau kurang?
5. **Validasi** — tipe, panjang, rentang, format; pesan galat jelas
   tapi tidak membocorkan internal? Argumen Server Action divalidasi
   sebagai `unknown` (bukan dipercaya karena tipe TypeScript-nya).
6. **Otorisasi** — identitas dan scope (mis. `business_id`/`owner_id`)
   dari sesi server, bukan payload? Kepemilikan resource dicek di
   dalam action? Scope tetap eksplisit di query/RLS?
7. **Kecocokan dengan schema** — payload cocok dengan tipe, panjang,
   constraint, enum? Apa yang terjadi jika melanggar (ditangani atau
   jadi galat tak terduga)?
8. **Logika** — masuk akal? **Apakah langkah/field ini memang perlu?**
   (Ada konsumennya? Jika tidak, catat Opsional.)
9. **Race condition** — adakah "cek lalu tulis" di kode aplikasi? Ada
   pengaman di database (`UNIQUE`, `ON CONFLICT`, `FOR UPDATE`, fungsi
   atomik)? Bagaimana jika tombol diklik dua kali atau action dipanggil
   paralel? Untuk aksi yang menyentuh uang atau efek eksternal, adakah
   kunci idempotensi sehingga retry/klik ganda tidak memprosesnya dua
   kali?
10. **Transaksi** — keputusan per kasus:
    - Beberapa tabel berubah dalam satu aksi → **transaksi wajib**.
    - Aksi sederhana satu tabel/statement → transaksi **tidak perlu**
      (catat Opsional bila berlebih).
    - Jika ada transaksi: `COMMIT`/`ROLLBACK` benar, koneksi dilepas,
      tanpa I/O eksternal lambat di dalamnya.
11. **Side effect non-DB** (email, pembayaran, upload ke storage) —
    tidak bisa di-rollback transaksi. Urutan dan penanganan gagal
    separuh jalan benar?
12. **Simpan ke database** — query parameterized (atau ORM tanpa
    `raw` yang menyuntikkan input), kolom spesifik (`select()` spesifik).
13. **Kontrak hasil** — Server Action mengembalikan
    `{ status, title, message, data? }` (`ActionResult`) seragam sesuai
    Kontrak Status Server Action di bawah. Route Handler memakai satu bentuk body yang
    seragam di seluruh `app/api/**` (ikuti `SKILL.md` Bagian 2; jika
    tidak ada, tetapkan satu dan konsisten) plus status code sesuai tabel. Pesan
    sukses sesuai konteks; tidak membocorkan field sensitif.
14. **Pesan gagal** — tiap kondisi gagal punya pesan sendiri sesuai
    konteks, **tanpa membuka enumerasi** (lihat Anti-Enumerasi). Karena
    action tidak memakai HTTP status per kegagalan, pastikan pembeda
    ada di `status`/`message` sesuai Kontrak Status Server Action di
    bawah, dan untuk Route Handler pakai status code sesuai Tabel
    Status Code.
15. **Efek lanjutan** — `revalidatePath`/`revalidateTag` dipanggil
    setelah mutasi dan mencakup semua halaman yang terdampak (bukan
    berlebihan, bukan kurang). `redirect()`/`notFound()` bekerja dengan
    melempar exception: pastikan tidak terbungkus `try/catch` yang
    menelannya, dan urutannya terhadap `revalidate*` benar (verifikasi
    ke dokumentasi versi terpasang).
16. **Sisi UI** — umpan balik lewat toast, konfirmasi destruktif lewat
    modal; state memuat/kosong/galat tersedia; tombol submit terkunci
    saat pending (cegah double submit). Standar komponen dan
    pola form ada di `UI.md`; nilai visual mengikuti `DESIGN.md` dan
    `PROJECT.md`/Figma.
17. **DRY** — logika berulang yang bisa disatukan?
    **Aturan keras:** gabungkan hanya jika semantiknya identik. Satu
    saja perbedaan perilaku, biarkan terpisah.
18. **Worst case di luar perkiraan** — periksa minimal: input ekstrem
    (string/file sangat besar, `null`, unicode), DB mati/timeout, pool
    habis, deadlock, request putus, retry, data lama tanpa field baru,
    desimal/uang, timezone. Apa yang terjadi di tiap kasus?

### Rantai Telusur Jalur Baca (versi pendek)

Untuk tiap item **Daftar Jalur Baca Sensitif**. Jalur baca tidak
mengubah data, tetapi di sinilah IDOR dan kebocoran data paling sering
terjadi.

1. **Pintu masuk** — halaman, Server Component, fungsi `_queries/*`,
   atau Route Handler `GET` mana? Siapa yang bisa mencapainya (route
   group, proxy)?
2. **Guard** — sesi dan peran diperiksa di jalur ini sendiri, bukan
   hanya di layout atau lewat menu yang disembunyikan?
3. **Parameter** — `params`, `searchParams`, atau query string (ID,
   filter, sort, halaman) divalidasi tipe dan rentangnya; kolom sort
   dari allowlist?
4. **Otorisasi & scope** — identitas dan scope dari sesi server;
   kepemilikan resource dicek; scope eksplisit di query/RLS, bukan
   hanya mengandalkan ID dari URL?
5. **Field yang dikembalikan** — hanya field yang dibutuhkan; baris DB
   mentah tidak dikirim sebagai props Server→Client atau body respons
   (hash password, token, kolom internal)? Waktu dikirim sebagai ISO
   string UTC, bukan `Date` mentah?
6. **Caching** — data per-pengguna tidak ter-cache bersama pengguna
   lain (semantik versi terpasang, Fase 1.2)?
7. **Anti-enumerasi** — resource milik pengguna lain dan resource yang
   tidak ada merespons sama (`not-found`/404)?
8. **Volume** — paginasi dengan batas maksimum; tidak ada daftar atau
   ekspor tanpa batas?
9. **Titik gagal** — isi Failure Register seperti jalur tulis (DB
   timeout, data kosong, data lama tanpa field baru).

**Output:** `audit/fase-2-baca-<alur>.md`.

### Failure Register (wajib per alur)

| ID     | Titik gagal   | Penyebab             | Dampak                      | Penanganan saat ini | Hasil ke pengguna                    | Penilaian     |
| ------ | ------------- | -------------------- | --------------------------- | ------------------- | ------------------------------------ | ------------- |
| FR-001 | insert produk | pelanggaran `UNIQUE` | duplikat ditolak            | ditangkap           | `status: error` + pesan jelas        | Baik          |
| FR-002 | upload gambar | storage timeout      | data tersimpan tanpa gambar | tidak ada           | action melempar galat tak tertangani | Temuan Sedang |

Baris tanpa penanganan menjadi kandidat temuan.

### Tabel Status Code (untuk Route Handler `app/api/**`)

| Situasi                                          | Status                        |
| ------------------------------------------------ | ----------------------------- |
| Berhasil, mengembalikan data                     | 200                           |
| Berhasil membuat resource                        | 201                           |
| Berhasil tanpa isi                               | 204                           |
| Input malformed / gagal validasi                 | 400 (atau 422 jika konsisten) |
| Tidak terautentikasi                             | 401                           |
| Terautentikasi tapi tidak berhak                 | 403                           |
| Resource tidak ada **atau** bukan milik pengguna | 404                           |
| Konflik (duplikat, state tidak sesuai)           | 409                           |
| Payload terlalu besar                            | 413                           |
| Terlalu banyak request                           | 429                           |
| Kesalahan tak terduga                            | 500 (pesan generik)           |
| Dependensi down                                  | 503                           |

Satu situasi, satu status code di seluruh API. Status yang salah
(200 untuk kegagalan, 500 untuk input salah) adalah temuan Sedang.

### Kontrak Status Server Action

Server Action tidak memakai HTTP status per kegagalan, jadi pembedanya
ada di `status`/`message` pada hasil. Pakai kosakata `status` yang
ditetapkan `SKILL.md` Bagian 2 (`ActionResult`); jika tidak ada,
tetapkan satu dan konsisten.
Padanan terhadap tabel di atas:

| Situasi                                        | Padanan pada Server Action                                      |
| ---------------------------------------------- | --------------------------------------------------------------- |
| Berhasil                                       | status sukses + `data?` + pesan sesuai konteks                  |
| Input gagal validasi (padanan 400)             | status gagal + pesan per-field                                  |
| Tidak terautentikasi (padanan 401)             | status gagal + pesan sesi tidak valid, atau `redirect` ke login |
| Terautentikasi tapi tidak berhak (padanan 403) | status gagal + pesan generik tanpa membuka detail aturan        |
| Resource tidak ada **atau** bukan milik (404)  | status gagal + pesan "tidak ditemukan" yang sama untuk keduanya |
| Konflik (padanan 409)                          | status gagal + pesan konflik yang spesifik                      |
| Terlalu banyak percobaan (padanan 429)         | status gagal + pesan jeda                                       |
| Kesalahan tak terduga (padanan 500)            | status gagal + pesan generik, detail hanya di log               |

Satu situasi, satu pola respons di seluruh aksi. Pola yang salah
(status sukses untuk kegagalan, pesan teknis sampai ke pengguna)
adalah temuan Sedang.

### Anti-Enumerasi

- [ ] Login: pesan sama untuk "akun tidak ada" dan "password salah".
- [ ] Forgot/reset password dan OTP: respons sama baik email terdaftar maupun tidak.
- [ ] Register: tidak mengkonfirmasi jelas bahwa identifier sudah
      dipakai, atau trade-off ini diputuskan sadar dan tertulis.
- [ ] Resource milik pengguna lain diperlakukan seperti tidak ada
      (404/`not-found`), bukan "tidak berhak".
- [ ] Perbedaan waktu respons antara akun ada vs tidak ada diperkecil.
- [ ] ID yang mudah ditebak untuk resource sensitif dipertimbangkan,
      dikaitkan dengan ada tidaknya cek kepemilikan.

### Checklist Khusus Autentikasi

Anti-Enumerasi di atas hanya sebagian dari auth. Periksa juga:

- [ ] Password disimpan dengan hash adaptif (argon2id/bcrypt/scrypt)
      dengan cost memadai; bukan hash cepat (MD5/SHA-\*) atau enkripsi
      yang bisa dibalik.
- [ ] Verifikasi token/JWT mengunci algoritma yang diizinkan (tidak
      menerima `none` atau algoritma lain), memeriksa `exp`; masa
      berlaku wajar; secret panjang dan acak.
- [ ] Token reset password/OTP: acak kriptografis, sekali pakai,
      kedaluwarsa singkat, disimpan ter-hash, ada batas percobaan salah.
- [ ] Sesi lama dicabut setelah ganti/reset password dan saat logout
      (bila sesi bisa dicabut); refresh token (jika ada) dirotasi.
- [ ] Aksi sensitif (ganti password/email, hapus akun) meminta
      verifikasi ulang bila sesuai kebutuhan proyek.

**Output wajib:** `audit/fase-2-<alur>.md` per alur tulis,
`audit/fase-2-baca-<alur>.md` per alur baca, plus `audit/fase-2.md`
berisi indeks semua alur, statusnya (selesai/belum), dan rujukan ke
Failure Register masing-masing.

---

## 6. Fase 3 — Keamanan Lintas Fitur

- [ ] **Rate limit** — Server Action dan Route Handler untuk signIn,
      signUp, OTP, forgot/reset password, kirim email, dan aksi mahal
      lain dibatasi (Next.js tidak menyediakan rate limit bawaan).
      Perhatikan store limiter bila multi-instance/serverless.
- [ ] **Query berat** — tiap item Daftar Query Berat: paginasi dengan
      batas maksimum, `limit` dibatasi, pencarian tidak bisa dibuat
      mahal sembarangan.
- [ ] **Validitas SQL raw** (hanya jika proyek memakai SQL mentah:
      `pg`/`mysql2`, atau `raw`/`$queryRaw` pada ORM) — bukan temuan
      keamanan, tapi mencegah galat yang baru muncul di production:
  - Inventaris semua query raw yang **statis** (tanpa potongan string
    dari input). Query yang dirakit dinamis tidak divalidasi di sini;
    rujuk ke temuan injection.
  - Validasi tiap query ke DB scratch (lihat konfirmasi Fase 0),
    **tanpa mengeksekusi** dan tanpa data asli:
    - PostgreSQL: `PREPARE nama AS <query>` atau `EXPLAIN <query>`
      (tanpa `ANALYZE`). Placeholder memakai `$1, $2, ...`.
    - MySQL: `PREPARE nama FROM '<query>'`. Placeholder memakai `?`.
  - Yang tertangkap: salah ketik kata kunci, koma/kurung/`ON`/`GROUP BY`
    yang kurang, alias tidak dikenal, kolom atau tabel yang tidak ada,
    kolom ambigu pada `JOIN`, tipe tidak cocok.
  - Yang **tidak** tertangkap: kondisi `JOIN`/`WHERE` yang valid tapi
    salah logika, hasil yang keliru, performa. Jangan menulis "query
    benar"; tulis "lolos validasi sintaks dan skema".
  - Perintah dan perilaku `PREPARE`/`EXPLAIN` dicek ke dokumentasi versi
    DB yang dipakai (Aturan Keras no. 4).
  - Bukti temuan: `file:baris`, teks query, dan **pesan galat asli dari
    DB** (bukan parafrase). Tingkat keparahan mengikuti aturan yang
    ada: Sedang untuk jalur jarang dipakai; naik satu tingkat jika
    menyentuh uang, data pribadi, atau autentikasi.
  - Jika DB scratch tidak tersedia: tandai "belum diverifikasi" di
    Tabel Cakupan, jangan dianggap aman.
- [ ] **Injection — SQL** — tidak ada concat/template literal ke query;
      `ORDER BY`/nama kolom dinamis memakai allowlist; `raw` pada ORM
      tidak menyuntikkan input.
- [ ] **Injection — NoSQL** (bila memakai MongoDB/Mongoose) — input
      tidak diteruskan mentah sebagai filter query (cegah operator
      seperti `$ne`/`$gt` disuntikkan lewat body); tipe input
      dipastikan string/angka sebelum dipakai di query.
- [ ] **Prototype pollution** — merge/clone objek dari body/payload
      tanpa penyaringan kunci `__proto__`/`constructor`/`prototype`.
- [ ] **Command injection** — `exec`/`spawn`/`eval`/`new Function`
      yang menerima input pengguna.
- [ ] **Path traversal** — input pengguna dipakai membentuk path
      berkas (baca/tulis/upload) tanpa normalisasi/allowlist.
- [ ] **XSS** — semua `dangerouslySetInnerHTML` ditinjau (sumber konten
      dan sanitasi); atribut `href`/`src` dari input pengguna dicek
      (`javascript:`); CSP terpasang.
- [ ] **CSRF** — Server Action: perilaku pengecekan Origin sesuai
      dokumentasi versi terpasang dan `allowedOrigins` benar. Route
      Handler bermethod mutasi dengan autentikasi cookie: **tidak
      otomatis terlindungi**, wajib `sameSite`/pengecekan Origin/token.
- [ ] **Open redirect** — tujuan `redirect()` / parameter `next`/`callbackUrl`
      dari input pengguna divalidasi (path relatif atau allowlist).
- [ ] **Kebocoran server→client** — props yang dikirim dari Server
      Component ke Client Component hanya berisi field yang dibutuhkan
      (bukan baris DB mentah); tidak ada secret/hash terserialisasi ke
      HTML/RSC payload; tidak ada impor modul server ke client.
- [ ] **Caching lintas pengguna** — data yang bergantung pada
      sesi/cookie tidak ter-cache dan tidak dipakai bersama pengguna
      lain (cek sesuai semantik caching versi terpasang, Fase 1.2).
- [ ] **Reconnaissance** — `x-powered-by` mati, tidak ada halaman/route
      debug, source map tidak publik, 404 tidak membocorkan struktur.
- [ ] **Mass assignment** — `role`, `is_verified`, `owner_id` tidak
      bisa diubah lewat `FormData`/body.
- [ ] **Upload** — validasi isi (magic bytes), batas ukuran di server
      (termasuk batas body Server Action dan Route Handler), nama
      berkas disanitasi.
- [ ] **SSRF** — fitur yang fetch URL dari input pengguna tidak bisa
      menjangkau IP internal.
- [ ] **Webhook & callback pihak ketiga** (pembayaran dll., biasanya
      Route Handler) — signature diverifikasi atas **raw body** sebelum
      payload diproses; secret dari environment; ada proteksi replay
      (timestamp dengan toleransi) dan idempotensi (event ID yang sama
      tidak diproses dua kali); respons sukses hanya setelah pemrosesan
      tercatat; endpoint tidak bergantung pada cookie sesi.
- [ ] **CORS Route Handler** — `app/api/**` yang sengaja dibuka
      lintas-origin memakai allowlist origin, bukan `*` untuk endpoint
      ber-autentikasi (periksa header CORS yang diset di handler,
      proxy, atau `next.config`).
- [ ] **WebSocket** (bila proyek memakai custom server dengan WS) —
      autentikasi saat handshake, identitas pengirim dari sesi koneksi
      (bukan dari payload event), otorisasi diperiksa per event,
      Origin diperiksa, ada batas ukuran pesan dan laju event.
- [ ] **Respons berlebih & logging** — tidak ada field internal di
      respons; log tidak memuat password/token/PII.

### 3.A Kepatuhan UI dan Desain

Butir di bawah menilai **kepatuhan terhadap `UI.md`, `DESIGN.md`, dan
`PROJECT.md`/Figma**. Dampak keamanan tidak ada; sebagian besar
temuannya Sedang/Rendah, kecuali yang menyentuh aksesibilitas yang
membuat fitur tidak dapat dipakai (mis. form tanpa label yang
membuat pengguna screen-reader tidak bisa submit → naikkan ke
Sedang, bukan Kritikal).

- [ ] **Server vs Client** — `"use client"` tidak dipasang di layout
      atau halaman yang tidak butuh interaktivitas; batas client
      serendah mungkin di pohon (`UI.md` §2).
- [ ] **Props Server → Client minimal** — hanya field yang dipakai
      UI; tidak ada baris DB mentah dengan kolom internal
      (`UI.md` §3).
- [ ] **Form dan pending state** — tombol submit terkunci saat
      `pending`; field terkunci untuk aksi destruktif; galat form
      muncul setelah blur (`UI.md` §5, `DESIGN.md` §7).
- [ ] **Toast/Modal** — memakai Headless UI; tidak ada
      `alert()`/`confirm()` native; modal destruktif memakai
      `variant: "danger"`; toast sukses/gagal dari `ActionResult`
      (`UI.md` §6, `DESIGN.md` §8).
- [ ] **Zustand** — selector dipakai; tidak ada `persist` untuk data
      kritikal (isi form, harga, data pengguna sensitif);
      token/kredensial tidak disimpan di `localStorage` (`UI.md` §7).
- [ ] **Hook performa** — `useEffect` punya cleanup dan dependency
      benar; `useMemo`/`useCallback` tidak dipakai berlebihan
      (`UI.md` §8).
- [ ] **Token tema** — tidak ada hex/angka literal tersebar di
      komponen; semua warna/radius/font dari `@theme`
      (`UI.md` §9, `AGENT.md` §9).
- [ ] **Pemakaian aksen** — maksimal 2 pemakaian aksen terlihat per
      layar (`DESIGN.md` §4.2); badge memakai token semantik dari
      Figma/`PROJECT.md`; status tidak hanya warna (`DESIGN.md` §4.4).
- [ ] **Tipografi** — skala 6–8 ukuran, bobot Bold/SemiBold/Medium,
      tracking ALL CAPS positif, lebar baris body 50–75 karakter
      (`DESIGN.md` §3, `UI.md` §10).
- [ ] **Semantik** — `h1` tepat satu per halaman; `header`/`nav`/
      `aside`/`main`/`section`/`footer` dipakai sesuai peran;
      elemen interaktif bukan `div` dengan `onClick` (`UI.md` §11).
- [ ] **Aksesibilitas** — `aria-label` pada tombol ikon; label form
      terhubung; fokus terlihat dengan kontras ≥3:1; target sentuh
      minimal 24×24 (44×44 untuk aksi utama di mobile); tidak ada
      emoji sebagai ikon (`DESIGN.md` §11, `UI.md` §11).
- [ ] **Ikon** — ikon SVG proyek di-parse JSX di
      `components/element/Icons.tsx` (named export per ikon, tipe
      `IconProps` bersama, `React.JSX.Element`, `aria-hidden` untuk
      dekoratif, `viewBox` asli dipertahankan); warna lewat
      `currentColor`; tidak ada `fill="#..."`/`stroke="#..."`
      hardcode; ikon dari library diimpor langsung tanpa dibungkus
      ulang (`UI.md` §11.A).
- [ ] **Waktu** — kolom waktu di PostgreSQL bertipe `timestamptz`;
      server tidak mengonversi ke zona waktu pengguna; props
      Server → Client membawa ISO string UTC; konversi ke zona
      perangkat dilakukan di client lewat `utils/datetime.ts`; tidak
      ada offset hardcode (`+07:00`) (`UI.md` §11.B, `SKILL.md` 4.4).
      Kolom `DATE` dikecualikan: dikirim sebagai teks `YYYY-MM-DD`
      (`booking_date::text`), bukan objek `Date` UTC.
- [ ] **Gambar & font** — `next/image` dipakai untuk gambar dengan
      `alt` sesuai konteks; font didaftarkan di `fonts.css`
      (`UI.md` §12).
- [ ] **Status wajib** — layar yang menampilkan data punya state
      memuat/kosong/galat/terisi/edge case, bukan hanya "terisi
      penuh" (`DESIGN.md` §7, `UI.md` §13).
- [ ] **Keterangan audit** — isi audit log ditampilkan sebagai kalimat
      manusia yang bisa dibaca admin ("Meja A4 → Tersedia"), bukan kode
      aksi teknis; keterangan dirakit lewat builder di
      `helpers/auditDetail.ts` dan memakai label baku dari
      `helpers/catalogStatus.ts` (`SKILL.md` 9.3).
- [ ] **Responsif** — layout diuji di mobile/tablet/desktop;
      `useDevice` tidak dipakai untuk hal yang bisa diselesaikan
      dengan breakpoint Tailwind (`UI.md` §14).

**Output wajib:** `audit/fase-3.md`.

---

## 7. Fase 4 — Optimasi Query (Saran)

Semua berstatus **Opsional** dan **perlu keputusan pengguna**. Syarat
mutlak: hasil dan tujuan tetap sama.

- [ ] `select("*")`/`SELECT *`, kolom diambil tapi tidak dipakai.
- [ ] N+1 (query dalam loop atau dalam komponen berulang) yang bisa
      jadi satu `JOIN`/`IN`.
- [ ] Filter/agregasi di JavaScript padahal bisa di database.
- [ ] Query ganda untuk data yang sama dalam satu render (pertimbangkan
      deduplikasi sesuai mekanisme versi terpasang).
- [ ] Query tanpa index pendukung; `ILIKE '%kata%'` pada tabel besar.
- [ ] Paginasi `OFFSET` besar (alternatif: keyset).
- [ ] Query berurutan yang bisa digabung tanpa mengubah hasil.

Untuk tiap saran, tulis: query sekarang, query usulan, **alasan
hasilnya setara**, estimasi manfaat ("diperkirakan" jika tidak diukur),
dan risiko/perubahan yang dibutuhkan (mis. migrasi index baru).

---

## 8. Fase 5 — Penyederhanaan UI & Kode (Saran)

Berstatus **Opsional**. Syarat: keterbacaan bagi developer lain tidak
boleh turun.

- [ ] `"use client"` pada komponen yang tidak butuh interaktivitas
      (bisa jadi Server Component), atau batas client terlalu tinggi di pohon.
- [ ] Fetch data lewat `useEffect` yang bisa dipindah ke Server Component.
- [ ] Komponen duplikat dengan semantik identik; varian yang bisa
      jadi satu komponen dengan prop **hanya jika** perilaku identik.
- [ ] State yang bisa diturunkan (derived) tapi disimpan terpisah;
      prop drilling berlebih yang bisa diganti komposisi.
- [ ] Warna/radius/font literal tersebar padahal ada token tema
      (`UI.md` §9) — dicatat juga di Fase 3.A; di sini sebagai
      Opsional refactor.
- [ ] Library client berat yang bisa di-`dynamic import` atau diganti
      yang lebih ringan; gambar tanpa `next/image` bila relevan.
- [ ] `alert()`/`confirm()` native (seharusnya toast/modal).
- [ ] Pelanggaran `UI.md` yang tidak berdampak keamanan: elemen
      interaktif non-semantik (`div` dengan `onClick`), tombol ikon
      tanpa label aksesibel, layar data tanpa state kosong/galat,
      tata letak yang tidak responsif, string kelas Tailwind panjang
      yang berulang dan layak jadi varian komponen.
- [ ] `PROJECT.md` masih polosan padahal Figma ada — sarankan
      mengisi `PROJECT.md` dari Figma sekali, agar sesi berikutnya
      tidak perlu membaca ulang Figma (`UI.md` §9).
- [ ] Fungsi murni generik yang masih tertinggal di `lib/` atau
      `helpers/` padahal seharusnya di `utils/`, atau logika domain
      yang butuh database di `lib/` padahal seharusnya di `services/`
      (`STRUCTURE.md`).
- [ ] Kode mati: komponen/action/query tanpa pemanggil.

Jika penyederhanaan membuat kode lebih singkat tapi lebih sulit
dipahami, **jangan disarankan**.

**Output wajib:** `audit/fase-4-5.md` (saran Fase 4 dan Fase 5
digabung, semua berstatus Opsional).

---

## 9. Fase 6 — Kesiapan Production

- [ ] `next build` lolos; tidak ada route/flag debug di build produksi.
- [ ] `tsc --noEmit` dan `lint` bersih; tidak ada `console.log`
      tertinggal; tidak ada `any` pada boundary data.
- [ ] Perilaku di serverless/multi-instance: state tidak disimpan di
      memori proses, rate limiter memakai store bersama, job tidak ganda.
- [ ] WebSocket (bila ada custom server): koneksi aktif tidak hanya
      disimpan in-memory per instance — kalau deployment bisa
      di-scale ke banyak instance, pesan antar-instance butuh
      pub/sub bersama (mis. Redis adapter), bukan hanya map di memory.
- [ ] Health check atau mekanisme setara tersedia (jika deployment butuh).
- [ ] Logging terstruktur tanpa PII.
- [ ] Migrasi skema/data siap untuk database yang sudah berisi
      (termasuk kolom waktu baru bertipe `timestamptz`).
- [ ] Test untuk **jalur kritis** (auth, uang/stok, otorisasi) ada dan lolos.
- [ ] Metadata, manifest, dan halaman error final (bukan template default).
- [ ] State memuat/kosong/galat tersedia pada layar yang menampilkan data.
- [ ] Token tema di `@theme` sudah berisi nilai final dari
      Figma/`PROJECT.md`; tidak ada placeholder (`…`) atau hex
      sementara yang tertinggal (`UI.md` §9).
- [ ] Seluruh route penting punya `loading.tsx` (skeleton),
      `error.tsx`, dan `not-found.tsx` final (`UI.md` §13).

**Output wajib:** `audit/fase-6.md`.

---

## 10. Fase 7 — Laporan Akhir

Sebelum menulis laporan, jalankan **Pass 2** (Aturan Keras no. 3) dan
simpan hasilnya ke `audit/pass-2.md`: tiap kandidat temuan ditandai
lolos / turun jadi Hipotesis / gugur, lengkap dengan alasannya.

Lalu tulis `audit/LAPORAN.md`. Temuan diurutkan dari **Kritikal →
Tinggi → Sedang → Rendah → Opsional**.

```markdown
# Laporan Audit Pra-Production — [Nama Proyek]

## Ringkasan

- Verdict: Go / Go dengan syarat / No-Go
- Jumlah temuan: Kritikal X, Tinggi X, Sedang X, Rendah X, Opsional X
- Hipotesis (belum terverifikasi): X
- Tiga hal terpenting yang harus dibereskan: ...

## Tabel Cakupan

| Fase / Fitur / Role | Diperiksa | Tidak diperiksa | Alasan |
| ------------------- | --------- | --------------- | ------ |

## Temuan

### [F-001] Judul singkat — Kritikal

- Label: [STANDAR PROYEK] atau [PRAKTIK UMUM] (sebut bagian dokumen)
- Lokasi: `path/file.ts:baris`
- Kategori: keamanan / integritas data / performa / konvensi / UI / dst.
- Bukti: kutipan kode singkat
- Skenario dampak: apa yang bisa terjadi, siapa yang terdampak
- Rekomendasi: langkah perbaikan konkret (pola, bukan sekadar "perbaiki")
- Status: Terverifikasi

(lanjut F-002 dst., urut keparahan)

## Failure Register Gabungan

(tabel dari Fase 2; baris tanpa penanganan sudah dirujuk ke temuan)

## Saran (Opsional)

(optimasi query & penyederhanaan UI/kode, masing-masing dengan alasan
hasil setara, menunggu keputusan pengguna)

## Hipotesis

(kandidat yang tidak lolos verifikasi, untuk ditinjau manual)

## Catatan Legacy

(penyimpangan kode lama dari standar proyek, di luar cakupan audit)

## Tidak Diperiksa

(daftar eksplisit; jangan dihapus walau kosong)

## Keputusan yang Dibutuhkan dari Pengguna

1. ...
```

**Aturan penulisan laporan:**

- Bahasa utama proyek untuk narasi; identifier tetap Inggris.
- Rekomendasi harus konkret, mis. "tambahkan guard peran di baris
  pertama `deleteProductAction` dan scope query dengan
  `business_id` dari sesi" — bukan "perbaiki otorisasi".
- Untuk temuan UI/desain, sebut sumber acuannya: `UI.md` §X,
  `DESIGN.md` §Y, `PROJECT.md` (field mana), atau Figma (node mana).
  Tanpa salah satu rujukan itu, turunkan statusnya menjadi Hipotesis.
- Tidak ada temuan tanpa bukti. Tidak ada klaim "aman" tanpa rujukan cakupan.

---

## 11. Larangan

- Mengubah kode, skema, atau data tanpa diminta.
- Menjalankan eksploitasi aktif atau query ke database production.
- Melaporkan temuan tanpa `file:baris` dan bukti.
- Menyatakan "aman/tidak ada masalah" untuk bagian yang tidak diperiksa.
- Menyarankan API Next.js/library yang belum diverifikasi ke versi terpasang.
- Menggabungkan komponen/logika berbeda dengan dalih DRY.
- Mencampur temuan audit dengan Catatan Legacy.
- Menyalin nilai asli secret ke laporan (tulis lokasinya, masking nilainya).
- Menilai "UI menyimpang dari desain" tanpa merujuk Figma atau
  `PROJECT.md` sebagai sumber yang dapat diverifikasi.

---

## 12. Adaptasi ke Stack JS/TS Lain

Prosedur ini (fase, rantai telusur, severity, laporan) berlaku generik.
Untuk framework fullstack lain (Remix, SvelteKit, Nuxt, dll.), petakan:

| Istilah di dokumen     | Padanan yang dicari                                             |
| ---------------------- | --------------------------------------------------------------- |
| Server Action          | handler mutasi sisi server (action/form action/server function) |
| `proxy.ts`             | hook/middleware tingkat request (gerbang sesi)                  |
| Server Component       | kode yang hanya berjalan di server saat render                  |
| `NEXT_PUBLIC_*`        | variabel yang di-inline ke bundle client                        |
| `revalidatePath`       | mekanisme invalidasi cache/data setelah mutasi                  |
| `@theme` (Tailwind v4) | token tema framework CSS terkait                                |

Bagian yang spesifik Next.js diganti padanan di framework terkait
setelah dokumentasinya diverifikasi (Aturan Keras no. 4).

## 13. Alur Ringkas

```text
Fase 0: prasyarat → konfirmasi pengguna (DB, Figma/MCP, multi-instance),
        baca dokumen generik (dan dokumen spesifik proyek + skema DB
        bila ada), inventaris (Server Action, Route Handler mutasi,
        jalur baca sensitif, query berat, komponen "use client",
        daftar halaman UI)
        ↓ (gerbang: audit/fase-0.md)
Fase 1: hulu → dependency → docs library → skema DB → lib/ →
        config & proxy.ts → layout/error boundary → validator →
        env & secret → tema & aset desain
        ↓ (gerbang: audit/fase-1.md)
Fase 2: hilir → dua jalur:
        • tulis: tiap Server Action & Route Handler mutasi →
          rantai telusur penuh
        • baca: tiap halaman/Server Component/_queries/GET Route
          Handler sensitif → rantai telusur jalur baca
        → Failure Register + checklist autentikasi + anti-enumerasi
        ↓ (gerbang: audit/fase-2.md = indeks semua fase-2-<alur>.md)
Fase 3: keamanan lintas-fitur (statis: rate limit, CSRF, caching,
        kebocoran server→client, webhook, CORS Route Handler)
        + 3.A kepatuhan UI dan desain (UI/DESIGN/PROJECT/Figma)
        ↓ (gerbang: audit/fase-3.md)
Fase 4–5: saran optimasi query dan penyederhanaan UI/kode (Opsional)
        ↓ (audit/fase-4-5.md)
Fase 6: kesiapan production (serverless/multi-instance, token final,
        loading/error/not-found final)
        ↓ (gerbang: audit/fase-6.md)
Pass 2: verifikasi ulang semua kandidat temuan
        ↓ (audit/pass-2.md)
Fase 7: audit/LAPORAN.md + verdict → serahkan ke pengguna
```
