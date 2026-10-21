# STRUCTURE.md — Struktur Proyek (Next.js App Router)

Acuan penempatan berkas agar konsisten seiring pertumbuhan proyek.

---

## Struktur Folder

```
repo/
├── database/                        schema.sql + migrations/ (raw PostgreSQL)
├── public/                          Aset statis (favicon, ikon, logo)
└── src/
    ├── @types/                      Tipe global TypeScript
    ├── app/                         Routing dan halaman (App Router)
    │   ├── (role)/                  Route group per peran/area (mis. (auth), (business))
    │   │   ├── _@types/             Tipe khusus fitur
    │   │   ├── _actions/            Server Action (mutasi), satu fungsi per berkas
    │   │   ├── _components/         Komponen khusus fitur
    │   │   ├── _helpers/            Helper lokal fitur
    │   │   ├── _queries/            Query read-only khusus fitur
    │   │   └── fitur/               page.tsx, client.tsx, dst.
    │   └── api/**/route.ts          Route Handler (webhook, konsumen eksternal)
    ├── assets/                      Aset yang diimpor kode (termasuk fonts/)
    ├── components/                  Komponen reusable
    │   ├── ui/                      Primitif tanpa konteks bisnis
    │   ├── layout/                  Kerangka halaman
    │   ├── element/                 Gabungan kecil dari ui, tanpa konteks domain
    │   └── shared/                  Komponen lintas fitur yang mengenal domain
    ├── config/                      Environment dan konstanta env
    ├── helpers/                     Fungsi murni lintas modul
    ├── hooks/                       Custom React hooks
    ├── lib/                         Koneksi infrastruktur & library pihak ketiga
    ├── providers/                   React Context Provider
    ├── stores/                      State management (mis. Zustand)
    ├── styles/                      Gaya global dan token tema
    ├── templates/                   Template email/notifikasi (kalau ada)
    ├── validators/                  Validasi per domain
    │   └── inputs/                  Validasi per-field per entitas
    └── proxy.ts                     Gerbang sesi/auth request (pengganti middleware.ts)
```

### Varian Database

Default proyek adalah **raw PostgreSQL** (`pg`, tanpa ORM):

```
database/
├── schema.sql
└── migrations/
    ├── 0001_create_users.sql
    └── 0002_create_products.sql
```

Migration **manual berurutan** (`0001_`, `0002_`, dst) — bukan tool
migration. File migrasi yang sudah dijalankan di environment manapun
tidak pernah diedit; perubahan lanjutan selalu file baru.

Jika proyek memakai Supabase atau Prisma, folder skema menjadi
`supabase/` atau `prisma/` dan aturan migrasi mengikuti tool tersebut.
Aturan lapisan di bawah tetap berlaku.

---

## Aturan Penempatan

| Jenis berkas                                                  | Lokasi                                                                                            |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Komponen UI dasar                                             | `components/ui/`                                                                                  |
| Komponen layout                                               | `components/layout/`                                                                              |
| Komponen element                                              | `components/element/`                                                                             |
| Komponen shared                                               | `components/shared/`                                                                              |
| Komponen khusus fitur                                         | `app/(role)/_components/`                                                                         |
| Ikon UI umum (SVG proyek, di-parse JSX)                       | `components/element/Icons.tsx`                                                                    |
| Ikon khas satu fitur                                          | `app/(role)/_components/`                                                                         |
| Ikon dari library pihak ketiga (mis. `lucide-react`)          | impor langsung dari paket; tidak dibuat ulang                                                     |
| Halaman Next.js (Server Component)                            | `app/(role)/.../page.tsx`                                                                         |
| Komponen client per halaman                                   | `app/(role)/.../client.tsx`                                                                       |
| Server Action per fungsi                                      | `app/(role)/_actions/namaFungsi.ts`                                                               |
| Query database read-only per fitur                            | `app/(role)/_queries/nama.ts`                                                                     |
| Helper lokal fitur                                            | `app/(role)/_helpers/nama.ts`                                                                     |
| Tipe global                                                   | `@types/`                                                                                         |
| Tipe khusus fitur                                             | `app/(role)/_@types/*.ts`                                                                         |
| Tipe ikon bersama                                             | `@types/icon.ts`                                                                                  |
| Endpoint API                                                  | `app/api/**/route.ts`                                                                             |
| Validasi level domain/alur                                    | `validators/<domain>.ts`                                                                          |
| Validasi per-field per entitas                                | `validators/inputs/<entitas>.ts`                                                                  |
| Template email/notifikasi                                     | `templates/<nama>.ts`                                                                             |
| Koneksi DB, helper transaksi                                  | `lib/pg.ts`                                                                                       |
| Rate limiter (store bersama)                                  | `lib/rateLimit.ts`                                                                                |
| Sesi dan guard (`requireUser`)                                | `lib/session.ts`                                                                                  |
| Query/fungsi DB lintas fitur                                  | `lib/<entitas>.ts`                                                                                |
| Katalog pesan, `AppError`, builder `ActionResult`/respons API | `helpers/messages.ts`, `helpers/appError.ts`, `helpers/actionResult.ts`, `helpers/apiResponse.ts` |
| Konfigurasi library pihak ketiga                              | `lib/<nama>.ts`                                                                                   |
| Fungsi murni lintas fitur                                     | `helpers/<nama>.ts`                                                                               |
| Env dan konstanta env                                         | `config/<nama>.ts`                                                                                |
| Skema dan migrasi                                             | `database/schema.sql`, `database/migrations/NNNN_nama.sql`                                        |
| Token tema (warna, radius, font)                              | `styles/` (lihat `UI.md`)                                                                         |

