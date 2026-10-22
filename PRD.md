# PRD — Aplikasi Cafe KlikKafe

**Produk:** Aplikasi Cafe KlikKafe
**Platform:** Web + PWA
**Target Pengguna:** Pelanggan langganan (mobile), Admin cafe (desktop), Pelanggan walk-in (tanpa akun)
**Arah Teknologi:** Next.js (App Router) + PostgreSQL + Cloudinary
**Status:** Product Definition / Development — v1.0 terimplementasi
**Jenis Proyek:** Proyek portofolio

---

## Konvensi Bahasa

Dokumen ini menggunakan konvensi bahasa berikut:

- **Narasi dan penjelasan** — Bahasa Indonesia formal.
- **Judul bagian** — Bahasa Indonesia, kecuali istilah yang sudah baku.
- **Nama tabel, kolom, enum, tipe data, dan variabel** — Bahasa Inggris,
  mengikuti konvensi penamaan kode pada `database/schema.sql`.
- **Istilah teknis baku** (`Server Action`, `PWA`, `ledger`, `JWT`,
  `rate limit`) — dipertahankan dalam bahasa Inggris, ditulis miring jika
  berada di tengah kalimat.
- **Istilah domain yang lazim dalam Bahasa Inggris** (`order`, `booking`,
  `menu`, `promo`, `leaderboard`, `audit log`) — dipertahankan untuk
  menghindari ambiguitas.
- **Istilah domain yang memiliki padanan Indonesia** (`poin`, `pelanggan`,
  `stamp`, `pengumuman`, `artikel`, `peran`, `meja`) — menggunakan Bahasa
  Indonesia.
- **Teks antarmuka pengguna** — Bahasa Indonesia.
- **Diagram, blok kode, contoh struktur data** — Bahasa Inggris.

---

## 1. Gambaran Produk

KlikKafe adalah aplikasi cafe untuk memesan makanan dan minuman serta memesan
(book) meja. Pelanggan langganan memesan sendiri dari ponsel, sedangkan admin
tunggal mengelola pesanan, booking, menu, meja, pelanggan, promo, dan artikel
dari dasbor desktop.

Sistem dirancang **mobile-first dan PWA**, sehingga aplikasi dapat dipakai
seperti aplikasi mobile tanpa harus membuat aplikasi Android/iOS native.

Inti produknya adalah tiga hal yang saling menguatkan:

```text
Pesanan & Stamp  →  Poin Loyalitas  →  Promo & Leaderboard
```

Alur kunci (cerita utama produk):

> Pelanggan baru datang → admin mencatat pesanan manual di desktop dan
> (opsional) membuatkan akunnya → pada kunjungan berikutnya pelanggan
> memesan sendiri dari ponsel, memakai pesan ulang, kartu stamp, dan poin
> loyalitas untuk menukar promo.

Cakupan fitur:

- Pesanan dine-in (makan di sini) dan take away (bawa pulang), dipilih lewat
  toggle di checkout.
- Booking per meja dengan denah statis sederhana; setelah booking pelanggan
  boleh langsung memilih menu (pre-order) atau melewatinya.
- Loyalitas berupa kartu stamp sederhana (10 pembelian memberi 1 minuman
  gratis) dan poin loyalitas yang dapat ditukar dengan promo.
- Akun pelanggan dibuat oleh admin dan bersifat opsional. Pelanggan tanpa
  akun tetap dilayani lewat pesanan manual oleh admin.
- Pembayaran hanya sebagai status (Menunggu / Lunas) yang diubah admin.
- Modul informasi sederhana: artikel, pengumuman, dan notifikasi in-app.
- Jejak audit untuk seluruh mutasi data yang dilakukan admin.

Di luar cakupan: laporan dan analitik penjualan/export, editor denah
drag-and-drop, notifikasi push dan chat, integrasi pembayaran, pendaftaran
mandiri pelanggan, dan voucher berjenjang (misalnya tier dengan syarat
kartu stamp).

---

## 2. Rumusan Masalah

Saat operasional cafe berjalan, beberapa hal sering menjadi masalah:

1. Pesanan walk-in tercatat hanya di kertas atau ingatan kasir.
2. Pelanggan langganan sulit memesan cepat saat jam sibuk.
3. Booking meja tidak tercatat rapi sehingga terjadi bentrok.
4. Program pelanggan setia (stamp) sulit dilacak manual.
5. Poin atau benefit promosi tidak punya catatan yang bisa diaudit.
6. Admin tidak punya jejak audit atas perubahan data.
7. Informasi cafe (promo, tips seduh, cerita) hanya tersebar di media sosial.
8. Pelanggan tidak tahu kalau ada pengumuman penting dari cafe.

---

## 3. Tujuan Produk

### Tujuan Utama

Aplikasi harus mampu:

- Mempercepat transaksi pelanggan langganan dari ponsel.
- Mencatat seluruh pesanan, walk-in termasuk, dalam satu sumber data.
- Menyediakan pencatatan stamp dan poin loyalitas yang transparan.
- Memungkinkan pelanggan menukar poin dengan promo secara aman.
- Memberi admin kendali penuh atas menu, meja, pesanan, promo, dan artikel.
- Menyediakan jejak audit yang bisa ditelusuri untuk setiap mutasi data.
- Bekerja baik di jaringan lambat dan dapat dipasang sebagai aplikasi
  (PWA).

### Tujuan Sekunder

- Menjadi arsip pesanan dan interaksi pelanggan.
- Memperluas perkenalan cafe melalui artikel dan pengumuman.
- Menjadi fondasi yang mudah dikembangkan, misalnya dengan integrasi
  pembayaran atau laporan penjualan.

---

## 4. Peran Pengguna

Terdapat dua peran pada basis data. Setiap pengguna memiliki **satu peran**
yang disimpan pada kolom `users.role`.

