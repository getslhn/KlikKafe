# PRD — LMS TahuNgoding

**Produk:** Learning Management System TahuNgoding
**URL:** `lms.tahungoding.id`
**Status:** Product Definition / Pre-Development
**Platform:** Web + PWA
**Target Pengguna:** Anggota TahuNgoding, Mentor, Admin
**Arah Teknologi:** Next.js + Supabase + Cloudinary + Backblaze B2 + YouTube/Google Drive

---

## Konvensi Bahasa

Dokumen ini menggunakan konvensi bahasa berikut:

- **Narasi dan penjelasan** — Bahasa Indonesia formal.
- **Judul bagian** — Bahasa Indonesia, kecuali istilah yang sudah baku.
- **Nama tabel, kolom, enum, tipe data, dan variabel** — Bahasa Inggris,
  mengikuti konvensi penamaan kode pada `supabase/schema.sql`.
- **Istilah teknis baku** (`Row Level Security`, `Server Action`, `PWA`,
  `ledger`) — dipertahankan dalam bahasa Inggris, ditulis miring jika
  berada di tengah kalimat.
- **Istilah domain yang lazim dalam bahasa Inggris** (`assignment`,
  `leaderboard`, `merchandise`, `course`, `meeting`, `material`) —
  dipertahankan untuk menghindari ambiguitas.
- **Istilah domain yang memiliki padanan Indonesia** (`poin`, `sertifikat`,
  `kehadiran`, `pengguna`, `divisi`, `periode`, `peran`) — menggunakan
  bahasa Indonesia.
- **Teks antarmuka pengguna** — Bahasa Indonesia.
- **Diagram, blok kode, contoh struktur data** — Bahasa Inggris.

---

## 1. Gambaran Produk

LMS TahuNgoding adalah platform pembelajaran internal yang digunakan
untuk mengelola proses belajar anggota TahuNgoding secara terstruktur,
mulai dari:

- Pembagian divisi pembelajaran
- Materi pembelajaran
- Video pembelajaran
- Assignment
- Progress pembelajaran
- Kehadiran
- Sistem poin
- Leaderboard
- Sertifikat
- Penukaran merchandise
- Informasi internship, tips & tricks, dan informasi lainnya

Platform dirancang **mobile-first dan PWA**, sehingga dapat digunakan
seperti aplikasi mobile tanpa harus membuat aplikasi Android/iOS native.

---

## 2. Rumusan Masalah

Saat ini proses pembelajaran organisasi berpotensi memiliki beberapa
masalah:

1. Materi tersebar di berbagai platform.
2. Progress anggota sulit dipantau.
3. Pengumpulan dan penilaian assignment belum terpusat.
4. Kehadiran memiliki lebih dari satu sumber.
5. Poin anggota sulit dilacak secara transparan.
6. Proses pemberian sertifikat membutuhkan banyak pengecekan manual.
7. Tidak ada sistem terintegrasi untuk melihat perkembangan peserta.
8. Informasi seperti internship dan tips & tricks belum memiliki pusat
   informasi khusus.
9. Mentor membutuhkan dasbor untuk mengelola peserta dan pembelajaran.
10. Admin membutuhkan kontrol terhadap keseluruhan sistem.

---

## 3. Tujuan Produk

### Tujuan Utama

LMS harus mampu:

- Menjadi pusat pembelajaran TahuNgoding.
- Memudahkan anggota mengikuti pembelajaran.
- Memudahkan Mentor mengelola pembelajaran.
- Memudahkan Admin mengelola keseluruhan sistem.
- Mencatat progress anggota secara otomatis.
- Membangun sistem poin yang transparan dan fleksibel.
- Mengotomatisasi proses kelayakan sertifikat.
- Meningkatkan engagement melalui leaderboard dan reward.

### Tujuan Sekunder

- Menjadi arsip pembelajaran TahuNgoding.
- Menjadi pusat informasi career/internship.
- Menjadi fondasi platform pembelajaran yang dapat dikembangkan di masa depan.

---

## 4. Peran Pengguna

Terdapat empat peran. Setiap pengguna memiliki **satu peran** yang
disimpan pada kolom `users.role` (enum `user_role`).

| Peran       | Deskripsi                                                          |
| ----------- | ------------------------------------------------------------------ |
| `USER`      | Anggota yang mengikuti pembelajaran                                |
| `EXECUTIVE` | Pengurus (termasuk ketua umum); ikut belajar atau hanya organisasi |
| `MENTOR`    | Mengelola pembelajaran dan peserta pada divisi tertentu            |
| `ADMIN`     | Mengelola keseluruhan LMS                                          |

Pengurus memakai area anggota yang sama. Keikutsertaannya diatur admin
per orang lewat kolom `users.joins_learning`:

| Aspek       | Ikut pembelajaran             | Tidak ikut pembelajaran                              |
| ----------- | ----------------------------- | ---------------------------------------------------- |
| Dasbor      | Sama dengan anggota           | Ringkas: total poin + tukar merchandise + pengumuman |
| Menu        | Lengkap                       | Tanpa Belajar, Tugas, Absensi, Papan Peringkat       |
| Materi      | Checklist + poin divisi aktif | Baca saja                                            |
| Poin        | Semua sumber                  | Hanya admin/kepanitiaan                              |
| Sertifikat  | Penuh (klaim + riwayat)       | Terkunci; riwayat klaim lama tetap tampil            |
| Merchandise | Syarat penuh                  | Tanpa assessment dan tanpa sisa minimal              |
| Peringkat   | Masuk leaderboard             | Tidak masuk                                          |

Akun periode `COMPLETED` (alumni) tetap bisa masuk: menu tinggal
Belajar (baca materi periodenya) + Sertifikat; tulis (checklist,
kumpul, absen) ditolak server; merchandise terkunci (syarat
`ONGOING`).

Akun periode `PREPARATION` menunggu mulai: menu Belajar, Tugas,
Absensi, Papan Peringkat, dan Merchandise disembunyikan; tulis
(checklist, kumpul, absen) ditolak server. Mentor dan admin tetap
penuh (menyiapkan pembelajaran).

---

## 5. Divisi Pembelajaran

LMS memiliki empat divisi pembelajaran:

1. **UI/UX Design**
2. **Frontend Development**
3. **Backend Development**
4. **MS Office**

Setiap pengguna hanya memiliki **satu divisi pembelajaran aktif** dalam
satu periode pembelajaran. Relasi ini disimpan pada kolom
`users.division_id` (foreign key ke `divisions`).

Contoh:

> Wawan → UI/UX Design

Wawan dapat melihat materi dari:

- UI/UX Design
- Frontend Development
- Backend Development
- MS Office

Namun hanya materi dari UI/UX Design yang dapat digunakan untuk
mengikuti pembelajaran secara aktif.

### Divisi Aktif

Pada divisi aktif, pengguna dapat:

- Membuka materi
- Menyelesaikan materi
- Mendapatkan poin
- Mengikuti kehadiran
- Mengerjakan assignment
- Mengumpulkan assignment
- Mendapatkan nilai
- Melihat progress

### Divisi Lain

Pada divisi lain, pengguna hanya dapat:

- Melihat course
- Membaca/melihat materi

Pengguna **tidak dapat**:

- Mengerjakan assignment
- Submit assignment
- Mendapatkan poin assignment
- Mendapatkan progress pembelajaran untuk divisi tersebut

---

## 6. Periode Pembelajaran

LMS menggunakan konsep **Learning Period** agar data antarperiode tidak
tercampur. Data disimpan pada tabel `learning_periods`.

Contoh:

```text
2026/2027
2027/2028
2028/2029
```

Setiap periode memiliki:

