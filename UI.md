# UI.md — Cara Menulis Komponen React & Tailwind (Next.js App Router)

Dokumen ini adalah panduan bagaimana menulis komponen React, styling
Tailwind, dan mengelola state UI di Next.js App Router + TypeScript yang
konsisten dengan `SOUL.md`, `AGENT.md`, `STRUCTURE.md`, `SKILL.md`,
`DESIGN.md`, dan `PROJECT.md`. Gunakan setiap kali menambah atau mengubah
komponen, halaman, layout, form, toast/modal, atau styling.

Peran dokumen lain:

| Dokumen          | Menjawab                                                     |
| ---------------- | ------------------------------------------------------------ |
| `SOUL.md`        | Mengapa: prinsip arsitektur                                  |
| `AGENT.md`       | Apa yang wajib/dilarang, dan kapan berhenti bertanya         |
| `STRUCTURE.md`   | Di mana berkas ditaruh dan bagaimana dinamai                 |
| `SKILL.md`       | Bagaimana menulis data dan aksi (query, action, auth, API)   |
| `UI.md` (ini)    | Bagaimana menulis komponen React dan Tailwind                |
| `DESIGN.md`      | Prinsip desain generik (anti-slop, tipografi, warna, dsb.)   |
| `PROJECT.md`     | Cermin tertulis nilai desain proyek (lihat aturan di bawah)  |
| `CODE_REVIEW.md` | Bagaimana kode diaudit (dipakai terpisah, bukan saat koding) |

Jika dokumen ini bertentangan dengan `SOUL.md`, `AGENT.md`,
`STRUCTURE.md`, atau `DESIGN.md`, dokumen-dokumen itu yang menang.
Laporkan pertentangannya ke pengguna (lihat `AGENT.md` Bagian 8).

**Sumber nilai tema (warna, tipografi, radius, shadow) berurutan:**

1. **Desain Figma proyek** — dibaca agen lewat MCP `aiconnect-figma`
   (`https://github.com/angslhn/aiconnect-figma`). Ini **sumber
   kebenaran** bila proyek punya desain Figma.
2. **`PROJECT.md`** — **cermin tertulis** dari nilai Figma. Setelah
   membaca Figma, agen **wajib menuliskan** nilai yang dibutuhkan
   (hex, nama font, radius, pemetaan badge, dsb.) ke `PROJECT.md`
   supaya ada jejak tertulis dan tidak perlu membaca ulang Figma di
   setiap sesi. Jika `PROJECT.md` sudah ada tetapi **isinya tidak
   relevan** dengan desain Figma yang sedang dikerjakan, isinya
   **gugur** dan diganti hasil baca Figma.
3. Jika proyek **tidak punya** desain Figma, `PROJECT.md` dipakai apa
   adanya sebagai sumber nilai.
4. Jika **keduanya** tidak tersedia atau tidak lengkap: **berhenti dan
   tanya pengguna**. Jangan menebak nilai.

`UI.md` tidak pernah mengarang nilai aktual. Yang ditulis di sini hanya
struktur `@theme` dan aturan pemakaian.

`FIGMA.md` (bila ada di proyek) adalah panduan **membuat** desain di
Figma, bukan panduan menulis kode; dokumen itu tidak dirujuk di sini.

