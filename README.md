# KlikKafe

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js" />
  <img src="https://img.shields.io/badge/TypeScript-6-blue?style=for-the-badge&logo=typescript" />
  <img src="https://img.shields.io/badge/PostgreSQL-336791?style=for-the-badge&logo=postgresql" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css" />
  <img src="https://img.shields.io/badge/PWA-Mobile_First-5A0FC8?style=for-the-badge&logo=pwa" />
</p>

> Aplikasi cafe untuk memesan makanan dan minuman serta memesan (book)
> meja. Mobile-first dan PWA, dipakai pelanggan dari ponsel dan admin
> tunggal dari dasbor desktop.

---

## Fitur Utama

Inti produknya tiga hal yang saling menguatkan:

```text
Pesanan & Stamp  →  Poin Loyalitas  →  Promo & Leaderboard
```

### Panel Admin

- **Dasbor** — Ringkasan operasional cafe hari ini.
- **Pesanan** — Daftar pesanan pelanggan, ubah status pembayaran dan
  status pesanan.
- **Pesanan Manual** — Mencatat pesanan walk-in dari kasir tanpa akun
  pelanggan.
- **Menu** — Kelola kategori, item, opsi tambahan, harga, dan status
  ketersediaan.
- **Meja** — Kelola denah dan data meja cafe.
- **Booking** — Daftar dan pengelolaan booking meja per tanggal.
- **Pelanggan** — Daftar pelanggan, kartu stamp, dan status registrasi.
- **Poin** — Kirim/tarik poin manual, aturan poin dinamis, dan riwayat
  transaksi poin.
- **Promo** — Kelola promo: biaya, stok, masa berlaku, dan status.
- **Penukaran** — Verifikasi penukaran promo beserta riwayatnya.
- **Leaderboard** — Peringkat pelanggan berdasarkan poin.
- **Pengumuman** — Kirim pengumuman ke sasaran tertentu.
- **Artikel** — Tulis, terbitkan, danarsipkan artikel.
- **Log Audit** — Jejak audit seluruh mutasi data yang dilakukan admin.

### Panel Pelanggan

- **Beranda** — Ringkasan stamp, poin, promo aktif, dan pesanan berjalan.
- **Menu** — Katalog menu beserta detail item dan pesan ulang.
- **Keranjang** — Pilih dine-in atau take away saat checkout.
- **Pesanan Saya** — Riwayat pesanan dan status pesanan.
- **Booking Meja** — Pesan meja, lalu pre-order menu bila diinginkan.
- **Kartu Stamp** — Progres stamp; setiap pembelian ke-10 mendapat satu
  minuman gratis.
- **Poin** — Saldo poin dan riwayat transaksi poin.
- **Promo** — Promo yang bisa ditukar dengan poin.
- **Leaderboard** — Peringkat pelanggan.
- **Artikel** — Baca artikel cafe.
- **Notifikasi** — Notifikasi in-app untuk pengumuman dan status pesanan.
- **Profil** — Data diri dan riwayat stamp.

Di luar cakupan: laporan analitik penjualan, editor denah drag-and-drop,
notifikasi push, integrasi pembayaran, dan pendaftaran mandiri pelanggan.

---

## Tech Stack

### Framework & Bahasa