- Nama periode
- Tanggal mulai (`start_date`)
- Tanggal selesai (`end_date`)
- Status (`period_status`)
- Divisi
- Mentor
- Aturan poin _(rencana)_
- Aturan sertifikat _(rencana)_
- Konfigurasi leaderboard _(rencana)_

### Status

```text
PREPARATION
     ↓
ONGOING (berlangsung)
     ↓
COMPLETED
```

> Satu periode aktif dalam satu waktu: Persiapan/Berlangsung mengacu
> pada periode saat ini. Periode baru hanya boleh ditambah setelah
> yang berjalan diselesaikan (ditegakkan index DB + validasi action).

### Rule Lock

Sebelum `ONGOING`:

- Aturan assignment dapat dikonfigurasi.
- Aturan poin dapat dikonfigurasi.
- Persyaratan sertifikat dapat dikonfigurasi.
- Pengaturan leaderboard dapat dikonfigurasi.
- Divisi pengguna dapat diubah.

Setelah `ONGOING` dimulai:

> Konfigurasi utama dikunci.

Tujuannya agar aturan tidak berubah di tengah pembelajaran.

---

## 7. Autentikasi

Pengguna masuk menggunakan akun yang telah terdaftar pada sistem.
Autentikasi menggunakan **Supabase Auth**.

Minimal:

- Masuk
- Keluar
- Manajemen sesi
- Lupa kata sandi (tautan pemulihan via email Supabase, templat di
  `src/templates/forgotPassword.ts` untuk ditempel ke dasbor)
- Atur ulang kata sandi
- Kuota pemulihan 3x per 24 jam per email (kirim, kirim ulang, dan
  atur ulang berbagi kuota; lebihnya ditolak beserta jam pulih WIB)
- Protected route (rute terlindungi)
- Admin wajib desktop (masuk dari mobile ditolak di tiga lapis:
  halaman masuk, middleware, dan guard Server Action)

Peran disimpan pada kolom `users.role`. Data profil pengguna lain
(nama, email, foto) tersimpan pada tabel `users`.

---

## 7a. QR Code Pengguna

Setiap pengguna memiliki **QR Code unik** yang digunakan sebagai
identitas digital untuk proses pemindaian kehadiran.

QR Code:

- Di-generate otomatis saat pengguna pertama kali terdaftar
- Bersifat **permanen** dan tidak berubah sepanjang pengguna aktif
- Berisi identifier unik pengguna (UUID)
- Dapat ditampilkan di profil pengguna dalam aplikasi

Alur penggunaan:

```text
Pengguna membuka halaman QR Code di aplikasi
  ↓
Layar menampilkan QR Code unik pengguna
  ↓
Mentor memindai QR Code menggunakan kamera perangkat
  ↓
Sistem memvalidasi identitas pengguna
  ↓
Kehadiran dicatat
```

Kolom database:

```text
users.qr_code  (text, unique)
```

Nilai QR Code di-generate dari UUID pengguna.

---

## 8. Dasbor Pengguna

Dasbor menjadi halaman utama setelah masuk.

### Informasi Utama

```text
Selamat Pagi, Sutiawan

UI/UX Design
Progress Belajar
████████░░ 80%

1.025 Poin

Sertifikat
Eligible

3 Assignment
Perlu Perhatian
```

### Bagian Dasbor

1. Sapaan
2. Divisi aktif
3. Progress pembelajaran
4. Saldo poin
5. Status sertifikat
6. Assignment yang akan datang / tertunda
7. Kehadiran
8. Pengumuman terbaru
9. Informasi yang direkomendasikan

---

## 9. Modul Pembelajaran

Struktur pembelajaran:

```text
Learning Period
      ↓
Division
      ↓
Course
      ↓
Meeting
      ↓
Material
      ↓
Assignment
```

Contoh:

```text
UI/UX Design
 └── UI/UX Fundamental
      ├── Meeting 01
      │    ├── Introduction PDF
      │    ├── YouTube Video
      │    └── Assignment
      │
      ├── Meeting 02
      │    ├── UI Principle PDF
      │    ├── Google Drive Video
      │    └── Assignment
      │
      └── Meeting 03
```

Relasi antar-tabel ini tersimpan pada:

- `courses.division_id`
- `meetings.course_id`
- `materials.meeting_id`
- `assignments.meeting_id`

---

## 10. Meeting

Setiap meeting dapat memiliki:

- Judul (`meetings.name`)
- Deskripsi (`meetings.description`)
- Nomor pertemuan (`meetings.meeting_number`)
- Jadwal (`meetings.schedule`, `meetings.schedule_end`)
- Tipe pertemuan (`meetings.meeting_type` — ONLINE atau OFFLINE)
- Materials
- Assignment
- Kehadiran
- Konfigurasi poin

Contoh:

**Meeting 01 — Introduction to UI/UX**

```text
Materials
✓ Introduction PDF
✓ Introduction Video

Assignment
UI/UX Observation

Kehadiran
Selesai
```

---

## 11. Material

Material dapat berupa (enum `material_type`):

- `PDF`
- `VIDEO`
- `IMAGE`
- `LINK`
- `TEXT`

Video mendukung platform (enum `video_platform`):

- `youtube`
- `google_drive`

Kolom database:

```text
materials.video_platform
materials.link_url
materials.file_url
materials.content
```

Frontend menentukan player berdasarkan `video_platform`.

Contoh:

```text
video_platform = youtube
link_url = https://youtube.com/watch?v=...

video_platform = google_drive
link_url = https://drive.google.com/file/d/...
```

Video tidak perlu disimpan di server aplikasi.

### Semua Material Bersifat Wajib

**Seluruh material dalam sebuah meeting bersifat wajib.**

Tidak ada konsep material opsional.

Pengguna harus menyelesaikan **semua** material dalam meeting untuk
mendapatkan:

- Kehadiran LMS
- Poin material

---

## 12. Penyelesaian Material

Setiap material dapat memiliki status (enum `material_status`):

```text
NOT_STARTED
IN_PROGRESS
COMPLETED
```

Karena seluruh material bersifat wajib, kehadiran LMS dianggap terpenuhi
ketika **semua** material dalam meeting telah diselesaikan.

### Aturan Penting

Sistem tidak menganggap seseorang benar-benar membaca PDF hanya karena
membuka berkas. Maka diperlukan mekanisme penyelesaian eksplisit seperti:

> **Tandai Selesai** (Mark as Complete)

Status disimpan pada tabel `material_progress` dengan constraint
`UNIQUE(material_id, user_id)`.

---

## 13. Poin Material

Setiap meeting dapat memberikan poin ketika **seluruh material** dalam
meeting telah diselesaikan.

Karena semua material bersifat wajib, tidak ada pengecualian — pengguna
harus menyelesaikan semua material.

Contoh:

```text
Meeting 01
Total materials: 3 (semua wajib)

Material completion
      ↓
All 3 completed
      ↓
+25 Poin
```

### Aturan Penting

Poin material hanya diberikan **satu kali per meeting**. Jika pengguna
membuka kembali material, tidak akan mendapatkan poin tambahan.

Poin dicatat pada tabel `point_transactions` dengan kategori
`MATERIAL` dan `reference_id` yang merujuk ke ID material.

---

## 14. Assignment

Assignment hanya tersedia untuk **divisi aktif pengguna**.

Assignment memiliki:

- Judul (`assignments.title`)
- Deskripsi (`assignments.description`)
- Instruksi (`assignments.instructions`)
- Deadline (`assignments.deadline`)
- Attachment (`assignments.attachment_url` + `attachment_name` — lampiran
  mentor di B2 via proxy `GET /api/files/assignments/[id]`, opsional,
  aturan berkas sama dengan jawaban: PDF/DOC/DOCX maks 5MB)
- Ukuran file maksimal (`assignments.max_file_size`)
- Tipe file yang diizinkan (`assignments.allowed_types`)
- Poin reward (`assignments.reward_points`)
- Status

