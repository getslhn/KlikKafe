# DESIGN.md — Prinsip Desain (Anti-Slop)

Dokumen ini berlaku untuk **semua proyek**. Isinya prinsip desain yang
portable lintas tool (Figma, HTML, dsb) — bukan cara eksekusi di satu tool
tertentu (lihat **FIGMA.md** untuk itu) dan bukan data satu proyek (lihat
**PROJECT.md** untuk nilai aktual: hex warna, nama font, radius dalam piksel,
daftar layar).

Agen membaca dokumen ini sebagai **kontrak desain** setiap sesi, sebelum
membuat atau mengubah apa pun — bukan sekali di awal lalu dilupakan.

## 1. Kenapa dokumen ini ada

Hasil desain AI sering terasa "generic" (slop) karena pola yang sama
berulang: nilai ditebak ulang tiap layar alih-alih konsisten dari satu
sumber, bobot teks dipukul rata sehingga tidak ada hierarki yang jelas
dipandang sekilas, komponen digambar ulang manual tiap muncul alih-alih
dipakai sebagai instans yang konsisten, hanya status "terisi penuh" yang
pernah dirancang (status kosong/galat/memuat dilupakan), dan — ini yang
paling sering luput — desainnya memakai pola default yang persis sama
dengan yang dipakai semua orang lain yang minta AI bikin desain. Aturan
di bawah ini langsung menyasar pola-pola itu, bukan daftar selera estetik.

## 2. Pola slop yang wajib dihindari

Diringkas dari kumpulan aturan anti-slop publik (`nexu-io/open-design`,
folder `craft/`, lisensi MIT/Apache-2.0) dan disesuaikan ke konteks desain
Figma (bukan kode hidup) — butir yang murni soal linter CSS/HTML dibuang.

**Wajib dihindari (P0) — ini yang paling kentara "dibuat AI":**

1. **Ungu indigo default** (`#6366f1`, `#4f46e5`, `#8b5cf6`, `#7c3aed`, dan
   sejenisnya) sebagai warna aksen. Ini warna default framework UI yang
   paling sering muncul di hasil AI — pakai warna primer dari PROJECT.md,
   bukan ini.
2. **Gradien "trust" dua warna** di hero (ungu→biru, biru→toska,
   indigo→pink). Latar polos + tipografi yang tegas lebih kuat daripada
   gradien generik ini.
3. **Emoji sebagai ikon fitur** (✨ 🚀 🎯 ⚡ 🔥 💡) di judul, tombol, atau
   kartu. Pakai ikon SVG monoline (lewat `search_icons`/`insert_icon`),
   bukan emoji.
4. **Kartu bulat dengan garis aksen warna di sisi kiri** — ini bentuk
   "dashboard tile AI" yang paling gampang dikenali. Pilih salah satu:
   radius-nya atau border kirinya, jangan dua-duanya.
5. **Angka/metrik yang dikarang** ("10x lebih cepat", "99.9% uptime",
   "dipercaya 1000+ pengguna") tanpa sumber nyata. Kalau datanya belum ada,
   pakai placeholder yang jelas-jelas ditandai sebagai placeholder.
6. **Teks pengisi generik** (lorem ipsum, "Fitur Satu / Dua / Tiga",
   "teks contoh"). Seksi yang kosong itu masalah komposisi yang harus
   diselesaikan, bukan ditambal dengan kata-kata asal isi.

**Sebaiknya dihindari (P1):**

- Urutan baku "Hero → Fitur → Harga → FAQ → CTA" tanpa variasi sama sekali
  pada satu pun layar — ini kerangka bawaan AI. Selipkan minimal satu seksi
  yang tidak konvensional.
- Gambar dari CDN placeholder publik (unsplash, placehold.co, picsum) di
  file final — gunakan `search_images`/`fill_realistic_content` atau aset
  nyata proyek.