| Peran      | Deskripsi                                                            |
| ---------- | -------------------------------------------------------------------- |
| `admin`    | Admin cafe (satu orang). Mengelola seluruh data dari dasbor desktop. |
| `customer` | Pelanggan langganan yang memakai aplikasi dari ponsel.               |

Selain itu ada dua figur yang **tidak punya akun**:

| Figur                | Perlakuan                                                          |
| -------------------- | ------------------------------------------------------------------ |
| Pelanggan walk-in    | Dilayani lewat pesanan manual oleh admin; tidak memakai aplikasi.  |
| Pelanggan tanpa akun | Tetap dapat dine-in di cafe; tidak punya stamp, poin, dan riwayat. |

Tidak ada peran mentor, organisasi, atau learning period. Otorisasi admin
bersifat penuh; pelanggan hanya membaca dan menulis miliknya sendiri.

### Batasan peran admin

- Area admin (`/admin/*`) hanya bisa dibuka peran `admin`.
- Admin desktop adalah penggunaan utama; area admin tetap dapat dibuka dari
  ponsel, namun tata letaknya dirancang untuk layar lebar.
- Pelanggan yang mencoba membuka area admin dialihkan ke halaman masuk.

---

## 5. Autentikasi dan Manajemen Sesi

Pengguna masuk menggunakan akun yang sudah terdaftar. Autentikasi
menggunakan cookie sesi berisi JWT yang ditandatangani HS256.

### Alur masuk

| Peran      | Identifier             | Keterangan                    |
| ---------- | ---------------------- | ----------------------------- |
| `admin`    | username atau nomor HP | Satu admin, identifier bebas. |
| `customer` | nomor HP               | Akun dibuat oleh admin.       |

Tidak ada pendaftaran mandiri, tidak ada OTP, dan tidak ada verifikasi
email. Kata sandi disimpan sebagai hash (bcrypt).

### Aturan sesi

- Cookie sesi: `klikkafe_session`, `httpOnly`, `sameSite=lax`, `secure` pada
  produksi, masa berlaku **1 jam**.
- Identitas sesi memuat `id`, `name`, dan `role`.
- Algoritma tanda tangan dikunci; token dengan algoritma lain ditolak.
- Setiap Server Action dan Route Handler memanggil guard
  (`requireUser` / `requireRole`) pada pernyataan pertamanya.

### Proteksi percobaan masuk

Rate limit disimpan di database (`rate_limits`) sehingga tetap berlaku pada
lingkungan serverless:

```text
admin_signin:ip:<ip>          → 20 percobaan / 60 detik
admin_signin:identifier:<id>   → 5 percobaan / 60 detik
customer_signin:ip:<ip>        → 20 percobaan / 60 detik
customer_signin:phone:<no-hp>   → 5 percobaan / 60 detik
```

### Lapis proteksi

```text
Gerbang navigasi (src/proxy.ts)
        ↓
Server Component halaman (getSession + redirect)
        ↓
Server Action (requireRole)
```

Menyembunyikan tombol di antarmuka **bukan** keamanan; keputusan otorisasi
selalu diambil ulang di server.

---

## 6. Dasbor Admin

Dasbor admin merangkum kondisi cafe hari ini.

```text
Pesanan Hari Ini
12

Booking Hari Ini
5

Pelanggan Terdaftar
48

Poin Beredar
3.240
```

Bagian dasbor:

1. Ringkasan angka (pesanan, booking, pelanggan, poin beredar).
2. Pesanan terbaru dengan aksi ubah status cepat.
3. Booking terbaru yang menunggu konfirmasi.
4. Akses cepat ke halaman pengelolaan.

Prinsip: admin tidak boleh mencari-cari data. Semua aksi utama tersedia
dari dasbor atau sidebar.

---

## 7. Dasbor Pelanggan

Beranda pelanggan menjawab lima pertanyaan dalam satu layar:

1. Saya pelanggan seperti apa? (sapaan, kartu stamp, saldo poin)
2. Pesanan terakhir saya apa? (pesan ulang)
3. Ada booking saya berikutnya? (tanggal, jam, meja)
4. Apa yang baru di cafe? (pengumuman belum dibaca, artikel)
5. Di mana saya berada dalam peringkat? (tautan papan peringkat)

Tata letak beranda:

```text
[Sapaan + tombol profil] [Lonceng notifikasi]

[Kartu stamp]  [Kartu poin]
[Pesanan terakhir + tombol pesan ulang]
[Booking aktif]
[Pintasan: Artikel, Peringkat]
[Menu aksi cepat: Pesan, Booking, Pesanan, Tukar Promo]
```

Kartu stamp dan kartu poin selalu terlihat; keduanya adalah penanda
pelanggan setia.

---

## 8. Katalog Menu

Menu dikelola admin dan dibaca pelanggan.

### Struktur

```text
menu_categories
      ↓
menu_items
      ↓
menu_item_options
```

| Tabel               | Isi                                                                                    |
| ------------------- | -------------------------------------------------------------------------------------- |
| `menu_categories`   | Kategori menu (`name`, `slug`, `sort_order`).                                          |
| `menu_items`        | Item menu (`name`, `description`, `price`, `image_url`, `is_available`, `sort_order`). |
| `menu_item_options` | Opsi item (mis. ukuran Large/Regular, Es/Panas).                                       |

### Aturan

- Harga disimpan sebagai bilangan bulat (satuan rupiah penuh).
- Opsi item punya label dan daftar nilai; nilai opsi menambah harga.
- Item habis ditandai `is_available = false`, tetapi **tetap tampil** di
  menu dengan label "habis" (tidak dihapus dari daftar).
- Item yang sedang dipesan pelanggan boleh diedit admin; harga yang
  tersimpan pada `order_items` adalah **snapshot** saat pesanan dibuat,
  sehingga riwayat pesanan tidak berubah secara retroaktif.