### Status Assignment

Enum `assignment_status`:

```text
NOT_STARTED
      ↓
SUBMITTED
      ↓
UNDER_REVIEW
      ↓
REVISION
      ↓
SUBMITTED
      ↓
GRADED
```

Status `LATE` diisi otomatis saat pengumpulan melewati `deadline`
(tetap bisa dinilai; poinnya terpotong aturan keterlambatan §16).

---

## 15. Pengumpulan Assignment

Pengguna dapat:

- Mengunggah berkas
- Mengumpulkan assignment
- Melihat submission
- Melihat feedback
- Melakukan revisi
- Mengumpulkan ulang

Mentor dapat:

- Membuka submission
- Memberikan nilai
- Memberikan feedback
- Meminta revisi
- Menyelesaikan penilaian

Data submission disimpan pada tabel `submissions` dengan constraint
`UNIQUE(assignment_id, user_id)`.

---

## 16. Aturan Poin Assignment

Assignment **tidak langsung mendapatkan poin ketika dikumpulkan**.

Poin diberikan ketika assignment sudah dinyatakan:

> **GRADED**

Contoh:

```text
Submit
  ↓
Mentor Review
  ↓
Revision
  ↓
Mentor Approve
  ↓
GRADED
  ↓
+ Poin Assignment
```

Poin dihitung dari nilai:

```text
point_earned = (score / 100) × reward_points
```

Nilai untuk pengurus tak-ikut tersimpan sebagai feedback, tetapi TIDAK
mencairkan poin (transaksi tak dibuat/diubah; poin sah lama dibiarkan).

Pengumpulan yang telat (`submitted_at` lewat `deadline`) dipotong persen
`LATE_SUBMISSION_CUT` (bawaan 25%, diatur admin di Ketentuan Poin; isi 0
untuk menonaktifkan). Contoh: nilai 100 dari reward 100 yang telat = 75
poin. Tanpa tenggat tidak ada potongan.

Jika pengguna mengumpulkan ulang, poin tidak diberikan dua kali. Sistem
akan memperbarui transaksi poin yang sudah ada (re-grade).

---

## 17. Sistem Poin

Poin merupakan sistem ekonomi internal LMS.

Poin digunakan untuk:

- Sertifikat
- Merchandise
- Engagement
- Leaderboard

Sumber poin:

### Pembelajaran

- Penyelesaian material
- Kehadiran
- Penyelesaian assignment

### Organisasi

- Kepanitiaan
- Pencapaian
- Manual reward lainnya

---

## 18. Aturan Poin Dinamis

Nilai poin **tidak hardcoded**.

Mentor/Admin dapat menentukan poin melalui dasbor.

Contoh:

| Aktivitas   |    Poin |
| ----------- | ------: |
| Material    |      10 |
| Kehadiran   |      25 |
| Assignment  | 100–250 |
| Kepanitiaan |  50–250 |
| Pencapaian  |  50–250 |

Reward tugas diisi mentor per tugas dengan batas bawah standar admin
(saat ini 100) dan batas atas 250. Nilai tersebut dapat berubah
**sebelum pembelajaran dimulai**.

Contoh Mentor menetapkan:

> Penyelesaian material = 30 poin

Tidak perlu mengubah source code.

> **Catatan:** aturan poin tersimpan pada tabel `point_rules`
> (dapat diubah admin selama tak ada periode berstatus `ONGOING`).
> Konstanta `POINT_RULES` hanya fallback bila tabel belum ada.

---

## 19. Penguncian Aturan Poin

Ketika Learning Period masuk status:

```text
ONGOING
```

maka aturan poin dikunci.

Contoh:

```text
Before Ongoing

Material = 10
Kehadiran = 25
Assignment = 100 (standar minimal)

          ↓
      ONGOING START

          LOCKED

Rules cannot be changed
```

Hal ini menjaga keadilan antar peserta.

Jika terjadi koreksi khusus, gunakan mekanisme:

> **Penyesuaian Poin Manual**

dengan alasan dan audit log.

---

## 20. Transaksi Poin

Poin tidak disimpan hanya sebagai:

```text
user.points = 1000
```

Gunakan sistem _ledger_ pada tabel `point_transactions`.

Contoh:

| Aktivitas            | Type  |  Poin |
| -------------------- | ----- | ----: |
| Material Meeting 01  | EARN  |   +25 |
| Kehadiran Meeting 01 | EARN  |   +25 |
| Assignment 01        | EARN  |  +100 |
| Kepanitiaan          | EARN  |  +100 |
| Sertifikat Regular   | SPEND | -1000 |

Saldo (per periode berjalan pemiliknya):

```text
SUM(point_transactions WHERE period_id = periode_aktif)
```

Setiap transaksi dicap `period_id` saat diperoleh/dipakai. Pindah
periode = mulai dari 0 di papan baru; riwayat lama membeku (tetap
tersimpan, tak ikut hitung). Ganti peran tak mengubah poin. SOP admin:
tuntaskan klaim sertifikat anggota SEBELUM memindahkannya ke periode
baru, karena saldo periode lama tak bisa diklaim dari periode baru.
Aturan ini ditegakkan otomatis di `updateAdminUserAction` (kunci pindah
periode):

- Pindah HANYA boleh dari periode `COMPLETED`. Pindah dari `PREPARATION`
  atau `ONGOING` selalu ditolak (`Periode Belum Selesai`) agar progres
  dan poin periode berjalan tidak yatim.
- Berlaku untuk anggota, pengurus, dan mentor. Akun `ADMIN` dikecualikan
  (akun operasional, tidak terikat pembelajaran).
- Tambahan untuk peserta belajar (anggota, atau pengurus yang ikut):
  periode `COMPLETED` yang belum diklaim tetap ditolak, dengan pesan
  berbeda agar remedinya jelas:
  - Saldo di bawah syarat Regular → `Poin Belum Cukup Untuk Klaim`.
    Remedi: beri poin manual, minta klaim, baru pindahkan/naikkan peran.
  - Saldo cukup tetapi belum klaim → `Wajib Klaim Sertifikat`.
    Remedi: terbitkan klaim (bisa atas nama di Klaim Sertifikat),
    baru pindahkan/naikkan peran.

Keuntungannya:

- Transparan
- Bisa melihat history
- Bisa audit
- Mencegah double reward
- Bisa melakukan refund jika diperlukan
- Bisa mengetahui sumber setiap poin

---

## 21. Poin Manual

**Hanya Admin** yang dapat memberikan poin manual. Mentor tidak memiliki
akses untuk memberikan poin manual.

Contoh:

> Contribution Panitia Website TahuNgoding

```text
+150 Poin
```

Wajib menyertakan:

- Pengguna
- Poin
- Alasan (`note`)
- Diberikan oleh (Admin — `user_id`)
- Timestamp (`created_at`)

Data disimpan pada `point_transactions` dengan kategori `MANUAL`.

---

## 21a. Kepanitiaan

Admin mengelola kegiatan organisasi yang memberi poin otomatis.
Data master tersimpan pada `committee_activities` (nama, deskripsi,
poin per ikut, aktif/nonaktif); partisipasi pada
`committee_participations` (satu pasangan pengguna–kegiatan satu kali).

Alur:

```text
Admin pilih anggota + kegiatan
      ↓
Partisipasi tercatat (ganda ditolak UNIQUE)
      ↓
Poin kategori COMMITTEE cair otomatis
      ↓
Masuk hitungan syarat klaim sertifikat
```

Aturan:

- Jumlah kepanitiaan menjadi syarat klaim sertifikat (ambang diatur
  admin di Ketentuan Sertifikat; bawaan minimal 1x).
- Rincian audit memakai nama pengguna, bukan UUID.
- Poin kepanitiaan memicu notifikasi koin di pusat notifikasi.

