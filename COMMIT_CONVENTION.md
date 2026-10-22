# COMMIT_CONVENTION.md — Konvensi Commit (Next.js App Router)

Mengadopsi [Conventional Commits](https://www.conventionalcommits.org/)
dengan deskripsi bahasa utama proyek (formal).

---

## Format

```
<tipe>(<scope>): <deskripsi>
```

| Bagian         | Aturan                                              |
| -------------- | --------------------------------------------------- |
| `tipe`         | Wajib, salah satu dari daftar di bawah              |
| `scope`        | Wajib, area codebase (lihat daftar scope proyek)    |
| `deskripsi`    | Wajib, kata kerja di awal, huruf kecil, tanpa titik |
| Panjang header | Maksimal 200 karakter                               |

## Tipe

| Tipe       | Kapan dipakai                                 |
| ---------- | --------------------------------------------- |
| `feat`     | Fitur, berkas, komponen, fungsi, halaman baru |
| `fix`      | Perbaikan bug atau perilaku tak sesuai        |
| `refactor` | Ubah struktur tanpa ubah perilaku             |
| `chore`    | Konfigurasi, dependensi, aset                 |
| `docs`     | Dokumentasi saja                              |
| `test`     | Pengujian                                     |
| `release`  | Penanda rilis versi                           |

Catatan: kata kerja bahasa utama (tambah, ubah, hapus, perbaiki,
lengkapi) dipakai di **deskripsi**, bukan sebagai tipe.

## Daftar Scope

Sesuaikan dengan struktur proyek (lihat `STRUCTURE.md`):

**Scope layer** (infrastruktur/reusable, tidak terikat satu alur bisnis):
`app`, `api`, `action`, `query`, `validator`, `input`, `lib`, `utils`,
`service`, `config`, `database`, `proxy`, `provider`, `hook`,
`store`, `helper`, `type`, `template`, `component`, `layout`,
`style`, `asset`, `docs`, `deps`.

**Scope domain** (satu alur bisnis spesifik, sesuai entitas/peran
proyek): `auth`, `user`, `admin`, `customer`, `product`, `menu`,
`table`, `booking`, `order`, `promo`, `points`, `stamp`,
`article`, `announcement`, `redemption`, `leaderboard`, `audit`,
`content`, `setting`, dst — tambahkan sesuai domain proyek
masing-masing.

Scope baru **wajib** ditambah lebih dulu ke enum `scope-enum` di
`commitlint.config.mjs`, kalau tidak commit-nya ditolak linter.

`proxy` adalah scope untuk `src/proxy.ts` (pengganti `middleware.ts`
di Next.js 16). `validator` dipakai untuk perubahan di
`validators/<domain>.ts` (menggabungkan field jadi satu keputusan,
kadang cek ke database); `input` dipakai khusus untuk perubahan di
`validators/inputs/<entitas>.ts` (cek bentuk/format per field, murni
tanpa database) — dua folder ini beda tanggung jawab (lihat
`STRUCTURE.md`), jadi dipisah scope-nya juga, supaya commit yang cuma
menyentuh satu field di `inputs/` tidak disamakan dengan perubahan
aturan domain.

`lib` dipakai untuk perubahan di `lib/` (konfigurasi/instance library
pihak ketiga: `pg.ts`, `mysql.ts`, `mongoose.ts`, `axios.ts`,
`cloudinary.ts`, `mailer.ts`, `redis.ts`, plus sesi, token, password, dan
rate limiter). `utils` dipakai untuk perubahan di `utils/` (fungsi murni
generik: `datetime.ts`, `generator.ts`, `string.ts`). `helper` dipakai
untuk perubahan di `helpers/` (fungsi murni yang mengenal domain:
`messages.ts`, `appError.ts`, `actionResult.ts`, `apiResponse.ts`,
`logger.ts`, `toast.ts`, `utils.ts`, `currency.ts`,
`catalogStatus.ts`). `service` dipakai untuk perubahan di `services/`
(logika domain lintas fitur yang butuh akses database: `audit.ts`,
`promos.ts`, `pointLedger.ts`). Jangan tertukar: `lib` ≠ `utils` ≠
`helper` ≠ `service`.

### Kapan pakai scope layer vs scope domain

- **Scope layer** — perubahan infrastruktur/reusable yang tidak
  terikat satu alur bisnis spesifik (komponen `ui/` baru, helper
  lintas fitur, konfigurasi `lib/`, perbaikan `proxy.ts`, helper
  datetime di `utils/`).
- **Scope domain** — perubahan yang tentang satu alur bisnis
  spesifik, walau menyentuh banyak layer sekaligus (query + action +
  halaman untuk fitur yang sama). Scope tetap satu nama domain, bukan
  dipecah per layer kecuali perubahan logisnya memang terpisah.

Kalau ambigu (perubahan infrastruktur tapi cuma dipakai satu domain),
pilih scope domain — lebih informatif bagi yang membaca commit log.

## Contoh Benar

Catatan: jika tidak ada penanda `(group)`, berarti perubahan itu
bersifat global (tidak terikat route group/role tertentu).

```
feat(app): tambah halaman profil dengan pengaturan untuk role (user)
feat(app): tambah halaman produk dengan tampilan grid dan tabel (business)
feat(app): tambah layout BusinessLayout dengan sidebar dan konten utama (business)
fix(app): perbaiki pengalihan setelah masuk (auth)
fix(app): perbaiki layout dashboard yang overflow di mobile (business)
fix(app): perbaiki halaman verifikasi yang salah baca cookie session (auth)
feat(component): tambah komponen Toast dengan tiga varian
feat(component): tambah komponen Sidebar untuk navigasi menu dashboard (business)
feat(component): tambah komponen Icons untuk ikon SVG proyek
feat(query): tambah query getProducts dengan join kategori dan stok (business)
feat(action): implementasi addProductAction dengan transaksi atomic (business)
feat(product): tambah fitur ubah stok produk dari query hingga halaman (business)
fix(validator): perbaiki validasi email yang lolos tanpa domain
fix(input): perbaiki validasi panjang judul yang lolos untuk string kosong
feat(input): tambah validasi format nomor telepon untuk entitas user
feat(config): tambah boolean turunan isProduction/isDevelopment di env
fix(proxy): perbaiki pengalihan yang lolos untuk sesi kedaluwarsa
feat(lib): tambah helper withTransaction di pg
feat(lib): tambah instance axios dengan baseURL dan interceptor
feat(utils): tambah fungsi formatLocal untuk konversi waktu ke zona perangkat
feat(utils): tambah fungsi generator slug untuk judul cerita
feat(helper): tambah katalog pesan untuk fitur pembelian
refactor(helper): satukan ActionResult jadi satu generic type
refactor(helper): pindah formatDate dari helpers ke utils
feat(database): tambah migrasi 0003 untuk kolom stok produk
refactor(helper): tambah anotasi return type eksplisit di query (auth)
refactor(type): satukan ActionResult jadi satu generic type
refactor(type): tambah Menu untuk tipe navigasi dashboard (business)
chore(deps): tambah zustand untuk state toast dan modal
chore(config): perbarui aturan eslint untuk type-only import
docs(structure): tambah aturan penamaan tanpa afiks
docs(soul): tambah prinsip pemisahan baca dan tulis
```

Untuk dokumentasi, scope mengikuti nama berkas (huruf kecil):
`docs(readme)`, `docs(soul)`, `docs(contributing)`,
`docs(commit-convention)`, `docs(structure)`, `docs(skill)`,
`docs(ui)`, `docs(code-review)`.

## Urutan Commit (hulu ke hilir)

Commit modul fondasi dulu agar tiap commit bisa berdiri sendiri:

```
config → styles → database/schema → types → lib → utils → helpers →
validators (input lalu domain) → services → providers → stores atau
hooks → proxy → components → app (manifest, layout) → api → fitur per
peran (queries → actions → page/client)
```

`lib` (konfigurasi/instance library) dan `utils` (fungsi murni
generik) ditaruh **sebelum** `helpers` (fungsi murni yang mengenal
domain), karena `helpers` biasanya bergantung pada tipe domain yang
sudah mapan, bukan sebaliknya. `services` (logika domain yang butuh
database) ditaruh setelah `helpers`, karena layanan-layanannya memakai
label serta aturan domain yang sudah mapan. `validators` ditaruh sebelum
`providers`/`components` karena murni fungsi tanpa ketergantungan ke
UI; di dalamnya, `input` (per-field) dulu baru `validator` (domain),
karena domain memanggil ke `inputs/` di baliknya, bukan sebaliknya. Di
dalam satu fitur, urutannya juga hulu ke hilir: `_queries` dan
`_actions` dulu, baru `page.tsx` dan `client.tsx` yang memakainya.

## Larangan

- Pesan tanpa tipe/scope/konteks (`update`, `fix bug`, `wip`).
- Satu commit berisi banyak perubahan tak berhubungan.
- Scope layer dipakai padahal perubahannya sebenarnya spesifik satu
  domain bisnis (pilih scope domain supaya commit log informatif).
- Scope `lib` dipakai untuk fungsi murni generik (pakai `utils`), atau
  scope `utils` dipakai untuk konfigurasi/instance library (pakai
  `lib`).
- Scope yang belum ada di enum `commitlint.config.mjs` (commit ditolak
  linter), atau scope yang tidak ada di daftar di atas.
