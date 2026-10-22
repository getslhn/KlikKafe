# CONTRIBUTING.md — Panduan Kontribusi

Terima kasih atas minat berkontribusi. Dokumen ini menjaga kolaborasi
konsisten. Sebelum mulai, baca `README.md`, `STRUCTURE.md`, dan
`COMMIT_CONVENTION.md`.

---

## Alur Kontribusi

```
1. Fork → clone → tambah remote upstream
2. Buat branch baru dari main (<tipe>/<deskripsi-singkat>)
3. Kerjakan perubahan (satu branch = satu fitur/perbaikan)
4. Commit sesuai COMMIT_CONVENTION.md
5. Push → Pull Request → tunggu review
```

Nama branch huruf kecil + hubung (`feat/halaman-absensi`).

---

## Setup Database dan Akun Admin

Prasyarat: PostgreSQL aktif dan `DATABASE_URL` terisi di `.env.local`.

| Perintah                            | Fungsi                                                               |
| ----------------------------------- | -------------------------------------------------------------------- |
| `npm run db:migrate`                | Menjalankan seluruh migrasi di `database/migrations` (idempoten).    |
| `npm run db:seed`                   | Migrasi + data seed, termasuk akun admin bawaan.                     |
| `npm run db:fresh klikkafe_db`      | Buat ulang database dari nol: drop → create → `database/schema.sql`. |
| `npm run db:drop klikkafe_db`       | Hapus seluruh database beserta datanya.                              |
| `npm run admin:create identifier=…` | Membuat akun admin baru tanpa data seed.                             |

`db:fresh` dan `db:drop` adalah tindakan merusak. Nama database dibaca
dari argumen posisi (bila kosong, dari nama database pada
`DATABASE_URL`) dan harus diketik ulang sebagai konfirmasi:

```bash
npm run db:fresh klikkafe_db seed    # buat ulang + data seed
npm run db:drop klikkafe_db          # konfirmasi: ketik "klikkafe_db"
```

Konfirmasi non-interaktif memakai env `DB_CONFIRM=1` (PowerShell:
`$env:DB_CONFIRM='1'; npm run db:drop klikkafe_db`).

> `npm run` menolak flag tak dikenal (mis. `--seed` atau `--confirm`),
> jadi lewat `npm run` selalu gunakan argumen posisi atau bentuk
> `kunci=nilai`. Bentuk `--kunci nilai` hanya berlaku untuk pemanggilan
> langsung `node scripts/<nama>.mjs ...`.

Catatan skema: `db:fresh` menjalankan `database/schema.sql` (skema
penuh dalam satu berkas), sedangkan `db:migrate` menjalankan berkas di
`database/migrations/`. Hasil keduanya identik (tabel, kolom, dan index
sama), tapi `db:migrate` tetap dipakai untuk menerapkan perubahan skema
ke database yang sudah ada. `db:migrate` tidak menjalankan
`database/schema.sql`.

Akun admin bawaan dari `database/seed.sql` (ganti sebelum production):

- Identifier : `admin` atau `admin@klikkafe.id`
- Password : `KlikKafe123`

Database yang benar-benar fresh cukup `npm run db:migrate`; akun admin
lalu dibuat sendiri lewat `admin:create`:

```bash
npm run admin:create identifier="asep@klikkafe.id" password="rahasia123" name="Asep"
```

Opsi yang tersedia:

- `identifier` (wajib): username atau email untuk login admin. Nilai yang
  mengandung `@` dianggap email, selain itu username.
- `password` (wajib): minimal 6 karakter.
- `name`: nama tampilan, bawaan `Admin KlikKafe`.
- `phone`: nomor HP, bawaan placeholder unik (kolom `users.phone` wajib
  terisi dan unik). Admin login memakai identifier, bukan nomor HP.
- `username` / `email`: identifier terpisah bila identifier utama
  hanya salah satu jenis.

Opsi boleh ditulis `kunci=nilai` atau `--kunci nilai`; `npm run`
meneruskan argumen setelah nama skrip.

---

## Standar Kode

### TypeScript

- Semua berkas baru `.ts`/`.tsx`; hindari `any` (pakai `unknown`).
- Tipe global terpusat; tipe lokal dekat fitur.
- `interface` untuk objek, `type` untuk union.
- Return type eksplisit di semua fungsi (termasuk `void`).

### React & Next.js

- Server Component default; `"use client"` hanya bila perlu.
- Server Action: satu berkas satu fungsi, return kontrak seragam
  `{ status, message, data? }`, guard di baris pertama,
  `revalidatePath()` setelah mutasi.
- Umpan balik UI via toast; konfirmasi destruktif via modal;
  tanpa `alert()`/`confirm()` native.
- Jangan import modul server ke komponen client.

### Dokumentasi Kode

- JSDoc tiap fungsi (`@param nama - deskripsi`, `@returns deskripsi
  - tiap kasus hasil); tanpa `{Tipe}` (sudah terbaca dari signature);
    tanpa `@throws` kecuali benar-benar melempar.
- Komentar inline menjelaskan MENGAPA + hasil tiap `return`.

### Styling

- Utility-first CSS (mis. Tailwind); warna via token tema, bukan hex
  tersebar; radius konsisten (kartu > tombol).

### Query Database

- Helper query terpusat untuk yang lintas fitur.
- `select()` spesifik; filter di database; normalisasi di boundary.

---

## Checklist Sebelum PR

- [ ] Rebase dengan `main` terbaru, tanpa konflik
- [ ] Commit mengikuti konvensi
- [ ] Lolos cek tipe dan linter
- [ ] Perubahan teruji di halaman terkait

## Yang Dihindari

- Push langsung ke `main`; force push ke branch review.
- PR campur banyak perubahan tak berhubungan.
- Dependensi baru tanpa diskusi.
- Commit rahasia (password, key, token), `console.log` debug,
  import tak terpakai, kode mati.