---

## 22. Kehadiran

Kehadiran memiliki dua sumber (enum `attendance_source`):

### Sumber 1 — LMS

Pengguna menyelesaikan seluruh material meeting (semua material bersifat
wajib).

```text
All Material Complete
          ↓
Kehadiran Diberikan
```

> **Catatan:** mekanisme "kehadiran otomatis dari penyelesaian material"
> belum diimplementasikan di kode saat ini. Kehadiran LMS saat ini
> dilakukan manual melalui tombol konfirmasi untuk pertemuan ONLINE.

### Sumber 2 — Pemindaian Mentor

Mentor melakukan pemindaian QR Code milik pengguna secara offline/on-site.

Alur:

```text
Pengguna menampilkan QR Code di layar
  ↓
Mentor memindai QR Code
  ↓
Sistem memvalidasi
  ↓
Kehadiran dicatat
```

Setiap pengguna memiliki **QR Code unik** yang menjadi identitas mereka
untuk proses pemindaian kehadiran.

---

## 23. Kehadiran Terpadu

Kedua sumber kehadiran masuk ke satu tabel.

```text
attendance_records

source:
- LMS
- MENTOR_SCAN
```

Contoh:

| Pengguna | Meeting | Sumber      | Status  |
| -------- | ------- | ----------- | ------- |
| Wawan    | M01     | LMS         | Present |
| Wawan    | M02     | Mentor Scan | Present |

Satu pengguna tidak boleh memiliki kehadiran ganda untuk meeting yang sama.

Constraint:

```text
UNIQUE(user_id, meeting_id)
```

---

## 24. Kehadiran Offline

Pemindaian kehadiran selalu online (koneksi internet di venue dijamin
tersedia).

> **Keputusan:** antrean offline (local queue + sinkron + resolusi
> konflik) DIBATALKAN. Tidak dibangun.

---

## 25. Poin Kehadiran

Kehadiran memberikan poin sesuai konfigurasi aturan poin.

Contoh:

```text
Kehadiran
+25
```

Poin hanya diberikan satu kali.

---

## 26. Sistem Sertifikat

Sertifikat **tidak hanya berdasarkan jumlah poin**.

Pengguna harus memenuhi beberapa persyaratan.

Struktur yang direkomendasikan:

```text
                 SERTIFIKAT
                      │
        ┌─────────────┼─────────────┐
        ↓             ↓             ↓
      Poin        Learning      Assignment
        │          Complete       Complete
        └─────────────┬─────────────┘
                      ↓
                 Kehadiran
                      ↓
             Penilaian Mentor
                      ↓
                 ELIGIBLE
                      ↓
                  CLAIM
```

---

## 27. Persyaratan Sertifikat

Persyaratan dapat dibuat dinamis.

Contoh:

### Poin

```text
Minimum: 1.000
```

### Pembelajaran

```text
Required completion: 100%
```

### Assignment

```text
Required completion: 100%
```

### Kehadiran

```text
Minimum kehadiran: 80%
```

> **Catatan:** angka 80% masih merupakan rekomendasi dan dapat
> ditetapkan kemudian.

### Penilaian Mentor

Pengguna wajib mendapatkan penilaian dari Mentor.

> **Catatan:** saat ini persyaratan sertifikat masih berupa konstanta
> pada `src/helpers/constants.ts`:
>
> ```
> MIN_POINT: 1000
> CLAIM_COST: 1000
> MAX_ABSENCE: 3
> ```
>
> Untuk mewujudkan persyaratan dinamis, perlu ditambahkan tabel
> `certificate_requirements` (rencana).

---

## 28. Penilaian Sertifikat

Penilaian sertifikat **berbeda dari penilaian assignment**.

Penilaian assignment:

> Menilai tugas tertentu.

Penilaian sertifikat:

> Menilai kompetensi pengguna secara keseluruhan selama learning period.

Mentor memberikan:

- Nilai (`total_score`)
- Feedback (`feedback`)
- Status (`PASSED` / `NOT_PASSED` / `PENDING`)

Data disimpan pada tabel `assessments` dengan constraint
`UNIQUE(user_id, period_id)` (satu penilaian per periode).

Contoh:

```text
Final Assessment

Score: 82/100

Status:
PASSED
```

---

## 29. Rubrik Penilaian Sertifikat

Lima aspek dinilai mentor 0–100:

| Aspek Penilaian         | Kolom Database        |
| ----------------------- | --------------------- |
| Pemahaman               | `understanding_score` |
| Keterampilan Teknis     | `technical_score`     |
| Kualitas Assignment     | `assignment_score`    |
| Kehadiran & Partisipasi | `attendance_score`    |
| Kolaborasi & Sikap      | `collaboration_score` |

Total = **rata-rata** lima aspek. Status `PASSED`/`NOT_PASSED`
ditentukan mentor, tetapi status `PASSED` wajib mencapai ambang lulus
admin (`point_rules.ASSESSMENT_PASS_SCORE`, bawaan 70, diatur di
Ketentuan Sertifikat dan dikunci saat `ONGOING` seperti aturan lain).
Ambang 0/nonaktif berarti manual penuh. Mentor tetap bebas menetapkan
`NOT_PASSED` berapa pun totalnya. Ambang bersifat global: satu nilai
berlaku sama rata untuk seluruh divisi (belum ada KKM per divisi).

Perilaku ambang (`submitAssessmentAction`):

- `0`/nonaktif → manual: `PASSED` diterima berapa pun totalnya.
- Angka `1`–`100` (misal 70) → `PASSED` wajib total ≥ ambang;
  di bawah itu ditolak (`Nilai Di Bawah Ambang Lulus`) sehingga mentor
  harus menaikkan skor yang layak atau menetapkan `NOT_PASSED`.
- `NOT_PASSED` selalu diizinkan berapa pun total dan ambangnya.
- Hanya berlaku untuk penilaian baru; nilai lama tidak dihitung ulang.

> **Catatan:** ambang skor (misal ≥ 70) dan bobot per aspek
> sebaiknya dibuat configurable sebelum periode dimulai bila
> dibutuhkan (rencana).

---

## 30. Kelayakan Sertifikat

Dasbor pengguna menunjukkan:

```text
Progress Sertifikat

✓ Minimum Poin
✓ Penyelesaian Pembelajaran
✓ Penyelesaian Assignment
✓ Persyaratan Kehadiran
✓ Penilaian Mentor

Status:
SIAP DIKLAIM
```

Jika ada persyaratan yang belum terpenuhi:

```text
Sertifikat

2 persyaratan belum terpenuhi
```

---

## 31. Klaim Sertifikat

Berlaku SATU SERTIFIKAT PER TINGKATAN PER PERIODE. Klaim Regular
menutup Gold pada periode yang sama dan sebaliknya, tetapi periode
baru membuka koleksi baru (satu set per periode). Klaim hanya dibuka
setelah periode anggota SELESAI (COMPLETED); selama BERLANGSUNG
(ONGOING) klaim ditolak database.

### 31.1. Regular (wajib)

Sertifikat Regular memiliki biaya poin.

Contoh:

```text
Biaya Sertifikat Regular
1000 Poin
```

Jika pengguna memiliki:

```text
1.600 Poin
```

setelah klaim:

```text
1.600 - 1000
= 600 Poin
```

Poin tersisa dapat digunakan untuk merchandise selama sisa saldo
minimal 1000 poin tetap terjaga (lihat §34).

### Alur Regular

```text
Eligible
   ↓
Klaim Sertifikat
   ↓
Validasi Persyaratan
   ↓
Validasi Poin
   ↓
-1000 Poin
   ↓
Sertifikat Diterbitkan (tier REGULAR)
```

### 31.2. Gold (opsional)