Prefix `_` di dalam `app/` = bukan route (Next.js mengabaikan).

### Batas komponen di `components/`

| Folder     | Isi                                                                 | Contoh                             |
| ---------- | ------------------------------------------------------------------- | ---------------------------------- |
| `ui/`      | Primitif tanpa konteks bisnis dan tanpa data domain                 | `Button`, `Input`, `Modal`         |
| `layout/`  | Kerangka halaman yang membungkus konten                             | `Sidebar`, `Header`                |
| `element/` | Gabungan kecil beberapa `ui` yang punya perilaku, tanpa data domain | `SearchBar`, `Pagination`, `Icons` |
| `shared/`  | Dipakai lebih dari satu fitur dan sudah mengenal entitas domain     | `ProductCard`, `UserAvatar`        |

Komponen yang hanya dipakai satu fitur tinggal di `_components/` fitur
itu, bukan di `components/`. Aturan pemakaian dan template komponen ada
di `UI.md`.

### Validators

- `validators/<domain>.ts` — validasi level domain/alur (mis.
  `auth.ts`), biasanya menggabungkan beberapa field jadi satu
  keputusan (boleh/tidak lanjut).
- `validators/inputs/<entitas>.ts` — validasi per-field untuk satu
  entitas data (mis. `user.ts`, `product.ts`), dipakai ulang lintas
  domain yang menyentuh entitas yang sama.

Field yang hanya milik satu entitas tetap di `inputs/<entitas>.ts`
walau dipakai dari banyak alur. Field yang genuinely tidak milik
entitas mana pun (mis. `otp`, `token`) ditaruh di `inputs/shared.ts`.

---

## Aturan Penamaan

| Jenis              | Konvensi                              | Contoh                                    |
| ------------------ | ------------------------------------- | ----------------------------------------- |
| Komponen React     | PascalCase                            | `Button.tsx`, `UserSidebar.tsx`           |
| Berkas ikon        | PascalCase                            | `Icons.tsx`, `BrandIcons.tsx`             |
| Halaman/layout     | lowercase wajib (App Router)          | `page.tsx`, `layout.tsx`, `not-found.tsx` |
| Server Action      | camelCase, satu fungsi per berkas     | `deleteItem.ts` → `deleteItemAction()`    |
| Query (baca)       | camelCase, fungsi `get`/`list`/`find` | `product.ts` → `getProductById()`         |
| Helper / Utility   | camelCase                             | `formatDate.ts`, `query.ts`               |
| Lib                | camelCase                             | `pg.ts`, `rateLimit.ts`                   |
| Hook               | `use` + PascalCase                    | `useModal.ts`                             |
| Store              | `use` + PascalCase + `Store`          | `useModalStore.ts`                        |
| Validator (domain) | camelCase, tanpa afiks                | `auth.ts` (di `validators/`)              |
| Validator (input)  | camelCase, tanpa afiks                | `user.ts` (di `validators/inputs/`)       |
| Template           | camelCase, tanpa afiks                | `resetPassword.ts` (di `templates/`)      |
| Migrasi            | `NNNN_` + snake_case                  | `0003_add_products_stock.sql`             |
| Folder fitur       | kebab-case                            | `forgot-password/`                        |

