# SKILL.md — Cara Menulis Kode Fullstack Next.js (App Router)

Dokumen ini adalah panduan bagaimana menulis kode fullstack Next.js App Router + TypeScript (raw PostgreSQL lewat `pg`, tanpa ORM) yang konsisten dengan SOUL.md, AGENT.md, dan STRUCTURE.md. Gunakan setiap kali menambah atau mengubah halaman yang membaca data, query, Server Action, Route Handler, validator, autentikasi (sesi, password, reset/OTP), webhook, upload, atau job. Untuk komponen dan styling, lihat UI.md. Berisi alur kerja, template kode per lapisan, pola query yang aman dan atomik, serta checklist self-check sebelum melapor. Peran dokumen lain:

| Dokumen          | Menjawab                                                     |
| ---------------- | ------------------------------------------------------------ |
| `SOUL.md`        | Mengapa: prinsip arsitektur                                  |
| `AGENT.md`       | Apa yang wajib/dilarang, dan kapan berhenti bertanya         |
| `STRUCTURE.md`   | Di mana berkas ditaruh dan bagaimana dinamai                 |
| `SKILL.md` (ini) | Bagaimana menulis data dan aksi: alur, template, checklist   |
| `UI.md`          | Bagaimana menulis komponen React dan Tailwind                |
| `CODE_REVIEW.md` | Bagaimana kode diaudit (dipakai terpisah, bukan saat koding) |

Jika dokumen ini bertentangan dengan `SOUL.md`, `AGENT.md`, atau
`STRUCTURE.md`, dokumen-dokumen itu yang menang. Laporkan
pertentangannya ke pengguna (lihat `AGENT.md` Bagian 8).

---

## 0. Cara Memakai Dokumen Ini

1. **Selalu baca** Bagian 1, 2, 3, dan 11. Bagian lain dibaca sesuai tugas:

   | Tugas                                      | Bagian   |
   | ------------------------------------------ | -------- |
   | Halaman/fitur baru yang memakai data       | 1–5, 7   |
   | Mengubah query, skema, atau tipe data      | 5        |
   | Uang, saldo, stok, kuota                   | 5.3, 5.5 |
   | Login, register, sesi, reset password, OTP | 6        |
   | Cache, revalidasi, batas Server/Client     | 7        |
   | Route Handler, webhook, upload, cron       | 8        |
   | Test, konfigurasi, logging                 | 9        |
   | Komponen, form di UI, styling              | `UI.md`  |

2. **Tiru repo dulu.** Sebelum menulis, cari satu atau dua berkas serupa
   yang sudah ada (action/query/page fitur lain) dan ikuti polanya
   persis. Template di bawah adalah _fallback_ bila belum ada contoh.
3. **Cocokkan asumsi template** dengan kode aktual sebelum memakainya:
   - Versi Next.js dan React di lockfile. Template ditulis untuk
     **Next.js 16 / React 19** (`proxy.ts`, `params`/`searchParams`/
     `cookies()`/`headers()` async, caching opt-in). Nama dan signature
     API Next.js berubah antar versi: cek dokumentasi versi terpasang
     sebelum memakai API di luar contoh ini.
   - `ActionResult` di `@types/globals.ts`; `AppError`, katalog pesan,
     dan builder hasil di `helpers/`.
   - `pool` dan `withTransaction` di `lib/pg.ts`.
   - `env` di `config/env.ts` (lihat 9.1) — field dan boolean turunan
     yang dipakai template bisa beda nama di proyek nyata; cocokkan dulu.
   - Sesi di `lib/session.ts`. Template memakai `jose`; jika proyek
     sudah memakai library JWT lain, pakai itu. Jangan menambah
     dependency tanpa persetujuan (`AGENT.md` Bagian 9).
   - Validasi: contoh memakai fungsi TypeScript biasa. Jika
     `package.json` sudah punya library validasi (zod, valibot, dll.),
     pakai itu.
   - Waktu: server mengembalikan ISO string UTC; client mengonversi ke
     zona perangkat lewat `utils/datetime.ts` (`UI.md` Bagian 11.B).
   - Audit: mutasi penting dicatat lewat `services/audit.ts`, keterangan
     berupa kalimat manusia dari builder di `helpers/auditDetail.ts`.
   - Contoh memakai domain `story` (cerita milik pengguna) dengan
     route group `(user)`. Perbedaan bila memakai Supabase/Prisma ada di
     5.6.
4. Template bukan izin melewati checkpoint `AGENT.md` Bagian 10:
   perubahan skema database, dependency baru, dan hal yang menyentuh
   keamanan **ditanyakan dulu** ke pengguna.

---

## 1. Alur Menambah Fitur (Hulu → Hilir)

Urutan ini sama dengan urutan commit (`SOUL.md` poin 9): fondasi dulu,
konsumen kemudian.

1. **Skema** — perubahan tabel: `database/schema.sql` + file migrasi
   baru berurutan. _Checkpoint: tanya pengguna sebelum mengubah skema._
   Kolom waktu wajib `timestamptz`, bukan `timestamp`.
2. **Tipe** — tipe baris dan tipe input (nama field = nama kolom):
   `@types/` bila lintas fitur, `_@types/` bila khusus fitur.
3. **Query baca** — `_queries/<entitas>.ts` (read-only). Helper
   transaksi sudah ada di `lib/pg.ts`.
4. **Validator** — `validators/inputs/<entitas>.ts`, lalu
   `validators/<domain>.ts`.
5. **Server Action** — `_actions/<namaFungsi>.ts`: guard, validasi,
   otorisasi, aturan bisnis, SQL tulis/transaksi, invalidasi cache,
   hasil `ActionResult`.
6. **Halaman dan komponen** — `page.tsx` (Server Component) memanggil
   `_queries/`; `client.tsx`/`_components/` memanggil action. Detail
   komponen di `UI.md`.
7. **Route Handler** — hanya bila Server Action tidak cocok (Bagian 8).
8. **Test** — logika murni (validator, helper, kalkulasi,
   `utils/datetime.ts`).
9. **Verifikasi** — `tsc --noEmit`, lint, test, lalu checklist Bagian 11.

---

## 2. Kontrak Hasil dan Error

### 2.1 Server Action

- Setiap Server Action mengembalikan `ActionResult`:
  `{ status, title, message, data?, fieldErrors? }`. Sukses/gagal
  ditentukan oleh `status`, bukan oleh teks pesan.
- `title` dan `message` berasal dari **katalog pesan terpusat**
  (`helpers/messages.ts`). Jangan menulis teks UI langsung di action.
- Kegagalan yang diketahui dilempar sebagai `AppError(kode)` (dari
  validator, guard, atau dalam transaksi) dan diubah menjadi
  `ActionResult` di **satu tempat**: `toActionResult(err)` pada `catch`
  action. Jangan membentuk objek error sendiri-sendiri.
- `toActionResult` memanggil `unstable_rethrow(err)` lebih dulu supaya
  `redirect()`/`notFound()` yang dilempar Next.js tidak tertelan. Lihat
  7.3.
- Error tak terduga → pesan generik (`INTERNAL`). Stack, teks query,
  dan pesan database hanya ke log, **tidak pernah** ke pengguna.
- Satu situasi, satu kode di seluruh aksi. Status sukses untuk
  kegagalan, atau pesan teknis yang sampai ke pengguna, adalah bug.

| Situasi                                   | Kode katalog                | Padanan HTTP (Route Handler) |
| ----------------------------------------- | --------------------------- | ---------------------------- |
| Sukses baca/ubah                          | kode sukses fitur           | 200                          |
| Resource baru dibuat                      | kode sukses fitur           | 201                          |
| Input tidak valid (tipe, panjang, format) | `VALIDATION`                | 400                          |
| Belum masuk / sesi tidak valid            | `UNAUTHENTICATED`           | 401                          |
| Sudah masuk tapi dilarang oleh peran      | `FORBIDDEN`                 | 403                          |
| Resource tidak ada **atau bukan milik**   | `NOT_FOUND`                 | 404 (pesan sama)             |
| Konflik: duplikat, saldo/stok kurang      | `CONFLICT` / spesifik fitur | 409                          |
| Terlalu banyak percobaan                  | `RATE_LIMITED`              | 429                          |
| Kesalahan tak terduga                     | `INTERNAL`                  | 500 (pesan generik)          |

### 2.2 Route Handler

- Bentuk body: `{ title, message, data? }` (sama dengan `ActionResult`
  tanpa `status`), dengan **status HTTP** sebagai indikator
  sukses/gagal, sesuai kolom kanan tabel di atas.
- Kegagalan memakai `AppError` yang sama dan diubah oleh
  `jsonError(err)`. Jangan membentuk `NextResponse.json` error sendiri
  di tiap handler.
- Respons data per-pengguna: `Cache-Control: private, no-store`.

---

## 3. Aturan Per Lapisan

| Lapisan                       | Tugas                                                                  | Tidak boleh                                          |
| ----------------------------- | ---------------------------------------------------------------------- | ---------------------------------------------------- |
| `proxy.ts`                    | Gerbang navigasi: verifikasi sesi, alihkan ke login                    | Otorisasi resource, aturan bisnis                    |
| `page.tsx` / Server Component | Guard sesi, panggil `_queries/`, render                                | Mutasi data, memanggil `pool` langsung               |
| `client.tsx` / `"use client"` | Interaktivitas; memanggil Server Action                                | Mengimpor modul server, memanggil `_queries/`/`pool` |
| `_queries/`                   | Baca data, scoping `user_id`, kolom spesifik                           | INSERT/UPDATE/DELETE; keputusan boleh/tidak          |
| `_actions/`                   | Guard, validasi, otorisasi, aturan bisnis, SQL tulis, invalidasi       | Mengembalikan error mentah; teks UI hardcode         |
| `validators/inputs/`          | Cek bentuk/format per field (murni)                                    | Akses database, side effect                          |
| `validators/<domain>.ts`      | Menggabungkan field jadi satu keputusan; boleh cek ke database         | Membentuk `ActionResult` sendiri                     |
| `lib/`                        | Konfigurasi/instance library pihak ketiga; koneksi, sesi, rate limiter | Aturan bisnis; fungsi murni generik                  |
| `utils/`                      | Fungsi murni generik (datetime, generator)                             | Impor `lib/`, `helpers/`, atau `@types` domain       |
| `helpers/`                    | Fungsi murni yang mengenal domain (pesan, error, logger, `cn`)         | Koneksi/instance library                             |
| `services/`                   | Logika domain lintas fitur yang butuh akses database                   | Tanpa `server-only`; aturan milik satu fitur         |
| `app/api/**/route.ts`         | Webhook, konsumen eksternal; guard + validasi + panggil fungsi         | Logika bisnis yang diduplikasi dari action           |

Konvensi kode (rinci di `AGENT.md` 4.1 dan 4.3, `STRUCTURE.md`):

