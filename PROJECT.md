# PROJECT.md — Konfigurasi Proyek: KlikKafe

> Simpan file ini sebagai `PROJECT.md` di folder proyek. Dibaca bersama
> **DESIGN.md** (prinsip desain generik) dan **FIGMA.md** (cara eksekusi di
> tool). Jangan ulangi aturan generik dari DESIGN.md/FIGMA.md di sini —
> hanya deskripsi dan nilai yang spesifik untuk proyek ini.

## 1. Deskripsi proyek

**Nama produk:** KlikKafe

**Tujuan produk:** Aplikasi cafe untuk memesan makanan dan minuman serta
memesan (book) meja. Pelanggan langganan memesan sendiri dari ponsel,
sedangkan admin tunggal mengelola pesanan, booking, menu, meja, dan
pelanggan dari dasbor desktop. Pembayaran tidak diintegrasikan: dilakukan
manual di kasir, lewat QRIS cafe, atau layanan lain di luar aplikasi, dan
admin yang menandai status Lunas. Proyek ini adalah **proyek portofolio**.

**Alur kunci (cerita utama proyek):**

> Pelanggan baru datang → admin mencatat pesanan manual di desktop dan
> (opsional) membuatkan akunnya → pada kunjungan berikutnya pelanggan
> memesan sendiri dari ponsel, memakai pesan ulang dan kartu stamp.

**Cakupan fitur:**

- Pesanan dine-in (makan di sini) dan take away (bawa pulang), dipilih
  lewat toggle di checkout, tanpa jam ambil.
- Booking per meja (bukan per zona), dengan pilihan meja dari denah
  statis sederhana. Setelah booking, pelanggan boleh langsung memilih menu
  (pre-order) atau melewatinya dan memesan nanti di cafe.
- Loyalitas berupa kartu stamp sederhana (misalnya sekian pembelian
  mendapat satu minuman gratis).
- Akun pelanggan dibuat oleh admin dan bersifat opsional. Pelanggan tanpa
  akun tetap dilayani lewat pesanan manual oleh admin.
- Pembayaran hanya sebagai status (Menunggu / Lunas) yang diubah admin.

**Di luar cakupan:** laporan dan analitik penjualan (cukup ringkasan di
dasbor), editor denah drag-and-drop, notifikasi push dan chat, diskon atau
voucher yang kompleks, pendaftaran mandiri pelanggan, integrasi pembayaran.

**Target pengguna:**

- **Pelanggan langganan (mobile):** sudah sering berkunjung dan punya akun
  yang dibuatkan admin. Butuh pesan cepat, pesan ulang, booking meja, dan
  melihat stamp.
- **Admin cafe (desktop, satu orang):** menerima dan memproses pesanan,
  mencatat pesanan manual, membuat akun pelanggan, mengonfirmasi booking,
  dan mengelola menu serta meja. Tidak ada peran atau izin bertingkat.
- **Pelanggan baru atau tanpa akun:** tidak memakai aplikasi sendiri,
  dilayani manual oleh admin lewat desktop.

**Nuansa visual dan merek:** Modern, minimalis, segar, hangat, dan
tepercaya. Dominasi hijau sage dengan latar putih kehijauan dan ruang
kosong yang lega. Kesan: cafe specialty yang rapi dan tenang.

**Referensi desain** (diambil polanya, bukan ditiru tampilannya):

- **Starbucks (app)** — kartu reward di beranda dan pesan ulang dari
  riwayat, dasar untuk kartu stamp dan "pesan ulang" KlikKafe.
- **GoFood / GrabFood** — alur keranjang, checkout, dan pelacakan status
  pesanan bertahap.
- **OpenTable / Tock** — pola booking: tanggal, jam, jumlah orang, lalu
  pilih slot atau meja.
- **Square POS** — tampilan antrean pesanan yang bersih dan mudah dipindai
  untuk admin.

## 2. Pembagian halaman Figma

File satu, maksimal tiga halaman (plan Starter):

1. **Halaman 1 — Fondasi:** sitemap, user flow, tipografi, palet warna,
   variabel desain, dan komponen dasar (tombol, kolom isian, kartu, modal,
   toast, kartu stamp, kartu menu, kartu meja, dan sejenisnya).
2. **Halaman 2 — Desktop:** seluruh layar admin versi desktop (lebar 1440
   piksel).
3. **Halaman 3 — Mobile:** seluruh layar pelanggan versi ponsel (lebar 390
   piksel). Ini sisi pelanggan dan merupakan pengalaman utama produk.

## 3. Daftar layar yang diperlukan

### Mobile (pelanggan langganan) — Halaman 3

**Prioritas utama:**

1. Masuk (nomor HP + kode)
2. Beranda (sapaan, kartu stamp, pesan ulang terakhir, tombol Pesan dan
   Book Kursi)
3. Daftar menu (kategori, pencarian, tanda "habis")
4. Detail item (opsi ukuran, es/panas, catatan)
5. Keranjang dan checkout (toggle Makan di sini / Bawa pulang, metode bayar
   manual)
6. Status pesanan (Diterima, Disiapkan, Siap) — titik Peak-End, rancang
   agar terasa layak dirayakan (lihat DESIGN.md §6)
7. Book kursi (tanggal, jam, jumlah orang, denah meja)
8. Konfirmasi booking (dengan opsi lanjut memilih menu atau melewati)

**Menyusul:**

1. Riwayat pesanan dan pesan ulang
2. Kartu stamp penuh (detail stamp dan hadiah)
3. Profil

### Desktop (admin) — Halaman 2

**Prioritas utama:**

