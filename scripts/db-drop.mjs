/**
 * Menghapus satu database PostgreSQL beserta seluruh datanya.
 *
 * Cara pakai:
 *   npm run db:drop klikkafe_db
 *   npm run db:drop -- --database klikkafe_db --confirm
 *
 * Nama database diambil dari argumen posisi; bila tidak diisi, dipakai
 * nama database pada `DATABASE_URL`. Tindakan ini merusak seluruh data,
 * jadi nama database harus diketik ulang sebagai konfirmasi (bisa
 * dilewati dengan `--confirm`).
 *
 * Koneksi dibaca dari `DATABASE_URL`. Bila variabel itu belum ada di
 * environment, nilainya diambil dari berkas `.env.local` atau `.env`.
 */

import { resolveDatabaseUrl } from './lib/env.mjs';
import {
  MAINTENANCE_DATABASE,
  confirmDatabaseAction,
  connectToDatabase,
  databaseExists,
  databaseNameFromUrl,
  dropDatabase,
  parseDatabaseName,
} from './lib/db.mjs';

/**
 * Menjalankan penghapusan database.
 *
 * @returns {Promise<void>} selesai bila database terhapus atau memang tidak ada.
 */
const main = async () => {
  const connectionString = await resolveDatabaseUrl();
  const name = parseDatabaseName(process.argv.slice(2), databaseNameFromUrl(connectionString));

  const confirmed = await confirmDatabaseAction(name, 'dihapus');

  if (!confirmed) {
    console.log('Dibatalkan. Database tidak dihapus.');
    return;
  }

  const client = await connectToDatabase(connectionString, MAINTENANCE_DATABASE);

  try {
    if (!(await databaseExists(client, name))) {
      console.log(`Database "${name}" tidak ada. Tidak ada yang dihapus.`);
      return;
    }

    await dropDatabase(client, name);

    console.log(`Database "${name}" berhasil dihapus.`);
  } finally {
    await client.end();
  }
};

main().catch((error) => {
  console.error('Gagal menghapus database:', error.message);
  process.exit(1);
});