- **Semua impor absolut dari `src/`** dan dimulai `@/`; tidak ada `./`
  atau `../` di mana pun (`STRUCTURE.md` bagian "Pola Export dan
  Impor"). Berkas di `src/app/` memakai jalur penuh termasuk route
  group (`@/app/(user)/stories/_actions/deleteStory`).
- Alias `@/` untuk semua impor; tanpa ekstensi berkas.
- `_queries/` dan `validators/` diimpor sebagai namespace PascalCase
  (`import * as StoryQuery from "@/app/(user)/stories/_queries/story"`).
- `utils/` yang mengekspor beberapa fungsi diimpor sebagai namespace
  (`import * as Datetime from "@/utils/datetime"`).
- Server Action diimpor sebagai default
  (`import deleteStoryAction from "@/app/(user)/stories/_actions/deleteStory"`).
- Komponen diimpor sebagai default bila berkasnya berisi satu
  komponen; sebagai named bila berisi lebih dari satu
  (`import Modal from "@/components/ui/Modal"`,
  `import { ToastViewport } from "@/components/ui/Toast"`).
- Tipe return eksplisit di **semua** fungsi, termasuk callback inline.
- Tanpa `any`; data mentah dari client bertipe `unknown` lalu
  dipersempit.
- JSDoc di tiap fungsi (tujuan, `@param nama - deskripsi`, `@returns`),
  tanpa `{Tipe}`. Komentar inline menjelaskan **mengapa**.
- Tanpa `console.log` debugging.
- Server Action: `"use server"` di baris pertama berkas, satu fungsi
  per berkas, dan guard sesi adalah **pernyataan pertama** di dalam
  fungsi.

---

## 4. Template Per Lapisan (PostgreSQL)

Contoh: domain `story` (cerita milik pengguna), route group `(user)`.
Semua contoh ditulis untuk `tsc --noEmit` mode strict.

### 4.1 Tipe — `@types/globals.ts` dan `@types/story.ts`

Tiga hal yang ditiru: tipe baris memakai nama kolom apa adanya; tipe
input **terpisah** dari tipe baris (hanya field yang boleh dikirim
client); identitas sesi hanya berisi identitas inti. Tipe `story`
dipakai validator dan `lib/` (lapisan global), jadi ditaruh di
`@types/`; tipe yang hanya dipakai satu fitur tinggal di `_@types/`.

```ts
// @types/globals.ts

/** Identitas pengguna hasil verifikasi sesi. Hanya identitas inti, tanpa konteks yang bisa basi. */
export interface AuthUser {
  id: string;
  role: 'user' | 'admin';
}

/** Hasil seragam setiap Server Action. */
export type ActionResult<T = undefined> = {
  status: 'success' | 'error';
  title: string;
  message: string;
  data?: T;
  /** Pesan per-field untuk kegagalan validasi (kunci = nama field). */
  fieldErrors?: Record<string, string>;
};
```

```ts
// @types/story.ts

/** Baris tabel `stories`. Nama field mengikuti nama kolom (snake_case). */
export type StoryData = {
  id: string;
  user_id: string;
  title: string;
  content: string;
  created_at: Date;
};

/** Input hasil validasi untuk membuat cerita (hanya field yang diizinkan). */
export type CreateStoryInput = {
  title: string;
  content: string;
};

/** Kunci urutan yang boleh dikirim client untuk daftar cerita. */
export type StorySortKey = 'created_at' | 'title';
```

### 4.2 Pesan, Error, dan Builder Hasil — `helpers/`

Satu katalog pesan, satu kelas error, satu pintu konversi. Teks UI
tidak ditulis di tempat lain.

```ts
// helpers/messages.ts

/** Satu entri katalog: judul dan deskripsi untuk UI, plus padanan status HTTP. */
export type MessageEntry = {
  title: string;
  description: string;
  http: number;
};

export const MESSAGES = {
  // Umum
  VALIDATION: {
    title: 'Input Tidak Valid',
    description: 'Periksa kembali isian Anda.',
    http: 400,
  },
  UNAUTHENTICATED: {
    title: 'Tidak Terautentikasi',
    description: 'Sesi tidak valid. Silakan masuk kembali.',
    http: 401,
  },
  INVALID_CREDENTIALS: {
    title: 'Gagal Masuk',
    description: 'Email atau password salah.',
    http: 401,
  },
  FORBIDDEN: {
    title: 'Akses Ditolak',
    description: 'Anda tidak memiliki akses untuk aksi ini.',
    http: 403,
  },
  NOT_FOUND: {
    title: 'Tidak Ditemukan',
    description: 'Data tidak ditemukan.',
    http: 404,
  },
  CONFLICT: {
    title: 'Terjadi Konflik',
    description: 'Data bertentangan dengan data yang sudah ada.',
    http: 409,
  },
  RATE_LIMITED: {
    title: 'Terlalu Banyak Percobaan',
    description: 'Silakan coba lagi beberapa saat lagi.',
    http: 429,
  },
  INTERNAL: {
    title: 'Terjadi Kesalahan',
    description: 'Terjadi kesalahan. Silakan coba lagi.',
    http: 500,
  },
  // Fitur story
  STORY_CREATED: {
    title: 'Berhasil',
    description: 'Cerita berhasil dibuat.',
    http: 201,
  },
  STORY_DELETED: {
    title: 'Berhasil',
    description: 'Cerita berhasil dihapus.',
    http: 200,
  },
  STORY_FETCHED: {
    title: 'Berhasil',
    description: 'Cerita berhasil diambil.',
    http: 200,
  },
  // Fitur pembelian
  INSUFFICIENT_BALANCE: {
    title: 'Saldo Tidak Cukup',
    description: 'Saldo tidak mencukupi.',
    http: 409,
  },
  ITEM_PURCHASED: {
    title: 'Berhasil',
    description: 'Pembelian berhasil.',
    http: 200,
  },
} as const satisfies Record<string, MessageEntry>;

export type MessageCode = keyof typeof MESSAGES;
```

```ts
// helpers/appError.ts
import type { MessageCode } from '@/helpers/messages';

/** Kegagalan yang diketahui: membawa kode katalog, bukan teks UI. */
export class AppError extends Error {
  readonly code: MessageCode;
  readonly fieldErrors?: Record<string, string>;

  /**
   * @param code - kode entri di `MESSAGES`.
   * @param fieldErrors - pesan per-field (untuk kegagalan validasi).
   */
  constructor(code: MessageCode, fieldErrors?: Record<string, string>) {
    super(code);
    this.name = 'AppError';
    this.code = code;
    if (fieldErrors) this.fieldErrors = fieldErrors;
  }
}
```

```ts
// helpers/actionResult.ts
import { unstable_rethrow } from 'next/navigation';

import { AppError } from '@/helpers/appError';
import { logError } from '@/helpers/logger';
import { MESSAGES } from '@/helpers/messages';

import type { ActionResult } from '@/@types/globals';
import type { MessageCode } from '@/helpers/messages';

/**
 * Membentuk hasil sukses dari katalog pesan.
 *
 * @param code - kode entri sukses di `MESSAGES`.
 * @param data - payload opsional.
 * @returns `ActionResult` bersatus `success`.
 */
export const ok = <T = undefined>(code: MessageCode, data?: T): ActionResult<T> => ({
  status: 'success',
  title: MESSAGES[code].title,
  message: MESSAGES[code].description,
  ...(data !== undefined ? { data } : {}),
});

/**
 * Membentuk hasil gagal dari katalog pesan.
 *
 * @param code - kode entri di `MESSAGES`.
 * @param fieldErrors - pesan per-field opsional.
 * @returns `ActionResult` bersatus `error`.
 */
export const fail = (code: MessageCode, fieldErrors?: Record<string, string>): ActionResult => ({
  status: 'error',
  title: MESSAGES[code].title,
  message: MESSAGES[code].description,
  ...(fieldErrors ? { fieldErrors } : {}),
});

/**
 * Mengubah exception di batas Server Action menjadi `ActionResult`.
 * Error framework (`redirect()`, `notFound()`) dilempar ulang dulu;
 * `AppError` menjadi hasil sesuai kodenya; sisanya menjadi `INTERNAL`
 * dengan detail hanya di log.
 *
 * @param err - nilai yang ditangkap `catch`.
 * @returns hasil gagal. Melempar ulang error milik framework Next.js.
 */
export const toActionResult = (err: unknown): ActionResult => {
  unstable_rethrow(err);

  if (err instanceof AppError) return fail(err.code, err.fieldErrors);

  logError('server-action', err);

  return fail('INTERNAL');
};
```

```ts
// helpers/apiResponse.ts — padanan untuk Route Handler
import { NextResponse } from 'next/server';

import { AppError } from '@/helpers/appError';
import { logError } from '@/helpers/logger';
import { MESSAGES } from '@/helpers/messages';

import type { MessageCode } from '@/helpers/messages';

const PRIVATE_HEADERS = { 'Cache-Control': 'private, no-store' } as const;

/**
 * Respons sukses Route Handler.
 *
 * @param code - kode entri sukses di `MESSAGES`.
 * @param data - payload opsional.
 * @returns respons JSON dengan status HTTP dari katalog.
 */
export const jsonOk = <T = undefined>(code: MessageCode, data?: T): NextResponse =>
  NextResponse.json(
    {
      title: MESSAGES[code].title,
      message: MESSAGES[code].description,
      ...(data !== undefined ? { data } : {}),
    },
    { status: MESSAGES[code].http, headers: PRIVATE_HEADERS },
  );

/**
 * Respons gagal Route Handler dari exception.
 *
 * @param err - nilai yang ditangkap `catch`.
 * @returns respons JSON; error tak terduga menjadi 500 generik.
 */
export const jsonError = (err: unknown): NextResponse => {
  const code: MessageCode = err instanceof AppError ? err.code : 'INTERNAL';

  if (!(err instanceof AppError)) logError('route-handler', err);

  return NextResponse.json(
    {
      title: MESSAGES[code].title,
      message: MESSAGES[code].description,
      ...(err instanceof AppError && err.fieldErrors ? { fieldErrors: err.fieldErrors } : {}),
    },
    { status: MESSAGES[code].http, headers: PRIVATE_HEADERS },
  );
};
```

`logError` adalah pembungkus logger proyek (`helpers/logger.ts`); jangan
mengganti dengan `console.log`.

### 4.3 Sesi dan Guard — `lib/session.ts`

Guard memverifikasi identitas dari **cookie sesi di server**, bukan dari
argumen. Kunci algoritma yang diizinkan.

```ts
import 'server-only';

import { jwtVerify } from 'jose';
import { cookies } from 'next/headers';

import { env, SESSION_COOKIE } from '@/config/env';
import { AppError } from '@/helpers/appError';

import type { AuthUser } from '@/@types/globals';

const key = new TextEncoder().encode(env.jwtSecret);

/**
 * Membaca dan memverifikasi sesi dari cookie. Algoritma yang diizinkan
 * DIKUNCI; token dengan algoritma lain ditolak.
 *
 * @returns identitas pengguna, atau `undefined` bila tidak ada/tidak valid.
 */
export const getSession = async (): Promise<AuthUser | undefined> => {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;

  if (!token) return undefined;

  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ['HS256'] });

    if (typeof payload.sub !== 'string') return undefined;

    return {
      id: payload.sub,
      role: payload['role'] === 'admin' ? 'admin' : 'user',
    };
  } catch {
    // Token rusak/kedaluwarsa diperlakukan sama dengan tanpa sesi.
    return undefined;
  }
};

/**
 * Guard: wajib ada sesi. Dipanggil di PERNYATAAN PERTAMA setiap Server
 * Action dan Route Handler.
 *
 * @returns identitas pengguna. Melempar `AppError("UNAUTHENTICATED")`.
 */
export const requireUser = async (): Promise<AuthUser> => {
  const user = await getSession();

  if (!user) throw new AppError('UNAUTHENTICATED');

  return user;
};

/**
 * Guard peran: wajib ada sesi dan perannya termasuk yang diizinkan.
 *
 * @param roles - peran yang diizinkan.
 * @returns identitas pengguna. Melempar `AppError("FORBIDDEN")`.
 */
export const requireRole = async (...roles: AuthUser['role'][]): Promise<AuthUser> => {
  const user = await requireUser();

  if (!roles.includes(user.role)) throw new AppError('FORBIDDEN');

  return user;
};
```

Token hanya berisi identitas inti (`SOUL.md` poin 11); konteks yang bisa
berpindah (cabang/organisasi aktif) diresolusi ulang dari database tiap
request, bukan di-embed ke token.

### 4.4 Query Baca — `lib/pg.ts` dan `_queries/story.ts`

Yang ditiru:

- Semua nilai lewat placeholder `$1, $2, ...`.
- **Scoping eksplisit**: `WHERE id = $1 AND user_id = $2`. Resource
  orang lain dan resource yang tidak ada sama-sama menghasilkan
  `undefined`.
- Kolom spesifik di `SELECT`, tanpa `SELECT *`.
- Nama kolom dinamis (urutan) **dipetakan lewat allowlist** konstan.
- `_queries/` murni baca dan tidak melempar `AppError`; keputusan 404
  ada di pemanggil.
- **Waktu disimpan UTC, ditampilkan lokal.** Kolom waktu di PostgreSQL
  bertipe `timestamptz` (UTC). Query mengembalikan `Date` apa adanya;
  jangan mengonversi di query atau di service. Server Action dan Route
  Handler mengembalikan waktu sebagai **ISO string UTC**
  (`date.toISOString()`). Konversi ke zona waktu perangkat dilakukan
  di client lewat `utils/datetime.ts` (`UI.md` Bagian 11.B).
- **Kolom `DATE` dikecualikan.** Tanggal tanpa jam (mis.
  `booking_date`) tidak punya zona waktu, jadi query mengambilnya sebagai
  teks `YYYY-MM-DD` (`booking_date::text`) dan client membacanya lewat
  `Datetime.formatDateOnly`. Pencarian tanggal memakai
  `Datetime.toIsoDate` (waktu lokal), supaya tanggal tidak bergeser
  karena zona waktu.

```ts
// lib/pg.ts
import 'server-only';

import { Pool } from 'pg';

import { env } from '@/config/env';

import type { PoolClient } from 'pg';

const globalForPg = globalThis as unknown as { pgPool?: Pool };

/** Satu pool per proses; di dev di-cache di `globalThis` agar HMR tidak menumpuk koneksi. */
export const pool: Pool = globalForPg.pgPool ?? new Pool({ connectionString: env.databaseUrl });

if (!env.isProduction) globalForPg.pgPool = pool;

/**
 * Menjalankan beberapa query dalam satu transaksi: COMMIT bila sukses,
 * ROLLBACK bila ada exception (exception dilempar ulang ke pemanggil).
 *
 * @param work - fungsi yang menerima client transaksi; semua query di
 * dalamnya WAJIB memakai client ini, bukan `pool`.
 * @returns nilai kembalian `work`.
 */
export const withTransaction = async <T>(work: (client: PoolClient) => Promise<T>): Promise<T> => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const result = await work(client);

    await client.query('COMMIT');

    return result;
  } catch (err: unknown) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};
```

```ts
// app/(user)/_queries/story.ts
import 'server-only';

import { pool } from '@/lib/pg';

import type { StoryData, StorySortKey } from '@/@types/story';

/** Kolom yang boleh dipakai untuk pengurutan; kunci = nilai dari client, nilai = nama kolom asli. */
const SORTABLE_COLUMNS: Record<StorySortKey, string> = {
  created_at: 'created_at',
  title: 'title',
};

/**
 * Mengambil satu cerita milik pengguna tertentu.
 *
 * @param id - ID cerita.
 * @param userId - ID pemilik (dari sesi, bukan dari payload).
 * @returns cerita, atau `undefined` bila tidak ada ATAU bukan milik pengguna.
 */
export const findByIdAndOwner = async (
  id: string,
  userId: string,
): Promise<StoryData | undefined> => {
  const result = await pool.query<StoryData>(
    `
      SELECT id, user_id, title, content, created_at
        FROM stories
      WHERE id = $1 AND user_id = $2
    `,
    [id, userId],
  );

  return result.rows[0];
};

/**
 * Mengambil daftar cerita milik pengguna dengan paginasi.
 *
 * @param userId - ID pemilik.
 * @param options - batas, offset, kolom urut, dan arah urut (sudah divalidasi).
 * @returns daftar cerita.
 */
export const listByOwner = async (
  userId: string,
  options: {
    limit: number;
    offset: number;
    sortBy: StorySortKey;
    direction: 'asc' | 'desc';
  },
): Promise<StoryData[]> => {
  // Nama kolom/arah TIDAK boleh berasal langsung dari input: dipetakan
  // lewat allowlist. Semua NILAI tetap lewat placeholder.
  const column = SORTABLE_COLUMNS[options.sortBy];
  const direction = options.direction === 'asc' ? 'ASC' : 'DESC';

  const result = await pool.query<StoryData>(
    `
      SELECT id, user_id, title, content, created_at
        FROM stories
      WHERE user_id = $1
      ORDER BY ${column} ${direction}
      LIMIT $2 OFFSET $3
    `,
    [userId, options.limit, options.offset],
  );

  return result.rows;
};
```

### 4.5 Validator — `validators/inputs/story.ts` dan `validators/story.ts`

Yang ditiru:

- Input mentah bertipe `unknown`; tipenya diperiksa, bukan diasumsikan
  (argumen Server Action bisa berupa nilai terserialisasi apa pun).
- Validator domain **hanya mengambil field yang diizinkan** dan
  mengembalikan objek bertipe bersih (anti mass assignment).
- Kegagalan dilempar sebagai `AppError("VALIDATION", fieldErrors)`.
- `searchParams` bisa berupa array (`?limit=1&limit=2`); tipenya
  diperiksa dan angkanya diberi batas maksimum.

```ts
// validators/inputs/story.ts

/**
 * Memeriksa judul cerita. Murni cek bentuk, tanpa akses database.
 *
 * @param value - nilai mentah dari client (tipe tidak dipercaya).
 * @returns pesan galat, atau `undefined` bila valid.
 */
export const validateTitle = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return 'Judul harus berupa teks.';

  const length = value.trim().length;

  if (length < 3 || length > 120) return 'Judul harus 3–120 karakter.';

  return undefined;
};

/**
 * Memeriksa isi cerita.
 *
 * @param value - nilai mentah dari client.
 * @returns pesan galat, atau `undefined` bila valid.
 */
export const validateContent = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return 'Isi harus berupa teks.';

  const length = value.trim().length;

  if (length < 1 || length > 20000) return 'Isi harus 1–20.000 karakter.';

  return undefined;
};

/**
 * Memeriksa format ID (contoh: UUID). Sesuaikan dengan tipe ID proyek.
 *
 * @param value - nilai mentah dari argumen action/params.
 * @returns pesan galat, atau `undefined` bila valid.
 */
export const validateId = (value: unknown): string | undefined => {
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (typeof value !== 'string' || !uuid.test(value)) return 'ID tidak valid.';

  return undefined;
};
```

```ts
// validators/story.ts
import { AppError } from '@/helpers/appError';
import * as StoryInput from '@/validators/inputs/story';

import type { CreateStoryInput, StorySortKey } from '@/@types/story';

/**
 * Memvalidasi input pembuatan cerita dan hanya mengambil field yang
 * diizinkan (mencegah mass assignment).
 *
 * @param input - nilai mentah (mis. field dari `FormData`).
 * @returns input bersih bertipe `CreateStoryInput`. Melempar
 * `AppError("VALIDATION")` dengan `fieldErrors` per field.
 */
export const validateCreate = (input: unknown): CreateStoryInput => {
  const source = (typeof input === 'object' && input !== null ? input : {}) as Record<
    string,
    unknown
  >;

  const fieldErrors: Record<string, string> = {};
  const titleError = StoryInput.validateTitle(source['title']);
  const contentError = StoryInput.validateContent(source['content']);

  if (titleError) fieldErrors['title'] = titleError;
  if (contentError) fieldErrors['content'] = contentError;

  if (Object.keys(fieldErrors).length > 0) throw new AppError('VALIDATION', fieldErrors);

  return {
    title: String(source['title']).trim(),
    content: String(source['content']).trim(),
  };
};

/**
 * Memvalidasi parameter daftar (halaman, batas, urutan) dari
 * `searchParams`. Nilai bisa berupa array/undefined, jadi tipenya
 * diperiksa; angka dibatasi dan nilai tak valid jatuh ke default.
 *
 * @param query - `searchParams` mentah.
 * @returns opsi paginasi yang aman dipakai query.
 */
export const validateList = (
  query: unknown,
): {
  limit: number;
  offset: number;
  sortBy: StorySortKey;
  direction: 'asc' | 'desc';
} => {
  const source = (typeof query === 'object' && query !== null ? query : {}) as Record<
    string,
    unknown
  >;

  const toInt = (value: unknown, fallback: number): number => {
    const parsed = typeof value === 'string' ? Number.parseInt(value, 10) : Number.NaN;

    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
  };

  const limit = Math.min(toInt(source['limit'], 20), 100);
  const page = Math.max(toInt(source['page'], 1), 1);
  const sortBy: StorySortKey = source['sortBy'] === 'title' ? 'title' : 'created_at';
  const direction = source['direction'] === 'asc' ? 'asc' : 'desc';

  return { limit, offset: (page - 1) * limit, sortBy, direction };
};
```

### 4.6 Server Action — `_actions/`

Yang ditiru: `"use server"`; **guard sesi sebagai pernyataan pertama**;
argumen bertipe `unknown` divalidasi; pemilik **selalu dari sesi**;
resource orang lain dan tidak ada → `NOT_FOUND` yang sama; satu
`try/catch` yang hanya `return toActionResult(err)`; invalidasi cache
setelah mutasi; satu fungsi per berkas; **default export**.

Dua bentuk signature:

- **Form** (dipakai `useActionState`): `(prevState, formData)`.
- **Pemanggilan langsung** (tombol hapus, dsb.): argumen biasa bertipe
  `unknown`.

```ts
// app/(user)/stories/_actions/createStory.ts — bentuk form
'use server';

import { revalidatePath } from 'next/cache';

import { ok, toActionResult } from '@/helpers/actionResult';
import { pool } from '@/lib/pg';
import { requireUser } from '@/lib/session';
import * as StoryValidator from '@/validators/story';

import type { ActionResult } from '@/@types/globals';
import type { StoryData } from '@/@types/story';

/**
 * Membuat cerita baru; pemilik selalu berasal dari sesi.
 *
 * @param _prev - hasil sebelumnya (dipakai `useActionState`, tidak dibaca).
 * @param formData - field `title` dan `content`.
 * @returns sukses dengan cerita yang baru dibuat; gagal dengan `fieldErrors`
 * bila validasi tidak lolos.
 */
const createStoryAction = async (
  _prev: ActionResult<StoryData> | null,
  formData: FormData,
): Promise<ActionResult<StoryData>> => {
  try {
    // Guard di pernyataan pertama: identitas dari sesi server.
    const user = await requireUser();

    const input = StoryValidator.validateCreate({
      title: formData.get('title'),
      content: formData.get('content'),
    });

    const result = await pool.query<StoryData>(
      `
        INSERT INTO stories
          (
            user_id,
            title,
            content
          )
        VALUES ($1, $2, $3)
        RETURNING id, user_id, title, content, created_at
      `,
      [user.id, input.title, input.content],
    );

    const story = result.rows[0];

    if (!story) throw new Error('INSERT stories tidak mengembalikan baris');

    revalidatePath('/stories');

    // Sukses: cerita dibuat atas nama pengguna dari sesi.
    return ok('STORY_CREATED', story);
  } catch (err: unknown) {
    return toActionResult(err);
  }
};

export default createStoryAction;
```

```ts
// app/(user)/stories/_actions/deleteStory.ts — bentuk pemanggilan langsung
'use server';

import { revalidatePath } from 'next/cache';

import { AppError } from '@/helpers/appError';
import { ok, toActionResult } from '@/helpers/actionResult';
import { pool } from '@/lib/pg';
import { requireUser } from '@/lib/session';
import * as StoryInput from '@/validators/inputs/story';

import type { ActionResult } from '@/@types/globals';

/**
 * Menghapus cerita milik pengguna.
 *
 * @param id - ID cerita (nilai mentah dari client).
 * @returns sukses bila terhapus; gagal `NOT_FOUND` bila tidak ada ATAU
 * bukan milik pengguna (pesan sama).
 */
const deleteStoryAction = async (id: unknown): Promise<ActionResult> => {
  try {
    const user = await requireUser();

    const idError = StoryInput.validateId(id);

    if (idError) throw new AppError('VALIDATION', { id: idError });

    // Cek kepemilikan ikut di WHERE: satu statement, tanpa cek-lalu-hapus.
    const result = await pool.query(
      `
        DELETE FROM stories
        WHERE id = $1 AND user_id = $2
      `,
      [String(id), user.id],
    );

    // Gagal: tidak ada baris terhapus (tidak ada atau bukan milik).
    if (result.rowCount === 0) throw new AppError('NOT_FOUND');

    revalidatePath('/stories');

    // Sukses: cerita terhapus.
    return ok('STORY_DELETED');
  } catch (err: unknown) {
    return toActionResult(err);
  }
};

export default deleteStoryAction;
```

Aksi di endpoint sensitif menambah rate limiter di awal `try` (6.5).
Server Action adalah **endpoint publik**: action yang sudah tidak
dipakai UI tetapi masih ada di kode tetap bisa dipanggil, jadi hapus.

### 4.7 Halaman (Server Component) dan Penerima Hasil di Client

`page.tsx` adalah Server Component: guard sesi, validasi `searchParams`,
panggil `_queries/`, lalu kirim ke client **hanya field yang
diperlukan**.

```tsx
// app/(user)/stories/page.tsx
import { redirect } from 'next/navigation';

import { getSession } from '@/lib/session';
import * as StoryValidator from '@/validators/story';

import * as StoryQuery from '@/app/(user)/stories/_queries/story';
import StoriesClient from '@/app/(user)/stories/client';

import type { ReactElement } from 'react';

/** Bentuk data yang dikirim ke Client Component: hanya field yang dipakai UI. */
type StoryItem = { id: string; title: string; created_at: string };

type StoriesPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * Halaman daftar cerita milik pengguna.
 *
 * @param props - `searchParams` (async di Next.js 16).
 * @returns elemen halaman.
 */
const StoriesPage = async ({ searchParams }: StoriesPageProps): Promise<ReactElement> => {
  const user = await getSession();

  // Guard halaman: di luar try/catch karena redirect() bekerja dengan melempar.
  if (!user) redirect('/signin');

  const options = StoryValidator.validateList(await searchParams);
  const stories = await StoryQuery.listByOwner(user.id, options);

  // Waktu dikirim sebagai ISO string UTC; client yang mengonversi ke
  // zona waktu perangkat (UI.md Bagian 11.B).
  const items = stories.map((story): StoryItem => ({
    id: story.id,
    title: story.title,
    created_at: story.created_at.toISOString(),
  }));

  return <StoriesClient items={items} />;
};

export default StoriesPage;
```

Client memakai `useActionState` untuk action berbentuk form dan
`useTransition` untuk pemanggilan langsung; hasilnya dibaca lewat
`status`, bukan lewat teks pesan. Pola form, tombol terkunci saat
pending, dan toast ada di `UI.md` Bagian 5 dan 6.

```tsx
// potongan app/(user)/stories/client.tsx — satu komponen per berkas, default export
'use client';

import { useActionState } from 'react';

import createStoryAction from '@/app/(user)/stories/_actions/createStory';

// di dalam komponen:
//   const [result, formAction, pending] = useActionState(createStoryAction, null);
//   result?.status === "error"  → tampilkan result.fieldErrors?.["title"] di field.
//   result?.status === "success" → toast sukses dari result.title/result.message.
```

### 4.8 Route Handler — `app/api/**/route.ts`

Hanya bila Server Action tidak cocok (Bagian 8). Guard, validasi, dan
konversi error sama dengan action, memakai `jsonOk`/`jsonError`.
`params` bersifat async. Berkas `route.ts` hanya mengekspor handler
HTTP (jangan mengekspor helper lain dari berkas ini).

```ts
// app/api/stories/[id]/route.ts
import { AppError } from '@/helpers/appError';
import { jsonError, jsonOk } from '@/helpers/apiResponse';
import { requireUser } from '@/lib/session';
// Query dipakai page dan handler sekaligus: dipindah dari `_queries/` ke
// `lib/story.ts` (STRUCTURE.md Aturan Umum 2).
import * as StoryQuery from '@/lib/story';
import * as StoryInput from '@/validators/inputs/story';

type StoryRouteContext = { params: Promise<{ id: string }> };

/**
 * Mengambil satu cerita milik pengguna yang sedang masuk.
 *
 * @param _request - request (tidak dipakai).
 * @param context - `params.id` adalah ID cerita (async).
 * @returns 200 dengan cerita; 400/401/404 sesuai Bagian 2.
 */
export const GET = async (_request: Request, context: StoryRouteContext): Promise<Response> => {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const idError = StoryInput.validateId(id);

    if (idError) throw new AppError('VALIDATION', { id: idError });

    const story = await StoryQuery.findByIdAndOwner(id, user.id);

    // 404 yang sama untuk resource tidak ada dan bukan milik pengguna.
    if (!story) throw new AppError('NOT_FOUND');

    return jsonOk('STORY_FETCHED', story);
  } catch (err: unknown) {
    return jsonError(err);
  }
};
```

---

## 5. Pola Query yang Aman dan Benar

### 5.1 Parameterisasi

| Jangan                                                   | Gunakan                                                                                             |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `` `... WHERE id = '${id}'` `` (template literal/concat) | `"... WHERE id = $1"` dengan `[id]`                                                                 |
| `ORDER BY ${searchParams.sort}`                          | Peta allowlist (`SORTABLE_COLUMNS`), lalu sisipkan hasil petanya                                    |
| `SET ${Object.keys(input)...}`                           | Daftar kolom allowlist (`UPDATABLE_COLUMNS`)                                                        |
| `LIMIT ${limit}` dari input mentah                       | `LIMIT $2` dengan nilai yang sudah divalidasi dan dibatasi                                          |
| `LIKE '%' + kata + '%'` disusun di SQL                   | `LIKE $1` dengan nilai `` `%${kata}%` `` (tanda `%`/`_` dari pengguna di-escape bila harus literal) |

Satu-satunya hal yang boleh disisipkan ke string SQL adalah **hasil
pemetaan allowlist konstan** (nama kolom, arah urutan), tidak pernah
nilai dari client.

### 5.2 Scoping dan Anti-Enumerasi

- Setiap query atas data milik pengguna memuat `user_id` (atau
  `business_id`) di `WHERE` (lapisan ketiga `SOUL.md` poin 6), meskipun
  action sudah memeriksa. `pg` memakai satu role database, jadi RLS
  tidak menggantikan ini.
- Resource orang lain dan resource yang tidak ada → `NOT_FOUND` dengan
  pesan yang sama. `FORBIDDEN` hanya bila keberadaan resource memang
  boleh diketahui.
- Jangan mengembalikan kolom internal (hash password, token, dsb.):
  tulis daftar kolom di `SELECT`, dan bentuk objek yang dikirim ke
  client dari field yang memang boleh keluar.

### 5.3 Atomik dan Transaksi

"Cek lalu tulis" di kode aplikasi adalah balapan. Jadikan **satu
statement** (cek di `WHERE`, lalu periksa `rowCount`), atau satu
transaksi bila melibatkan beberapa tabel. `withTransaction` ada di
`lib/pg.ts` (4.4).

Contoh: pembelian memotong saldo + mencatat ledger. Harga diambil dari
database, tidak dari client. Pengecekan saldo ada **di dalam**
`UPDATE ... WHERE balance >= $2`:

```ts
// app/(user)/_actions/purchaseItem.ts
'use server';

import { revalidatePath } from 'next/cache';

import { AppError } from '@/helpers/appError';
import { ok, toActionResult } from '@/helpers/actionResult';
import { withTransaction } from '@/lib/pg';
import { requireUser } from '@/lib/session';
import * as ItemInput from '@/validators/inputs/item';

import * as ItemQuery from '@/app/(user)/_queries/item';

import type { ActionResult } from '@/@types/globals';

/**
 * Membeli item memakai saldo. Harga diambil dari database, bukan dari
 * client; pemotongan saldo dan pencatatan ledger berada dalam satu
 * transaksi.
 *
 * @param itemId - ID item (nilai mentah dari client).
 * @returns sukses bila terbeli; gagal `NOT_FOUND` bila item tidak ada,
 * `INSUFFICIENT_BALANCE` bila saldo kurang.
 */
const purchaseItemAction = async (itemId: unknown): Promise<ActionResult> => {
  try {
    const user = await requireUser();

    const idError = ItemInput.validateId(itemId);

    if (idError) throw new AppError('VALIDATION', { itemId: idError });

    const price = await ItemQuery.findPriceById(String(itemId));

    if (price === undefined) throw new AppError('NOT_FOUND');

    await withTransaction(async (client): Promise<void> => {
      // Cek dan tulis dalam SATU statement: dua request paralel tidak
      // bisa sama-sama lolos cek saldo.
      const deducted = await client.query(
        `
          UPDATE wallets
            SET balance = balance - $2
          WHERE user_id = $1 AND balance >= $2
        `,
        [user.id, price],
      );

      // AppError di dalam transaksi otomatis me-ROLLBACK lalu naik ke catch.
      if (deducted.rowCount !== 1) throw new AppError('INSUFFICIENT_BALANCE');

      await client.query(
        `
          INSERT INTO wallet_ledger
            (
              user_id,
              amount,
              reason
            )
          VALUES ($1, $2, $3)
        `,
        [user.id, -price, `purchase:${String(itemId)}`],
      );
    });

    revalidatePath('/wallet');

    // Sukses: saldo terpotong dan ledger tercatat dalam transaksi yang sama.
    return ok('ITEM_PURCHASED');
  } catch (err: unknown) {
    return toActionResult(err);
  }
};

export default purchaseItemAction;
```

Aturan: semua query dalam transaksi memakai `client`, bukan `pool`;
tanpa I/O eksternal yang lambat di dalam transaksi. Efek non-DB (email,
pembayaran) tidak bisa di-rollback: lakukan **setelah** `COMMIT`, dan
rancang penanganan bila gagal separuh jalan.

### 5.4 Paginasi dan Urutan

- Selalu ada batas maksimum (`limit` ≤ 100) dan nilai default; tidak ada
  halaman atau handler daftar tanpa batas.
- Urutan memakai allowlist (lihat `listByOwner` di 4.4).
- Filter di database, bukan di JavaScript (`AGENT.md` 4.4).

### 5.5 Nilai yang Berubah Lewat Banyak Kejadian, dan Idempotensi

Saldo, poin, dan stok logis dicatat sebagai baris ledger append-only
(`INSERT` saja, tidak `UPDATE`/`DELETE`) dan dihitung lewat agregasi
(`SOUL.md` poin 5). Bila tabel ringkasan (mis. `wallets.balance`) tetap
dipakai untuk performa, ia diubah dalam transaksi yang sama dengan
`INSERT` ledger (lihat 5.3).

Aksi yang menyentuh uang atau efek eksternal juga perlu **idempotensi**.
Klik ganda dan retry jaringan nyata terjadi pada form: client membuat
kunci unik per percobaan (mis. UUID di field tersembunyi), disimpan
dengan `UNIQUE`; `INSERT ... ON CONFLICT DO NOTHING` lalu periksa
`rowCount` dalam transaksi yang sama dengan efek bisnisnya. Retry atau
klik ganda tidak boleh memproses dua kali. Tombol submit terkunci saat
pending hanya lapisan UI (`UI.md`), bukan pengganti ini.

### 5.6 Bila Memakai Supabase atau ORM

- Pola scoping, allowlist, dan atomik "satu statement + periksa baris
  terdampak" tetap sama; yang berubah hanya sintaks.
- Supabase client: `select()` kolom spesifik; jangan menyisipkan input
  mentah ke `.or()`/`.filter()`; RLS menjadi lapisan tambahan, scoping
  eksplisit di query tetap ditulis.
- Operasi multi-tabel yang harus atomik tetap dijadikan fungsi/RPC
  database, bukan beberapa panggilan berurutan dari aplikasi.
- ORM (Prisma): hindari `$queryRawUnsafe`; nilai dari luar hanya lewat
  parameter.

### 5.7 Migrasi

Ikuti `AGENT.md` Bagian 7: ubah `database/schema.sql` + file migrasi
baru berurutan, jangan mengedit migrasi yang sudah dijalankan. Migrasi
harus aman untuk data yang sudah ada (kolom baru yang `NOT NULL` perlu
default atau tahap backfill). **Kolom waktu wajib `timestamptz`**,
bukan `timestamp`.

### 5.8 Memvalidasi SQL Raw

Salah ketik pada `JOIN`/alias/nama kolom baru ketahuan saat query jalan.
Bila pengguna mengizinkan **database scratch lokal** (bukan production,
tanpa data asli) yang dibangun dari `schema.sql`/migrasi:

- `PREPARE nama AS <query>` atau `EXPLAIN <query>` (tanpa `ANALYZE`,
  karena `ANALYZE` mengeksekusi query).
- Hanya untuk query statis. Query yang dirakit dinamis (nama kolom dari
  allowlist) diuji per kombinasi yang mungkin.
- Lolos validasi berarti sintaks dan skema benar, **bukan** logikanya
  benar. Perintah dicek ke dokumentasi versi PostgreSQL yang dipakai.
- Tanpa scratch database: baca ulang query terhadap `schema.sql` dan
  laporkan "belum divalidasi ke database".

---

## 6. Autentikasi dan Sesi

### 6.1 Gerbang `proxy.ts`

`proxy.ts` (pengganti `middleware.ts` di Next.js 16) hanya **gerbang
navigasi**: memverifikasi token (bukan sekadar mengecek keberadaan
cookie) lalu mengalihkan ke login. Otorisasi resource tetap di
action/handler. Pola proteksi-secara-default: `matcher` mencakup semua
route kecuali aset, halaman publik, dan `api/` (handler API punya guard
sendiri dan tidak boleh dialihkan ke halaman login).

```ts
// src/proxy.ts
import { jwtVerify } from 'jose';
import { NextResponse } from 'next/server';

import { env, SESSION_COOKIE } from '@/config/env';

import type { NextRequest } from 'next/server';

const key = new TextEncoder().encode(env.jwtSecret);

/**
 * Gerbang navigasi: tanpa sesi valid, alihkan ke halaman masuk.
 *
 * @param request - request masuk.
 * @returns lanjut ke route, atau pengalihan ke `/signin`.
 */
export const proxy = async (request: NextRequest): Promise<NextResponse> => {
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  if (token) {
    try {
      // Algoritma yang diizinkan dikunci; `exp` diperiksa oleh verify.
      await jwtVerify(token, key, { algorithms: ['HS256'] });

      return NextResponse.next();
    } catch {
      // Token rusak/kedaluwarsa jatuh ke pengalihan di bawah.
    }
  }

  return NextResponse.redirect(new URL('/signin', request.url));
};

export const config = {
  matcher: ['/((?!api/|_next/static|_next/image|favicon.ico|signin|signup|forgot-password).*)'],
};
```

Nama berkas, nama fungsi ekspor, dan format `matcher` dicek ke
dokumentasi versi Next.js terpasang. Setiap `page.tsx`, action, dan
handler tetap memasang guard sendiri: layout tidak selalu dirender ulang
saat navigasi antar-halaman, jadi guard tidak boleh bergantung pada
layout saja.

### 6.2 Masuk (sign-in) dan Cookie Sesi

Yang ditiru: rate limiter di awal, satu pesan untuk semua penyebab gagal
(anti-enumerasi), verifikasi password tetap berjalan walau akun tidak
ada (waktu proses serupa), cookie `httpOnly`/`secure`/`sameSite`.

```ts
// app/(auth)/_actions/signIn.ts
'use server';

import { SignJWT } from 'jose';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { env, SESSION_COOKIE } from '@/config/env';
import { AppError } from '@/helpers/appError';
import { toActionResult } from '@/helpers/actionResult';
import { verifyPassword } from '@/lib/password';
import { enforceRateLimit, getClientIp } from '@/lib/rateLimit';

import * as AuthValidator from '@/validators/auth';

import * as UserQuery from '@/app/(auth)/_queries/user';

import type { ActionResult } from '@/@types/globals';

const key = new TextEncoder().encode(env.jwtSecret);

/**
 * Memproses masuk dengan email dan password.
 *
 * @param _prev - hasil sebelumnya (dipakai `useActionState`).
 * @param formData - field `email` dan `password`.
 * @returns gagal bila kredensial salah (pesan sama untuk semua penyebab);
 * sukses mengalihkan ke `/stories` (redirect dilempar ulang oleh
 * `toActionResult`).
 */
const signInAction = async (
  _prev: ActionResult | null,
  formData: FormData,
): Promise<ActionResult> => {
  try {
    const input = AuthValidator.validateSignIn({
      email: formData.get('email'),
      password: formData.get('password'),
    });

    // Kunci per IP dan per identifier: brute force satu akun dan
    // credential stuffing satu IP sama-sama dibatasi.
    await enforceRateLimit(`signin:ip:${await getClientIp()}`, 20, 60);
    await enforceRateLimit(`signin:id:${input.email}`, 5, 60);

    const account = await UserQuery.findAuthByEmail(input.email);

    // Verifikasi tetap dijalankan walau akun tidak ada (waktu proses serupa).
    const valid = await verifyPassword(input.password, account?.password_hash);

    if (!account || !valid) throw new AppError('INVALID_CREDENTIALS');

    const token = await new SignJWT({ role: account.role })
      .setProtectedHeader({ alg: 'HS256' })
      .setSubject(account.id)
      .setExpirationTime('1h')
      .sign(key);

    const store = await cookies();

    store.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: env.isProduction,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60,
    });

    redirect('/stories');
  } catch (err: unknown) {
    return toActionResult(err);
  }
};

export default signInAction;
```

`AuthValidator.validateSignIn` dan `UserQuery.findAuthByEmail` mengikuti
pola 4.4 dan 4.5 (query auth boleh memilih `password_hash`; kolom itu
tidak pernah keluar dari query tersebut).

Catatan: `redirect()` di dalam `try` aman di sini hanya karena
`toActionResult` memanggil `unstable_rethrow` lebih dulu (7.3). Token
berumur pendek dan hanya berisi identitas inti. Bila ada refresh token:
dirotasi tiap pemakaian dan bisa dicabut. Entri `INVALID_CREDENTIALS`
(401, "Email atau password salah.") ditambahkan ke katalog pesan.

### 6.3 Password — `lib/password.ts`

- Hash dengan algoritma adaptif: **argon2id**, bcrypt, atau scrypt, dengan
  cost yang memadai (ikuti rekomendasi OWASP terkini). Bukan MD5/SHA-\*
  dan bukan enkripsi yang bisa dibalik.
- Pakai library hashing yang sudah ada di `package.json`. Bila belum ada,
  `node:crypto` menyediakan `scrypt` tanpa dependency baru (contoh di
  bawah); menambah library lain harus minta persetujuan.
- Setelah password diganti atau di-reset, sesi lama dicabut.
- Jangan pernah mencatat password atau hash-nya ke log.

```ts
import 'server-only';

import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

const KEY_LENGTH = 64;
const SCRYPT_OPTIONS = {
  N: 2 ** 17,
  r: 8,
  p: 1,
  maxmem: 256 * 1024 * 1024,
} as const;
/** Salt tetap untuk menyamakan waktu proses saat akun tidak ada; bukan rahasia. */
const DUMMY_SALT = Buffer.alloc(16);

/**
 * Menurunkan kunci dari password dengan scrypt.
 *
 * @param password - password mentah.
 * @param salt - salt acak.
 * @returns kunci turunan.
 */
const derive = (password: string, salt: Buffer): Promise<Buffer> =>
  new Promise<Buffer>((resolve, reject): void => {
    scrypt(password, salt, KEY_LENGTH, SCRYPT_OPTIONS, (err, key): void => {
      if (err) reject(err);
      else resolve(key);
    });
  });

/**
 * Membuat hash password untuk disimpan (`salt:hash`, hex).
 *
 * @param password - password mentah.
 * @returns string hash.
 */
export const hashPassword = async (password: string): Promise<string> => {
  const salt = randomBytes(16);
  const key = await derive(password, salt);

  return `${salt.toString('hex')}:${key.toString('hex')}`;
};

/**
 * Memverifikasi password terhadap hash tersimpan dengan perbandingan
 * waktu-konstan. Bila hash tidak ada, tetap menjalankan derivasi supaya
 * waktu proses tidak membocorkan keberadaan akun.
 *
 * @param password - password mentah.
 * @param stored - hash tersimpan, atau `undefined` bila akun tidak ada.
 * @returns `true` bila cocok.
 */
export const verifyPassword = async (
  password: string,
  stored: string | undefined,
): Promise<boolean> => {
  const [saltHex, hashHex] = stored?.split(':') ?? [];

  if (!saltHex || !hashHex) {
    await derive(password, DUMMY_SALT);

    return false;
  }

  const expected = Buffer.from(hashHex, 'hex');
  const actual = await derive(password, Buffer.from(saltHex, 'hex'));

  return expected.length === actual.length && timingSafeEqual(expected, actual);
};
```

### 6.4 Token Reset Password / OTP

- Acak secara kriptografis, **sekali pakai**, kedaluwarsa singkat.
- Simpan **hash**-nya (bersama `expires_at` dan `used_at`), bukan token
  mentah.
- Batasi percobaan salah (OTP khususnya), lalu kunci sementara.
- Bandingkan nilai rahasia dengan perbandingan waktu-konstan
  (`timingSafeEqual`).
- "Sekali pakai" ditegakkan di database dengan satu statement atomik,
  bukan cek-lalu-tandai di aplikasi.

```ts
import { createHash, randomBytes } from 'node:crypto';

/**
 * Membuat token reset password: token acak dikirim ke pengguna, yang
 * disimpan di database hanya HASH-nya.
 *
 * @returns `token` (kirim ke pengguna) dan `tokenHash` (simpan bersama
 * `expires_at` singkat dan `used_at`).
 */
export const generateResetToken = (): { token: string; tokenHash: string } => {
  const token = randomBytes(32).toString('hex');

  return { token, tokenHash: hashToken(token) };
};

/**
 * Menghitung hash token untuk dibandingkan dengan yang tersimpan.
 *
 * @param token - token mentah dari pengguna.
 * @returns hash SHA-256 (hex).
 */
export const hashToken = (token: string): string =>
  createHash('sha256').update(token).digest('hex');
```

```sql
-- Konsumsi token secara atomik: valid, belum kedaluwarsa, belum dipakai.
UPDATE reset_tokens
   SET used_at = now()
 WHERE token_hash = $1
   AND used_at IS NULL
   AND expires_at > now()
RETURNING user_id;
-- 0 baris = token salah/kedaluwarsa/sudah dipakai → pesan yang sama untuk semuanya.
```

### 6.5 Anti-Enumerasi

- Login gagal: satu pesan untuk semua penyebab ("Email atau password
  salah"), dengan alur kerja yang kurang lebih sama lamanya.
- Forgot password dan registrasi: respons yang sama baik email
  terdaftar maupun tidak ("Jika email terdaftar, tautan dikirim").
- Resource orang lain = resource tidak ada (`NOT_FOUND` yang sama).

### 6.6 Rate Limiter — `lib/rateLimit.ts`

- Wajib di login, register, OTP/verifikasi, forgot/reset password.
- Kunci per IP; untuk login/OTP tambah kunci per identifier
  (email/nomor).
- Counter di **store bersama** (database/Redis), bukan memori proses
  (`SOUL.md` poin 14 dan 15): serverless/multi-instance membuat counter
  memori berlipat per instance.
- `getClientIp` membaca header yang diisi proxy/load balancer; hanya
  dipercaya bila proyek memang di belakang proxy tepercaya yang
  menimpa header itu (cek penyedia hosting).
- Tabel `rate_limits` adalah perubahan skema (checkpoint: tanya
  pengguna) dan perlu pembersihan berkala (Bagian 8.4).

```ts
import 'server-only';

import { headers } from 'next/headers';

import { AppError } from '@/helpers/appError';
import { pool } from '@/lib/pg';

/**
 * Membaca IP klien dari header proxy.
 *
 * @returns IP pertama pada `x-forwarded-for`, atau `"unknown"`.
 */
export const getClientIp = async (): Promise<string> => {
  const list = await headers();
  const forwarded = list.get('x-forwarded-for');

  return forwarded?.split(',')[0]?.trim() || 'unknown';
};

/**
 * Membatasi laju per kunci dengan jendela tetap. Penambahan counter
 * atomik dalam SATU statement (aman terhadap request paralel).
 *
 * @param key - kunci pembatas (mis. `signin:ip:1.2.3.4`).
 * @param limit - jumlah maksimum percobaan per jendela.
 * @param windowSeconds - panjang jendela dalam detik.
 * @returns tidak ada. Melempar `AppError("RATE_LIMITED")` bila melewati batas.
 */
export const enforceRateLimit = async (
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<void> => {
  const windowStart = Math.floor(Date.now() / 1000 / windowSeconds) * windowSeconds;

  const result = await pool.query<{ count: number }>(
    `
      INSERT INTO rate_limits
        (
          key,
          window_start,
          count
        )
      VALUES ($1, to_timestamp($2), 1)
      ON CONFLICT (key, window_start)
      DO UPDATE SET count = rate_limits.count + 1
      RETURNING count
    `,
    [key, windowStart],
  );

  const count = result.rows[0]?.count ?? 0;

  if (count > limit) throw new AppError('RATE_LIMITED');
};
```

---

## 7. Caching, Revalidasi, dan Batas Server/Client

Semantik caching Next.js paling sering berubah antar versi. Semua yang di
bawah ditulis untuk Next.js 16; cek dokumentasi versi terpasang
sebelum bergantung padanya.

### 7.1 Default Dinamis, Cache Opt-in

- Di Next.js 16 render bersifat dinamis secara default; caching adalah
  opt-in lewat `"use cache"` (membutuhkan `cacheComponents` aktif di
  `next.config`). Cek konfigurasi proyek sebelum memakainya.
- **Data per-pengguna tidak boleh masuk cache yang dibagi antar
  pengguna.** `"use cache"` hanya untuk data yang sama bagi semua
  pengguna (katalog publik, konfigurasi). Fungsi ber-cache tidak boleh
  membaca `cookies()`/`headers()` di dalamnya; baca di luar dan kirim
  sebagai argumen hanya bila memang disengaja per-pengguna.
- Respons Route Handler per-pengguna: `Cache-Control: private, no-store`.

### 7.2 Invalidasi Setelah Mutasi

Setiap mutasi memanggil invalidasi yang **mencakup semua halaman/data
terdampak** (tidak berlebihan, tidak kurang).

| API                           | Dipanggil dari         | Perilaku                                                            | Dipakai untuk                          |
| ----------------------------- | ---------------------- | ------------------------------------------------------------------- | -------------------------------------- |
| `updateTag(tag)`              | Server Action saja     | Kedaluwarsa langsung; pembacaan berikutnya segar (read-your-writes) | Form, pengaturan milik pengguna        |
| `revalidateTag(tag, profile)` | Action / Route Handler | Stale-while-revalidate; argumen kedua (profil `cacheLife`) wajib    | Konten bersama yang boleh sedikit basi |
| `revalidatePath(path)`        | Action / Route Handler | Menyegarkan halaman/Router Cache untuk path itu                     | Halaman dinamis tanpa tag              |
| `refresh()`                   | Server Action saja     | Menyegarkan data yang tidak ter-cache                               | Hitungan/indikator di header           |

- Bentuk satu argumen `revalidateTag("x")` sudah deprecated di Next.js 16.
- Pada halaman dinamis tanpa `"use cache"`, `revalidatePath` tetap
  dipakai agar Router Cache di browser menyegarkan halaman terdampak.
- Beri nama tag konsisten (`story:<id>`, `stories:<userId>`).

### 7.3 `redirect()` dan `notFound()`

Keduanya bekerja dengan **melempar exception khusus**. Jangan taruh di
dalam `try/catch` yang menelannya.

- Pilihan terbaik: panggil di luar `try` (mis. di `page.tsx`).
- Bila harus di dalam `try`, `catch` memanggil
  `unstable_rethrow(err)` di **baris pertama**. `toActionResult` (4.2)
  sudah melakukannya, jadi `redirect()` di dalam `try` pada action yang
  memakai `toActionResult` aman.
- Urutan: panggil `revalidate*`/`updateTag` **sebelum** `redirect()`,
  karena kode setelah `redirect()` tidak dijalankan.
- Nama dan perilaku `unstable_rethrow` dicek ke dokumentasi versi
  terpasang (API ini masih berawalan `unstable_`).

### 7.4 Batas Server → Client

- Modul yang hanya boleh jalan di server (`lib/pg.ts`, `lib/session.ts`,
  `config/env.ts`) diberi `import "server-only"` agar build gagal bila
  terimpor ke komponen client.
- Props Server → Client Component hanya field yang dipakai UI (lihat
  `items` di 4.7); jangan mengirim baris mentah yang memuat kolom
  internal. Waktu dikirim sebagai ISO string UTC.
- Variabel `NEXT_PUBLIC_*` ter-inline ke bundle client: tidak pernah
  berisi secret.
- Fetch data di Server Component, bukan `useEffect` di client, kecuali
  memang interaksi sisi browser (polling, kamera, canvas).

### 7.5 API Async

`params`, `searchParams`, `cookies()`, dan `headers()` bersifat async di
Next.js 16: selalu `await` (lihat `StoriesPageProps` di 4.7 dan
`StoryRouteContext` di 4.8).

---

## 8. Route Handler, Webhook, Upload, Job

### 8.1 Aturan Route Handler

- Dipakai hanya bila Server Action tidak cocok: webhook masuk, konsumen
  eksternal (mis. aplikasi mobile), unduhan/stream. Bila logika yang
  sama juga ada di Server Action, keduanya memanggil **satu fungsi
  bersama** (di `helpers/` bila murni, di `lib/` bila menyentuh
  database), guard dan validasinya setara.
- Guard (`requireUser`) di awal `try`; error lewat `jsonError`.
- Handler mutasi yang memakai **cookie sesi** tidak otomatis terlindungi
  dari CSRF: wajib cek Origin atau pastikan `sameSite` memadai. Server
  Action memiliki pemeriksaan Origin bawaan, Route Handler tidak.

```ts
// helpers/origin.ts
import { AppError } from '@/helpers/appError';

/**
 * Menolak request lintas-origin untuk handler mutasi berbasis cookie.
 * Di belakang reverse proxy, bandingkan dengan `x-forwarded-host` sesuai
 * konfigurasi hosting.
 *
 * @param request - request masuk.
 * @returns tidak ada. Melempar `AppError("FORBIDDEN")` bila Origin tidak cocok.
 */
export const assertSameOrigin = (request: Request): void => {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');

  if (!origin || !host || new URL(origin).host !== host) throw new AppError('FORBIDDEN');
};
```

- CORS hanya dibuka bila ada konsumen lintas-origin yang sah, dengan
  daftar origin eksplisit (bukan `*` pada endpoint berkredensial).

### 8.2 Webhook Masuk (pembayaran dan sejenisnya)

Aturan: signature diverifikasi atas **raw body**; ada proteksi replay
(timestamp dengan toleransi, sesuai dokumentasi penyedia); event
diproses **idempoten**; respons sukses dikirim setelah event tercatat;
endpoint tidak memakai autentikasi pengguna biasa (dan dikecualikan dari
`proxy.ts`, lihat `matcher` di 6.1).

```ts
// lib/paymentWebhook.ts
import 'server-only';

import { createHmac, timingSafeEqual } from 'node:crypto';

import { AppError } from '@/helpers/appError';
import { withTransaction } from '@/lib/pg';

/**
 * Memverifikasi signature HMAC-SHA256 atas RAW body dengan perbandingan
 * waktu-konstan. Ikuti dokumentasi penyedia untuk nama header, format
 * signature, dan tolerance timestamp (proteksi replay).
 *
 * @param rawBody - body mentah (teks), BUKAN hasil `JSON.parse`.
 * @param signature - nilai header signature dari penyedia.
 * @param secret - secret webhook (dari `config/env.ts`).
 * @returns `true` bila signature cocok.
 */
export const verifyHmacSignature = (
  rawBody: string,
  signature: string | null,
  secret: string,
): boolean => {
  if (!signature) return false;

  const expected = Buffer.from(createHmac('sha256', secret).update(rawBody).digest('hex'));
  const received = Buffer.from(signature);

  return expected.length === received.length && timingSafeEqual(expected, received);
};

/**
 * Memproses webhook pembayaran: verifikasi signature, lalu catat event
 * secara idempoten (event ID yang sama tidak diproses dua kali).
 *
 * @param rawBody - body mentah dari `request.text()`.
 * @param signature - header signature dari penyedia.
 * @param secret - secret webhook.
 * @returns tidak ada. Melempar `UNAUTHENTICATED` bila signature salah,
 * `VALIDATION` bila payload rusak.
 */
export const processWebhook = async (
  rawBody: string,
  signature: string | null,
  secret: string,
): Promise<void> => {
  if (!verifyHmacSignature(rawBody, signature, secret)) throw new AppError('UNAUTHENTICATED');

  let parsed: unknown;

  try {
    parsed = JSON.parse(rawBody);
  } catch {
    throw new AppError('VALIDATION');
  }

  const eventId =
    typeof parsed === 'object' && parsed !== null
      ? (parsed as Record<string, unknown>)['id']
      : undefined;

  if (typeof eventId !== 'string') throw new AppError('VALIDATION');

  await withTransaction(async (client): Promise<void> => {
    // UNIQUE(event_id) + ON CONFLICT DO NOTHING = idempotensi di level database.
    const recorded = await client.query(
      `
        INSERT INTO webhook_events
          (event_id)
        VALUES ($1)
        ON CONFLICT (event_id) DO NOTHING
      `,
      [eventId],
    );

    // Sudah pernah diproses: kembali tanpa efek.
    if (recorded.rowCount === 0) return;

    // ... terapkan efek bisnis di sini, dalam transaksi yang sama ...
  });
};
```

```ts
// app/api/webhooks/payment/route.ts
import { env } from '@/config/env';
import { jsonError } from '@/helpers/apiResponse';
import { processWebhook } from '@/lib/paymentWebhook';

/**
 * Menerima webhook pembayaran.
 *
 * @param request - request dari penyedia pembayaran.
 * @returns 204 bila diterima; 401/400/500 sesuai Bagian 2.
 */
export const POST = async (request: Request): Promise<Response> => {
  try {
    // Teks mentah dibaca SEBELUM di-parse; signature dihitung atas teks ini.
    const rawBody = await request.text();

    await processWebhook(rawBody, request.headers.get('x-signature'), env.paymentWebhookSecret);

    return new Response(null, { status: 204 });
  } catch (err: unknown) {
    return jsonError(err);
  }
};
```

Nama header, format signature, dan aturan timestamp mengikuti
dokumentasi penyedia (banyak penyedia menyediakan SDK verifikasi; pakai
bila sudah ada di proyek).

### 8.3 Upload

- Batas ukuran di server (konfigurasi body Server Action/handler dan
  pemeriksaan `file.size`); jangan bergantung pada batas di client.
- Jangan percaya `file.type` atau ekstensi; periksa isi (magic bytes).
- Nama berkas dari pengguna disanitasi atau diganti nama acak; simpan di
  penyimpanan eksternal (mis. `lib/cloudinary.ts`), bukan di direktori
  yang disajikan langsung.
- Batasi jenis dan jumlah berkas per request. Guard dan scoping sama
  seperti action lain.

### 8.4 Job / Cron

- Di serverless tidak ada proses yang terus hidup: jadwal dipicu
  penjadwal platform yang memanggil Route Handler. Handler memverifikasi
  secret bersama (header `Authorization`, dibandingkan dengan
  `timingSafeEqual`), bukan sesi pengguna.
- Job bersifat **idempoten**: aman dijalankan ulang atau dua kali.
- Multi-instance: kunci di database (mis. advisory lock atau
  `SELECT ... FOR UPDATE SKIP LOCKED`) supaya satu job tidak jalan
  ganda; jangan mengandalkan variabel di memori.
- Gagal → dicatat ke log tanpa data sensitif dan tidak menjatuhkan
  proses. Contoh tugas wajib terjadwal: membersihkan `rate_limits` dan
  token reset kedaluwarsa.

### 8.5 WebSocket (hanya bila ada custom server)

App Router default/serverless tidak menyediakan WebSocket. Bila proyek
memakai custom server:

- Identitas pengirim dari **sesi koneksi**, bukan payload event; tiap
  event diperlakukan seperti endpoint publik (`SOUL.md` poin 13).
- Event yang menyentuh resource melewati otorisasi dan scoping yang
  sama dengan action.
- Payload event divalidasi seperti argumen action; batasi ukuran pesan
  dan laju event per koneksi.
- State koneksi di memori hanya untuk koneksi itu; data yang harus
  bertahan hidup di database. Multi-instance butuh pub/sub bersama.

---

## 9. Konfigurasi, Log, dan Test

### 9.1 Konfigurasi

- Semua nilai env dibaca lewat `config/env.ts`, tidak tersebar sebagai
  `process.env.X` di seluruh kode. Env wajib diperiksa saat startup
  (gagal cepat).
- Objek konfigurasi diekspor dengan nama **lowercase** (`env`), selaras
  dengan aturan penamaan `lib/`/`config/` di `STRUCTURE.md`
  (camelCase, bukan SCREAMING_CASE — SCREAMING_CASE dipakai khusus
  untuk katalog/map konstan seperti `MESSAGES`). Field-nya juga
  camelCase (`env.databaseUrl`, bukan `env.DATABASE_URL`).
- `env` menyediakan **boolean turunan** (`isProduction`,
  `isDevelopment`, `isTest`) dihitung **sekali** di `config/env.ts`,
  supaya perbandingan `process.env.NODE_ENV !== "production"` tidak
  ditulis ulang di tiap berkas yang butuh cek environment (`lib/pg.ts`,
  `proxy.ts`, cookie sesi di 6.2, dst). Field mentah (`env.nodeEnv`)
  tetap tersedia untuk kasus yang butuh nilai aslinya.
- Jangan menulis nilai env asli ke kode, komentar, atau log
  (`AGENT.md` Bagian 6).

```ts
// config/env.ts
import 'server-only';

/**
 * Membaca env wajib; gagal cepat bila kosong.
 *
 * @param name - nama variabel.
 * @returns nilai variabel.
 */
const required = (name: string): string => {
  const value = process.env[name];

  if (!value) throw new Error(`Environment variable ${name} wajib diisi.`);

  return value;
};

const nodeEnv = process.env['NODE_ENV'] ?? 'development';

export const env = {
  // Field mentah — dipakai bila nilai aslinya memang dibutuhkan.
  nodeEnv,
  databaseUrl: required('DATABASE_URL'),
  jwtSecret: required('JWT_SECRET'),
  paymentWebhookSecret: required('PAYMENT_WEBHOOK_SECRET'),

  // Boolean turunan — dipanggil di tempat lain, bukan dibandingkan
  // ulang (`env.isProduction`, bukan `env.nodeEnv === "production"`).
  isProduction: nodeEnv === 'production',
  isDevelopment: nodeEnv === 'development',
  isTest: nodeEnv === 'test',
} as const;

export const SESSION_COOKIE = 'session';
```

### 9.2 Logging

- Pakai logger proyek (`helpers/logger.ts`). Dilarang `console.log`
  debugging.
- Jangan mencatat password, token, header `Authorization`, body penuh
  action autentikasi, atau data pribadi.
- Log menyimpan detail internal; pengguna hanya menerima pesan katalog.

### 9.3 Pencatatan Mutasi (Audit Log)

- Setiap mutasi penting (katalog, promo, poin, stamp, booking, pesanan,
  pengaturan, akun) **wajib** dicatat lewat helper audit di
  `services/audit.ts` (`logAudit`), dipanggil di Server Action setelah
  perubahan berhasil.
- Isi catatan: kode aksi baku, detail perubahan, dan aktor (akun yang
  melakukan perubahan).
- **Keterangan harus kalimat manusia**, bukan kode atau istilah teknis.
  Contoh benar: "Meja A4 → Tersedia", "Booking Budi Santoso (23 Okt 2026,
  19:00) → Dikonfirmasi". Contoh salah: "table_status.updated",
  "booking.status=confirmed".
- Rakit keterangan lewat builder per aksi di `helpers/auditDetail.ts`;
  jangan menyusun string keterangan manual di tiap Server Action. Builder
  itu memakai label baku dari `helpers/catalogStatus.ts` supaya istilah
  yang dilihat admin sama dengan istilah di panel admin.
- Baris lama yang masih memakai format teknis dibersihkan saat tampil lewat
  `humanizeAuditDetail` di helper yang sama.
- Jangan mencatat password, token, atau data pribadi di keterangan.

### 9.4 Test

- Letakkan di samping kode yang diuji (`*.test.ts`), pakai framework
  yang sudah ada di `package.json` (`AGENT.md` 4.5).
- Prioritas: logika murni tanpa database. Contoh yang layak diuji:
  - validator: tipe salah, terlalu panjang, array pada `searchParams`,
    field ekstra diabaikan, `fieldErrors` per field;
  - `verifyHmacSignature`: signature benar, salah, panjang berbeda,
    header kosong;
  - `toActionResult`: `AppError` menjadi kode yang sama, error biasa
    menjadi `INTERNAL`, error `redirect()` dilempar ulang;
  - kalkulasi dan helper murni;
  - `utils/datetime.ts`: `formatLocal` menghasilkan string sesuai zona
    waktu yang diberikan (uji dengan `timeZone` eksplisit agar
    deterministik), `toIsoUtc` menghasilkan ISO string berakhiran `Z`.
- Test harus menguji perilaku nyata, bukan sekadar "fungsi tidak error".

---

## 10. Jangan → Gunakan (Ringkas)

| Jangan                                                      | Gunakan                                                          |
| ----------------------------------------------------------- | ---------------------------------------------------------------- |
| Nilai input di-concat ke string SQL                         | Placeholder + allowlist untuk nama kolom                         |
| Server Action tanpa guard di pernyataan pertama             | `await requireUser()` / `requireRole()` paling awal              |
| Percaya tipe TypeScript argumen action                      | Argumen `unknown` + validator runtime                            |
| `owner_id`/`role`/harga dari argumen atau `FormData`        | `requireUser()` dan nilai dari database                          |
| Meneruskan `FormData`/objek mentah ke SQL                   | Validator domain yang mengambil field satu per satu              |
| INSERT/UPDATE/DELETE di `_queries/`                         | Mutasi di `_actions/` (atau helper transaksi)                    |
| Komponen client mengimpor `pg`/`session`                    | Data lewat props dari Server Component, aksi lewat Server Action |
| Teks UI ditulis langsung di action                          | Kode katalog di `helpers/messages.ts`                            |
| `try/catch` yang membentuk error sendiri                    | `catch (err: unknown) { return toActionResult(err); }`           |
| `redirect()`/`notFound()` di `try` tanpa `unstable_rethrow` | Di luar `try`, atau lewat `toActionResult`                       |
| Cek saldo/stok lalu tulis terpisah                          | Satu `UPDATE ... WHERE kondisi` atau transaksi                   |
| `SELECT *`                                                  | Daftar kolom eksplisit                                           |
| `FORBIDDEN` untuk resource orang lain                       | `NOT_FOUND` yang sama dengan resource tidak ada                  |
| `jwtVerify`/`jwt.verify` tanpa mengunci algoritma           | Opsi `algorithms: ["HS256"]` (atau yang dipakai proyek)          |
| Bandingkan signature/token dengan `===`                     | `timingSafeEqual`                                                |
| Token reset disimpan mentah                                 | Simpan hash, `expires_at`, `used_at`; konsumsi atomik            |
| Webhook dipercaya tanpa signature, atau diproses ulang      | Verifikasi atas raw body + idempotensi                           |
| Counter rate limit di memori proses                         | Store bersama (database/Redis)                                   |
| Data per-pengguna di `"use cache"` bersama                  | Tanpa cache, atau cache dengan kunci per pengguna yang disengaja |
| `revalidateTag("x")` satu argumen                           | `revalidateTag("x", profile)` atau `updateTag("x")` di action    |
| `middleware.ts` (Next.js 16)                                | `proxy.ts`                                                       |
| Mengirim baris mentah (dengan kolom internal) ke client     | Peta ke objek dengan field yang diperlukan saja                  |
| Secret di `NEXT_PUBLIC_*`                                   | Env server via `config/env.ts` (`env.<field>`)                   |
| `ENV` SCREAMING_CASE / `process.env.X !== "production"`     | `env` lowercase dengan boolean turunan (`env.isProduction`)      |
| Daftar tanpa batas                                          | `limit` default + maksimum                                       |
| `any`, `console.log`, komentar bahasa campuran              | `unknown` + penyempitan tipe, logger, bahasa utama proyek        |
| Impor relatif `./` atau `../`                               | Impor absolut `@/...` dari `src/` (jalur penuh di `src/app/`)    |
| Konfigurasi/instance library di `helpers/`                  | `lib/<nama>.ts` (mis. `lib/axios.ts`, `lib/pg.ts`)               |
| Fungsi murni generik di `lib/`                              | `utils/<nama>.ts` (mis. `utils/datetime.ts`)                     |
| Logika domain yang butuh database di `lib/`                 | `services/<nama>.ts` (mis. `services/promos.ts`)                 |
| Menyimpan waktu lokal / offset hardcode (`+07:00`)          | Simpan UTC (`timestamptz`), konversi di client                   |
| `timestamp` tanpa zona waktu di kolom waktu                 | `timestamptz` (PostgreSQL)                                       |
| `fill="#..."`/`stroke="#..."` hardcode di SVG ikon          | `currentColor` + warna lewat `className`                         |

---

## 11. Self-Check Sebelum Melapor

Periksa diff sendiri terhadap daftar ini. Item yang tidak berlaku ditulis
"N/A", bukan dilewati.

- [ ] Alur hulu → hilir benar; `page.tsx` tidak bermutasi; `_queries/`
      hanya baca; komponen client tidak mengimpor modul server.
- [ ] Semua impor absolut dari `src/` (`@/...`); tidak ada `./` atau
      `../` di mana pun; berkas di `src/app/` memakai jalur penuh
      termasuk route group.
- [ ] Berkas baru ditaruh di folder yang benar: `lib/` hanya
      konfigurasi/instance library; `utils/` fungsi murni generik;
      `helpers/` fungsi murni yang mengenal domain; `services/` logika
      domain yang butuh akses database
      (`STRUCTURE.md` bagian "Batas folder `lib/`, `utils/`,
      `helpers/`, dan `services/`").
- [ ] Tiap Server Action: `"use server"` di baris pertama berkas, satu
      fungsi per berkas, **default export**, guard
      (`requireUser`/`requireRole`) di **pernyataan pertama**.
- [ ] Argumen action bertipe `unknown` dan divalidasi; field `FormData`
      diambil satu per satu; tidak ada objek mentah masuk ke SQL.
- [ ] Identitas dan pemilik dari sesi; tidak ada nilai penentu (harga,
      peran, pemilik) dari argumen.
- [ ] Semua nilai dari luar masuk query lewat placeholder; nama kolom
      dinamis hanya dari allowlist; kolom `SELECT` spesifik.
- [ ] Query atas data pengguna ter-scope (`user_id`/`business_id`).
- [ ] Operasi cek-lalu-tulis sudah atomik; transaksi memakai `client`;
      efek non-DB dilakukan setelah `COMMIT`.
- [ ] Aksi uang/efek eksternal punya idempotensi.
- [ ] Hasil lewat `ActionResult` dan katalog pesan; `catch` hanya
      `toActionResult`; tidak ada teks UI hardcode atau detail internal
      ke pengguna.
- [ ] Mutasi penting dicatat lewat `logAudit`; keterangan berupa kalimat
      manusia dari builder di `helpers/auditDetail.ts`, bukan kode aksi
      teknis.
- [ ] Resource orang lain dan tidak ada → `NOT_FOUND` sama; tidak ada
      enumerasi lewat pesan atau status.
- [ ] `redirect()`/`notFound()` tidak tertelan `try/catch`; invalidasi
      (`updateTag`/`revalidateTag`/`revalidatePath`) mencakup halaman
      terdampak dan dipanggil sebelum `redirect()`.
- [ ] Props Server → Client minimal; modul server memakai
      `import "server-only"`; tidak ada secret di `NEXT_PUBLIC_*`.
- [ ] Waktu di database UTC (`timestamptz`), server mengembalikan ISO
      string UTC, konversi ke zona perangkat di client lewat
      `utils/datetime.ts`; tidak ada offset hardcode (`+07:00`). Kolom
      `DATE` dikirim sebagai teks `YYYY-MM-DD`, bukan objek `Date` UTC.
- [ ] Data per-pengguna tidak masuk cache bersama.
- [ ] Endpoint sensitif punya rate limiter berstore bersama; JWT
      mengunci algoritma; password di-hash adaptif; token reset
      ter-hash dan sekali pakai.
- [ ] Route Handler: bentuk `{ title, message, data? }`, status sesuai
      Bagian 2, `Cache-Control` privat untuk data pengguna, cek Origin
      pada mutasi berbasis cookie; webhook memverifikasi signature atas
      raw body.
- [ ] Env dibaca lewat `env` (`config/env.ts`), bukan `process.env.X`
      tersebar; cek environment pakai boolean turunan
      (`env.isProduction`), bukan perbandingan string berulang.
- [ ] Daftar punya `limit` maksimum dan urutan dari allowlist.
- [ ] Tidak ada `any`, `console.log`, secret, atau data sensitif di log.
- [ ] Setiap fungsi punya tipe return eksplisit dan JSDoc sesuai
      `AGENT.md`.
- [ ] SQL raw baru sudah divalidasi ke DB scratch, atau dicatat "belum
      divalidasi".
- [ ] `tsc --noEmit`, lint, dan test relevan lolos.
- [ ] Bila menyentuh UI: checklist `UI.md` Bagian 15 juga dijalankan.
- [ ] Penyimpangan pola lama yang ditemukan (bukan bagian tugas)
      **dilaporkan**, tidak diubah diam-diam (`AGENT.md` Bagian 8).