- Gambar item diunggah ke Cloudinary dan disimpan sebagai URL.

---

## 9. Pesanan

Pelanggan membuat pesanan sendiri dari ponsel; admin yang memprosesnya.

### Tipe pesanan

```text
dine_in     — makan di tempat (boleh memilih meja)
take_away   — bawa pulang
```

### Status pesanan

```text
pending  →  preparing  →  ready  →  completed
                  ↓
              cancelled
```

| Status      | Makna                                       |
| ----------- | ------------------------------------------- |
| `pending`   | Pesanan diterima, belum disiapkan.          |
| `preparing` | Sedang dibuat di dapur.                     |
| `ready`     | Siap diambil/diantar.                       |
| `completed` | Pesanan selesai (poin dan stamp diberikan). |
| `cancelled` | Pesanan dibatalkan.                         |

### Pembayaran

Pembayaran **tidak diintegrasikan**. Yang disimpan hanyalah:

- `payment_method`: `manual`, `qris`, atau `cash`.
- `is_paid`: `false` (Menunggu) atau `true` (Lunas).

Admin yang menandai status lunas di dasbor.

### Aturan pembuatan pesanan

- Nomor pesanan otomatis dan unik: `ORD-YYYYMMDD-XXXX`.
- Harga total **dihitung ulang dari database**, bukan dari nilai yang
  dikirim klien.
- Pembuatan pesanan beserta seluruh itemnya berjalan dalam satu transaksi
  database.
- Keranjang kosong ditolak (`CART_EMPTY`).

---

## 10. Pesanan Manual

Pelanggan walk-in dilayani admin lewat form pesanan manual di desktop.

- Admin dapat membuat pesanan tanpa akun pelanggan (nama diisi manual).
- Nama pelanggan bersifat opsional; bila diisi, pesanan tetap tidak
  terhubung ke akun sehingga tidak memberi stamp maupun poin.
- Numerasi, status, dan alur pembayaran sama dengan pesanan pelanggan
  (§9).
- Tiap perubahan status pesanan manual dicatat pada `audit_logs`.

---

## 11. Booking Meja

Pelanggan memesan meja untuk tanggal dan jam tertentu.

### Alur

```text
Pilih tanggal
      ↓
Pilih jam dan jumlah orang
      ↓
Pilih meja pada denah statis
      ↓
Konfirmasi (opsional: lanjut pilih menu / lewati)
```

### Status booking

```text
pending  →  confirmed  →  completed
    ↓            ↓
rejected    cancelled
```

| Status      | Arti                                            | Tampilan admin | Tampilan pelanggan  |
| ----------- | ----------------------------------------------- | -------------- | ------------------- |
| `pending`   | Menunggu keputusan admin.                       | Menunggu       | Menunggu Konfirmasi |
| `confirmed` | Booking disetujui, meja ditandai `reserved`.    | Dikonfirmasi   | Dikonfirmasi        |
| `completed` | Pelanggan selesai, meja kembali ke `available`. | Selesai        | Selesai             |
| `rejected`  | Admin menolak permintaan.                       | Ditolak        | Ditolak             |
| `cancelled` | Booking dibatalkan.                             | Dibatalkan     | Dibatalkan          |

### Aturan

- Satu meja tidak boleh punya booking aktif (`pending` atau `confirmed`) pada tanggal dan jam yang sama; meja yang bentrok tidak ditampilkan saat pelanggan memilih meja.
- Hanya meja berstatus `available` yang dapat dipilih pelanggan. Meja `reserved` atau `occupied` terkunci dan tidak bisa dipesan.
- Booking `pending` menunggu konfirmasi admin; pelanggan sekadar melihat
  status berubah menjadi `confirmed`.
- Konfirmasi admin membuat status meja menjadi `reserved`. Admin lalu
  dapat menandai meja `occupied` saat pelanggan datang, dan menandai
  booking `completed` yang mengembalikan meja ke `available`.
- Pembatalan oleh pelanggan maupun admin dibedakan melalui status
  `cancelled`; penolakan admin memakai `rejected`.
- Booking yang berstatus `confirmed` dapat ditautkan ke pesanan dine-in.
- Tanggal dan jam booking selalu ditampilkan dalam format lokal yang
  mudah dibaca, misalnya `23 Okt 2026, 19:00`.

---

## 12. Manajemen Meja

Admin mengelola meja cafe.

| Kolom      | Tipe                                 |
| ---------- | ------------------------------------ |
| `code`     | Kode meja (mis. `A1`, `B2`).         |
| `capacity` | Kapasitas orang.                     |
| `status`   | `available`, `reserved`, `occupied`. |

| Status      | Tampilan | Arti                                                        |
| ----------- | -------- | ----------------------------------------------------------- |
| `available` | Tersedia | Meja kosong dan bisa dipesan pelanggan.                     |
| `reserved`  | Dipesan  | Meja diblokir untuk booking yang menunggu atau masih aktif. |
| `occupied`  | Terisi   | Pelanggan sedang memakai meja.                              |

Status meja menentukan ketersediaan booking: hanya meja `available` yang
dapat dipilih pelanggan, dan pembatalan booking tidak boleh membuat meja
yang sedang dipakai terlihat tersedia. Admin dapat mengubah status meja
secara manual dari panel Meja, dan setiap perubahan status tercatat pada
audit log.

---

## 13. Kartu Stamp

Loyalitas dasar KlikKafe memakai kartu stamp.

```text
Kartu stamp
▓▓▓▓▓▓▓░░░  7 / 10

Disisa 3 pembelian lagi untuk 1 minuman gratis
```

### Aturan

- Goal stamp: **10** (`STAMP_GOAL`), hadiah: **1 minuman gratis**
  (`STAMP_REWARD`).