- Lebih dari ±12 nilai hex berbeda yang dipakai langsung di luar variabel —
  kalau ini terjadi, variabel warna di Halaman Fondasi belum benar-benar
  dipakai (lihat FIGMA.md §4 soal `bind_variable`).

**Cara menambahkan "rasa" tanpa melanggar aturan:** idealnya sekitar 80%
pola yang sudah terbukti (grid, komponen, hierarki standar) dan 20% pilihan
yang distingtif — satu keputusan tipografi/warna yang berani, satu
microcopy yang spesifik ke produk, atau satu detail kecil yang cuma mungkin
muncul dari orang yang benar-benar memakai produknya. Tes sederhana: kalau
screenshot halaman ini ditunjukkan ke orang luar proyek dan mereka bisa
nebak ini produk apa, berarti sudah ada "rasa". Kalau tidak, ini masih
template.

## 3. Tipografi

### 3.1 Skala ukuran & leading

Pakai skala kelipatan (rasio 1,2–1,25 antar level), dibatasi 6–8 ukuran per
file — lebih dari itu biasanya tanda hierarki belum didisiplinkan:

| Peran   | Rentang ukuran | Leading (line-height) |
| ------- | -------------- | --------------------- |
| Display | 48–72px        | 1,0–1,2 (rapat)       |
| H1      | 32–48px        | 1,0–1,2 (rapat)       |
| H2      | 24–32px        | 1,1–1,3               |
| H3      | 20–24px        | 1,2–1,4               |
| Body    | 15–18px        | 1,5–1,6               |
| Small   | 13–14px        | 1,5                   |
| Caption | 11–12px        | 1,4–1,5               |

Maksimal **2 keluarga font** per file (display+body, atau satu font
variable dipakai di beberapa bobot) — font pilihan aktual ada di PROJECT.md.
Lebar baris body text dibatasi **50–75 karakter**; kalau kolom teks lebih
lebar dari itu, pecah jadi beberapa kolom atau beri `max-width` setara
~65 karakter saat dibawa ke kode.

**Letter-spacing (tracking)** — ini yang paling sering dilewatkan di desain
buatan AI:

| Konteks                                      | Tracking                          |
| -------------------------------------------- | --------------------------------- |
| Body text (14–18px)                          | 0 (default)                       |
| Teks kecil (11–13px)                         | +0,01em sampai +0,02em            |
| Label UI & teks tombol                       | +0,02em                           |
| **ALL CAPS** (badge, eyebrow, label section) | **+0,06em sampai +0,1em — wajib** |
| Heading 32px+                                | -0,01em sampai -0,02em            |
| Display 48px+                                | -0,02em sampai -0,03em            |

ALL CAPS tanpa tracking positif terasa sempit dan amatir; display text tanpa
tracking negatif terasa longgar dan lemah — dua kegagalan ini paling sering
jadi penanda "dibuat AI". Kalau proyek punya teks CJK (bukan kasus KuesiGen,
tapi catat untuk proyek lain), jangan pakai leading rapat ala Latin di atas —
CJK butuh leading 1,3–1,7 bahkan di ukuran display, karena glyph-nya memenuhi
seluruh kotak em.

### 3.2 Bobot

**Hanya tiga bobot yang dipakai: `Bold`, `SemiBold`, `Medium`.** Tidak ada
teks yang tampil `Regular` di layar manapun — kalau mesin font jatuh ke
`Regular` (nama style gagal termuat), itu dianggap galat dan harus diperbaiki,
bukan dibiarkan.

| Peran teks                   | Bobot        | Contoh                                                                         |
| ---------------------------- | ------------ | ------------------------------------------------------------------------------ |
| Judul sapaan / heading utama | **Bold**     | Judul besar di Beranda, judul halaman                                          |
| Angka statistik besar        | **Bold**     | Jumlah respons, jumlah item di dasbor                                          |
| Tombol aksi primer           | **Bold**     | "Mulai", "Masuk", "Buat", "Hapus", "Simpan", "Upgrade"                         |
| Judul seksi (H2–H3)          | **SemiBold** | Judul kartu, judul blok di dalam halaman                                       |
| Nav aktif                    | **SemiBold** | Item navigasi yang sedang dipilih                                              |
| Tombol aksi sekunder         | **SemiBold** | "Batal", "Lihat Pratinjau" — tidak ada label tombol yang lebih ringan dari ini |
| Label komponen               | **SemiBold** | Nama field, badge status                                                       |
| Label baris / teks sekunder  | **Medium**   | Caption, keterangan kecil, metadata, placeholder                               |