Sertifikat Gold untuk anggota paling aktif. Syarat saldo 2000 poin
(plus syarat kehadiran dan penilaian mentor yang sama dengan Regular).
Klaim GRATIS tanpa potong poin dan membuka 1x jatah tukar merchandise
gratis. Nomor seri berawalan `THG-GOLD` (Regular: `THG-REGULAR`);
angka 4 digit di belakang tahun dibuat acak.

Data disimpan pada tabel `certificates` dengan kolom:

- `serial_number`
- `tier` (`REGULAR`/`GOLD`, unik per anggota per tier per periode)
- `period_id` (periode klaim; koleksi lintas periode)
- `points_used`
- `file_url`
- `created_at`

Templat (latar + konversi nilai di `certificate_templates`) terkunci
saat periodenya `COMPLETED` (UI disable + Server Action menolak).
SOP admin: finalisasi templat WAJIB sebelum periode diset selesai,
karena sertifikat yang terbit memakai templat final.

---

## 32. Verifikasi Sertifikat

Sertifikat sebaiknya memiliki:

- Nomor sertifikat (`serial_number`)
- Nama pengguna
- Divisi pembelajaran
- Periode pembelajaran
- Tanggal terbit (`created_at`)
- Kode verifikasi _(rencana — perlu kolom tambahan)_
- URL sertifikat

Verifikasi publik:

```text
lms.tahungoding.id/sertifikat/verifikasi/{code}
```

Orang lain dapat memasukkan kode verifikasi untuk memverifikasi
keaslian sertifikat.

> **Catatan:** nomor seri (`serial_number`, acak tak-berurutan
> `THG-REGULAR-YYYY-NNNN` / `THG-GOLD-YYYY-NNNN`) dipakai langsung
> sebagai kode verifikasi, sehingga kolom `verification_code` terpisah
> tidak diperlukan. Halaman publik `sertifikat/verifikasi` (dapat dibuka
> tanpa masuk) memanggil fungsi `verify_certificate()` yang hanya
> mengembalikan kolom non-sensitif; pencarian wajib cocok penuh dan
> dibatasi 30x per 10 menit per IP agar enumerasi massal tidak ekonomis.

---

## 33. Merchandise

Poin yang tersisa setelah klaim sertifikat dapat digunakan untuk
menukar merchandise.

Contoh:

| Merchandise     | Biaya |
| --------------- | ----: |
| Gantungan Kunci |   250 |
| Baju            |   500 |

Nilai tersebut **configurable** melalui kolom `merchandise.points_cost`.

---

## 34. Penukaran Merchandise

Pengguna memilih merchandise:

```text
Baju
500 Poin

[ Tukar Poin ]
```

Syarat penukaran (ditegakkan atomic di database):

```text
Lulus Assessment (anggota; pengurus ikut pembelajaran. Pengurus tak-ikut pembelajaran bebas)
      ↓
Periode anggota BERLANGSUNG (selesai hanya boleh ambil sertifikat)
      ↓
Cek Saldo (>= harga)
      ↓
Cek Stok
      ↓
Cek Sisa >= ambang Regular (kecuali pengurus tak-ikut pembelajaran: cukup harga)
      ↓
Kurangi Poin
      ↓
Redemption Dibuat
      ↓
APPROVED / FULFILLED
```

Pemegang Gold mendapat tambahan 1x jatah `Klaim Gratis` (tanpa potong
poin, stok dan limit tetap dicek). Setelah dipakai, berlaku aturan
berbayar biasa.

Label tombol: `Klaim Gratis` (jatah gold) / `Tukar Poin` (sisa cukup) /
`Poin Kurang` / `Belum Dinilai` / `Sudah di Klaim` / `Stok Habis`.
Barang yang sudah ditukar atau stoknya habis TETAP tampil di katalog.

Penukaran merchandise **langsung berstatus APPROVED**, sehingga tidak
perlu menunggu Admin untuk menyetujui transaksi. Admin hanya menangani
fulfillment.

Enum `redemption_status`:

```text
APPROVED
      ↓
FULFILLED
```

Data disimpan pada tabel `redemptions`.

---

## 35. Riwayat Penukaran

Pengguna dapat melihat:

```text
Penukaran Saya

T-Shirt
-1.000 Poin
Approved

Sticker
-100 Poin
Fulfilled
```

Admin dapat melihat seluruh riwayat penukaran.

---

## 36. Leaderboard

Leaderboard menggunakan poin sebagai basis peringkat.

Leaderboard dibuat **per divisi**.

Contoh:

```text
UI/UX DESIGN

1. User A     1.450
2. User B     1.320
3. User C     1.280
```

Pengguna tetap dapat melihat leaderboard divisi lain lewat tab
(`?divisi=slug`); tab bawaan adalah divisinya sendiri dan kartu
"Peringkat Anda" selalu mengacu divisi sendiri. Dasbor admin memakai
10 teratas gabungan semua divisi.

Tab:

```text
UI/UX
Frontend
Backend
MS Office
```

Leaderboard menggunakan **materialized view** `leaderboard.user_point_summary`
pada database untuk performa yang cepat. Matview di skema privat (tak
diekspos API) agar JOIN cek banned ke `auth.users` tak terbaca peran
luar; aplikasi membaca lewat function `get_leaderboard()` yang hanya
mengembalikan kolom non-sensitif. Matview hanya berisi akun aktif
(tak di-ban) pada periode `ONGOING`, mencakup anggota dan pengurus
yang ikut belajar. Setiap perubahan poin (materi, hadir, nilai,
manual, klaim, tukar) memicu `refresh_leaderboard()` agar tak basi.

---

## 37. Konfigurasi Leaderboard

Admin dapat mengatur leaderboard sebelum pembelajaran dimulai.

Contoh konfigurasi:

- Aktifkan/nonaktifkan leaderboard
- Visibilitas
- Periode peringkat
- Perhitungan poin

Setelah pembelajaran dimulai:

> Konfigurasi dikunci.

> **Spesifikasi:** saklar `is_enabled` pada tabel
> `leaderboard_settings` (satu baris). Mati = menu dan halaman Papan
> Peringkat disembunyikan untuk anggota/pengurus-ikut; mentor dan admin
> tetap melihat untuk operasional. Diatur admin selama tak ada periode
> `ONGOING` (dikunci dengan pola yang sama seperti aturan poin).

---

## 38. Dasbor Mentor

Mentor memiliki dasbor khusus.

### Ringkasan

```text
Halo, Kak Mentor!

Tugas Menunggu
3

Asesmen
12

Perlu Dinilai (Tugas)
- Assignment M01 — Wawan
- Assignment M02 — Sinta
```

### Menu

- Beranda
- Semua Anggota
- Kursus
- Submisi Tugas
- Absensi
- Asesmen Sertifikat
- Scan Absensi
- Notifikasi
- Artikel

Konten (kursus, pertemuan, materi, tugas) terkunci saat periode
mentor `COMPLETED` (`Periode Ditutup`); penilaian susulan (nilai,
asesmen) tetap dibuka.

---

## 39. Hak Akses Mentor

Setiap mentor fokus pada SATU divisi (satu divisi dipegang 1–2
mentor). Kolom `users.division_id` menyimpan divisi tersebut; cakupan
global (lintas divisi) dipegang admin.

Mentor dapat melakukan CRUD pada divisi yang menjadi tanggung jawabnya.

Untuk divisi lain:

> Hanya dapat membaca (read-only).

Contoh:

Mentor UI/UX:

```text
UI/UX
→ Full Management

Frontend
→ View Only

Backend
→ View Only

MS Office
→ View Only
```

> **Keputusan:** model mentor multi-divisi (tabel pivot
> `mentor_divisions`) DIBATALKAN. Satu mentor satu divisi.

---

## 40. Dasbor Admin

Admin memiliki akses penuh.

