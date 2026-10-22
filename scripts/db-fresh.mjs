/**
 * Membuat ulang satu database PostgreSQL dari nol.
 *
 * Cara pakai:
 *   npm run db:fresh klikkafe_db
 *   npm run db:fresh klikkafe_db seed
 *
 * Urutan langkah: drop database bila ada, buat database baru, lalu
 * jalankan `database/schema.sql`. Tambahkan kata `seed` (atau env
 * `DB_SEED=1`) untuk ikut menjalankan `database/seed.sql` berisi akun
 * admin bawaan dan data contoh.
 *
 * Nama database diambil dari argumen posisi; bila tidak diisi, dipakai
 * nama database pada `DATABASE_URL`. Tindakan ini menghapus seluruh
 * data lama, jadi nama database harus diketik ulang sebagai konfirmasi
 * (bisa dilewati dengan env `DB_CONFIRM=1`).
 *
 * Koneksi dibaca dari `DATABASE_URL`. Bila variabel itu belum ada di
 * environment, nilainya diambil dari berkas `.env.local` atau `.env`.
 */

import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { resolveDatabaseUrl } from './lib/env.mjs';
import {
  MAINTENANCE_DATABASE,
  confirmDatabaseAction,
  connectToDatabase,
  createDatabase,
  databaseExists,
  databaseNameFromUrl,
  dropDatabase,
  parseDatabaseName,
} from './lib/db.mjs';

/**
 * Menjalankan pembuatan ulang database.
 *
 * @returns {Promise<void>} selesai bila database siap pakai.
 */
const main = async () => {
  const argv = process.argv.slice(2);
  const connectionString = await resolveDatabaseUrl();
  const name = parseDatabaseName(argv, databaseNameFromUrl(connectionString));
  const withSeed = argv.includes('--seed') || argv.includes('seed') || process.env.DB_SEED === '1';

  const confirmed = await confirmDatabaseAction(name, 'dihapus lalu dibuat ulang');

  if (!confirmed) {
    console.log('Dibatalkan. Database tidak diubah.');
    return;
  }

  const maintenance = await connectToDatabase(connectionString, MAINTENANCE_DATABASE);

  try {
    if (await databaseExists(maintenance, name)) {
      await dropDatabase(maintenance, name);
      console.log(`Database "${name}" lama dihapus.`);
    }

    await createDatabase(maintenance, name);
    console.log(`Database "${name}" dibuat.`);
  } finally {
    await maintenance.end();
  }

  const target = await connectToDatabase(connectionString, name);

  try {
    const schemaSql = await readFile(path.resolve('database', 'schema.sql'), 'utf8');

    await target.query(schemaSql);
    console.log('  [OK] database/schema.sql');

    if (withSeed) {
      const seedSql = await readFile(path.resolve('database', 'seed.sql'), 'utf8');

      await target.query(seedSql);
      console.log('  [OK] database/seed.sql');
    }
  } finally {
    await target.end();
  }

  console.log('Selesai.');
};

main().catch((error) => {
  console.error('Gagal membuat ulang database:', error.message);
  process.exit(1);
});