| Layer          | Teknologi                                      |
| -------------- | ---------------------------------------------- |
| **Framework**  | [Next.js 16](https://nextjs.org/) (App Router) |
| **Language**   | TypeScript 6                                   |
| **UI Library** | React 19                                       |
| **Runtime**    | Node.js >= 24                                  |

### Database & Autentikasi

| Layer          | Teknologi                                                 |
| -------------- | --------------------------------------------------------- |
| **Database**   | PostgreSQL (raw SQL, tanpa ORM)                           |
| **Driver**     | [`pg`](https://node-postgres.com/)                        |
| **Skema**      | `database/schema.sql` + `database/migrations/` (bernomor) |
| **Auth**       | bcryptjs (hash password) + JWT di cookie sesi             |
| **Rate limit** | Tabel `rate_limits` untuk proteksi percobaan masuk        |
| **Validasi**   | Validator sendiri di `src/validators/` (tanpa Zod)        |

### Styling & UI

| Layer         | Teknologi                                                        |
| ------------- | ---------------------------------------------------------------- |
| **CSS**       | [Tailwind CSS 4](https://tailwindcss.com/) + token tema sendiri  |
| **Token**     | Warna, radius, dan tipografi di `src/styles/global.css`          |
| **Tipografi** | Plus Jakarta Sans (header/button) + Inter (body) via `next/font` |
| **Utility**   | `cn()` sendiri di `src/helpers/utils.ts`                         |
| **Ikon**      | SVG proyek di-parse ke JSX (`src/components/element/Icons.tsx`)  |
| **Headless**  | [@headlessui/react](https://headlessui.com/) (dialog/menu)       |
| **PWA**       | `public/manifest.json` + service worker (`public/sw.js`)         |

### Tooling & Dev

| Layer          | Teknologi                                |
| -------------- | ---------------------------------------- |
| **State**      | [Zustand](https://zustand.docs.pmnd.rs/) |
| **Linter**     | ESLint                                   |
| **Formatter**  | Prettier + `prettier-plugin-tailwindcss` |
| **Commit**     | Commitlint + Husky                       |
| **Pre-commit** | lint-staged                              |

---

## Struktur Proyek

```
klikkafe/
├── database/                    Skema + migrasi + seed (raw PostgreSQL)
│   ├── schema.sql               Skema penuh (sumber kebenaran skema)
│   ├── migrations/              Migrasi bernomor, idempoten
│   └── seed.sql                 Data awal (akun admin bawaan, contoh)
├── public/                      Aset statis (favicon, ikon PWA, manifest)
├── scripts/                     Skrip CLI repo
│   ├── migrate.mjs              npm run db:migrate / db:seed
│   ├── db-drop.mjs              npm run db:drop
│   ├── db-fresh.mjs             npm run db:fresh
│   ├── create-admin.mjs         npm run admin:create
│   └── lib/                     Helper bersama skrip (env, database)
└── src/
    ├── @types/                  Tipe global TypeScript
    ├── app/
    │   ├── (auth)/              Halaman masuk
    │   ├── (business)/admin/    Dasbor admin
    │   ├── (customer)/          Aplikasi pelanggan
    │   └── offline/             Halaman fallback PWA offline
    ├── components/              Komponen reusable (ui, layout, element, shared)
    ├── config/                  Environment dan konstanta env
    ├── helpers/                 Fungsi murni yang mengenal domain
    ├── hooks/                   Custom React hooks
    ├── lib/                     Instance library (pg, jwt, password, session)
    ├── services/                Logika domain lintas fitur + database
    ├── stores/                  State Zustand
    ├── styles/                  Gaya global dan token tema
    ├── utils/                   Fungsi murni generik (datetime, generator)
    ├── validators/              Validasi per domain dan per field
    └── proxy.ts                 Gerbang sesi/auth request
```

Penjelasan lengkap struktur folder ada di [`STRUCTURE.md`](./STRUCTURE.md).

---

## Setup & Instalasi

### Prasyarat

- Node.js versi >= 24
- PostgreSQL aktif (lokal maupun server)

### Langkah

```bash
# Clone repositori
git clone <url-repositori-klikkafe>
cd klikkafe

# Instal dependensi
npm install

# Salin berkas environment
cp .env.example .env.local

# Siapkan database + data awal
npm run db:fresh klikkafe_db --seed

# Jalankan di mode development
npm run dev
```

### Environment Variables

```env
NODE_ENV=development
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/klikkafe_db
JWT_SECRET=ganti-dengan-rangkaian-acak-yang-panjang
```

| Variabel       | Wajib | Keterangan                      |
| -------------- | ----- | ------------------------------- |
| `DATABASE_URL` | Ya    | URL koneksi PostgreSQL          |
| `JWT_SECRET`   | Ya    | Secret penandatangan token sesi |
| `NODE_ENV`     | Tidak | `development` secara bawaan     |

### Scripts

| Perintah               | Fungsi                                                              |
| ---------------------- | ------------------------------------------------------------------- |
| `npm run dev`          | Jalankan development server                                         |
| `npm run build`        | Build untuk production                                              |
| `npm start`            | Jalankan production server                                          |
| `npm run lint`         | Jalankan ESLint                                                     |
| `npm run format`       | Format seluruh berkas dengan Prettier                               |
| `npm run db:migrate`   | Jalankan seluruh migrasi di `database/migrations` (idempoten)       |
| `npm run db:seed`      | Migrasi + data seed, termasuk akun admin bawaan                     |
| `npm run db:fresh`     | Buat ulang database dari nol: drop → create → `database/schema.sql` |
| `npm run db:drop`      | Hapus seluruh database beserta datanya                              |
| `npm run admin:create` | Buat akun admin baru                                                |

### Setup Database

Dua jalur yang setara hasilnya (tabel, kolom, dan index identik):

```bash
# Jalur 1: skema penuh dalam satu berkas
npm run db:fresh klikkafe_db --seed

# Jalur 2: migrasi bernomor
npm run db:migrate
npm run db:seed
```

`db:fresh` dan `db:drop` adalah tindakan merusak; nama database diminta
ulang sebagai konfirmasi. Akun admin bawaan dari `database/seed.sql`
(ubah sebelum production):

- Identifier : `admin` atau `admin@klikkafe.id`
- Password : `KlikKafe123`

Membuat akun admin lain:

```bash
npm run admin:create -- identifier="asep@klikkafe.id" password="rahasia123" --name "Asep"
```

---

## Roles & Akses

| Role       | Path     | Deskripsi                                                |
| ---------- | -------- | -------------------------------------------------------- |
| `admin`    | `/admin` | Admin tunggal; mengelola seluruh data cafe dari desktop  |
| `customer` | `/`      | Pelanggan; memesan, booking, mengumpulkan stamp dan poin |

Aturan masuk:

- **Admin** memakai identifier berupa username atau email + password.
- **Pelanggan** memakai nomor HP + password; akun dibuat oleh admin
  dan bersifat opsional (tanpa akun tetap dilayani pesanan manual).
- Sesi memakai cookie JWT berumur 1 jam; percobaan masuk dibatasi
  rate limit.

---

## Dokumen Proyek

| Dokumen                                          | Isi                                                |
| ------------------------------------------------ | -------------------------------------------------- |
| [`PRD.md`](./PRD.md)                             | Kebutuhan produk dan aturan fitur                  |
| [`DESIGN.md`](./DESIGN.md)                       | Sistem desain: tipografi, warna, radius, status    |
| [`UI.md`](./UI.md)                               | Panduan implementasi UI dan aksesibilitas          |
| [`STRUCTURE.md`](./STRUCTURE.md)                 | Penempatan berkas dan batas antar folder           |
| [`AGENT.md`](./AGENT.md)                         | Aturan kerja untuk agen AI di repo ini             |
| [`SKILL.md`](./SKILL.md)                         | Skill dan prosedur kerja detail                    |
| [`CODE_REVIEW.md`](./CODE_REVIEW.md)             | Checklist code review                              |
| [`COMMIT_CONVENTION.md`](./COMMIT_CONVENTION.md) | Format dan urutan commit                           |
| [`CONTRIBUTING.md`](./CONTRIBUTING.md)           | Panduan kontribusi, termasuk perintah CLI database |
| [`PERSONA.md`](./PERSONA.md)                     | Persona pengguna dan gaya bahasa                   |
| [`SOUL.md`](./SOUL.md)                           | Karakter dan nilai produk                          |
| [`FIGMA.md`](./FIGMA.md)                         | Panduan sinkronisasi desain dengan Figma           |

---

## Developer

Dikembangkan oleh:

| Peran            | Nama         |
| ---------------- | ------------ |
| **Developer**    | Aang Solihin |
| **AI Assistant** | OpenCode     |
| **Tahun**        | 2026         |

---

## Lisensi

Proyek ini bersifat privat dan dikembangkan untuk keperluan internal.
Seluruh hak cipta dilindungi.