Prinsipnya **bobot harus melompat, bukan menanjak selangkah demi selangkah**
(Bold → SemiBold → Medium, bukan yang jaraknya rapat semua). Loncatan bobot
yang jelas itulah yang menciptakan hierarki yang kebaca sekilas.

Setelah membangun satu bagian, pindai semua node teks dan ratakan yang
menyimpang — nama style yang valid berbeda per font/file (`SemiBold` vs
`Semi Bold`), jadi jangan menebak: verifikasi style yang benar-benar tersedia
sebelum dipakai massal. Nama style aktual yang tersedia untuk font proyek ada
di PROJECT.md.

### 3.3 Satu titik masuk per layar

Tiap layar/seksi harus punya **satu elemen yang jelas-jelas dominan** —
tempat mata pertama kali jatuh. Bukan dua, bukan tiga elemen yang sama-sama
menonjol. Dominasi itu dibangun dari kombinasi minimal dua hal berikut
secara bersamaan pada elemen yang sama: ukuran, bobot, jarak kosong di
sekitarnya, dan posisi (melanggar grid sedikit juga menandakan penting).

Dua kegagalan yang sering terjadi:

- **Hierarki rata (flat):** semua elemen terasa sama pentingnya — biasanya
  karena ukuran antar level terlalu berdekatan atau jarak antar elemen
  seragam semua. Perbaikannya: perbesar kontras antar level, pakai minimal
  dua vektor (ukuran + jarak, atau bobot + posisi) sekaligus.
- **Hierarki berisik (noise):** terlalu banyak elemen berebut jadi yang
  paling menonjol — semua tombol besar, semua teks bold. Perbaikannya:
  pilih satu yang dominan, turunkan yang lain secara sengaja — termasuk
  elemen yang "terasa penting" tapi sebenarnya bukan fokus utama layar itu.

Jarak kosong (whitespace) itu sendiri adalah alat hierarki, bukan cuma
sisa ruang: elemen yang dikasih jarak lega di sekelilingnya otomatis
kebaca sebagai elemen penting walau ukuran fontnya tidak berubah.

## 4. Warna & kontras

### 4.1 Struktur palet (empat lapis)

Rencanakan proporsi pemakaian warna di satu layar sebelum mulai desain —
jangan menebak warna satu per satu per elemen:

| Lapisan           | Porsi pemakaian di layar | Isi                                                      |
| ----------------- | ------------------------ | -------------------------------------------------------- |
| Netral            | 70–90%                   | Latar, permukaan kartu, teks, border — dari palet netral |
| Aksen (satu saja) | 5–10%                    | Warna primer proyek — jangan pernah menambah aksen kedua |
| Semantik          | 0–5%                     | Warna sukses, peringatan, galat                          |
| Efek              | <1%                      | Gradien, glow — jarang benar-benar perlu                 |

### 4.2 Disiplin pemakaian aksen

Kegagalan keterbacaan paling umum di desain buatan AI adalah warna aksen
dipakai berlebihan. **Batas keras: maksimal 2 pemakaian warna aksen yang
terlihat per layar** (misalnya satu badge/eyebrow + satu tombol CTA primer,
atau satu kartu aksen + satu tab aktif — pilih satu pasangan, jangan
dibanjiri). Tautan (link) dan ring fokus juga dihitung sebagai pemakaian
aksen, jadi jatahnya ikut dipotong dari batas yang sama kalau keduanya ada
di layar yang sama.

### 4.3 Ambang kontras (ukur, jangan menebak)