- Stamp bertambah satu kali setiap kali pesanan pelanggan berstatus
  `completed`.
- Stamp tidak bertambah untuk pesanan manual walk-in.
- Setelah mencapai 10, hitungan terus berjalan (10, 11, 12, …) sehingga
  pelanggan berikutnya dapat collect hadiah lagi tanpa reset manual.

---

## 14. Sistem Poin Loyalitas

Poin adalah ekonomi internal cafe: pelanggan mengoleksinya dari aktivitas
belanja, lalu menukarnya dengan promo.

### Sumber poin

| Sumber                        | Kode aturan       | Poin bawaan |
| ----------------------------- | ----------------- | ----------: |
| Pesanan pelanggan selesai     | `order_completed` |          10 |
| Bonus saat kartu stamp penuh  | `stamp_full`      |          50 |
| Penyesuaian manual oleh admin | —                 |       bebas |

### Pemakaian poin

- Tukar promo (`promos`) dengan biaya poin yang ditentukan admin.

Poin **tidak** disimpan sebagai kolom saldo pada `users`. Saldo selalu
dihitung dari ledger (§16).

---

## 15. Aturan Poin Dinamis

Nilai poin **tidak hardcoded**. Admin dapat mengubahnya dari dasbor.

Tabel `point_rules`:

```text
code        — kunci unik aturan (order_completed, stamp_full)
label       — nama aturan ditampilkan ke admin
points      — nilai poin
is_active   — aturan aktif atau nonaktif
```

Contoh konfigurasi:

| Aktivitas                | Poin |
| ------------------------ | ---: |
| Poin per pesanan selesai |   10 |
| Bonus saat stamp penuh   |   50 |

Konstanta `POINT_RULE_CODES` di `src/lib/points.ts` hanya memuat daftar kode
yang dikenal; **angka poin** diambil dari database. Aturan yang tidak ada
atau nonaktif bernilai 0, sehingga aktivitas yang tidak diatur tidak pernah
memberi poin diam-diam.

---

## 16. Transaksi Poin (Ledger)

Poin dicatat pada tabel `point_transactions`.

| Kolom                       | Isi                                                             |
| --------------------------- | --------------------------------------------------------------- |
| `user_id`                   | Pemilik poin.                                                   |
| `type`                      | `earn` (diperoleh), `redeem` (ditukar), `adjust` (penyesuaian). |
| `points`                    | Nilai (boleh negatif untuk penyesuaian).                        |
| `description`               | Keterangan singkat sumber poin.                                 |
| `order_id`                  | Pesanan terkait (bila ada).                                     |
| `promo_id`, `redemption_id` | Promo/penukaran terkait (bila ada).                             |
| `created_by`                | Admin yang memberi penyesuaian manual.                          |

Saldo pelanggan dihitung dengan penjumlahan:

```text
SUM(point_transactions.points WHERE user_id = <id>)
```

Keuntungannya:

- Transparan (riwayat penuh).
- Tidak ada saldo yang meleset karena pembaruan yang tidak sinkron.
- Bisa diaudit dan ditelusuri sumber setiap poin.
- Mencegah pemberian poin ganda (satu transaksi per event).
- Refund (misalnya pembatalan penukaran) cukup menulis transaksi
  pembalik, bukan mengubah riwayat.

### Poin otomatis saat pesanan selesai

Poin diberikan **di dalam transaksi** yang mengubah status pesanan menjadi
`completed`, sehingga tidak ada celah antara status pesanan dan pemberian poin.
Bila kartu stamp pelanggan menjadi penuh pada saat yang sama, bonus
`stamp_full` juga diberikan dalam transaksi yang sama.

---

## 17. Poin Manual

**Hanya admin** yang dapat memberi atau mengurangi poin pelanggan.

Wajib menyertakan:

- Pelanggan tujuan.
- Nilai poin (boleh negatif).
- Alasan (keterangan).
- **Diberikan oleh** (admin, tersimpan pada `created_by`).
- Timestamp (`created_at`).

Contoh:

```text
+150 Poin
Kontribusi program loyalitas
```

Penyesuaian manual selalu dicatat pada `audit_logs` sebagai
`points.adjusted` (beserta nama pelanggan, bukan UUID) demi akuntabilitas.

---

## 18. Promo

Promo adalah keuntungan yang dapat ditukar pelanggan dengan poin.
Ini padanan _merchandise_ pada sistem rewarding umum, dengan nama domain
`promo` karena isi dari “barang” pada konteks cafe adalah keuntungan yang
ditawarkan (mis. upgrade ukuran, diskon drink, free pastry).

| Kolom         | Isi                            |
| ------------- | ------------------------------ |
| `name`        | Nama promo.                    |
| `description` | Keterangan singkat.            |
| `points_cost` | Biaya penukaran dalam poin.    |
| `stock`       | Sisa stok.                     |
| `is_active`   | Promo bisa ditukar atau tidak. |

### Aturan

- `points_cost` minimal 1 poin; `stock` tidak boleh negatif.
- Promo nonaktif **tetap tampil** di katalog pelanggan, tetapi tombol
  tukar dinonaktifkan (bila stok habis atau promo nonaktif, label tombol
  menyesuaikan: "Stok Habis", "Promo Tidak Aktif", "Poin Kurang").
- Promo dibuat dan disunting oleh admin melalui `/admin/promos`.

---

## 19. Penukaran Promo

Pelanggan menukar promo dengan poinnya.

```text
Pilih promo
      ↓
Cek promo aktif dan stok tersedia
      ↓
Cek saldo poin >= biaya promo
      ↓
Kunci baris promo (FOR UPDATE)
      ↓
Kurangi stok promo
      ↓
Catat transaksi poin (type redeem)
      ↓
Buat penukaran (status pending)
```

