/** Pembungkus logger proyek. Ganti implementasi di sini bila perlu. */

type LogContext = Record<string, unknown>;

/**
 * Mencatat error ke konsol (server). Di production, ganti dengan
 * layanan logging (Sentry, Datadog, dsb.).
 *
 * @param context - konteks/error location (mis. "server-action", "route-handler").
 * @param err - error yang ditangkap.
 */
export const logError = (context: string, err: unknown): void => {
  const timestamp = new Date().toISOString();
  const message = err instanceof Error ? err.message : String(err);
  const stack = err instanceof Error ? err.stack : undefined;

  console.error(`[${timestamp}] [${context}] ${message}`, stack ?? '');
};

/**
 * Mencatat info ke konsol (server).
 *
 * @param context - konteks (mis. "auth", "database").
 * @param message - pesan informasi.
 * @param data - data tambahan opsional.
 */
export const logInfo = (context: string, message: string, data?: LogContext): void => {
  const timestamp = new Date().toISOString();

  console.log(`[${timestamp}] [${context}] ${message}`, data ?? '');
};