| Pasangan                                                                        | Minimum WCAG AA |
| ------------------------------------------------------------------------------- | --------------- |
| Teks biasa (≤16px / di bawah ~18pt) di atas latar                               | **4,5 : 1**     |
| Teks besar (≥18pt reguler ≈24px, atau ≥14pt bold ≈18,5px)                       | **3 : 1**       |
| Komponen UI non-teks (border tombol, ikon fungsional) terhadap latar sekitarnya | **3 : 1**       |
| Indikator fokus terhadap state fokus/tidak fokus di sekitarnya                  | **3 : 1**       |

Ambang ini inklusif (4,5:1 persis dianggap lolos), tapi jangan dibulatkan —
4,49:1 tetap gagal. Verifikasi pakai `check_contrast`, bukan dari kelihatan
"kayaknya cukup". Teks di atas warna terang atau warna aksen (kuning,
toska, pastel) memakai warna teks gelap, **bukan putih** — putih hanya
untuk teks di atas warna gelap/jenuh.

### 4.4 Lainnya

- Nama variabel warna di Figma diberi nama berdasarkan **peran/tujuan**
  (`primary`, `accent`, `success`), bukan berdasarkan hue (`blue-500`,
  `green-500`) — supaya kalau brand ganti warna suatu saat, variabelnya
  tidak perlu diganti nama.
- Status tidak boleh disampaikan **cuma lewat warna** — selalu dampingi
  dengan ikon atau label teks (orang buta warna atau yang melihat
  screenshot hitam-putih tetap harus paham status apa yang ditampilkan).
- Nilai hex aktual (primer, aksen, status) adalah keputusan brand per
  proyek → PROJECT.md.

## 5. Skala radius — kerangka

Radius dikelompokkan per peran elemen, bukan ditebak satu-satu per layar.
Kerangkanya:

| Peran elemen         | Karakter radius                                |
| -------------------- | ---------------------------------------------- |
| Kartu / kontainer    | kecil–sedang, konsisten di semua kartu sejenis |
| Tombol               | sedang                                         |
| Lencana / pil status | besar (hampir penuh)                           |
| Modal                | sedang–besar, biasanya senada dengan kartu     |
| Avatar               | lingkaran penuh                                |

Angka pikselnya (misalnya kartu 12–14, tombol 12, pil 16) adalah keputusan
brand per proyek → PROJECT.md. Begitu ditetapkan, satu peran elemen memakai
satu angka tetap di seluruh file — jangan berbeda-beda antar layar tanpa alasan.

## 6. Komposisi & perilaku pengguna

Delapan prinsip kognitif/perseptual yang menentukan **susunan** layar — bukan
tampilannya. Diringkas dari riset yang sudah banyak dipakai di industri
(Gestalt, Hick, Fitts, Miller, dkk.), diterjemahkan jadi keputusan desain
konkret.

- **Proximity (kedekatan).** Elemen yang berdekatan terbaca sebagai satu
  kelompok — ini sinyal pengelompokan termurah, lebih murah daripada border
  atau warna. Pakai jarak kecil (8–12px) di dalam satu kelompok, jarak besar
  (32–48px) antar kelompok. Jarak yang seragam di mana-mana = tidak ada
  yang terbaca sebagai "satu kelompok".
- **Similarity (kemiripan) & Common Region (wilayah bersama).** Elemen
  dengan fungsi setara harus punya gaya identik (semua baris list, semua
  tombol sekunder, semua aksi destructive) — penyimpangan visual hanya
  dipakai untuk satu elemen yang memang ingin ditonjolkan (tier harga yang
  direkomendasikan, item nav aktif). Kalau proximity saja belum cukup
  jelas, bungkus dalam satu wilayah (kartu/section) — tapi jangan sampai
  tiap section dikasih border, karena itu menghilangkan sinyalnya.