Seluruh langkah di atas berjalan dalam **satu transaksi database** sehingga
tidak mungkin ada penukaran ganda terhadap stok yang sama.

### Status penukaran

```text
pending  →  fulfilled
    ↓
rejected
```

| Status      | Makna                                                |
| ----------- | ---------------------------------------------------- |
| `pending`   | Menunggu diproses admin (mis. preparing di kasir).   |
| `fulfilled` | Promo sudah diberikan/dipakai.                       |
| `rejected`  | Ditolak admin; poin dan stok promo **dikembalikan**. |

### Aturan refund

- Penolakan menulis transaksi poin balik (`earn`) dan mengembalikan stok
  promo, dalam satu transaksi yang sama dengan perubahan status.
- Status penukaran hanya boleh diubah **satu kali**. Percobaan kedua
  ditolak `CONFLICT` agar tidak menggandakan refund.

---

## 20. Riwayat Penukaran

Pelanggan melihat riwayat penukarannya sendiri: nama promo, biaya poin,
status, dan waktu. Admin melihat seluruh riwayat di `/admin/redemptions`
lengkap dengan aksi terima atau tolak.

---

## 21. Leaderboard

Leaderboard memakai saldo poin sebagai dasar peringkat.

```text
Papan Peringkat

1  Aisyah      350 poin
2  Bagas       240 poin
3  Candra      180 poin
```

### Aturan

- Hanya pelanggan dengan saldo poin positif yang masuk peringkat.
- Maksimal 10 peringkat tampil untuk pelanggan, 20 untuk admin.
- Pelanggan yang sedang membuka halaman diberi penanda "(anda)".
- Peringkat dihitung langsung dari ledger (tanpa tabel saldo terpisah),
  sehingga selalu konsisten dengan riwayat poin.

---

## 22. Konfigurasi Leaderboard

Admin dapat menyembunyikan papan peringkat, misalnya saat sedang ada
event internal. Pengaturan disimpan pada tabel `cafe_settings`
(key-value).

```text
leaderboard_visible = true | false
```

Ketika disembunyikan:

- Halaman `/leaderboard` pelanggan menampilkan pesan "Papan peringkat sedang
  disembunyikan", bukan daftar peringkat.
- Halaman admin tetap menampilkan peringkat (kebutuhan operasional).

---

## 23. Modul Artikel

Modul informasi adalah CMS sederhana untuk cafe.

| Kolom          | Isi                                                     |
| -------------- | ------------------------------------------------------- |
| `title`        | Judul artikel.                                          |
| `slug`         | URL unik, dibuat otomatis dari judul.                   |
| `content`      | Isi artikel (teks).                                     |
| `category`     | `PROMO`, `TIPS`, `CERITA`, atau `INFO`.                 |
| `status`       | `draft` atau `published`.                               |
| `published_at` | Waktu tayang (diisi otomatis saat pertama kali tayang). |
| `author_id`    | Admin yang menulis.                                     |

### Aturan

- Slug dibuat otomatis dan dijamin unik: bila slug dasar terpakai,
  sistem menambahkan angka (`-2`, `-3`, …).
- Artikel berstatus `draft` tidak tampil untuk pelanggan.
- Pelanggan membaca daftar artikel di `/articles` dan detailnya di
  `/articles/[slug]`.
- Artikel disimpan oleh admin di `/admin/articles`.

---

## 24. Pengumuman

Admin dapat mengirim pengumuman singkat ke aplikasi.

| Kolom         | Isi                                      |
| ------------- | ---------------------------------------- |
| `title`       | Judul pengumuman.                        |
| `body`        | Isi pengumuman.                          |
| `target_role` | `all`, `admin`, atau `customer`.         |
| `is_active`   | Pengumuman masih ditayangkan atau tidak. |

Pengumuman dengan sasaran `all` tampil untuk semua pengguna; pengumuman
khusus hanya tampil untuk sasarannya. Admin dapat menyunting pengumuman
yang sudah dikirim (termasuk menonaktifkannya).

---

## 25. Notifikasi In-App

Notifikasi dikirim di dalam aplikasi, tanpa email.

```text
Lonceng  [3]
```

### Aturan

- Lonceng di beranda menampilkan jumlah pengumuman **belum dibaca**.
- Halaman `/notifications` menampilkan daftar pengumuman; pengumuman yang
  belum dibaca diberi penekanan visual (bukan hanya warna — ada ikon dan
  teks status).
- Pelanggan dapat menandai satu pengumuman atau menandai semua sebagai
  dibaca.
- Penandaan baca disimpan pada tabel `announcement_reads`
  (`announcement_id`, `user_id`, `read_at`).

> **Status: EMAIL DITUNDA** — tidak ada layanan email yang dipakai.
> Seluruh notifikasi/ed tetap berada di dalam aplikasi.

---

## 26. Audit Log

Aktivitas mutasi data dicatat pada tabel `audit_logs`.

```text
actor_id, actor_name, action, entity_type, entity_id, detail, created_at
```

Pencatatan dilakukan lewat helper `logAudit` di `src/lib/audit.ts`.
**Kegagalan pencatatan tidak pernah menggagalkan aksi utama** — error hanya
masuk ke log aplikasi.

### Aktivitas yang dicatat

```text
order.status_updated
order.manual_created
customer.created
menu.item_saved
menu.availability_toggled
table.saved
booking.status_updated
points.adjusted
points.rule_updated
promo.saved
promo.redeemed
promo.redemption_status_updated
announcement.saved
article.saved
leaderboard.toggled
```

### Aturan

- Setiap entri menyimpan **nama pelaku**, bukan hanya UUID, agar riwayat
  tetap terbaca setelah akun dihapus.
- Admin dapat menyaring catatan berdasarkan jenis aktivitas
  (`/admin/audit?action=...`).
