/** Identitas pengguna hasil verifikasi sesi. Hanya identitas inti, tanpa konteks yang bisa basi. */
export interface AuthUser {
  id: string;
  name: string;
  role: 'admin' | 'customer';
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