- **Von Restorff effect.** Elemen yang beda sendiri dari elemen seragam
  di sekitarnya adalah yang paling diingat. Pakai ini untuk menonjolkan
  tier harga rekomendasi, status peringatan, item aktif — tapi selalu
  dampingi dengan sinyal non-warna (ikon, label, posisi), bukan warna saja.
- **Hick's Law & choice overload.** Waktu mengambil keputusan naik seiring
  jumlah pilihan setara. Batasi satu layar keputusan ke **3–5 opsi utama
  yang terlihat**; sisanya disembunyikan di balik "Lihat lainnya". Untuk
  halaman harga: 3–4 tier, tepat satu ditandai rekomendasi.
- **Miller's Law / chunking.** Memori kerja cuma nyaman menampung sekitar
  4 hal sekaligus (sampai 7 untuk sekilas). Kelompokkan field/opsi yang
  berhubungan dengan heading atau divider yang jelas, daripada satu daftar
  panjang rata — ini alasan kenapa pengaturan dipecah per kategori, bukan
  satu halaman penuh toggle.
- **Fitts's Law.** Makin besar dan makin dekat target, makin cepat dan
  akurat diraih. Jarak antar target sentuh sama pentingnya dengan
  ukurannya — lihat §11 soal target sentuh. Di mobile, taruh aksi yang
  sering dipakai di area jangkauan ibu jari.
- **Peak-End rule.** Ingatan terhadap satu alur didominasi oleh puncak
  emosional dan bagian akhirnya, bukan rata-rata sepanjang alur. Rancang
  satu status sukses yang terasa "layak dirayakan" di akhir alur (misalnya
  layar Hasil Akhir KuesiGen) — langkah-langkah di tengah cukup tenang
  dan fungsional, tidak perlu semuanya dipercantik sama berat.
- **Jakob's Law.** Pengguna menghabiskan sebagian besar waktu di produk
  lain dan berharap produk ini bekerja serupa. Pakai konvensi kategori
  yang sudah dikenal (posisi nav, ikon keranjang/pengaturan, CTA utama di
  kanan atas) supaya pengguna tidak perlu belajar ulang — inovasi visual
  ditaruh di tempat yang memang layak (lihat §2 soal 80/20), bukan di
  elemen navigasi dasar.

## 7. Cakupan status wajib

Kegagalan paling umum di desain buatan AI: **cuma status "terisi penuh"
yang pernah dirancang.** Setiap layar yang menampilkan data, formulir, atau
hasil proses harus punya kelima status ini sebagai frame/varian terpisah —
bukan diasumsikan "nanti juga ada":

| Status              | Kapan muncul                                               | Harus berisi                                                                                      |
| ------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| **Memuat**          | Data sedang diproses/diambil                               | Skeleton, spinner, atau shell — plus rencana fallback kalau lebih dari ~15 detik                  |
| **Kosong**          | Belum ada data, atau hasil pencarian nihil                 | Judul, penjelasan singkat, CTA utama — bukan cuma "Tidak ada data"                                |
| **Galat**           | Proses gagal, validasi ditolak                             | Penyebab dalam bahasa manusia, aksi pemulihan, input pengguna yang sudah diisi tidak boleh hilang |
| **Terisi (normal)** | Kasus utama                                                | Status yang memang jadi fokus desain selama ini                                                   |
| **Edge case**       | Teks sangat panjang, volume ekstrem, field opsional kosong | Layout tidak boleh rusak                                                                          |

Relevan langsung untuk KuesiGen (lihat PROJECT.md §Daftar layar, item 3 dan
10): layar "Proses pembuatan" adalah status Memuat, dan "Keadaan galat dan
keadaan kosong" di prioritas menyusul sebenarnya bukan fitur tambahan —
itu status wajib dari layar-layar yang sudah ada di prioritas utama, cuma
belum digambar.

**Komposisi status galat** — tiap pesan galat menjawab tiga hal, berurutan:

1. **Apa yang terjadi** — "Topik tidak boleh kosong", bukan "Terjadi kesalahan".
2. **Kenapa (kalau diketahui)** — "Topik melebihi 200 kata".
3. **Apa yang bisa dilakukan pengguna** — tombol coba lagi, atau jalur alternatif.

