import 'server-only';

import { pool } from '@/lib/pg';

/**
 * Sumber header minimal yang dibutuhkan untuk membaca IP klien.
 * Cocok untuk `Headers` maupun `ReadonlyHeaders` dari `next/headers`.
 */
export type HeaderReader = Pick<Headers, 'get'>;

/**
 * Mengambil IP klien dari header request (mendukung proxy).
 *
 * @param headers - header request.
 * @returns alamat IP.
 */
export const getClientIp = async (headers: HeaderReader): Promise<string> => {
  const forwarded = headers.get('x-forwarded-for');

  if (forwarded) return forwarded.split(',')[0].trim();

  const realIp = headers.get('x-real-ip');
  if (realIp) return realIp;

  return 'unknown';
};

/**
 * Menerapkan rate limit berbasis database (shared store untuk serverless).
 * Key biasanya berbentuk `prefix:identifier` (mis. `signin:ip:1.2.3.4`).
 *
 * @param key - kunci unik rate limit.
 * @param maxRequests - maksimal request per window.
 * @param windowSeconds - jendela waktu dalam detik.
 * @throws `AppError("RATE_LIMITED")` bila melebihi batas.
 */
export const enforceRateLimit = async (
  key: string,
  maxRequests: number,
  windowSeconds: number,
): Promise<void> => {
  const now = new Date();
  const windowStart = new Date(now.getTime() - windowSeconds * 1000);
  const expiresAt = new Date(now.getTime() + windowSeconds * 1000);

  const result = await pool.query<{ count: number }>(
    `
    INSERT INTO rate_limits (key, count, window_start, expires_at)
    VALUES ($1, 1, $2, $3)
    ON CONFLICT (key) DO UPDATE
      SET count = CASE
                    WHEN rate_limits.window_start < $2 THEN 1
                    ELSE rate_limits.count + 1
                  END,
          window_start = CASE
                           WHEN rate_limits.window_start < $2 THEN $2
                           ELSE rate_limits.window_start
                         END,
          expires_at = $3
    RETURNING count
    `,
    [key, windowStart, expiresAt],
  );

  const count = result.rows[0]?.count ?? 0;

  if (count > maxRequests) {
    const { AppError } = await import('@/helpers/appError');
    throw new AppError('RATE_LIMITED');
  }
};

/**
 * Membersihkan entri rate limit yang sudah kedaluwarsa.
 * Bisa dipanggil periodik (cron) atau saat startup.
 */
export const cleanupRateLimits = async (): Promise<void> => {
  await pool.query(
    `
    DELETE FROM rate_limits
    WHERE expires_at < NOW()
    `,
  );
};