Catatan: tanpa afiks karena folder sudah menjadi namespace
(`validators/auth.ts`, bukan `auth.validator.ts`;
`validators/inputs/user.ts`, bukan `user.input.ts`).

Nama berkas entitas di `_queries/` dan `validators/inputs/` selalu
**singular** (`product.ts`, bukan `products.ts`). Tabel database boleh
plural; berkas yang merepresentasikan satu konsep tetap singular.

---

## Pola Export dan Impor

### Default vs named export

- **Default export** untuk berkas yang berisi **satu** komponen,
  halaman, atau fungsi utama:
  - komponen di `components/ui/`, `components/layout/`,
    `components/element/`, `components/shared/`;
  - komponen fitur di `_components/<nama>.tsx`;
  - halaman/route Next.js (`page.tsx`, `layout.tsx`, `error.tsx`,
    `not-found.tsx`, `loading.tsx`) — diwajibkan Next.js;
  - `_actions/<namaFungsi>.ts`, `stores/<nama>Store.ts`,
    `hooks/use<Nama>.ts`, `templates/<nama>.ts`;
  - `lib/<nama>.ts` yang mengekspor satu hal utama.
- **Named export** untuk:
  - berkas yang berisi **lebih dari satu** komponen atau fungsi
    setara (mis. `components/element/Icons.tsx` dengan `SettingIcon`,
    `ExitIcon`, `DangerIcon`; `helpers/*` dengan beberapa fungsi;
    `Toast.tsx` yang mengekspor `ToastViewport` dan `ToastCard`);
  - `_queries/` dan `validators/` — diimpor sebagai namespace
    (`import * as XQuery from ...`);
  - `lib/` yang mengekspor beberapa hal setara (`lib/pg.ts`:
    `pool` + `withTransaction`; `config/env.ts`: `env` +
    `SESSION_COOKIE`);
  - `route.ts` — named per method HTTP (`GET`, `POST`, dst.).
- **Tipe dan konstanta pendukung** (mis. `ButtonProps`,
  `buttonVariants`, `ToastState`, `IconProps`) selalu **named**,
  meskipun komponen atau fungsi utamanya default.

Contoh:

```ts
// _actions/deleteItem.ts — satu fungsi utama per berkas, default export
"use server";

const deleteItemAction = async (id: unknown): Promise<ActionResult> => { ... };

export default deleteItemAction;
```

```ts
// _queries/product.ts — beberapa fungsi baca terkait satu entitas, named export
export const getProductById = async (
  id: string,
  businessId: string,
): Promise<ProductData | undefined> => { ... };

export const listByBusiness = async (
  businessId: string,
): Promise<ProductData[]> => { ... };
```

```ts
// stores/useModalStore.ts — default + named untuk tipe
const useModalStore = create<ModalState>()(...);

export type ModalState = ModalData & ModalAction;
export default useModalStore;
```

```tsx
// components/ui/Button.tsx — satu komponen per berkas, default export
export type ButtonProps = { ... };

const Button = ({ ... }: ButtonProps): React.JSX.Element => { ... };

export default Button;
```

```tsx
// components/ui/Toast.tsx — dua komponen terkait, named export
export const ToastCard = ...;
export const ToastViewport = ...;
```

```tsx
// components/element/Icons.tsx — banyak ikon, named export per ikon
export const SettingIcon = ({ width = 24, height = 24, className }: IconProps): React.JSX.Element => { ... };
export const ExitIcon = ({ width = 24, height = 24, className }: IconProps): React.JSX.Element => { ... };
export const DangerIcon = ({ width = 24, height = 24, className }: IconProps): React.JSX.Element => { ... };
```

### Impor

- **Semua impor absolut dari `src/`**, dimulai `@/`, **tanpa
  pengecualian**. Tidak ada `./` atau `../` di mana pun, termasuk
  impor di dalam satu folder fitur.