Tingkat keparahan galat harus sesuai cakupannya — galat satu field cukup
border merah + pesan inline di bawahnya, jangan sampai satu kesalahan field
memunculkan modal penuh layar.

**Status khusus formulir** (tambahan di atas lima status di atas, relevan
untuk layar Input Topik KuesiGen): field punya status _belum disentuh_
(tanpa gaya galat), _diisi & valid_ (tanpa highlight hijau berlebihan), dan
_submit tertunda_ (tombol submit masuk status memuat, field terkunci).
Validasi tampil **setelah pengguna meninggalkan field (on blur)**, bukan
dari ketikan pertama — memunculkan galat sebelum pengguna selesai mengetik
adalah keluhan UX paling umum di riset form. Begitu diperbaiki, pesan galat
hilang seketika tanpa menunggu blur lagi.

## 8. Pola overlay (toast & modal)

- **Toast sukses:** latar hijau tua + teks putih, ATAU kartu putih dengan
  aksen hijau. Pilih satu gaya dan konsisten di seluruh proyek.
- **Toast galat:** latar merah tua + teks putih, ATAU kartu putih dengan aksen
  merah — mengikuti gaya yang sama dengan toast sukses.
- **Modal konfirmasi:** tombol Batal (outline) + satu aksi primer.
- **Modal danger:** tombol Batal + tombol Hapus (merah).
- **Modal info:** satu tombol primer saja.
- Teks di dalam elemen berwarna selalu mengikuti fill induknya — jangan sampai
  teks putih "bocor" di atas latar terang atau sebaliknya.
- Toast yang bisa hilang otomatis sebaiknya tetap digambarkan dengan durasi
  tampil yang wajar (lihat §12) dan posisi yang konsisten di semua layar —
  jangan pindah-pindah posisi antar toast.

## 9. Pola diagram (flow / journey / arsitektur)

- Satu diagram = satu frame pembungkus.
- Lajur disusun horizontal untuk memisahkan jalur (misalnya jalur utama vs
  jalur error/edge case).
- Kartu daun (leaf card) memakai lebar tetap supaya teks tidak rewrap; yang
  meregang mengikuti ruang adalah rantai/kontainer induk (`FILL`), bukan kartu
  daun itu sendiri.
- Tiap seksi diberi badge warna sesuai kategorinya (contoh kategori umum:
  keputusan, jalur happy, error, edge case). Pemetaan warna aktual ke tiap
  kategori → PROJECT.md.

## 10. Komponen & aset

- Elemen yang berulang (tombol, kartu, field, badge) dibuat sebagai komponen
  dan dipakai sebagai instans — bukan digambar ulang manual tiap muncul.
  Instans yang menyimpang dari master dianggap bug, bukan variasi yang sah.
- Ikon dan gambar memakai sumber yang jelas lisensinya. Jangan menambahkan
  aset berlisensi tidak jelas asal-usulnya.

## 11. Target sentuh (untuk layar mobile)

- Target sentuh minimum **24×24px** (ambang kelayakan dasar). Untuk tombol
  aksi utama dan item navigasi, usahakan **44×44px** (setara pedoman iOS
  HIG / Material Design) supaya nyaman ditekan jempol, bukan cuma lolos
  ambang minimum.
- Elemen ikon-saja yang lebih kecil dari itu masih boleh, asalkan area
  sentuhnya (bukan cuma area visualnya) dilebarkan lewat padding sampai
  memenuhi angka di atas.