1. Masuk admin
2. Dasbor (pesanan dan booking hari ini, ringkasan)
3. Pesanan masuk (daftar atau papan status, ubah status, tandai Lunas)
4. Pesanan manual untuk pelanggan walk-in (layar kunci alur portofolio)
5. Daftar pelanggan dan buat akun baru

**Menyusul:**

1. Booking (daftar atau kalender, konfirmasi atau tolak)
2. Kelola menu (tambah, ubah, tandai habis)
3. Kelola meja dan kapasitas

> **Status wajib** (DESIGN.md §7) — bukan layar terpisah, tapi varian dari
> layar di atas yang harus digambar begitu versi "terisi normal" selesai,
> sebelum lanjut ke item "menyusul":
>
> - Mobile: keranjang kosong, menu tidak ditemukan, pesanan gagal terkirim,
>   meja sudah diambil orang lain saat booking, kode masuk salah, memuat
>   daftar menu.
> - Desktop: antrean pesanan kosong, memuat daftar, gagal menyimpan pesanan
>   manual, pelanggan tidak ditemukan.

## 4. Palet warna

Dibuat sebagai variabel pada Halaman Fondasi (lihat FIGMA.md §4 soal
`bind_variable`):

| Peran              | Hex       |
| ------------------ | --------- |
| Primer             | `#3F7D58` |
| Aksen tombol utama | `#1F2A24` |
| Sukses             | `#3DB07A` |
| Peringatan         | `#F2B84B` |
| Galat              | `#C83B3B` |
| Teks               | `#1F2A24` |
| Latar              | `#F6F8F4` |

Aturan kontras tambahan khusus proyek ini (di luar ambang umum DESIGN.md
§4.3):

- Teks di atas warna peringatan (kuning) dan sukses memakai `#1F2A24`,
  bukan putih.
- Teks putih hanya di atas primer `#3F7D58`, galat `#C83B3B`, dan aksen
  tombol `#1F2A24`.
- Primer dan sukses sama-sama keluarga hijau. Status sukses **selalu**
  disertai ikon centang dan teks, tidak boleh mengandalkan warna saja.
  Status galat juga selalu disertai ikon dan teks.
- Disiplin pemakaian aksen (maks 2 per layar, DESIGN.md §4.2) berlaku apa
  adanya — `#3F7D58` adalah satu-satunya warna aksen proyek ini; kuning
  hanya untuk stamp, hadiah, dan peringatan.

## 5. Tipografi

- Font utama: **Plus Jakarta Sans** untuk beberapa bagian antarmuka (mis. heading dan button).
- Alternatif: **Manrope** — dipakai hanya jika font utama tidak tersedia.
- Font body: **Inter** untuk beberapa bagian di deskripsi, placeholder, label, dll.
- Nama style yang valid di file Figma ini (cek dengan `scan_text_nodes`,
  jangan menebak): `Regular`, `Medium`, `SemiBold` (tanpa spasi). `Bold`
  belum terverifikasi tersedia di instalasi font ini — cek dulu sebelum
  dipakai.
- Kalau `Bold` tidak tersedia, judul yang seharusnya `Bold` (lihat
  DESIGN.md §3.2) sementara memakai `SemiBold` sampai `Bold` dikonfirmasi
  ada.
- Hierarki bobot dan aturan tracking mengikuti DESIGN.md §3.1–§3.2 apa
  adanya — tidak ada pengecualian untuk KlikKafe.

## 6. Skala radius

Nilai aktual — kerangka perannya ada di DESIGN.md §5:

| Peran elemen      | Radius          |
| ----------------- | --------------- |
| Kartu / kontainer | 14–16           |
| Tombol            | 12              |
| Lencana pil       | 16              |
| Modal             | 20              |
| Avatar            | lingkaran penuh |

## 7. Pola overlay

Ikuti pola generik di DESIGN.md §8 apa adanya — tidak ada pengecualian untuk
KlikKafe.

## 8. Pola diagram — pemetaan warna badge

Dipakai pada user flow dan sitemap di Halaman Fondasi. Struktur mengikuti
DESIGN.md §9. Pemetaan warna per kategori di proyek ini:

| Kategori    | Warna badge |
| ----------- | ----------- |
| Keputusan   | emas        |
| Jalur happy | hijau       |
| Error       | merah       |
| Edge case   | biru        |

## 9. Struktur shell / layout khusus

### Shell admin (desktop, 1440)

- Top Bar tinggi 72 (logo KlikKafe + kolom cari + ikon notifikasi + avatar
  admin).
- Sidebar lebar 264 (item tinggi 44, item aktif memakai tint warna primer).
  Item: Dasbor, Pesanan, Pesanan Manual, Pelanggan, Booking, Menu, Meja.
- Konten berlatar `#F6F8F4`.
- Blok sapaan dasbor (judul + CTA) dibungkus **kartu putih**, bukan
  transparan langsung di atas latar — supaya sejajar visual dengan kartu
  ringkasan dan baris pesanan di sebelahnya.

### Navigasi mobile (pelanggan, 390)

- Bottom navigation dengan empat tab: Beranda, Menu, Booking, Pesanan.
  Profil dan riwayat dibuka dari Beranda atau Pesanan.
- Tombol keranjang mengambang muncul di layar menu begitu ada item,
  menampilkan jumlah item dan total.
- Kartu stamp selalu terlihat di Beranda sebagai penanda pelanggan setia.

---

Semua bagian `[ISI]` sudah terisi. Asumsi yang masih bisa diubah: palet
(opsi Sage Green dipilih), batas tiga halaman Figma (plan Starter), dan
daftar referensi desain.
