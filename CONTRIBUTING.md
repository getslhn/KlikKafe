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