- Jarak antar target sentuh yang berdekatan ikut memengaruhi kecepatan dan
  akurasi diraih (Fitts's Law, §6) — jangan rapatkan tombol-tombol kecil
  tanpa jarak sama sekali.

## 12. Interaksi & motion (untuk anotasi prototipe)

Berlaku kalau frame disertai prototyping (`set_default_connector`,
reactions) atau anotasi untuk developer. Gerakan hanya layak dipakai untuk
reorientasi ruang/waktu — transisi halaman, ekspansi kartu/kontainer,
feedback progres, follow-through gestur — bukan untuk mengajar, menghias,
kesan "premium", atau mengisi kesunyian.

| Durasi     | Pemakaian                                                       |
| ---------- | --------------------------------------------------------------- |
| 50–100 ms  | Feedback instan (tekan tombol, toggle, hover)                   |
| 150 ms     | Default untuk konfirmasi status                                 |
| 200–300 ms | UI masuk (modal, sheet, dropdown)                               |
| 300–500 ms | Transisi antar layar, morph kontainer                           |
| >500 ms    | Dihindari kecuali transisi besar/bertahap yang memang disengaja |

- Microinteraction non-navigasi (hover, tekan, toggle, validasi) tetap di
  bawah 500ms; animasi yang sering dilihat berulang (misal hover yang
  dipicu puluhan kali per sesi) sebaiknya ≤200ms supaya tidak terasa lambat
  lama-lama.
- Animasi harus **mengonfirmasi** perubahan status yang sudah terjadi,
  bukan **menjadi** mekanisme perubahan itu sendiri (update data dulu,
  animasi menyusul — bukan sebaliknya).
- Sediakan alternatif non-gerak: elemen yang memakai transform (translate/
  scale/rotate/parallax) harus punya padanan yang tidak bergerak untuk
  pengguna yang mematikan animasi di sistemnya — minimal state akhirnya
  tetap tersampaikan lewat warna/posisi/label statis.
- Animasi berulang (shimmer skeleton, carousel) dibatasi jumlah
  pengulangannya (carousel 3–5 putaran lalu berhenti) dan tidak boleh
  berjalan selamanya tanpa kendali jeda.

## 13. Cara pakai dokumen ini

- FIGMA.md menerapkan prinsip di atas lewat tool Figma (variabel, komponen,
  auto layout, dsb) — kalau ada bentrok soal "bagaimana cara membuatnya di
  Figma", itu urusan FIGMA.md.
- PROJECT.md mengisi nilai aktual (hex, angka piksel, nama font, pemetaan
  warna badge) untuk proyek yang sedang dikerjakan.
- Salin dokumen ini apa adanya ke proyek baru — jangan diubah per proyek.
  Kalau sebuah proyek butuh pengecualian dari aturan di sini, catat
  pengecualiannya di PROJECT.md proyek itu, bukan mengedit file ini.

## 14. Sumber acuan

Sebagian besar isi dokumen ini (§2 pola slop, §3.1 skala tipografi dan
tracking, §3.3 hierarki, §4.1–4.2 struktur palet, §6 komposisi, §7 cakupan
status, §12 motion) diadaptasi dari proyek open-source
`nexu-io/open-design` (lisensi Apache-2.0), folder `craft/`:
`anti-ai-slop.md`, `typography.md`, `typography-hierarchy.md`, `color.md`,
`laws-of-ux.md`, `state-coverage.md`, `form-validation.md`, dan
`animation-discipline.md`. Beberapa file tersebut menyebut `refero_skill`
(MIT) sebagai sumber awal sebagian isinya. Rujukan akademis/riset asli
untuk §6 (Gestalt, Hick, Fitts, Miller, dkk.) dan ambang WCAG di §4.3/§11
ada di dalam file-file sumber tersebut — tidak dikutip ulang di sini supaya
dokumen ini tetap ringkas dan fokus ke keputusan desain, bukan sitasi.

Bagian yang sengaja **tidak** dipindahkan dari sumbernya: wiring ARIA/HTML,
contoh kode React/Zod, dan tabel paritas API native iOS/Android/Flutter.
Itu semua urusan implementasi kode, bukan keputusan desain Figma — kalau
proyek sampai ke tahap dev handoff, baca langsung file aslinya di
`craft/accessibility-baseline.md` dan `craft/form-validation.md`.