- Catatan bersifat append-only: perubahan data tidak pernah menghapus
  riwayat.
- **Keterangan ditulis dalam bahasa manusia.** Isi kolom `detail` memakai
  kalimat yang mudah dibaca admin, bukan kode program. Contoh:
  `Meja A4 → Terisi`, `Booking Budi Santoso (23 Okt 2026, 19:00) → Dikonfirmasi`,
  atau `Promo "Kopi Gratis" ditukar dengan 100 poin`. Penyusun keterangan
  berada di `src/helpers/auditDetail.ts`, sedangkan label baku status
  meja, booking, dan pesanan berada di `src/lib/catalogStatus.ts` agar
  istilah yang dipakai konsisten.
- Catatan lama yang masih memakai kode program dibaca ulang menjadi
  kalimat manusia saat ditampilkan, sehingga riwayat lama tidak perlu
  dimigrasi.

---

## 27. PWA

Aplikasi dirancang sebagai **Progressive Web App**.

Persyaratan yang dipenuhi:

- Responsive dan mobile-first.
- Installable: `public/manifest.json` dengan ikon 192, 512, dan maskable.
- Service worker: `public/sw.js` (strategi network-first untuk navigasi,
  cache-first untuk `/_next/static` dan `/icons`).
- Halaman offline: `/offline` dipakai sebagai fallback saat jaringan gagal.
- Ikon aplikasi: `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`,
  `apple-touch-icon.png`, dan `favicon.ico`.
- Pendaftaran service worker dilakukan pada root layout lewat komponen
  client `ServiceWorkerRegister`.

Ikon aplikasi dibuat oleh generator sendiri
(`scripts/generate-app-icons.mjs`) tanpa dependency tambahan: PNG ditulis
manual memakai `zlib` bawaan Node.js.

> **Catatan:** push notification belum diimplementasikan. Service worker
> saat ini hanya menangani cache aset dan fallback offline.

---

## 28. Prinsip UX

Pemakai baru harus langsung tahu:

1. Pesanan saya di mana?
2. Saya pelanggan setia dengan berapa stamp?
3. Saya punya berapa poin?
4. Ada promo apa yang bisa ditukar?
5. Ada pengumuman baru?

Prinsip tambahan:

- Admin bekerja dari desktop dengan tangan di keyboard; pelanggan bekerja
  dari ponsel dengan satu tangan. Keduanya tidak boleh berbagi komponen
  dengan interaksi berbeda.
- Setiap status memiliki ikon **dan** teks, tidak pernah warna saja.
- Aksi yang merusak (menolak, membatalkan) selalu menjelaskan akibatnya.

---

## 29. Arsitektur Database

Basis data: PostgreSQL, diakses dengan driver `pg` dan SQL mentah (tanpa
ORM). Skema penuh ada di `database/schema.sql`; perubahan skema memakai
migrasi bernomor di `database/migrations/`.

```text
users
auth_sessions
rate_limits

menu_categories
menu_items
menu_item_options

cafe_tables
orders
order_items
bookings

point_rules
point_transactions

promos
redemptions

announcements
announcement_reads

articles
cafe_settings

audit_logs
```

### Aturan skema

- Primary key memakai UUID dengan default `gen_random_uuid()`.
- Waktu memakai `TIMESTAMPTZ` dengan default `NOW()`.
- Relasi foreign key selalu memakai `ON DELETE` yang eksplisit (`CASCADE`,
  `SET NULL`, atau `RESTRICT`).
- Checker constraint dipakai untuk nilai enum agar data di luar daftar
  tidak mungkin masuk.
- Index dibuat untuk kolom yang dipakai `WHERE`/`ORDER BY` utama.

---

## 30. ERD Tingkat Tinggi

```text
USERS
  ├── ORDERS ────── ORDER_ITEMS ────── MENU_ITEMS ── MENU_CATEGORIES
  │      │                                 │
  │      └── POINT_TRANSACTIONS           MENU_ITEM_OPTIONS
  │
  ├── BOOKINGS ───── CAFE_TABLES
  │
  ├── POINT_TRANSACTIONS ──── POINT_RULES
  │        │
  │        ├── PROMOS ────── REDEMPTIONS
  │
  ├── ANNOUNCEMENTS ──── ANNOUNCEMENT_READS
  │
  └── AUDIT_LOGS

ARTICLES
CAFE_SETTINGS
```

---

## 31. Arsitektur Transaksi Poin

```text
                  POINT_RULES
                       │
          ┌────────────┼────────────┐
          ↓            ↓            ↓
   order_completed  stamp_full   adjust (manual)
          │            │            │
          └────────────┼────────────┘
                       ↓
                POINT_TRANSACTIONS
                       │
                       ↓
                  USER BALANCE
                  /          \
                 ↓            ↓
              PROMO        LEADERBOARD
```

---

## 32. Persyaratan Keamanan

Otorisasi **tidak boleh hanya dilakukan di frontend**.

Frontend:

```text
Hide button
```

bukan keamanan.

Backend:

```text
Authorization (requireRole)
+
Server-side validation (validators)
+
Parameterized SQL (prepared statement)
```

Contoh: pelanggan mencoba menukar promo yang tidak dimilikinya dengan
membuat `promoId` sendiri tetap ditolak, karena Server Action selalu
memvalidasi ulang dan mengunci baris promo di dalam transaksi.

### Lapis keamanan lain

- Password dihash (bcrypt), tidak pernah disimpan sebagai teks biasa.
- Pesan galat ke klien memakai katalog pesan (`src/helpers/messages.ts`);
  pesan internal database tidak pernah diteruskan ke klien.
- Input divalidasi di server melalui validator per domain
  (`src/validators/`).