Dasbor:

```text
Anggota Aktif
Pengurus Aktif (ikut + tidak ikut)
Mentor
Poin Beredar
Kursus
10 Peringkat Teratas (gabungan semua divisi)
```

Menu:

- Dasbor
- Semua Pengguna
- Para Mentor
- Periode Belajar
- Divisi
- Kepanitiaan
- Kursus
- Absensi
- Ketentuan Poin
- Kirim Poin
- Transaksi Poin
- Poin Pengguna
- Merchandise
- Penukaran
- Ketentuan Sertifikat
- Klaim Sertifikat
- Riwayat Sertifikat
- Templat Sertifikat
- Artikel
- Pengumuman
- Log Audit

---

## 41. Modul Informasi

Menu Info menjadi CMS sederhana. Kategori disimpan pada enum
`article_category`:

- `INTERNSHIP`
- `TIPS_TRICKS`
- `KARIR`
- `TEKNOLOGI`
- `KOMPETISI`
- `BEASISWA`
- `LAINNYA`

Setiap artikel memiliki:

- Judul (`articles.title`)
- Slug (`articles.slug`)
- Thumbnail (`articles.thumbnail`)
- Konten (`articles.content`)
- Kategori (`articles.category`)
- Penulis (`articles.author_id`)
- Tanggal publikasi (`articles.published_at`)
- Status (`articles.status` — DRAFT/PUBLISHED)
- Tags (`articles.tags`)

Dengan begitu sistem tidak perlu membuat fitur khusus untuk setiap jenis
informasi.

---

## 42. Pengumuman

Admin/Mentor dapat membuat pengumuman (`announcements`).

Contoh:

> Assignment Meeting 04 sudah dibuka.

Pengguna menerima pengumuman di dasbor.

Kolom `target_role` menentukan siapa saja yang dapat melihat pengumuman
tersebut (array dari `user_role`).

---

## 43. Notifikasi

Notifikasi dikirim melalui **email**.

Pemicu notifikasi:

- Assignment baru
- Deadline assignment
- Permintaan revisi assignment oleh Mentor
- Assignment selesai dinilai
- Sertifikat eligible
- Penilaian sertifikat selesai
- Sertifikat diklaim
- Penukaran merchandise
- Pengumuman baru

> **Status: TERBATAS** — satu-satunya email yang berjalan adalah
> pemulihan kata sandi (Supabase Auth → SMTP Resend, pengirim
> `TahuNgoding <noreply@tahungoding.id>`, kuota aplikasi 3x/24 jam
> per email). Tier gratis Resend (±100/hari, 3000/bulan) cukup untuk
> kebutuhan ini. Seluruh notifikasi lain (tugas, sertifikat,
> merchandise, pengumuman) DITUNDA dan tetap via in-app
> (`announcements` + `notification_reads`).
>
> Foto pengirim (logo di inbox Gmail): DITUNDA. Pengirim non-Google
> via SMTP hanya tampil inisial; logo resmi butuh BIMI (DMARC ketat +
> sertifikat VMC ± $650/tahun) — belum sepadan untuk saat ini.

Notifikasi in-app dikelompokkan per jenis (pengumuman, poin, tugas,
sertifikat) dengan ikon Bel seragam; poin manual/kepanitiaan memakai
ikon koin. Lonceng dan menu menampilkan angka belum dibaca; yang sudah
dibaca hanya diturunkan opasitasnya.

---

## 44. PWA

LMS dirancang sebagai **Progressive Web App**.

Target UX:

> Website tetapi terasa seperti aplikasi mobile.

Persyaratan:

- Responsive
- Mobile-first
- Installable
- Web App Manifest (`app/manifest.ts`)
- Service Worker (`src/app/sw.ts` diserve via `src/app/serwist/[path]` memakai `@serwist/turbopack`)
- App icon
- Splash/loading
- Offline cache untuk konten statis
- Navigasi mobile

### Navigasi Mobile

```text
Beranda
Belajar
Tugas
Poin
Lainnya
```

### Navigasi Desktop

```text
Sidebar
├── Beranda
├── Belajar
├── Tugas
├── Absensi
├── Poin
├── Papan Peringkat
├── Sertifikat
├── Merchandise
├── Notifikasi
└── Kumpulan Artikel
```

---

## 45. Prinsip UX

LMS harus meminimalkan cognitive load.

Pengguna setelah masuk harus langsung tahu:

1. Saya belajar apa?
2. Progress saya berapa?
3. Tugas apa yang harus dikerjakan?
4. Poin saya berapa?
5. Apa yang harus saya lakukan untuk mendapatkan sertifikat?

Dasbor harus menjawab lima pertanyaan tersebut.

---

## 46. Contoh Ekonomi Poin

Sebagai baseline awal (konfigurasi aktif):

| Aktivitas             | Contoh Poin |
| --------------------- | ----------: |
| Penyelesaian material |         +10 |
| Kehadiran             |         +25 |
| Assignment            |    +100–250 |
| Kepanitiaan           |     +50–250 |
| Pencapaian            |     +50–250 |

Misalnya terdapat 10 meeting:

```text
Material
10 × 10 = 100

Kehadiran
10 × 25 = 250

Assignment
10 × 100 = 1000

----------------
Normal Total
1.350 poin
```

Misalnya:

```text
Sertifikat Regular = 1000 (potong)
Sertifikat Gold = 2000 (gratis, syarat saldo)
```

maka pengguna yang mencapai 1.350 dapat:

```text
1.350
-1000 Sertifikat Regular
──────
350 sisa
```

**Angka ini merupakan baseline awal, bukan hardcode.**

---

## 47. Arsitektur Database

Entitas inti sesuai `supabase/schema.sql`:

```text
users
divisions
learning_periods
point_rules

courses
meetings
materials
material_progress

assignments
submissions

attendance_records

point_transactions

committee_activities
committee_participations

assessments
certificates
certificate_templates

merchandise
redemptions

articles
announcements
notification_reads

audit_logs
```

Entitas tambahan untuk fitur mendatang (rencana):

```text
certificate_requirements
notifications
```

````

---

## 48. ERD Tingkat Tinggi

```text
LEARNING PERIOD
       │
       ├──────────── DIVISION
       │                  │
       │                  └── COURSE
       │                        │
       │                        └── MEETING
       │                              ├── MATERIAL
       │                              └── ASSIGNMENT
       │
       └── USERS
             │
             ├── MATERIAL PROGRESS
             ├── SUBMISSIONS
             ├── ATTENDANCE
             ├── POINT TRANSACTIONS
             ├── ASSESSMENT
             ├── CERTIFICATE
             └── REDEMPTION
````

---

## 49. Arsitektur Transaksi Poin

```text
                    POINT RULE
                        │
             ┌──────────┼───────────┐
             ↓          ↓           ↓
         Material   Kehadiran   Assignment
             │          │           │
             └──────────┼───────────┘
                        ↓
                POINT TRANSACTION
                        │
                        ↓
                   USER BALANCE
                   /          \
                  ↓            ↓
            Sertifikat    Merchandise
