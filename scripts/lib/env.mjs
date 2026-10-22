/**
 * Helper environment untuk skrip CLI repo.
 *
 * Menyediakan pembacaan `DATABASE_URL` dari environment atau berkas env
 * lokal. Dipakai bersama oleh `scripts/migrate.mjs` dan
 * `scripts/create-admin.mjs` agar aturan pembacaan env hanya satu.
 */

import { readFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * Memuat pasangan variabel environment dari berkas env lokal.
 *
 * @param {string} filePath - path berkas `.env`/`.env.local`.
 * @returns {Promise<Record<string, string>>} pasangan variabel yang ditemukan.
 */
export const readEnvFile = async (filePath) => {
  try {
    const content = await readFile(filePath, 'utf8');
    /** @type {Record<string, string>} */
    const values = {};

    for (const line of content.split('\n')) {
      const match = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*"?([^"\r\n]*)"?\s*$/.exec(line);

      if (match) values[match[1]] = match[2];
    }

    return values;
  } catch {
    return {};
  }
};

/**
 * Mengambil nilai `DATABASE_URL` dari environment atau berkas env lokal.
 *
 * Urutan pembacaan: environment, lalu `.env.local`, lalu `.env`.
 *
 * @returns {Promise<string>} URL koneksi PostgreSQL.
 */
export const resolveDatabaseUrl = async () => {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;

  const local = await readEnvFile(path.resolve('.env.local'));
  const shared = await readEnvFile(path.resolve('.env'));
  const url = local.DATABASE_URL ?? shared.DATABASE_URL;

  if (!url) {
    throw new Error(
      'DATABASE_URL belum diisi. Set variabel tersebut di .env.local atau environment.',
    );
  }

  return url;
};