- Query memakai prepared statement dengan parameter (`$1`, `$2`, …); nilai
  dinamis yang tidak boleh jadi parameter dijaga dengan `::uuid`/`::varchar`
  agar tipe parameter tetap konsisten.
- Rate limit percobaan masuk berbasis database.
- Cookie sesi `httpOnly` dan `sameSite=lax`; token di luar masa berlaku
  ditolak.

---

## 33. Penyimpanan Berkas dan Gambar

| Jenis                | Layanan                           | Akses               |
| -------------------- | --------------------------------- | ------------------- |
| Gambar menu, artikel | Cloudinary (`res.cloudinary.com`) | URL publik langsung |

Gambar diunggah ke Cloudinary, lalu hanya URL-nya yang disimpan di
database. Tidak ada penyimpanan dokumen privat pada versi ini.

---

## 34. Arsitektur Hosting

```text
KlikKafe
   │
   ├── Vercel (Next.js)
   │      ├── Server Actions + Route Handlers
   │      └── Static assets (public/)
   │
   ├── PostgreSQL (Supabase / managed)
   │      └── migrasi + seed lewat scripts/migrate.mjs
   │
   └── Cloudinary
          └── gambar menu dan artikel
```

Tidak perlu backend terpisah. Seluruh mutasi berjalan lewat Server Action
di dalam aplikasi Next.js.

---

## 35. Rekomendasi Tech Stack

### Frontend

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- PWA (manifest statis + service worker sendiri)

### Backend

Next.js server-side:

- Route Handlers
- Server Actions
- Server-side authorization

### Database

- PostgreSQL
- Driver `pg` dengan query parameter
- Migrasi SQL bernomor + seed idempoten

### Penyimpanan

- Cloudinary (gambar)

### Hosting

- Vercel

---

## 36. Non-Functional Requirements

### Performa

Target:

- Muat awal cepat pada jaringan seluler.
- Gambar terkompresi dan dimuat sesuai ukuran.
- Pagination pada daftar admin (pelanggan, pesanan, transaksi poin).
- Lazy loading gambar.
- Index database pada kolom pencarian dan urutan.

### Skalabilitas

```text
1 cafe
  ↓
beberapa cabang
```

Angka tersebut adalah **target perencanaan**, bukan jaminan kapasitas.

### Keamanan

- Otorisasi berbasis peran di server.
- Validasi input di server.
- Parameterized SQL.
- Rate limit.
- Audit log.
- Sesi berbasis JWT dengan cookie aman.

### Pengujian Otomatis

> **Status: DITUNDA** — belum ada rangkaian uji otomatis dan tidak menjadi
> syarat rilis. Verifikasi saat ini: `npx tsc --noEmit`, `npx eslint .`,
> `npx prettier --check`, `npm run build`, dan uji manual per alur
> (HTTP-level).

---

## 37. Struktur Kode

```text
src/
├── app/
│   ├── (auth)/          halaman masuk admin & pelanggan
│   ├── (customer)/      area pelanggan (mobile)
│   ├── (business)/      area admin (desktop) + _actions, _queries
│   ├── offline/         fallback offline
│   └── layout.tsx       root layout (metadata PWA, service worker)
├── @types/              tipe domain per fitur
├── components/
│   ├── element/         ikon, Toast, Modal
│   └── ui/              komponen UI dasar
├── config/              env sisi server dan klien
├── helpers/             action result, pesan, format, logger
├── hooks/               hook client (toast, dsb.)
├── lib/                 pg, session, jwt, points, promos, audit, settings
├── stores/              state client
├── styles/              token desain + Tailwind
└── validators/          validasi input per domain
```

Konvensi penting:

- Pembacaan data (query) berada di folder `_queries/`, hanya-baca.
- Mutasi berada di folder `_actions/` (Server Action) atau `src/lib/` bila
  berupa logika domain yang dipakai bersama.
- SQL mentah memakai prepared statement.

---

## 38. Ringkasan Business Rules

| Aturan           | Perilaku                                                                      |
| ---------------- | ----------------------------------------------------------------------------- |
| Peran            | Dua peran: `admin` dan `customer`.                                            |
| Area admin       | Hanya `admin`; pelanggan dialihkan ke halaman masuk.                          |
| Akun pelanggan   | Dibuat admin; tanpa pendaftaran mandiri.                                      |
| Sesi             | JWT HS256 pada cookie `httpOnly`, berlaku 1 jam.                              |
| Rate limit masuk | 20/ip/menit dan 5/identifier/menit (admin), 20/ip dan 5/nomor HP (pelanggan). |
| Harga pesanan    | Dihitung ulang dari database saat pesanan dibuat.                             |
| Nomor pesanan    | `ORD-YYYYMMDD-XXXX`, unik.                                                    |
| Status pesanan   | `pending` → `preparing` → `ready` → `completed` (+`cancelled`).               |
| Pembayaran       | Hanya status Menunggu/Lunas; integrasi pembayaran di luar cakupan.            |
| Stamp            | Bertambah saat pesanan pelanggan `completed`; goal 10.                        |
| Poin             | Disimpan di ledger; saldo = `SUM(point_transactions.points)`.                 |
| Poin otomatis    | Diberikan di dalam transaksi status `completed`.                              |
| Aturan poin      | Dinamis di `point_rules`; nonaktif berarti 0 poin.                            |
| Poin manual      | Hanya admin; wajib alasan; tercatat di audit log.                             |
| Tukar promo      | Satu transaksi: cek saldo, cek stok, kunci promo, kurangi stok.               |
| Status penukaran | Hanya boleh diubah satu kali; penolakan mengembalikan poin+stok.              |
| Leaderboard      | Berbasis saldo poin; dapat disembunyikan admin.                               |
| Artikel          | Slug unik otomatis; hanya `published` yang tampil.                            |
| Pengumuman       | Sasaran `all`/`admin`/`customer`; penanda baca per pengguna.                  |
| Audit log        | Semua mutasi utama tercatat; gagal catat tak menggagalkan aksi.               |
| PWA              | Manifest + service worker + halaman offline.                                  |
| Pesan galat      | Katalog pesan; pesan internal tak pernah diteruskan.                          |

