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