```

---

## 50. Persyaratan Keamanan

Karena menggunakan Supabase, permission **tidak boleh hanya dilakukan
di frontend**.

Frontend:

```text
Hide button
```

bukan keamanan.

Backend/database tetap harus melakukan:

```text
Authorization
+
RLS
+
Server validation
```

Contoh:

Pengguna mencoba submit assignment Backend melalui API secara manual.

Sistem harus tetap menolak karena:

```text
user.division_id != assignment.division_id
```

---

## 51. Row Level Security Supabase

Contoh aturan:

### Pengguna

Dapat membaca:

```text
own profile
own progress
own submission
own points
own attendance
own certificate
```

### Mentor

Dapat mengelola:

```text
assigned divisions
```

### Admin

```text
Full access
```

RLS menjadi lapisan keamanan utama bersama server-side authorization.

> **Syarat:** GRANT tabel ke `anon`/`authenticated`/`service_role`
> wajib ada (`schema.sql` bagian 13). Tanpa grant, semua baca
> via API gagal `permission denied` walau policy benar. GRANT hanya
> membuka pintu; yang membatasi baris tetap policy. Aturan tetap:
> setiap tabel baru WAJIB aktif RLS + policy (GRANT tidak mewariskan
> RLS). Audit berkala — harus 0 baris:
>
> ```sql
> SELECT tablename FROM pg_tables
> WHERE schemaname = 'public'
> AND tablename NOT IN (
>   SELECT tablename FROM pg_policies WHERE schemaname = 'public'
> );
> ```

> **Catatan:** policy `dev_all_*` (`USING (true)`) sudah diganti policy
> berbasis peran di `supabase/schema.sql` bagian 12. Prinsipnya:
> pengguna membaca/menulis baris miliknya, mentor mengelola divisi yang
> ditugaskan (validasi di Server Action), admin akses penuh, dan tulis
> sensitif (poin, audit) hanya lewat function `SECURITY DEFINER`.

Selain itu, seluruh Pesan galat ke klien memakai katalog
(`errorMessages`/`successMessages`): penolakan RLS dipetakan ke
akses-ditolak, baca database yang gagal ditolak fail-closed (bukan
disamarkan jadi tak-ada), dan pesan internal database/autentikasi
tak pernah diteruskan ke klien.

---

## 52. Penyimpanan Berkas (Cloudinary + Backblaze B2)

Gambar dan dokumen memakai layanan berbeda:

| Jenis             | Layanan                                    | Akses                               |
| ----------------- | ------------------------------------------ | ----------------------------------- |
| Gambar, thumbnail | Cloudinary (`lms-tahungoding/`)            | URL publik langsung                 |
| Dokumen PDF/tugas | Backblaze B2 privat (bucket `tahungoding`) | Wajib lewat proxy `GET /api/files/` |

Cloudinary digunakan untuk:

- Gambar materi (`IMAGE`)
- Thumbnail artikel dan merchandise
- Aset sertifikat
- Foto profil

Backblaze B2 (via `@aws-sdk/client-s3`, S3-compatible) digunakan untuk:

- PDF materi (`materials`)
- Berkas jawaban tugas (`submissions`)

Server aplikasi tidak digunakan sebagai permanent file storage.

Konfigurasi gambar berada di `src/lib/cloudinary.ts`.
Konfigurasi dokumen berada di `src/lib/b2.ts`.

### 52a. Aturan Unggah Dokumen

- Validasi magic bytes (`%PDF-`, OLE, ZIP) lewat `src/helpers/fileValidation.ts`,
  bukan klaim MIME/ekstensi dari klien.
- Batas ukuran mengikuti `FILE_RULES` di `src/helpers/constants.ts`.
- Isi dialirkan (streaming) ke B2 dengan panjang terisi agar memori tetap
  datar; berkas tak pernah dimuat utuh ke memori server.
- Nama objek hex ID baris (`lms-tahungoding/<folder>/<hex>.<ext>`),
  nama asli disimpan di kolom `file_name` untuk header unduhan.
- DB gagal setelah unggah = objek yang baru naik ikut dibersihkan (anti yatim).

### 52b. Aturan Unduh Dokumen (Proxy Backend)

Frontend tak menyimpan kredensial atau URL B2. Akses berkas hanya lewat:

```text
GET /api/files/materials/[id]
GET /api/files/submissions/[id]
```

- Wajib sesi (401); materi wajib se-divisi (`requireMeetingAccess`), jawaban
  wajib milik sendiri atau staf se-divisi (403 bila melanggar).
- Stream B2 diteruskan langsung ke respons: `Content-Type` sesuai isi,
  `Content-Disposition: inline` + nama asli, `Content-Length` bila ada,
  `Cache-Control: private, max-age=3600`.
- Baris tak ada / kunci tak valid / objek hilang di B2 = 404;
  B2 gagal = 502 tanpa pesan internal ke klien.
- UI hanya placeholder (ikon + nama + tombol Lihat, tanpa preview/prefetch
  di `SecureFileCard`); aliran terjadi setelah diklik.
- Satu kunci satu versi aktif (Lifecycle B2 "hanya versi terakhir").

---

## 53. Arsitektur Video

```text
YouTube
     │
     └── Embed

Google Drive
     │
     └── Embed

LMS
 │
 └── Video metadata
```

LMS hanya menyimpan metadata/link video pada tabel `materials` melalui
kolom `video_platform` dan `link_url`.

---

## 54. Arsitektur Hosting

```text
tahungoding.id
      │
  Server A
      │
Existing System


lms.tahungoding.id
      │
     DNS
      │
    Vercel
      │
   Next.js
      │
      ├── Supabase ───────── Database
      │
      ├── Cloudinary ─────── Gambar
      │
      ├── Backblaze B2 ───── Dokumen privat (via proxy /api/files)
      │
      └── YouTube / Drive ── Video (embed)
```

Tidak perlu membeli domain baru.

---

## 55. Rekomendasi Tech Stack

### Frontend

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- PWA (`@serwist/turbopack` + `SerwistProvider`)

### Backend

Next.js server-side:

- Route Handlers
- Server Actions
- Server-side authorization

Tidak perlu membuat Express backend terpisah untuk MVP.

### Database

- Supabase PostgreSQL
- Supabase Auth
- Supabase RLS
- Supabase Realtime (jika diperlukan)

### Storage

- Cloudinary (gambar, thumbnail, foto profil)
- Backblaze B2 + `@aws-sdk/client-s3` (dokumen privat via proxy backend)

### Video

- YouTube
- Google Drive

### PDF Generation

- `@react-pdf/renderer`

### Hosting

- Vercel

---

## 56. Non-Functional Requirements

### Performa

Target:

- Fast initial load
- Optimized images
- Pagination
- Lazy loading
- Caching
- Database indexes

### Skalabilitas

Arsitektur dirancang agar dapat berkembang dari:

```text
100 users
↓
500 users
↓
1.000+ users
```

Angka tersebut adalah **target pengujian/perencanaan**, bukan jaminan
kapasitas provider.

### Keamanan

- RLS
- Role-based authorization
- Server-side validation
- Input validation
- File validation
- Rate limiting
- Audit log
- Secure authentication

### Pengujian Otomatis

**Status: DITUNDA** — belum ada rangkaian uji otomatis dan tidak menjadi
syarat rilis. Verifikasi saat ini: `npx tsc --noEmit`, `npm run lint`,
`npm run build`, dan uji manual per alur.

---

## 57. Audit Log

Aktivitas penting dicatat pada tabel `audit_logs` via helper
`logAudit` (gagal catat tak menggagalkan aksi utama). Aktivitas
admin sendiri tidak dicatat.

Tercatat saat ini (aktivitas pribadi admin tidak dicatat):

```text
MASUK (semua peran kecuali ADMIN)
KELUAR (semua peran kecuali ADMIN)
ABSEN + TERIMA_POIN kehadiran
KUMPUL_TUGAS
TERIMA_POIN materi dan tugas
POIN_MANUAL (beserta penerima; wajib tercatat sebagai akuntabilitas)
KLAIM_SERTIFIKAT Regular dan Gold
TUKAR_MERCHANDISE (berbayar, hanya peran anggota/pengurus;
  gratis Gold dicatat terpisah)