---

## 39. Ruang Lingkup

### Fase 1 — Foundation

- Autentikasi admin dan pelanggan, manajemen sesi, rate limit.
- Peran dan guard akses.
- Profil pelanggan.
- Katalog menu, item, dan opsi.
- Pesanan (dine-in/take away), status pesanan, pembayaran manual.
- Pesanan manual walk-in.
- Booking meja dan manajemen meja.
- Kartu stamp.

### Fase 2 — Loyalitas Poin

- Tabel `point_rules` dan `point_transactions`.
- Saldo poin dari ledger.
- Poin otomatis saat pesanan selesai, bonus stamp penuh.
- Poin manual oleh admin, perubahan aturan poin.
- Halaman `/points` (pelanggan) dan `/admin/points`.

### Fase 3 — Promo, Peringkat, dan Konten

- Promo, stok, biaya poin.
- Penukaran promo oleh pelanggan, pemrosesan oleh admin, refund saat
  ditolak.
- Papan peringkat pelanggan + saklar tampil/sembunyi admin.
- Pengumuman, notifikasi in-app (lonceng + tandai baca).
- Artikel (daftar, detail, pengelolaan admin).

### Fase 4 — Audit Log dan PWA

- Tabel `audit_logs`, helper `logAudit`, pencatatan pada mutasi utama.
- Halaman `/admin/audit` dengan penyaring jenis aktivitas.
- Manifest PWA, service worker, halaman offline, ikon aplikasi.

### Di luar cakupan (rencana)

- Laporan dan analitik penjualan, ekspor data.
- Integrasi pembayaran (QRIS dinamis, e-wallet).
- Notifikasi email dan push notification.
- Level member/bertingkat (tier benefit).
- Multi cabang dan multi admin.
- Aplikasi native Android/iOS.

---

## 40. Definition of Done

Fitur dianggap selesai apabila:

### Pelanggan

- Dapat masuk dan keluar.
- Dapat melihat beranda dengan kartu stamp, saldo poin, dan pesanan
  terakhir.
- Dapat melihat menu dan ketersediaan item.
- Dapat membuat pesanan dine-in maupun take away.
- Dapat melihat status pesanan dan pesan ulang.
- Dapat memesan meja dan melihat status booking.
- Dapat melihat riwayat poin.
- Dapat menukar promo dan melihat riwayat penukaran.
- Dapat melihat papan peringkat, artikel, dan pengumuman.
- Dapat menandai pengumuman sudah dibaca.

### Admin

- Dapat masuk dari desktop.
- Dapat melihat dasbor ringkasan.
- Dapat mengubah status pesanan dan menandai lunas.
- Dapat membuat pesanan manual untuk walk-in.
- Dapat membuat, mengubah, dan menonaktifkan pelanggan.
- Dapat mengelola menu, item, opsi, dan ketersediaan.
- Mengelola meja dan kapasitas.
- Dapat mengelola booking.
- Dapat mengatur aturan poin dan mengirim poin manual.
- Dapat membuat promo dan memproses penukaran.
- Dapat mengelola pengumuman dan artikel.
- Dapat menyalakan/mematikan papan peringkat.
- Dapat melihat audit log.

### Kualitas

- `tsc`, `eslint`, `prettier`, dan `build` bersih.
- Tidak ada `alert`/`confirm`; konfirmasi memakai modal.
- Ikon diambil dari `src/components/element/Icons.tsx`.
- SQL memakai prepared statement.
- Aktivitas mutasi tercatat pada audit log.

---

## 41. Metrik Keberhasilan

### Transaksi

- Jumlah pesanan per hari.
- Rasio pesanan walk-in manual terhadap pesanan pelanggan.
- Jumlah booking dan tingkat kegagalan booking.

### Loyalitas

- Jumlah pelanggan aktif (login dalam 30 hari terakhir).
- Rata-rata poin per pelanggan.
- Rasio pelanggan yang menukar promo.
- Jumlah penukaran yang ditolak (indeks promo yang tidak realistis).

### Konten

- Jumlah artikel tayang.
- Jumlah pengumuman per bulan.
- Jumlah pesan belum dibaca.

### Operasional

- Waktu admin memproses satu pesanan.
- Jumlah galat pada alur mutasi.
- Jumlah transaksi poin ganda (harus nol).

---

## 42. Visi Produk

KlikKafe sebaiknya tidak diposisikan hanya sebagai:

> **"Aplikasi pesan kopi."**

Tetapi sebagai:

> **"Sistem operasional dan loyalitas cafe."**

Struktur yang dibangun sudah memungkinkan berkembang ke:

```text
                    KLIKKAFE
                        │
          ┌─────────────┼─────────────┐
          ↓             ↓             ↓
      Operations     Loyalty        Growth
          │             │             │
      Order/POS     Point/Stamp   Article
      Booking       Promo        Pengumuman
      Table/Menu    Leaderboard  PWA/Offline
          │             │             │
          └─────────────┼─────────────┘
                        ↓
                   Cafe Network
                (multi-cabang, dsb.)
```

Dengan pendekatan ini, **nilai poin, aturan promo, dan konten
pengumuman sebaiknya sejak awal dibuat configurable**, bukan hardcoded.
Hal ini membuat aplikasi mudah dikembangkan ke multi-cabang, ke menu
musim, maupun ke program kemitraan, tanpa mengubah arsitektur inti.

---

Terakhir diperbarui: 2026
Berlaku untuk: KlikKafe v1.0+