**Impor.** Semua impor absolut dari `src/` dan dimulai `@/`; tidak ada
`./` atau `../` di mana pun (`STRUCTURE.md` bagian "Pola Export dan
Impor"). Berkas di dalam `src/app/` memakai jalur penuh termasuk route
group (`@/app/(user)/stories/_actions/deleteStory`).

---

## 0. Cara Memakai Dokumen Ini

1. **Selalu baca** Bagian 1, 2, 3, dan 15. Bagian lain dibaca sesuai tugas:

   | Tugas                                                | Bagian   |
   | ---------------------------------------------------- | -------- |
   | Halaman/komponen baru                                | 1–4, 15  |
   | Form, Server Action dari client, pending state       | 5        |
   | Toast, modal, feedback                               | 6        |
   | State global (Zustand)                               | 7        |
   | Optimasi hook (useMemo/useCallback/useRef/useEffect) | 8        |
   | Tema Tailwind (`@theme`), tipografi, warna           | 9, 10    |
   | Aksesibilitas, tag semantik, ikon                    | 11, 11.A |
   | Waktu dan zona waktu di UI                           | 11.B     |
   | Tombol, tautan, dan efek hover                       | 11.C     |
   | Normalisasi gaya bawaan browser                      | 11.D     |
   | Perataan isi dan header tabel                        | 11.E     |
   | Gambar & font                                        | 12       |
   | Error boundary, loading skeleton, not-found          | 13       |
   | Responsif (mobile/tablet/desktop)                    | 14       |

2. **Tiru repo dulu.** Sebelum menulis, cari satu atau dua komponen
   serupa yang sudah ada dan ikuti polanya persis. Template di bawah
   adalah _fallback_ bila belum ada contoh.
3. **Cocokkan asumsi template** dengan kode aktual sebelum memakainya:
   - Versi Next.js dan React di lockfile. Template ditulis untuk
     **Next.js 16 / React 19**.
   - `@theme` Tailwind v4 di `src/styles/global.css`. Nilai token
     diambil dari Figma (via MCP `aiconnect-figma`) atau `PROJECT.md`
     (fallback) sesuai urutan di bagian atas dokumen ini.
   - `Button`, `Input`, dan primitif lain di `components/ui/` — cek
     prop aktual sebelum dipakai.
   - `useModalStore` / `useToastStore` dan hook `useModal` / `useToast`
     — cek nama field aktual (`openModal`, `closeModal`, `pushToast`,
     `dismissToast`).
   - `cn()` dari `@/helpers/utils`.
   - `formatLocal`/`toIsoUtc` dari `@/utils/datetime` (Bagian 11.B).
   - Ikon dari `lucide-react` atau SVG proyek di
     `components/element/` (Bagian 11.A).
4. Template bukan izin melewati checkpoint `AGENT.md` Bagian 10:
   perubahan skema database, dependency baru, dan hal yang menyentuh
   keamanan **ditanyakan dulu** ke pengguna.

---

## 1. Alur Komponen (Hulu → Hilir)

Komponen disusun dari hulu ke hilir; tiap lapisan punya satu tanggung
jawab dan satu jenis komponen yang cocok untuknya.

```
page.tsx (Server Component)
   │  guard sesi (getSession + redirect), validasi searchParams,
   │  panggil _queries/, siapkan props minimal, render parent
   ▼
parent (Server Component atau Client)
   │  merangkai child, meneruskan props, menyediakan layout lokal
   ▼
child (Client Component, hanya jika butuh interaktivitas)
   │  state lokal, event handler, memanggil Server Action
   ▼
leaf (ui/ atau element/ yang benar-benar interaktif)
```

Aturan:

- **`page.tsx`** adalah Server Component: guard sesi, validasi
  `searchParams` (via `validators/`), panggil `_queries/`, lalu render
  parent. Tidak ada mutasi data di sini, tidak ada `useEffect`/state
  client.
- **Parent** boleh Server Component (merangkai child server) atau
  Client (bila parent sendiri butuh state). Usahakan tetap Server
  Component selama bisa.
- **Child** adalah Client Component: `"use client"` di **baris
  pertama berkas**. Hanya ditempatkan di daun pohon yang benar-benar
  butuh interaktivitas (event handler, state, ref DOM, `useEffect`
  browser).
- **Leaf** adalah primitif di `components/ui/` atau gabungan kecil di
  `components/element/`. Boleh Client Component bila memang
  interaktif; `Button` yang tidak butuh state tetap Server Component.
- **Komunikasi antar komponen hanya lewat props** (Bagian 3). Tidak
  ada impor silang antar komponen untuk membaca state satu sama lain.
- State yang harus dibagi lintas pohon yang jauh → Zustand (Bagian 7),
  bukan prop drilling berlapis.

Pemecahan berkas mengikuti `STRUCTURE.md`:

| Komponen                                   | Lokasi                                                     |
| ------------------------------------------ | ---------------------------------------------------------- |
| Primitif tanpa konteks bisnis              | `components/ui/` (`Button`, `Input`, `Modal`, `Toast`)     |
| Kerangka halaman                           | `components/layout/` (`Sidebar`, `Header`)                 |
| Gabungan kecil dari `ui` tanpa data domain | `components/element/` (`SearchBar`, `Pagination`, `Icons`) |
| Lintas fitur dan mengenal domain           | `components/shared/` (`ProductCard`, `UserAvatar`)         |
| Hanya satu fitur                           | `app/(role)/_components/`                                  |

---

## 2. Batas Server vs Client

- Default **Server Component**. Client Component adalah biaya bundle
  yang dibayar pengguna.
- `"use client"` di **baris pertama berkas** (bukan di tengah, bukan
  di dalam fungsi).
- `"use client"` hanya di **daun pohon** yang benar-benar interaktif.
  Jangan memasang `"use client"` di layout atau halaman yang tidak
  butuh state browser.
- Modul yang hanya boleh jalan di server (`lib/pg.ts`, `lib/session.ts`,
  `config/env.ts`, `validators/` yang akses DB) diberi
  `import "server-only"` (`SKILL.md` 7.4).
- Jangan impor modul server ke komponen client. Jangan panggil
  `_queries/` atau `pool` dari komponen client (`STRUCTURE.md` Aturan
  Umum 6).
- Props Server → Client hanya field yang dipakai UI (Bagian 3).
  Jangan kirim baris DB mentah yang memuat kolom internal. Waktu
  dikirim sebagai **ISO string UTC** (Bagian 11.B).

---

## 3. Kontrak Props

- **camelCase** untuk semua nama props: `isLoading`, `onSubmit`,
  `initialValues`, `maxLength`. `snake_case` hanya dipakai bila nilai
  props memang berasal langsung dari kolom database (mis. `created_at`
  pada tipe `StoryItem` yang sudah dibentuk di `page.tsx` per
  `SKILL.md` 4.7) — dan ini pengecualian, bukan aturan.
- Tipe props eksplisit dan bernama, diletakkan sebelum komponen:

  ```tsx
  type ProductCardProps = {
    id: string;
    name: string;
    price: number;
    isOutOfStock: boolean;
  };

  const ProductCard = ({ id, name, price, isOutOfStock }: ProductCardProps): React.JSX.Element => {
    /* ... */
  };

  export default ProductCard;
  ```

- Union literal untuk nilai tertutup: `variant: "primary" | "danger"`.
- Hindari `any`. Nilai dari luar yang belum diketahui bertipe
  `unknown` lalu dipersempit.
- Props yang menentukan harga, biaya, pemilik, atau peran **tidak**
  pernah berasal dari client. Nilai tersebut diambil di server dari
  sesi dan database (`SKILL.md` 4.6). Props hanya untuk yang memang
  ditampilkan atau diubah di UI.
- Callback yang dikirim ke child wajib stabil (Bagian 8,
  `useCallback`) bila child memoized atau berpotensi memicu render
  berulang.
- Satu komponen satu tujuan. Jika props mulai lebih dari ~8 dan saling
  terkait, pecah komponen atau kelompokkan props ke objek bernama.

---

## 4. Struktur Folder Komponen

Ikuti `STRUCTURE.md`; jangan taruh komponen di lokasi yang tidak
sesuai. Ringkas:

- `components/ui/`: primitif tanpa konteks bisnis, bisa dipakai
  lintas fitur. Tidak boleh mengimpor `_queries/`, `_actions/`, atau
  modul domain.
- `components/layout/`: kerangka halaman (sidebar, header, kontainer).
  Boleh memakai `ui/`, tidak boleh memuat logika bisnis.
- `components/element/`: gabungan kecil beberapa `ui` yang punya
  perilaku, tanpa data domain (termasuk ikon SVG, Bagian 11.A).
- `components/shared/`: mengenal domain dan dipakai lebih dari satu
  fitur.
- `_components/`: khusus fitur, di dalam route group
  (`app/(role)/_components/`). Satu fitur boleh punya subfolder
  sendiri bila mulai ramai.

---

## 5. Form, Server Action, dan Pending State

- Form di client memakai `useActionState` untuk Server Action bentuk
  `(prevState, formData)`, atau `useTransition` untuk pemanggilan
  action langsung (mis. tombol hapus).
- `"use server"` di baris pertama berkas action; satu fungsi per
  berkas; guard sesi di pernyataan pertama (`SKILL.md` Bagian 3 & 4.6).
- Status sukses/gagal dibaca dari `result.status` (`"success"` /
  `"error"`), bukan dari teks pesan (`SKILL.md` 4.7). Pesan per-field
  ada di `result.fieldErrors`.
- **Tombol submit terkunci saat `pending`** (dari
  `useActionState`/`useTransition`), dan semua field juga terkunci
  bila aksi destruktif. Ini lapisan UI untuk mencegah double submit;
  idempotensi sebenarnya ada di database (`SKILL.md` 5.5).
- Galat form ditampilkan **setelah blur**, bukan dari ketikan pertama
  (`DESIGN.md` §7). Begitu diperbaiki, pesan hilang seketika.
- Struktur minimal form:

  ```tsx
  'use client';

  import { useActionState } from 'react';

  import createProductAction from '@/app/(role)/products/_actions/createProduct';
  import useActionToast from '@/hooks/useActionToast';

  import type { ActionResult } from '@/@types/globals';
  import type { ProductData } from '@/@types/product';

  type ProductFormProps = {
    onCreated?: () => void;
  };

  const ProductForm = ({ onCreated }: ProductFormProps): React.JSX.Element => {
    const [state, formAction, pending] = useActionState<ActionResult<ProductData> | null, FormData>(
      createProductAction,
      null,
    );

    // Satu tempat pemanggilan: hook ini sudah men-toast setiap hasil
    // baru; memanggilnya di dua tempat akan menghasilkan toast ganda.
    useActionToast(state);

    return (
      <form action={formAction}>
        {/* field: name, price, dst. — label, id, aria-describedby untuk pesan */}
        {state?.status === 'error' && state.fieldErrors?.['name'] ? (
          <p className="text-danger text-sm font-medium">{state.fieldErrors['name']}</p>
        ) : null}
        <button type="submit" disabled={pending} aria-busy={pending}>
          {pending ? 'Menyimpan…' : 'Simpan'}
        </button>
      </form>
    );
  };

  export default ProductForm;
  ```

- **`useActionToast` dipanggil tepat satu kali per form**, di komponen
  yang memegang `useActionState` (biasanya form itu sendiri), bukan
  di parent atau child. Hook itu men-toast setiap kali `result`
  berubah; memanggilnya lebih dari sekali menghasilkan toast ganda.
- Hasil sukses/gagal aksi ditampilkan lewat toast (Bagian 6).
  Konfirmasi destruktif lewat modal (Bagian 6). **Jangan** memakai
  `alert()` / `confirm()`.
- Server Action tidak boleh dipanggil dari Server Component untuk
  mutasi data saat render. Mutasi hanya dari event handler di client
  atau dari form submission.
- **Kontrol form bawaan browser** tidak dipakai apa adanya;
  semuanya dinormalisasi (Bagian 11.D). `<select>` selalu lewat
  komponen `components/ui/Select.tsx`; `<input type="date">` dipakai
  di form booking dengan ikon kalender proyek; `<input type="number">`
  memakai spinner yang disembunyikan; `<input type="time">` dan
  `<input type="file">` tidak dipakai di proyek ini.

---

## 6. Toast dan Modal

Pola feedback mengikuti `SOUL.md` poin 12 dan `DESIGN.md` §8:

- **Toast** untuk hasil aksi (sukses/gagal/info). Muncul setelah aksi
  selesai.
- **Modal** untuk konfirmasi sebelum aksi (terutama destruktif).
  Tidak ada modal varian "sukses"; itu tugas toast.
- Keduanya **wajib** memakai Headless UI (`Dialog` untuk modal,
  `Transition`/`Transition.Child` untuk toast) untuk aksesibilitas
  fokus, `aria-*`, dan Escape.

### 6.1 Store dan hook

Ikuti pola yang sudah ada di repo:

- `useToastStore` di `stores/useToastStore.ts`; `useModalStore` di
  `stores/useModalStore.ts`.
- Hook pembungkus `hooks/useToast.ts` dan `hooks/useModal.ts` memakai
  `useStore(store, selector)`; overload tanpa selector mengembalikan
  seluruh state, dengan selector mengembalikan bagian yang dipilih
  agar render hemat.
- Komponen pembungkus: `components/ui/Toast.tsx` (ekspor
  `ToastViewport`) dan `components/ui/Modal.tsx` (ekspor default
  `Modal`). Dipasang **sekali** di root layout (`app/layout.tsx`)
  supaya modal/toast dari mana pun bisa dipanggil lewat store.
- `openModal` me-reset isi state ke `defaultState` lalu menimpa
  opsi baru; `closeModal` **hanya** menyembunyikan (`isOpen: false`)
  tanpa mengosongkan isi, supaya animasi keluar dan pembukaan ulang
  tetap utuh. Jangan menambahkan reset di `closeModal` — itu akan
  menghapus opsi di tengah animasi keluar.

### 6.2 Varian

- Toast: `type: "success" | "info" | "error"`. Ikon dan aksen
  mengikuti `DESIGN.md` §8 — pilih satu gaya (kartu putih dengan
  aksen, atau kartu gelap dengan aksen) dan konsisten di seluruh
  proyek.
- Modal: `variant: "info" | "danger"` (sesuai store aktual).
  **`danger`** memakai tombol konfirmasi berwarna bahaya dan tombol
  Batal outline; **`info`** memakai satu tombol primer. Modal
  konfirmasi **tidak** punya varian "sukses" — hasil sukses cukup
  ditampilkan lewat toast (`SOUL.md` poin 12).

### 6.3 Pemakaian

- Toast sukses/gagal dari Server Action: panggil `pushToast` dari
  event handler **setelah** `result` diterima. Untuk form yang
  memakai `useActionState`, lebih ringkas memakai `useActionToast`
  (Bagian 6.4) yang sudah memetakan `ActionResult` ke toast:

  ```tsx
  import useToast from '@/hooks/useToast';

  const pushToast = useToast((s) => s.pushToast);

  const onSubmit = async (formData: FormData): Promise<void> => {
    const result = await someAction(formData);
    if (result.status === 'success') {
      pushToast({
        type: 'success',
        title: result.title,
        description: result.message,
      });
    } else {
      pushToast({
        type: 'error',
        title: result.title,
        description: result.message,
      });
    }
  };
  ```

- Konfirmasi destruktif:

  ```tsx
  import useModal from '@/hooks/useModal';

  const openModal = useModal((s) => s.openModal);

  const confirmDelete = (): void => {
    openModal({
      variant: 'danger',
      title: 'Hapus produk?',
      description: 'Tindakan ini tidak bisa dibatalkan.',
      confirmText: 'Hapus',
      cancelText: 'Batal',
      handleConfirm: async (): Promise<void> => {
        await deleteAction(id);
      },
      handleCancel: (): void => {},
    });
  };
  ```

- Aturan:
  - Toast yang bisa hilang otomatis memakai durasi wajar
    (`DESIGN.md` §12, contoh ~4–5 detik). Posisi konsisten, tidak
    berpindah antar toast.
  - Modal destruktif **tidak** menutup diri saat `handleConfirm`
    masih berjalan; `isLoading` di store dipakai untuk mengunci
    tombol dan mengunci penutupan.
  - Jangan menaruh `<Modal />`/`<ToastViewport />` lebih dari sekali
    di pohon.

### 6.4 Template (fallback bila repo belum punya)

Pakai hanya bila repo **belum** punya berkas-berkas ini; jika sudah ada,
tiru yang ada (Bagian 0). Template ditulis untuk Headless UI v2
(`@headlessui/react`: `Dialog`, `DialogBackdrop`, `DialogPanel`,
`DialogTitle`, `Description`, atribut `data-closed`), Zustand, dan
`lucide-react`; nama komponen dan atribut Headless UI dicek ke
dokumentasi versi terpasang. Ketiga library itu bagian dari stack
(`SOUL.md` 0.1); bila belum ada di `package.json`, tanya pengguna dulu
(`AGENT.md` Bagian 9).

Aturan template:

- Warna, radius, font, dan shadow memakai token `@theme` (Bagian 9),
  bukan palet bawaan Tailwind (`gray-900`, `red-500`, dsb.).
- **Kontras pasangan latar/teks wajib ≥4,5:1** (Bagian 9). Template
  toast memakai `bg-foreground/95` + `text-surface`; ini hanya sah
  bila `--color-foreground` adalah warna gelap. Untuk proyek
  bertema terang, ganti dengan `bg-surface` + `text-foreground`, dan
  sesuaikan `border-surface/10` → `border-border`, `text-surface/70`
  → `text-muted`, `text-surface/60` → `text-muted`.
- Teks di atas warna aksen/bahaya memakai `text-surface`. Bila warna
  aksen proyek terang, ganti dengan `text-foreground`.
- Bobot teks hanya `font-medium`/`font-semibold`/`font-bold`
  (Bagian 10).
- Toast di atas modal: modal `z-50`, toast `z-70`.
- Nama kelas seperti `rounded-modal`, `shadow-modal`, `bg-backdrop`,
  `animate-slide-up`, dan `font-header` mengikuti token di Bagian 9;
  sesuaikan bila nama token proyek berbeda.

**Store toast** — `stores/useToastStore.ts`:

```ts
import { create } from 'zustand';

/** Jenis notifikasi yang menentukan ikon dan aksen. */
export type ToastType = 'success' | 'info' | 'error';

/** Satu notifikasi yang tampil di layar. */
export interface ToastItem {
  id: number;
  type: ToastType;
  title: string;
  description?: string;
}

/** Data antrean notifikasi. */
interface ToastData {
  toasts: ToastItem[];
}

/** Aksi untuk mengelola antrean notifikasi. */
interface ToastAction {
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: number) => void;
  clearToasts: () => void;
}

/** Gabungan data dan aksi notifikasi. */
export type ToastState = ToastData & ToastAction;

/** Batas antrean agar notifikasi tidak menumpuk di layar. */
const MAX_TOASTS = 3;

/** Pencacah ID unik selama sesi berjalan. */
let toastId = 0;

/** Penyimpanan global antrean notifikasi. */
const useToastStore = create<ToastState>()((set): ToastState => ({
  toasts: [],
  pushToast: (toast: Omit<ToastItem, 'id'>): void =>
    // Menambah entri baru lalu memangkas antrean agar tampilan tetap ringkas.
    set((state: ToastState): ToastData => ({
      toasts: [...state.toasts, { ...toast, id: ++toastId }].slice(-MAX_TOASTS),
    })),
  dismissToast: (id: number): void =>
    // Menyaring keluar entri yang ditutup agar tidak tampil kembali.
    set((state: ToastState): ToastData => ({
      toasts: state.toasts.filter((item: ToastItem): boolean => item.id !== id),
    })),
  clearToasts: (): void => set({ toasts: [] }),
}));

export default useToastStore;
```

**Store modal** — `stores/useModalStore.ts`:

```ts
import { create } from 'zustand';

/** Varian modal yang menentukan ikon dan warna aksen. */
export type ModalVariant = 'info' | 'danger';

/** Opsi wajib saat membuka modal konfirmasi. */
type ModalOption = {
  variant: ModalVariant;
  title: string;
  description: string;
  confirmText: string;
  handleConfirm: () => Promise<void> | void;
  cancelText: string;
  handleCancel: () => Promise<void> | void;
};

/** Data status modal. */
type ModalData = {
  isOpen: boolean;
  /** Penanda proses konfirmasi: tombol dan penutupan terkunci selama true. */
  isLoading: boolean;
  variant: ModalVariant | null;
  title: string | null;
  description: string | null;
  confirmText: string | null;
  handleConfirm: () => Promise<void> | void;
  cancelText: string | null;
  handleCancel: () => Promise<void> | void;
};

/** Aksi untuk membuka, menutup, dan mengunci modal. */
type ModalAction = {
  openModal: (option: ModalOption) => void;
  closeModal: () => void;
  setLoading: (value: boolean) => void;
};

/** Gabungan data dan aksi modal. */
export type ModalState = ModalData & ModalAction;

/** Status awal sebelum ada modal yang dibuka. */
const defaultState: ModalData = {
  isOpen: false,
  isLoading: false,
  variant: null,
  title: null,
  description: null,
  confirmText: null,
  handleConfirm: (): void => {},
  cancelText: null,
  handleCancel: (): void => {},
};

/** Penyimpanan global status modal konfirmasi. */
const useModalStore = create<ModalState>()((set): ModalState => ({
  ...defaultState,
  setLoading: (value: boolean): void => set({ isLoading: value }),
  // Mengisi ulang dari status awal agar sisa opsi modal sebelumnya tidak terbawa.
  openModal: (option: ModalOption): void => set({ ...defaultState, ...option, isOpen: true }),
  // Menutup tampilan tanpa menghapus isi agar transisi keluar tetap utuh.
  closeModal: (): void => set({ isOpen: false }),
}));

export default useModalStore;
```

**Hook** — `hooks/useToast.ts` (`hooks/useModal.ts` identik: ganti
`ToastState`→`ModalState` dan `useToastStore`→`useModalStore`).
Overload tanpa selector mengembalikan seluruh state; dengan selector
mengembalikan bagian yang dipilih:

```ts
import { useStore } from 'zustand';

import useToastStore from '@/stores/useToastStore';

import type { ToastState } from '@/stores/useToastStore';

/**
 * Mengambil seluruh status notifikasi.
 * @returns seluruh status penyimpanan notifikasi.
 */
function useToast(): ToastState;
/**
 * Mengambil sebagian status notifikasi agar render lebih hemat.
 * @param selector - fungsi pemilih bagian status yang dibutuhkan.
 * @returns bagian status yang dipilih.
 */
function useToast<T>(selector: (state: ToastState) => T): T;
/**
 * Menghubungkan komponen ke penyimpanan notifikasi.
 * @param selector - fungsi pemilih bagian status yang dibutuhkan.
 * @returns seluruh status atau bagian status yang dipilih.
 */
function useToast<T>(
  selector: (state: ToastState) => T = (state: ToastState): T => state as unknown as T,
): ToastState | T {
  return useStore(useToastStore, selector);
}

export default useToast;
```

**Pemetaan hasil aksi → toast** — `helpers/toast.ts` dan
`hooks/useActionToast.ts`. Hook ini yang menyatukan pola form
`useActionState` (Bagian 5) dengan toast:

```ts
// helpers/toast.ts
import type { ActionResult } from '@/@types/globals';
import type { ToastItem } from '@/stores/useToastStore';

/**
 * Memetakan hasil Server Action ke payload toast.
 * @param result - hasil aksi.
 * @returns payload untuk `pushToast`.
 */
export const toToast = (result: ActionResult<unknown>): Omit<ToastItem, 'id'> => ({
  type: result.status === 'success' ? 'success' : 'error',
  title: result.title,
  description: result.message,
});
```

```ts
// hooks/useActionToast.ts
import { useEffect } from 'react';

import { toToast } from '@/helpers/toast';
import useToast from '@/hooks/useToast';

import type { ActionResult } from '@/@types/globals';
import type { ToastState } from '@/stores/useToastStore';

/**
 * Menampilkan toast setiap kali hasil Server Action berubah. Kegagalan
 * validasi per-field (`fieldErrors`) tidak di-toast karena pesannya
 * tampil inline di field.
 *
 * Panggil tepat satu kali per form, di komponen yang memegang
 * `useActionState`. Memanggil di lebih dari satu tempat menghasilkan
 * toast ganda untuk satu hasil.
 * @param result - state dari `useActionState` (`null` sebelum submit).
 * @returns tidak ada.
 */
const useActionToast = (result: ActionResult<unknown> | null): void => {
  const pushToast = useToast((state: ToastState): ToastState['pushToast'] => state.pushToast);

  useEffect((): void => {
    if (!result) return;
    if (result.status === 'error' && result.fieldErrors) return;

    pushToast(toToast(result));
  }, [result, pushToast]);
};

export default useActionToast;
```

**Toast** — `components/ui/Toast.tsx` (bukan komponen Headless UI;
kartu ber-`role`: `alert` untuk galat, `status` untuk lainnya).
Berkas ini mengekspor **dua** hal (`ToastViewport` dan `ToastCard`
internal), jadi memakai **named export** sesuai `STRUCTURE.md`:

```tsx
'use client';

import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useEffect } from 'react';

import { cn } from '@/helpers/utils';
import useToast from '@/hooks/useToast';

import type { ToastItem, ToastState, ToastType } from '@/stores/useToastStore';

/** Ikon per jenis notifikasi. */
const TOAST_ICON: Record<ToastType, React.JSX.Element> = {
  success: <CheckCircle2 aria-hidden="true" className="text-primary h-5 w-5 shrink-0" />,
  info: <Info aria-hidden="true" className="text-primary h-5 w-5 shrink-0" />,
  error: <AlertCircle aria-hidden="true" className="text-danger h-5 w-5 shrink-0" />,
};

/** Aksen sisi kartu per jenis notifikasi; jenis juga dibedakan lewat ikon. */
const TOAST_ACCENT: Record<ToastType, string> = {
  success: 'border-l-primary',
  info: 'border-l-primary',
  error: 'border-l-danger',
};

/** Durasi tampil sebelum tertutup otomatis (DESIGN.md §12: ~4–5 detik). */
const TOAST_DURATION_MS = 4500;

type ToastCardProps = {
  toast: ToastItem;
};

/**
 * Satu kartu notifikasi yang tertutup otomatis.
 * @param props - data notifikasi yang tampil.
 * @returns elemen kartu.
 */
const ToastCard = ({ toast }: ToastCardProps): React.JSX.Element => {
  const dismissToast = useToast(
    (state: ToastState): ToastState['dismissToast'] => state.dismissToast,
  );

  // Menjadwalkan penutupan otomatis agar kartu tidak menumpuk di layar.
  useEffect((): (() => void) => {
    const timer = setTimeout((): void => dismissToast(toast.id), TOAST_DURATION_MS);

    return (): void => clearTimeout(timer);
  }, [toast.id, dismissToast]);

  return (
    <div
      role={toast.type === 'error' ? 'alert' : 'status'}
      className={cn(
        'animate-slide-up motion-reduce:animate-none',
        'rounded-card border-surface/10 bg-foreground/95 text-surface shadow-card pointer-events-auto flex w-full items-start gap-3 border border-l-4 p-3.5 backdrop-blur-sm',
        TOAST_ACCENT[toast.type],
      )}
    >
      {TOAST_ICON[toast.type]}
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{toast.title}</p>
        {toast.description ? (
          <p className="text-surface/70 mt-0.5 text-xs font-medium">{toast.description}</p>
        ) : null}
      </div>
      <button
        type="button"
        onClick={(): void => dismissToast(toast.id)}
        className="rounded-button text-surface/60 hover:bg-surface/10 hover:text-surface focus-visible:outline-surface p-1 transition-colors focus-visible:outline-2"
        aria-label="Tutup notifikasi"
      >
        <X aria-hidden="true" className="h-4 w-4" />
      </button>
    </div>
  );
};

/**
 * Wadah seluruh antrean notifikasi. Dipasang sekali di root layout.
 * @returns elemen wadah, atau `null` saat antrean kosong.
 */
export const ToastViewport = (): React.JSX.Element | null => {
  const toasts = useToast((state: ToastState): ToastItem[] => state.toasts);

  if (toasts.length === 0) return null;

  // Bawah-tengah di seluler, kanan-atas di layar lebar.
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-70 mx-auto flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 sm:inset-x-auto sm:top-6 sm:right-6 sm:bottom-auto sm:mx-0 sm:w-96">
      {toasts.map((toast: ToastItem): React.JSX.Element => (
        <ToastCard key={toast.id} toast={toast} />
      ))}
    </div>
  );
};
```

**Modal** — `components/ui/Modal.tsx` (Headless UI `Dialog` mengurus
fokus, `aria-*`, dan Escape; satu komponen per berkas, jadi **default
export**). Modal menutup dirinya sendiri setelah `handleConfirm` sukses
atau saat Batal; selama konfirmasi berjalan tombol dan penutupan
terkunci:

```tsx
'use client';

import { Description, Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';

import { cn } from '@/helpers/utils';
import useModal from '@/hooks/useModal';

import type { ModalVariant } from '@/stores/useModalStore';

type VariantStyle = {
  icon: React.JSX.Element;
  iconBg: string;
  accentBorder: string;
  confirmButton: string;
};

/** Gaya per varian: ikon, latar ikon, garis aksen atas panel, tombol konfirmasi. */
const VARIANT_STYLES: Record<ModalVariant, VariantStyle> = {
  info: {
    icon: (
      <svg
        aria-hidden="true"
        width="24"
        height="24"
        className="text-primary"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="16" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12.01" y2="8" />
      </svg>
    ),
    iconBg: 'bg-accent/10',
    accentBorder: 'border-primary',
    confirmButton: 'bg-accent text-surface hover:bg-accent-hover focus-visible:ring-primary',
  },
  danger: {
    icon: (
      <svg
        aria-hidden="true"
        width="24"
        height="24"
        className="text-danger"
        viewBox="0 0 24 24"
        fill="none"
      >
        <path
          d="M12 7V13M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="16.5" r="1" className="fill-danger" />
      </svg>
    ),
    iconBg: 'bg-danger/10',
    accentBorder: 'border-danger',
    confirmButton: 'bg-danger text-surface hover:bg-danger-hover focus-visible:ring-danger',
  },
};

const BUTTON_BASE =
  'font-button min-h-11 cursor-pointer rounded-pill px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50';

const CANCEL_BUTTON =
  'border border-border bg-surface text-foreground hover:bg-foreground/5 focus-visible:ring-foreground/40';

/**
 * Modal konfirmasi global. Dipasang sekali di root layout; dibuka lewat
 * `openModal` dari store.
 * @returns elemen dialog konfirmasi.
 */
const Modal = (): React.JSX.Element => {
  // Pengecualian aturan selector (Bagian 7): modal memakai hampir
  // seluruh field state, jadi seluruh state diambil sekali.
  const {
    isOpen,
    isLoading,
    variant,
    title,
    description,
    confirmText,
    cancelText,
    handleConfirm,
    handleCancel,
    setLoading,
    closeModal,
  } = useModal();

  const styles = VARIANT_STYLES[variant ?? 'info'];

  /**
   * Menjalankan konfirmasi dengan penanda memuat, lalu menutup modal.
   * Bila `handleConfirm` melempar galat, modal tetap terbuka dan tombol
   * aktif kembali.
   * @returns janji yang selesai setelah konfirmasi.
   */
  const confirm = async (): Promise<void> => {
    if (isLoading) return;

    setLoading(true);

    try {
      await handleConfirm();
      closeModal();
    } finally {
      setLoading(false);
    }
  };

  /**
   * Membatalkan lalu menutup modal; terkunci saat konfirmasi berjalan.
   * @returns janji yang selesai setelah pembatalan.
   */
  const cancel = async (): Promise<void> => {
    if (isLoading) return;

    await handleCancel();
    closeModal();
  };

  const onConfirmClick = (): void => {
    void confirm();
  };

  const onCancelClick = (): void => {
    void cancel();
  };

  return (
    <Dialog open={isOpen} onClose={onCancelClick} transition className="relative z-50">
      <DialogBackdrop
        transition
        className="bg-backdrop fixed inset-0 backdrop-blur-xs transition-opacity duration-200 ease-out data-closed:opacity-0 motion-reduce:transition-none"
      />
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <DialogPanel
          transition
          className={cn(
            'rounded-modal bg-surface shadow-modal relative w-full max-w-md border-t-4 transition duration-200 ease-out data-closed:scale-95 data-closed:opacity-0 motion-reduce:transition-none',
            styles.accentBorder,
          )}
        >
          <div className="p-6">
            <div className="flex items-start gap-4">
              <div
                className={cn(
                  'flex h-12 w-12 shrink-0 items-center justify-center rounded-full',
                  styles.iconBg,
                )}
              >
                {styles.icon}
              </div>
              <div className="min-w-0 flex-1">
                <DialogTitle className="font-header text-foreground/90 text-lg font-bold">
                  {title}
                </DialogTitle>
                <Description className="font-body text-foreground/85 mt-2 text-sm leading-relaxed font-medium">
                  {description}
                </Description>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={onCancelClick}
                disabled={isLoading}
                className={cn(BUTTON_BASE, CANCEL_BUTTON)}
              >
                {cancelText ?? 'Batal'}
              </button>
              <button
                type="button"
                onClick={onConfirmClick}
                disabled={isLoading}
                aria-busy={isLoading}
                className={cn(BUTTON_BASE, styles.confirmButton)}
              >
                {isLoading ? 'Memproses…' : (confirmText ?? 'Konfirmasi')}
              </button>
            </div>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  );
};

export default Modal;
```

**Pemasangan** — sekali di `app/layout.tsx` (Server Component yang
merender dua Client Component):

```tsx
import Modal from '@/components/ui/Modal';
import { ToastViewport } from '@/components/ui/Toast';

// ...di dalam <body>:
//   {children}
//   <Modal />
//   <ToastViewport />
```

Animasi `animate-slide-up` didaftarkan lewat token `--animate-*` di
blok `@theme` (Bagian 9).

---

## 7. State Global (Zustand)

- Zustand hanya untuk state yang **harus dibagi lintas pohon** dan
  **tidak** bisa diangkat ke parent terdekat. Prefer prop drilling
  satu-dua level daripada store.
- Satu store per domain yang jelas (`useAuthStore`, `useModalStore`,
  `useToastStore`). Jangan menggabungkan domain berbeda dalam satu
  store.
- Selector wajib saat memakai store untuk menghindari render
  berlebih: `useToast((s) => s.pushToast)`, bukan
  `const { pushToast } = useToast()`. Hook `useToast`/`useModal` di
  repo sudah menyediakan overload dengan selector.
- **Pengecualian**: komponen yang memang memakai hampir seluruh field
  state (mis. `Modal`) boleh mengambil seluruh state dengan `useX()`
  tanpa selector. Tuliskan alasannya di komentar tepat di atas
  pemanggilan, dan jangan menjadikan ini kebiasaan default.
- Aksi store mengubah state lewat `set(...)`; komponen tidak
  memodifikasi state store secara langsung.
- Default **tanpa** persist. `persist` hanya untuk hal yang memang
  perlu bertahan lintas refresh (mis. refresh token atau preferensi
  UI seperti tema/bahasa), dan **bukan** untuk data kritikal seperti
  isi form, harga, atau data pengguna sensitif. Data kritikal tetap
  di memori; setelah refresh, diambil ulang dari server.
- Jika `persist` dipakai, gunakan `partialize` untuk memilih hanya
  field yang memang perlu, dan jangan simpan token/kredensial ke
  `localStorage` — gunakan `sessionStorage` atau mekanisme server
  (cookie httpOnly) sesuai kebutuhan proyek.
- Jangan menyimpan data yang bisa diturunkan (mis. total harga yang
  bisa dihitung dari item) di store; hitung di tempat pakai.

---

## 8. Hook Performa (useMemo, useCallback, useRef, useEffect)

Aturan umum: **jangan optimasi lebih awal**. Pakai hook di bawah hanya
ketika ada alasan jelas (bagian mahal, referensi stabil, efek
samping). Default-nya biarkan React bekerja.

- **`useMemo`** — untuk perhitungan mahal (filter/sort pada array
  besar, transformasi data) atau nilai yang dipakai sebagai
  dependency hook lain dan identitasnya harus stabil. Jangan pakai
  untuk operasi sepele (penjumlahan dua angka, `map` kecil).
- **`useCallback`** — untuk fungsi yang dikirim sebagai prop ke child
  yang di-`memo` atau yang dipakai sebagai dependency `useEffect`.
  Jangan bungkus semua handler dengan `useCallback`; itu menambah
  biaya tanpa manfaat.
- **`useRef`** — untuk menandai elemen DOM yang perlu diakses
  langsung (fokus, scroll, ukuran), menyimpan nilai yang tidak
  memicu render, atau timer/observer yang perlu dibersihkan.
- **`useEffect`** — hanya untuk sinkronisasi dengan sistem di luar
  React (DOM, langganan, timer, fetch sisi client yang memang tidak
  bisa di server). Aturan:
  - Sertakan dependency yang benar; jangan mematikan aturan
    `exhaustive-deps` kecuali benar-benar tahu alasannya dan
    menuliskannya di komentar.
  - Selalu bersihkan (cleanup) langganan/timer/observer.
  - Hindari `useEffect` untuk data fetching yang bisa dikerjakan di
    Server Component (`SKILL.md` 4.7). `useEffect` fetch hanya untuk
    interaksi yang benar-benar butuh client (polling, event browser).
  - Untuk reset saat mount, pikirkan dulu apakah state memang perlu
    di-reset. Alternatif yang lebih bersih: pakai `key` pada komponen
    untuk memaksa mount ulang, atau angkat state ke parent. Jangan
    asal menaruh reset di `useEffect` bila masalahnya bisa
    diselesaikan dengan komposisi.
- **List dan `key`** — urutan prioritas `key`:
  1. **ID stabil dari data** (mis. `item.id`, `item.slug`) bila ada.
     Ini wajib untuk list yang bisa berubah urutan, ukuran, atau
     isinya.
  2. **Nilai unik stabil lain** (mis. kombinasi field yang dijamin
     unik) bila ID tidak ada tetapi nilai uniknya tersedia.
  3. **Index** sebagai **fallback terakhir** bila elemen memang tidak
     punya ID atau nilai unik apa pun. Aman untuk list statis yang
     tidak pernah berubah urutan/isi. Untuk list yang bisa berubah,
     index hanya boleh bila memang tidak ada pilihan lain, dan
     konsekuensinya (state komponen ikut berpindah saat urutan
     berubah) harus disadari.

  Yang **dilarang**: memakai index padahal data punya ID stabil.

- **`useDevice`** (dari `hooks/useDevice.ts`) mendeteksi
  mobile/tablet/desktop di client dan **reaktif** terhadap resize dan
  orientasi. Pakai hanya untuk keputusan yang **memang harus**
  berbeda secara struktur di client (mis. mengaktifkan gesture,
  memilih varian layout yang tidak bisa dibuat dengan CSS). Untuk
  responsif visual, **utamakan CSS/Tailwind** (Bagian 14); jangan
  memakai `useDevice` untuk menyembunyikan/menampilkan elemen yang
  bisa diselesaikan dengan breakpoint.
- Jangan memakai `useMemo`/`useCallback` untuk "merapikan" kode —
  keduanya adalah alat performa, bukan gaya penulisan.

---

## 9. Tema Tailwind (`@theme`)

Semua token tema Tailwind v4 **wajib** didefinisikan di
`src/styles/global.css` dalam blok `@theme`. Nilai aktual (hex warna,
nama font, angka radius, shadow) diambil berurutan:

1. **Desain Figma proyek** via MCP `aiconnect-figma` — sumber
   kebenaran bila ada.
2. **`PROJECT.md`** — cermin tertulis nilai Figma. Setelah membaca
   Figma, agen **wajib menuliskan** nilai yang dibutuhkan ke
   `PROJECT.md`. Jika `PROJECT.md` sudah ada tetapi isinya tidak
   relevan dengan Figma yang sedang dikerjakan, isinya **gugur** dan
   diganti hasil baca Figma.
3. Jika proyek tidak punya desain Figma, `PROJECT.md` dipakai apa
   adanya.
4. Jika keduanya kosong/tidak lengkap: berhenti dan tanya pengguna.

Prinsip desain yang mengikat nilai tersebut ada di `DESIGN.md`
(§3 tipografi, §4 warna & kontras, §5 radius, §8 overlay, §12 motion).

Struktur yang diharapkan (contoh bentuk; nilai menunggu Figma/
`PROJECT.md`):

```css
/* src/styles/global.css */
@import 'tailwindcss';
@import './fonts.css';

@theme {
  /* Tipografi — maksimal 2 keluarga font (DESIGN.md §3.1) */
  --font-header: …;
  --font-body: …;
  --font-button: …;

  /* Bobot hanya Bold/SemiBold/Medium (DESIGN.md §3.2) */
  --font-weight-header: …;
  --font-weight-button: …;
  --font-weight-body: …;
  --font-weight-subheading: …;

  /* Warna — semantik, bukan hue (DESIGN.md §4.4) */
  --color-primary: …;
  --color-accent: …;
  --color-success: …;
  --color-warning: …;
  --color-danger: …;
  --color-info: …;
  --color-surface: …;
  --color-foreground: …;
  --color-muted: …;
  --color-border: …;
  --color-backdrop: …; /* latar modal, mis. black/30 atau setara */

  /* Warna hover — tombol berwarna pekat dibuat lebih terang saat hover */
  --color-primary-hover: …;
  --color-accent-hover: …;
  --color-success-hover: …;
  --color-warning-hover: …;
  --color-danger-hover: …;

  /* Radius — peran elemen (DESIGN.md §5) */
  --radius-card: …;
  --radius-button: …;
  --radius-input: …;
  --radius-pill: …;
  --radius-modal: …;
  --radius-avatar: …;

  /* Shadow */
  --shadow-card: …;
  --shadow-card-hover: …;
  --shadow-modal: …;

  /* Motion — DESIGN.md §12 */
  --duration-fast: 100ms;
  --duration-base: 150ms;
  --duration-enter: 200ms;

  /* Animasi kustom dipakai lewat kelas `animate-*`. */
  --animate-slide-up: slide-up var(--duration-enter) ease-out;
}

/* Keyframes untuk token di atas — di luar blok @theme. */
@keyframes slide-up {
  from {
    opacity: 0;
    transform: translateY(0.5rem);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

Aturan:

- **Satu sumber kebenaran.** Token hanya didefinisikan di `@theme`,
  nilainya dari Figma atau `PROJECT.md`. Hex/angka literal
  **dilarang** tersebar di kelas komponen (`AGENT.md` §9).
- **Animasi kustom wajib didaftarkan** sebagai token `--animate-*`
  di `@theme`, dengan `@keyframes`-nya di luar blok `@theme`.
  Kelas seperti `animate-slide-up` tidak berfungsi tanpa token ini.
- **Jangan menyalin nilai Figma secara buta.** Terapkan `DESIGN.md`
  saat memetakan nilai Figma ke token: nama token semantik
  (`--color-primary`, bukan `--color-indigo-500`), bobot hanya
  Bold/SemiBold/Medium, tracking untuk ALL CAPS, dan batas pemakaian
  aksen per layar. Jika Figma menyimpang dari `DESIGN.md`, ikuti
  `DESIGN.md` dan laporkan penyimpangannya ke pengguna.
- **Pemakaian aksen dibatasi** (`DESIGN.md` §4.2): maksimal 2
  pemakaian warna aksen yang terlihat per layar. Badge + satu CTA
  primer, atau satu kartu aksen + satu tab aktif — pilih satu
  pasangan.
- **Badge dan status** memakai token semantik (`success`, `warning`,
  `danger`, `info`). Pemetaan warna badge diambil dari Figma atau
  `PROJECT.md`; jangan menebak. Jika keduanya tidak tersedia,
  berhenti dan tanya.
- **Kontras wajib terukur** (`DESIGN.md` §4.3): teks biasa ≥4,5:1;
  teks besar ≥3:1; komponen non-teks ≥3:1. Teks di atas warna terang
  memakai warna teks gelap, bukan putih.
- **Status tidak hanya warna** (`DESIGN.md` §4.4): selalu dampingi
  dengan ikon atau label teks.
- **Warna hover memakai token.** Setiap warna aksi punya pasangan token
  hover, misalnya `--color-primary` dengan `--color-primary-hover`.
  Varian opasitas seperti `hover:bg-primary/90` **dilarang** dipakai
  sebagai efek hover tombol karena perubahannya nyaris tidak terlihat.
- **Utility proyek ditulis di dalam `@layer utilities`.** Kalau utility
  proyek ditulis di luar lapisan itu atau memakai `!important`, aturan
  dasar utility mengalahkan varian `hover:*` dari Tailwind sehingga
  efek hover tidak pernah aktif. Utility `cursor-pointer` proyek
  wajib memakai `@layer utilities` (lihat Bagian 11.C).
- **Radius input** boleh punya token sendiri (`--radius-input`) bila
  proyek membedakan radius input dari tombol/kartu; kalau tidak, pakai
  `--radius-button` atau `--radius-card` yang sudah ada. Jangan memakai
  nama token yang belum terdefinisi di `@theme` — kelas `rounded-*` yang
  tidak punya token tidak resolve.

---

## 10. Tipografi

Mengikuti `DESIGN.md` §3 dan nilai font dari Figma/`PROJECT.md`:

- **Skala ukuran** mengikuti rentang `DESIGN.md` §3.1 (Display, H1,
  H2, H3, Body, Small, Caption) dengan maksimum 6–8 ukuran per file.
  Jangan menambah level ukuran baru tanpa alasan.
- **Bobot hanya Bold/SemiBold/Medium** (`DESIGN.md` §3.2). Tidak ada
  teks yang tampil `Regular` di layar mana pun. Jika font proyek
  tidak punya salah satu bobot, catat penggantinya di `PROJECT.md`,
  jangan menebak.
- **Tracking** (`DESIGN.md` §3.1): body 0; teks kecil +0,01–0,02em;
  label UI & tombol +0,02em; **ALL CAPS wajib +0,06–0,1em**; heading
  32px+ −0,01 sampai −0,02em; display 48px+ −0,02 sampai −0,03em.
- **Lebar baris body 50–75 karakter**; gunakan `max-w-*` yang setara.
- **Satu titik masuk per layar** (`DESIGN.md` §3.3): satu elemen
  dominan, dibangun dari minimal dua vektor (ukuran + bobot + jarak +
  posisi).

Pemakaian kelas (contoh; nama token menyesuaikan hasil Figma/
`PROJECT.md`):

```tsx
<>
  <h1 className="font-header text-foreground text-4xl font-bold tracking-tight">Judul Halaman</h1>

  <p className="font-body text-foreground text-base leading-relaxed font-medium">
    Isi paragraf body.
  </p>

  <button className="font-button text-sm font-bold tracking-wide">Simpan</button>
</>
```

Jangan mencampur keluarga font di satu elemen untuk alasan estetika
saja. Maksimal dua keluarga font per halaman (`DESIGN.md` §3.1).

---

## 11. Aksesibilitas dan Tag Semantik

- **Tag semantik wajib**:
  - `h1` di setiap halaman, tepat satu. Sub-judul memakai `h2`/`h3`
    berurutan (tidak melompati level).
  - `header` untuk heading/kepala halaman; `nav` untuk navigasi
    utama; `aside` untuk sidebar; `main` untuk konten utama;
    `section` untuk bagian konten yang punya heading; `footer` untuk
    kaki halaman. Sisanya `div`.
  - Jangan memakai `div` dengan `onClick` sebagai pengganti tombol.
    Gunakan `button` (atau `a` untuk navigasi).
- **`aria-label` deskriptif** pada elemen interaktif yang tidak
  punya teks yang jelas (tombol ikon, tombol tutup, dsb.).
  Bahasa mengikuti bahasa utama proyek (lihat `PRD.md`; jika tidak
  ada, tanya pengguna dulu — `AGENT.md` Bagian 2).
- **Label form** terhubung ke input (`htmlFor` + `id`). Pesan galat
  dihubungkan lewat `aria-describedby` dan `aria-invalid`.
- **Fokus terlihat** dengan kontras ≥3:1 (`DESIGN.md` §4.3).
  Jangan menghapus `outline` tanpa pengganti yang setara.
- **Status tidak hanya warna** (`DESIGN.md` §4.4): sertakan ikon
  atau label teks.
- **Target sentuh** (`DESIGN.md` §11): minimal 24×24px untuk elemen
  ikon-saja, 44×44px untuk aksi utama dan item navigasi di mobile.
- **Tidak ada emoji** sebagai ikon (lihat `AGENT.md` §9 dan
  `DESIGN.md` §2). Dua jalur ikon yang sah:
  1. **Ikon SVG milik proyek** — file SVG di-parse menjadi komponen
     JSX di `components/element/Icons.tsx` (atau `BrandIcons.tsx`
     untuk logo/merek). Detail ada di Bagian 11.A.
  2. **Ikon dari library** (mis. `lucide-react`) — diimpor langsung
     dari paketnya, tidak dibuat ulang.
     Jangan mencampur dua jalur untuk ikon yang sama.
- **Bahasa** `lang` di `<html>` mengikuti bahasa utama proyek.

### 11.A Ikon SVG Proyek

Ikon yang tidak tersedia di library diparse menjadi komponen JSX;
file `.svg` tidak diimpor sebagai URL. Alasannya: ikon JSX bisa
diwarnai lewat `currentColor`, ukurannya diatur lewat props, dan
tidak butuh loader build tambahan.

**Tipe bersama.** Satu tipe `IconProps` dipakai semua ikon
(`src/@types/icon.ts`):

```ts
export type IconProps = {
  width?: number | string;
  height?: number | string;
  className?: string;
};
```

**Lokasi.** Ikon UI umum di `components/element/Icons.tsx`. Ikon
khas satu fitur di `app/(role)/_components/`. Kalau jumlah ikon
banyak, pecah per kelompok (`Icons.tsx`, `BrandIcons.tsx`) — jangan
satu objek besar berisi semua ikon, karena itu mematikan
tree-shaking.

**Aturan penulisan:**

- **Named export per ikon**, bukan objek `Icons = { ... }`.
- `aria-hidden="true"` untuk ikon dekoratif (ikon di dalam tombol
  berlabel teks, ikon hias).
- Warna lewat `currentColor`; **jangan** `fill="#..."` atau
  `stroke="#..."` hardcode. Warna diatur dari `className`
  (`text-primary`, `text-danger`, dst.).
- `width`/`height` default 24, bisa ditimpa props.
- `viewBox` dipertahankan dari file asli.
- Komponen mengembalikan `React.JSX.Element`, bukan `JSX.Element`.

Contoh:

```tsx
// src/components/element/Icons.tsx
import type { IconProps } from '@/@types/icon';

export const TrashIcon = ({ width = 24, height = 24, className }: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="..."
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
```

Pemakaian:

```tsx
import { TrashIcon } from '@/components/element/Icons';

<TrashIcon className="text-danger h-4 w-4" />;
```

**Ikon dari library** — impor langsung, jangan dibungkus ulang:

```tsx
import { Trash2 } from 'lucide-react';

<Trash2 className="text-danger h-4 w-4" aria-hidden="true" />;
```

Ikon di dalam tombol ikon tetap butuh `aria-label` di `<button>`,
bukan di SVG-nya (Bagian 11).

**Normalisasi SVG saat di-parse.** File SVG dari desainer/`svgrepo`
punya variasi yang perlu diseragamkan. Aturan:

- **`viewBox` dipertahankan** dari file asli; jangan diseragamkan ke
  `24`. Ikon 16, 18, 24, 64, 512, dan sebagainya sah.
- **Gaya ikon dipertahankan.** Ada dua gaya yang sah dan **tidak**
  perlu diseragamkan:
  - **stroke**: `fill="none"` + path dengan `stroke="currentColor"`;
  - **fill**: path dengan `fill="currentColor"`.
    Yang wajib: semua `fill`/`stroke` yang menentukan warna memakai
    `currentColor`. Dilarang `fill="#..."` atau `stroke="#..."`.
- **`fillRule` dan `strokeWidth`/`strokeLinecap`/`strokeLinejoin`**
  disalin apa adanya dari file asli — boleh disesuaikan hanya bila
  tampilan visualnya berubah, dan itu keputusan desain, bukan
  normalisasi.
- **Satu `<path>` dengan banyak `M...Z`** (mis. ikon grid) dibiarkan
  utuh; jangan dipecah per sub-path.
- **Tipe return** `React.JSX.Element` (bukan `JSX.Element`); jangan
  impor `JSX` dari `react/jsx-runtime` (impor dari `react` sah).
- **`IconProps` bersama** di `@types/icon.ts`; `width`/`height`
  opsional dengan default 24 (`<Icon />` tanpa props tetap jalan).
- **`aria-hidden="true"`** untuk ikon dekoratif (ikon di dalam
  tombol berlabel teks, ikon hias).

Contoh normalisasi (sebelum → sesudah):

```tsx
// SEBELUM — dari file SVG mentah
import type { JSX } from 'react/jsx-runtime';

type Props = { width: number; height: number; className?: string };

export const DangerIcon = ({ width, height, className }: Props): JSX.Element => {
  return (
    <svg width={width} height={height} className={className} fill="none" viewBox="0 0 17 15">
      <path d="..." fill="#DC2626" />
    </svg>
  );
};
```

```tsx
// SESUDAH — dinormalisasi
import type { IconProps } from '@/@types/icon';

export const DangerIcon = ({
  width = 24,
  height = 24,
  className,
}: IconProps): React.JSX.Element => (
  <svg
    aria-hidden="true"
    width={width}
    height={height}
    className={className}
    viewBox="0 0 17 15"
    fill="none"
  >
    <path d="..." fill="currentColor" />
  </svg>
);
```

Warna ikon diatur dari `className` di titik pemakaian
(`text-danger`, `text-primary`, dst.), bukan dari dalam SVG.

### 11.B Waktu dan Zona Waktu di UI

Server mengirim waktu sebagai **ISO string UTC** (mis.
`"2026-10-22T03:15:00.000Z"`). Konversi ke zona waktu perangkat
dilakukan **di client**, bukan di server.

- **`utils/datetime.ts`** menyediakan fungsi murni:
  - `now(): Date` — waktu sekarang di server.
  - `toIsoUtc(date: Date): string` — ISO string UTC untuk props
    Server → Client.
  - `formatLocal(iso: string, options?): string` — format tanggal
    sesuai zona waktu perangkat. **Tanpa** `timeZone` eksplisit =
    zona perangkat; **jangan** menulis offset hardcode (`+07:00`).
  - `formatLocalWithZone(iso: string, timeZone: string): string` —
    untuk kasus yang memang butuh zona tertentu (mis. laporan
    internal).
  - `formatDateOnly(value: string | Date): string` — tanggal saja
    untuk kolom `DATE`.
  - `formatTime(value: string): string` — jam `HH:MM` dari
    `HH:MM:SS`.
  - `toIsoDate(date: Date): string` — tanggal `YYYY-MM-DD` sesuai
    waktu lokal.
- **Kolom `DATE` adalah pengecualian.** Tanggal tanpa jam (mis.
  `booking_date`) tidak punya zona waktu, jadi query mengambilnya
  sebagai teks `YYYY-MM-DD` (`booking_date::text`) dan client
  membacanya lewat `formatDateOnly`. Pencarian tanggal memakai
  `toIsoDate` (waktu lokal), supaya tanggal tidak bergeser satu
  hari. Jangan mengubah kolom `DATE` menjadi objek `Date` UTC.
- **Jangan** memakai `new Date().toLocaleString()` langsung di
  komponen; panggil `formatLocal` dari `utils/datetime.ts` supaya
  format konsisten dan mudah diuji.
- **Server Action / Route Handler** mengembalikan `toIsoUtc(...)`,
  bukan `Date` mentah (Date tidak terserialisasi lintas RSC dengan
  baik).
- **Jangan** memakai `moment`/`dayjs` untuk konversi zona waktu
  kecuali proyek sudah memakainya; `Intl.DateTimeFormat` bawaan
  Node/browser cukup untuk kebutuhan umum.
- **Format tanggal** mengikuti bahasa utama proyek (`id-ID`, `en-US`,
  dst.). Bahasa diambil dari `PROJECT.md`/`PRD.md`; kalau tidak ada,
  tanya pengguna.

Contoh:

```ts
// utils/datetime.ts
/**
 * Mengembalikan waktu sekarang.
 * @returns `Date` waktu sekarang.
 */
export const now = (): Date => new Date();

/**
 * Mengubah waktu menjadi ISO string UTC.
 * @param value - waktu sumber.
 * @returns ISO string berakhiran `Z`.
 */
export const toIsoUtc = (value: Date | string): string => {
  const date = typeof value === 'string' ? new Date(value) : value;

  if (Number.isNaN(date.getTime())) return '';

  return date.toISOString();
};

/** Opsi bawaan untuk tanggal dan jam. */
const LOCAL_DATE_TIME_OPTIONS: Intl.DateTimeFormatOptions = {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
};

/**
 * Memformat waktu sesuai zona waktu perangkat pengguna.
 * @param value - waktu sumber.
 * @param options - opsi `Intl.DateTimeFormat`.
 * @returns string tanggal sesuai zona perangkat.
 */
export const formatLocal = (
  value: string | Date,
  options: Intl.DateTimeFormatOptions = LOCAL_DATE_TIME_OPTIONS,
): string => {
  const date = typeof value === 'string' ? new Date(value) : value;

  if (Number.isNaN(date.getTime())) return '-';

  return date.toLocaleString('id-ID', options);
};
```

```tsx
// komponen client
import * as Datetime from '@/utils/datetime';

<p>{Datetime.formatLocal(item.created_at)}</p>;
```

### 11.C Tombol, Tautan, dan Efek Hover

Semua elemen yang bisa diklik **wajib** terlihat bisa diklik: kursor
menjadi tangan dan ada perubahan visual saat hover.

- **Kursor pointer wajib.** Tombol, tautan, item menu, tab, dan pilihan
  aktif memakai `cursor-pointer`. Elemen yang dinonaktifkan
  (`cursor-not-allowed` atau `disabled`) dikecualikan. Utility
  `cursor-pointer` proyek ditulis di `src/styles/global.css` **di
  dalam blok `@layer utilities`**; kalau ditulis di luar lapisan itu,
  aturan dasar utility mengalahkan varian `hover:*` dari Tailwind
  sehingga efek hover tidak pernah aktif.
- **Arah efek hover mengikuti berat tombol.** Tombol berwarna pekat
  dibuat **lebih terang** saat hover; tombol terang atau beroutline
  dibuat **lebih gelap** saat hover.

  | Jenis tombol           | Contoh kelas dasar        | Efek hover                                        |
  | ---------------------- | ------------------------- | ------------------------------------------------- |
  | Pekat (solid, gelap)   | `bg-primary`, `bg-danger` | `hover:bg-primary-hover`, `hover:bg-danger-hover` |
  | Terang atau beroutline | `bg-surface`, `border`    | `hover:bg-foreground/5`, `hover:border-primary`   |
  | Teks atau tautan aksi  | `text-primary`            | `hover:text-primary-hover hover:underline`        |
  | Tombol ikon (ghost)    | `text-foreground`         | `hover:bg-foreground/10`                          |

- **Varian opasitas dilarang** dipakai sebagai efek hover tombol
  (`hover:bg-primary/90`). Perubahan sepuluh persen tidak terbaca;
  pakai token warna hover yang memang dirancang untuk keadaan itu.
- **Transisi halus** pada elemen yang berubah warna saat hover
  (`transition-colors`).
- **Kartu yang bisa diklik** memakai `hover:shadow-card-hover` dengan
  token `--shadow-card-hover` supaya terasa terangkat.
- **Aksi destruktif** (keluar, hapus, batalkan pesanan) memakai warna
  `danger`; konfirmasi lewat modal varian `danger` (Bagian 6.2).
- **Ikon keluar** memakai `SignOutIcon` dari
  `components/element/Icons.tsx` (di-parse dari
  `svgs/solid/arrow-right-from-bracket.svg`), bukan gambar
  acak dari mana saja.

---

### 11.D Normalisasi Gaya Bawaan Browser

Kontrol dan elemen bawaan browser punya gaya yang tidak konsisten antar
peramban (dan sering berbahasa Inggris atau berwarna netral bawaan).
Semua **wajib dinormalisasi** supaya tampilan mengikuti token tema
proyek.

**Kontrol form bawaan di proyek ini:**

| Kontrol bawaan            | Cara menangani                                                                                              |
| ------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `<select>`                | Selalu lewat komponen `components/ui/Select.tsx` (Headless UI `Listbox`); `<select>` native dilarang.       |
| `<input type="date">`     | Dipakai di form booking; ikon picker bawaan disembunyikan dan ikon kalender proyek dipakai lewat `<label>`. |
| `<input type="number">`   | Spinner bawaan disembunyikan lewat normalisasi global di `src/styles/global.css`.                           |
| `<input type="checkbox">` | Boleh native, tapi tampilannya harus seragam dengan token tema di semua form admin.                         |
| `<input type="time">`     | Tidak dipakai; jam booking dipilih dari komponen `Select` (slot waktu).                                     |
| `<input type="file">`     | Tidak dipakai; gambar produk, artikel, dan profil diisi lewat URL.                                          |
| `<input type="range">`    | Tidak dipakai di proyek ini.                                                                                |

**Nilai form di kontrol kustom.** Komponen `Select` meneruskan prop
`name` ke `Listbox` Headless UI sehingga nilainya ikut terkirim sebagai
field formulir. Bila komponen kustom lain tidak mendukung `name`,
sertakan `<input type="hidden" name={name} value={value} />` di dalam
komponen — pilih satu pola dan konsisten.

**Scrollbar.** Scrollbar bawaan tebal dan berwarna netral. Normalisasi
lewat utility proyek di `@layer utilities`:

- Scrollbar tipis berwarna token: `::-webkit-scrollbar` (lebar 8px),
  `scrollbar-width: thin`, thumb memakai token `border`.
- Area yang memang tidak butuh scrollbar (panel picker, dropdown):
  utility `no-scrollbar` (`scrollbar-width: none` +
  `::-webkit-scrollbar { display: none }`) di `@layer utilities`.
- Jangan memakai `!important` di utility proyek; bungkus dengan
  `@layer utilities` (sama seperti `cursor-pointer` di Bagian 11.C).

**Fokus, seleksi, placeholder, autofill.** Atur sekali di
`src/styles/global.css`:

- `::selection` → warna seleksi teks memakai token aksen (`primary`)
  dengan teks `surface`.
- `::placeholder` → memakai token `muted`.
- `:autofill` → override latar kuning bawaan Chrome dengan token
  `surface` dan `foreground`.
- `outline` fokus → jangan dihapus tanpa pengganti; pakai
  `focus-visible:ring-2 focus-visible:ring-primary` (Bagian 11).

**Larangan:**

- Memakai warna bawaan Tailwind (`gray-*`, `red-*`, `blue-*`, dst.)
  sebagai pengganti token tema. Semua warna dari `@theme`.
- Memakai `<select>` native, serta `<input type="date">`,
  `<input type="time">`, `<input type="file">` tanpa normalisasi gaya.
- Memakai varian opasitas (`bg-primary/20`, `hover:bg-primary/40`)
  sebagai efek hover; pakai token hover (Bagian 11.C).
- Menghapus `outline` tanpa pengganti fokus yang terlihat.

---

### 11.E Tabel

- **Header tabel wajib rata tengah.** Setiap `<th>` memakai
  `text-center`. Header rata kiri tidak boleh dipakai.
- **Isi tabel rata tengah secara default.** Elemen `<table>` memakai
  `text-center`, sehingga seluruh sel mewarisi perataan tengah tanpa
  perlu menulis ulang di setiap sel.
- **Kolom teks panjang boleh rata kiri.** Kolom yang isinya kalimat
  panjang (deskripsi, keterangan, ringkasan pengumuman) boleh memakai
  `text-left` pada selnya. Kolom pendek (nama, tanggal, angka, status,
  badge, tombol aksi) wajib rata tengah.
- **Sel tetap boleh membungkus baris.** Teks panjang tidak dipaksa
  satu baris; pakai `line-clamp-*` kalau yang ditampilkan hanya
  ringkasan.
- **Struktur tabel tetap semantik.** `thead`/`tbody` dipakai, `th`
  memakai `scope="col"`, dan tabel dibungkus `div` dengan
  `overflow-x-auto` supaya aman di layar sempit.

---

## 12. Gambar dan Font

- **`next/image` wajib** untuk gambar (dengan `width`/`height` atau
  `fill` + `sizes`), kecuali gambar SVG inline yang memang
  dekoratif.
- Gambar non-dekoratif wajib punya `alt` deskriptif; gambar dekoratif
  memakai `alt=""`.
- **Font** didaftarkan di `src/styles/fonts.css` (diimpor dari
  `global.css`), memakai salah satu:
  - `@import` untuk font eksternal, atau
  - `@font-face` dengan sumber lokal di `src/assets/fonts/`
    (mis. `satoshi.woff`).
    Font self-hosted lebih diutamakan untuk performa. Jika proyek
    memakai `next/font`, itu juga sah dan didaftarkan di layout root —
    pilih satu pendekatan dan konsisten.
- Jangan menaruh `@import` di tengah `global.css`; letakkan di
  `fonts.css` dan impor di paling atas `global.css`.

---

## 13. Error Boundary, Loading, dan Not Found

Setiap route penting wajib punya:

- **`loading.tsx`** berisi **skeleton** yang mendekati tampilan
  halaman akhir. Skeleton memakai token warna/surface dari
  Figma/`PROJECT.md`; tidak menebak warna. Animasi shimmer mengikuti
  `DESIGN.md` §12 (durasi wajar, tidak berjalan selamanya tanpa
  kendali).
- **`error.tsx`** (`"use client"` wajib untuk error boundary Next.js)
  menampilkan tiga hal sesuai `DESIGN.md` §7: apa yang terjadi,
  kenapa (bila diketahui), dan apa yang bisa dilakukan pengguna
  (tombol coba lagi). Tanpa stack trace di production.
- **`not-found.tsx`** menampilkan pesan yang sama untuk "tidak ada"
  dan "bukan milik pengguna" (`SKILL.md` 5.2), dengan tautan
  pemulihan.

Untuk data yang dimuat di client (jarang, lihat Bagian 8), sediakan
pula state memuat/kosong/galat di komponen itu sendiri. Layar yang
menampilkan data tidak boleh punya state "terisi penuh" saja
(`DESIGN.md` §7).

---

## 14. Responsif (Mobile, Tablet, Desktop)

Prinsipnya **CSS-first**. `DESIGN.md` §11 dan §6 (Fitts's Law) sudah
menetapkan target sentuh; implementasinya di Tailwind.

- **Breakpoint mengikuti Tailwind**: `sm`, `md`, `lg`, `xl`, `2xl`.
  Gunakan `md:` dan `lg:` sebagai pembeda utama tablet dan desktop;
  `sm:` untuk penyesuaian mobile besar. Jangan menambah breakpoint
  baru tanpa alasan.
- **Mobile**: layout memanjang ke bawah (satu kolom), target sentuh
  lebih besar (44×44), teks body 16px agar tidak memicu zoom di iOS.
  Aksi utama di area jangkauan ibu jari (`DESIGN.md` §6, Fitts).
- **Tablet**: dua kolom bila memungkinkan, spacing lebih lega,
  sidebar/panel menjadi drawer atau kolaps. Ukuran font tidak
  diperbesar berlebihan — cukup naikkan spacing.
- **Desktop**: manfaatkan lebar, tetapi jaga **lebar baris body
  50–75 karakter** (`DESIGN.md` §3.1) dengan `max-w-*`. Sidebar
  tetap, konten utama maksimal selebar yang nyaman dibaca.
- **Jangan menyembunyikan konten** hanya karena mobile; pindahkan ke
  tempat lain atau buat dapat dijangkau (accordion, drawer).
- **`useDevice` bukan alat responsif visual.** Pakai `useDevice`
  hanya untuk hal yang memang **tidak bisa** dilakukan CSS (mis.
  mengaktifkan gesture drag di mobile, atau memilih implementasi
  komponen yang berbeda secara struktural). Jika sekadar
  menyembunyikan/menampilkan elemen, pakai `hidden md:block`
  atau sejenisnya.
- **Jangan merender elemen berbeda berdasarkan `useDevice` di
  komponen yang dirender server.** `useDevice.ts` mengembalikan
  `desktop` saat SSR lalu menyegarkan di client; merender `<X />`
  vs `<Y />` berdasarkan hook ini akan memicu hydration mismatch.
  Bila butuh varian struktural, render keduanya dan atur dengan
  CSS, atau pindahkan komponen ke client boundary yang jelas
  (`"use client"`) dan sembunyikan salah satunya dengan breakpoint.
- Uji di tiga ukuran: mobile (`< 768px`), tablet (`768–1024px`), dan
  desktop (`>= 1024px`) sesuai indikator `useDevice`
  (`isMobile`, `isTablet`, `isDesktop`).

---

## 15. Self-Check Sebelum Melapor

Periksa diff sendiri terhadap daftar ini. Item yang tidak berlaku
ditulis "N/A", bukan dilewati.

- [ ] Semua impor absolut dari `src/` (`@/...`); tidak ada `./` atau
      `../` di mana pun; berkas di `src/app/` memakai jalur penuh
      termasuk route group (`@/app/(user)/...`).
- [ ] `"use client"` hanya di daun pohon yang benar-benar
      interaktif; sisanya Server Component.
- [ ] Props bertipe eksplisit, **camelCase**, tanpa `any`. `snake_case`
      hanya untuk nilai yang memang dari DB.
- [ ] Komunikasi antar komponen lewat props, bukan impor silang
      untuk berbagi state.
- [ ] `page.tsx` tidak bermutasi; mutasi lewat Server Action dari
      client (`SKILL.md`).
- [ ] Tombol submit terkunci saat pending; tidak ada double submit
      di UI.
- [ ] `useActionToast` dipanggil tepat satu kali per form (di komponen
      pemegang `useActionState`), tidak di parent/child sekaligus.
- [ ] Toast dan modal memakai Headless UI dan store/hook yang ada;
      tidak ada `alert()`/`confirm()` native.
- [ ] `useMemo`/`useCallback` hanya saat perlu; `useEffect` punya
      cleanup dan dependency benar; `key` list memakai ID stabil bila
      ada, dan index hanya sebagai fallback saat elemen memang tidak
      punya ID/nilai unik.
- [ ] State global hanya untuk yang memang lintas pohon; selector
      dipakai; pengecualian "ambil seluruh state" hanya di komponen
      yang memakai hampir semua field (dengan komentar alasan);
      `persist` tidak dipakai untuk data kritikal.
- [ ] Semua warna, radius, font dari `@theme` di
      `src/styles/global.css`; nilai diambil dari Figma (via MCP
      `aiconnect-figma`) atau `PROJECT.md`; tidak ada hex/angka
      literal tersebar di komponen.
- [ ] Animasi kustom (`animate-slide-up`, dsb.) didaftarkan sebagai
      token `--animate-*` dengan `@keyframes` di luar `@theme`.
- [ ] Setelah membaca Figma, nilai yang dibutuhkan sudah ditulis ke
      `PROJECT.md` (bukan dibiarkan polosan).
- [ ] Tipografi mengikuti `DESIGN.md` §3: skala, bobot
      Bold/SemiBold/Medium, tracking (ALL CAPS wajib positif).
- [ ] Pemakaian aksen ≤2 per layar (`DESIGN.md` §4.2); badge
      memakai token semantik dari Figma atau `PROJECT.md`.
- [ ] `h1` ada tepat satu per halaman; tag semantik
      (`header`/`nav`/`aside`/`main`/`section`) dipakai; tombol
      bukan `div`.
- [ ] `aria-label` deskriptif pada tombol ikon; label form
      terhubung; fokus terlihat; status tidak hanya warna.
- [ ] Ikon dari file SVG proyek di `components/element/Icons.tsx`
      (named export per ikon, `currentColor`, `aria-hidden` untuk
      dekoratif) atau dari `lucide-react`; tidak ada emoji; tidak ada
      `fill="#..."`/`stroke="#..."` hardcode di JSX ikon.
- [ ] `next/image` dipakai untuk gambar; `alt` diisi sesuai konteks.
- [ ] Font didaftarkan di `fonts.css` (via `@import` atau
      `@font-face` lokal di `assets/fonts/`).
- [ ] `loading.tsx` (skeleton), `error.tsx`, `not-found.tsx` ada di
      route penting; error tidak membocorkan stack.
- [ ] Waktu dari server berupa ISO string UTC; konversi ke zona
      perangkat lewat `utils/datetime.ts` (`formatLocal`); tidak ada
      `toLocaleString()` langsung di komponen; tidak ada offset
      hardcode (`+07:00`).
- [ ] **Gaya bawaan browser dinormalisasi** (`UI.md` Bagian 11.D):
      `<select>` tidak dipakai langsung (lewat `components/ui/Select.tsx`);
      `<input type="date">`, `<input type="number">`, dan
      `<input type="checkbox">` mengikuti normalisasi di
      `src/styles/global.css`; scrollbar memakai utility proyek di
      `@layer utilities`; `::selection`, `::placeholder`, `:autofill`
      diatur di `global.css`; tidak ada warna bawaan Tailwind
      (`gray-*`, `red-*`, `blue-*`) sebagai pengganti token.
- [ ] Varian opasitas (`hover:bg-primary/90`) tidak dipakai sebagai efek
      hover; pakai token `*-hover` (`UI.md` Bagian 11.C).
- [ ] Header tabel rata tengah (`text-center` di setiap `<th>`); isi
      tabel rata tengah, kecuali kolom teks panjang yang memakai
      `text-left` (`UI.md` Bagian 11.E).
- [ ] Responsif diuji di mobile, tablet, desktop; pakai breakpoint
      Tailwind; `useDevice` hanya untuk yang tidak bisa CSS, dan
      tidak merender elemen berbeda berbasis `useDevice` di komponen
      server (cegah hydration mismatch).
- [ ] Tidak ada `console.log`, `any`, emoji, hex literal tersebar,
      atau teks UI hardcode di luar katalog.
- [ ] `tsc --noEmit`, lint, dan test relevan lolos.