```

Data:

```text
actor (user_id)
action
detail
timestamp (created_at)
```

Ini sangat penting karena LMS memiliki sistem poin dan sertifikat.

---

## 58. Ringkasan Business Rules

| Aturan                      | Perilaku                                                                         |
| --------------------------- | -------------------------------------------------------------------------------- |
| Divisi pengguna             | 1 divisi aktif, tidak bisa pindah setelah ONGOING                                |
| Material divisi lain        | Read-only                                                                        |
| Assignment divisi lain      | Tidak dapat diakses                                                              |
| Divisi mentor               | Satu divisi per mentor, admin global                                             |
| Divisi mentor lain          | Read-only                                                                        |
| Visibilitas leaderboard     | Saklar admin, mati = hidden anggota, kunci ONGOING                               |
| Material                    | Semua wajib, tidak ada opsional                                                  |
| Poin material               | Sekali per meeting, semua material complete                                      |
| Poin assignment             | Setelah GRADED                                                                   |
| Kehadiran                   | LMS + Pemindaian Mentor (QR Code)                                                |
| Kehadiran ganda             | Tidak diizinkan                                                                  |
| QR Code pengguna            | Unik per pengguna, di-generate saat registrasi                                   |
| Poin manual                 | Hanya Admin                                                                      |
| Aturan poin                 | Dinamis                                                                          |
| Aturan poin setelah ONGOING | Dikunci                                                                          |
| Sertifikat                  | Multi-condition, satu per tier per periode (Regular/Gold)                        |
| PDF sertifikat              | Di-generate on-demand saat klaim                                                 |
| Penilaian sertifikat        | Mentor (rata-rata lima aspek)                                                    |
| Klaim sertifikat            | Regular mengurangi 1000, Gold gratis                                             |
| Verifikasi sertifikat       | Publik tanpa login, cocok penuh + pesan seragam + rate limit                     |
| Sisa poin                   | Dapat digunakan untuk merchandise (sisa min 1000)                                |
| Merchandise                 | Auto-approved, syarat lulus assessment                                           |
| Merchandise nonaktif-ikut   | Tanpa assessment dan tanpa sisa minimal                                          |
| Leaderboard                 | Aktif + periode ONGOING, auto-refresh                                            |
| Leaderboard lintas divisi   | Dapat dilihat                                                                    |
| Pengaturan leaderboard      | Dikunci setelah pembelajaran dimulai                                             |
| Perubahan divisi pengguna   | Dikunci setelah pembelajaran dimulai                                             |
| Peran pengurus              | Tanpa hak kelola; ikut/nonaktif via joins_learning                               |
| Dasbor pengurus             | Ikut = penuh; tak-ikut = poin + merchandise + pengumuman                         |
| Menu pengurus tak-ikut      | Tanpa Belajar, Tugas, Absensi, Papan Peringkat                                   |
| Riwayat sertifikat          | Tab koleksi terbit; tak-ikut tanpa riwayat = keadaan kosong                      |
| Ikatan akun belajar         | Periode aktif wajib semua; divisi wajib kecuali pengurus tak-ikut pembelajaran   |
| Impor massal                | Maks 200 baris, all-or-nothing, divisi kosong = pengurus tak-ikut pembelajaran   |
| Dokumen                     | B2 privat, wajib lewat proxy, placeholder tanpa preview, nama objek hex ID baris |
| Nama berkas                 | Nama asli tersimpan di `file_name` untuk header unduhan                          |
| Versi berkas                | Satu kunci satu versi aktif (Lifecycle B2); DB gagal = objek ikut dibersihkan    |
| Pesan galat                 | Katalog pesan; tolak RLS = akses-ditolak; pesan internal tak diteruskan          |
| Notifikasi                  | Email (rencana)                                                                  |

---

## 59. Ruang Lingkup MVP

Untuk pengembangan awal, tidak semua fitur perlu dibuat sekaligus.

### Phase 1 — Foundation

- Autentikasi
- Sistem peran
- Profil pengguna
- Periode pembelajaran
- Divisi
- Penugasan mentor

### Phase 2 — Learning

- Course
- Meeting
- Material
- Material progress
- Video YouTube/Drive
- Assignment
- Submission
- Penilaian

### Phase 3 — Attendance & Points

- Kehadiran LMS
- Pemindaian Mentor
- Aturan poin
- Transaksi poin
- Riwayat poin
- Leaderboard

### Phase 4 — Certificate

- Persyaratan sertifikat
- Penilaian mentor
- Perhitungan kelayakan
- Klaim sertifikat
- Pengurangan poin
- Verifikasi

### Phase 5 — Reward

- Merchandise
- Stok
- Penukaran
- Fulfillment

### Phase 6 — Content

- Artikel
- Internship
- Tips & Tricks
- Pengumuman
- Notifikasi

### Phase 7 — PWA & Optimization

- PWA
- Offline cache
- Push notification
- Performance optimization
- Security hardening
- Load testing

---

## 60. Definition of Done

Fitur dianggap selesai apabila:

### Pengguna

- Dapat masuk
- Dapat melihat divisi aktif
- Dapat belajar
- Dapat menyelesaikan material
- Dapat mengerjakan assignment
- Dapat submit dan revisi
- Dapat melihat feedback
- Dapat melihat kehadiran
- Dapat melihat poin
- Dapat melihat leaderboard
- Dapat klaim sertifikat jika eligible
- Dapat menukar merchandise

### Mentor

- Dapat mengelola divisi yang ditugaskan
- Dapat membuat meeting
- Dapat mengunggah material
- Dapat membuat assignment
- Dapat menilai
- Dapat mengelola kehadiran
- Dapat memberikan/menentukan poin sesuai konfigurasi
- Dapat melakukan penilaian sertifikat

### Admin

- Full management
- Dapat mengatur periode pembelajaran
- Dapat mengatur aturan poin
- Dapat mengatur persyaratan sertifikat
- Dapat mengatur leaderboard
- Dapat mengelola mentor
- Dapat mengelola merchandise
- Dapat melihat audit log

---

## 61. Metrik Keberhasilan

Setelah LMS digunakan, keberhasilan dapat diukur melalui:

### Pembelajaran

- Persentase anggota yang menyelesaikan material
- Persentase penyelesaian assignment
- Tingkat pengumpulan assignment
- Tingkat penyelesaian pembelajaran

### Engagement

- Pengguna aktif
- Pengguna aktif mingguan
- Aktivitas perolehan poin
- Keterlibatan leaderboard

### Sertifikat

- Tingkat kelayakan sertifikat
- Tingkat klaim sertifikat

### Operasional

- Waktu Mentor melakukan penilaian
- Waktu Admin mengelola data
- Jumlah error kehadiran
- Jumlah transaksi poin duplikat

---

## 62. Visi Produk

LMS ini sebaiknya tidak diposisikan hanya sebagai:

> **"Website untuk belajar TahuNgoding."**

Tetapi sebagai:

> **"Digital learning ecosystem TahuNgoding."**

Struktur yang dibangun sudah memungkinkan berkembang ke:

```text
                    TAHUNGODING LMS
                          │
        ┌─────────────────┼─────────────────┐
        ↓                 ↓                 ↓
    Learning          Community          Career
        │                 │                 │
   Course/Materi      Leaderboard       Internship
    Assignment        Achievement       Opportunity
      Mentor            Point              Tips
        │                 │                 │
        └─────────────────┼─────────────────┘
                          ↓
                     Certificate
                          │
                          ↓
                     Marketplace
                    / Merchandise
```

Dengan pendekatan ini, **sistem poin, periode pembelajaran,
peran/permission, dan persyaratan sertifikat sebaiknya sejak awal dibuat
configurable**, bukan hardcoded. Hal ini akan membuat LMS jauh lebih
mudah digunakan kembali untuk periode **2027/2028, 2028/2029**, bahkan
jika suatu saat TahuNgoding ingin membuka platform ini untuk organisasi
atau komunitas lain.

---

Terakhir diperbarui: 2026
Berlaku untuk: LMS TahuNgoding v1.0+
