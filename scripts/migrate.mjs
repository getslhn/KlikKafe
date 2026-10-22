/**
 * Runner migrasi database KlikKafe.
 *
 * Menjalankan seluruh berkas di `database/migrations` secara berurutan
 * (urut nama berkas) terhadap PostgreSQL, tanpa memerlukan `psql`.
 * Semua migrasi dibuat idempoten (`CREATE TABLE IF NOT EXISTS`), jadi
 * skrip aman dijalankan berulang kali.
 *
 * Cara pakai:
 *   npm run db:migrate         -> jalankan seluruh migrasi
 *   npm run db:seed            -> jalankan migrasi lalu data seed
 *
 * Koneksi dibaca dari `DATABASE_URL`. Bila variabel itu belum ada di
 * environment, nilainya diambil dari berkas `.env.local` atau `.env`.
 */

import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

import { Client } from 'pg';

import { resolveDatabaseUrl } from './lib/env.mjs';

/**
 * Menjalankan seluruh migrasi dan, bila diminta, data seed.
 *
 * @returns {Promise<void>} selesai bila semua berkas berhasil dijalankan.
 */
const main = async () => {
  const databaseUrl = await resolveDatabaseUrl();
  const migrationsDir = path.resolve('database', 'migrations');
  const withSeed = process.argv.includes('--seed');

  const files = (await readdir(migrationsDir))
    .filter((file) => file.endsWith('.sql'))
    .sort((a, b) => a.localeCompare(b, 'en'));

  const client = new Client({ connectionString: databaseUrl });

  await client.connect();

  console.log(`Menerapkan ${files.length} migrasi ke database...`);

  for (const file of files) {
    const sql = await readFile(path.join(migrationsDir, file), 'utf8');

    await client.query(sql);

    console.log(`  [OK] ${file}`);
  }

  if (withSeed) {
    const seedSql = await readFile(path.resolve('database', 'seed.sql'), 'utf8');

    await client.query(seedSql);

    console.log('  [OK] database/seed.sql');
  }

  await client.end();

  console.log('Selesai.');
};

main().catch((error) => {
  console.error('Migrasi gagal:', error.message);
  process.exit(1);
});