- **Berkas di dalam `src/app/`** ditulis dengan jalur penuh dari
  `src/`, termasuk route group:
  `@/app/(user)/stories/_actions/deleteStory`,
  `@/app/(user)/stories/_queries/story`,
  `@/app/(auth)/_actions/signIn`.
- **Berkas di luar `src/app/`** memakai jalur folder masing-masing:
  `@/components/ui/Button`, `@/components/element/Icons`,
  `@/lib/pg`, `@/helpers/utils`, `@/config/env`,
  `@/validators/inputs/product`, `@/stores/useToastStore`,
  `@/hooks/useToast`, `@/@types/globals`.
- **Tanpa ekstensi berkas** (`.js`/`.ts`).
- Berkas ber-default-export diimpor sebagai default; berkas ber-named
  export diimpor sebagai named. `_queries/` dan `validators/` tetap
  diimpor sebagai namespace PascalCase
  (`import * as ProductQuery from "@/app/(user)/products/_queries/product"`).
- Prasyarat: `tsconfig.json` memakai `"paths": { "@/*": ["./src/*"] }`
  (atau padanannya). Tanpa itu, jalur `@/app/...` tidak resolve.

Contoh:

```ts
// src/app/(user)/stories/client.tsx
import { requireUser } from "@/lib/session";

import deleteStoryAction from "@/app/(user)/stories/_actions/deleteStory";

import * as StoryQuery from "@/app/(user)/stories/_queries/story";

import useActionToast from "@/hooks/useActionToast";

import Button from "@/components/ui/Button";

import { SettingIcon, ExitIcon, DangerIcon } from "@/components/element/Icons";

import * as StoryInput from "@/validators/inputs/story";
```

```ts
// src/lib/session.ts
import { env, SESSION_COOKIE } from "@/config/env";
import { AppError } from "@/helpers/appError";
```

```ts
// src/app/api/stories/[id]/route.ts
import { jsonError, jsonOk } from "@/helpers/apiResponse";

import * as StoryQuery from "@/app/(user)/stories/_queries/story";
```

---

## Aturan Umum

1. Satu folder fitur boleh punya `_actions`, `_queries`,
   `_components`, `_helpers`, `_@types` sendiri jika hanya dipakai
   fitur itu.
2. Fungsi dipakai >1 fitur → pindah ke `helpers/`/`lib/` sesuai sifat.
   `lib/` untuk koneksi/konfigurasi infrastruktur dan fungsi yang
   menyentuh database lintas fitur; `helpers/` untuk fungsi murni tanpa
   I/O infrastruktur.
3. Jangan taruh komponen React di `helpers/`; jangan taruh logika
   React di folder utilitas murni.
4. Validasi per-field (`validators/inputs/`) tidak boleh memanggil
   database atau melakukan side effect — murni cek bentuk/format data.
   Validasi yang butuh cek ke database (mis. cek email sudah
   terdaftar) masuk ke `validators/<domain>.ts`.
5. `_queries/` murni baca (read-only, tanpa efek samping); mutasi apa
   pun (insert/update/delete) wajib lewat `_actions/`, tidak boleh
   dicampur di file query.
6. Alur baca: `page.tsx` (Server Component) → `_queries/` → `lib/pg.ts`.
   Alur tulis: form di `client.tsx` → `_actions/` → `lib/pg.ts`.
   Komponen client tidak pernah memanggil `_queries/` atau `lib/pg.ts`.
7. Berkas yang hanya boleh jalan di server (`lib/pg.ts`, `config/`
   server, helper rahasia) diberi `import "server-only"` agar build
   gagal bila terimpor ke komponen client.
8. Server Action satu fungsi per berkas, diawali `"use server"`, dan
   guard sesi/peran ada di baris pertama fungsi (lihat `SKILL.md`).
9. `app/api/**/route.ts` hanya dipakai bila Server Action tidak cocok:
   webhook masuk, konsumen eksternal (mis. aplikasi mobile), unduhan
   atau stream. Logika yang sama tidak diduplikasi di action dan
   handler; keduanya memanggil satu fungsi domain.
10. Migration SQL berurutan manual, tidak pernah diedit setelah
    dijalankan di environment manapun — file baru untuk perubahan
    lanjutan.
