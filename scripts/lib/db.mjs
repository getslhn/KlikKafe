/**
 * Helper database untuk skrip CLI repo.
 *
 * Berisi operasi tingkat database (drop dan create) yang harus
 * dijalankan lewat koneksi ke database pemeliharaan, pembacaan nama
 * database target dari argumen baris perintah, serta konfirmasi
 * interaktif untuk tindakan merusak.
 */

import { createInterface } from 'node:readline/promises';

import { Client } from 'pg';

/** Nama database bawaan PostgreSQL yang tidak boleh dihapus. */
export const PROTECTED_DATABASES = ['postgres', 'template0', 'template1'];

/** Database pemeliharaan yang dipakai untuk menjalankan drop/create. */
export const MAINTENANCE_DATABASE = 'postgres';

/**
 * Mengambil nama database dari URL koneksi.
 *
 * @param {string} connectionString - URL koneksi PostgreSQL.
 * @returns {string} nama database, atau string kosong bila tidak ada.
 */
export const databaseNameFromUrl = (connectionString) => {
  try {
    const path = new URL(connectionString).pathname;

    return decodeURIComponent(path.replace(/^\//, ''));
  } catch {
    return '';
  }
};

/**
 * Membuat URL koneksi yang menunjuk ke database tertentu.
 *
 * @param {string} connectionString - URL koneksi dasar.
 * @param {string} name - nama database tujuan.
 * @returns {string} URL koneksi ke database tujuan.
 */
export const withDatabaseName = (connectionString, name) => {
  const url = new URL(connectionString);

  url.pathname = `/${encodeURIComponent(name)}`;

  return url.toString();
};

/**
 * Membaca nama database target dari argumen baris perintah.
 *
 * Bentuk yang didukung: argumen posisi pertama, `--database=nama`, dan
 * `--database nama`. Bila tidak ada, dipakai nama database pada
 * `DATABASE_URL`.
 *
 * @param {string[]} argv - argumen baris perintah.
 * @param {string} fallback - nama database bawaan dari `DATABASE_URL`.
 * @returns {string} nama database target.
 */
export const parseDatabaseName = (argv, fallback) => {
  let name = '';

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];

    if (token === '--database' || token === '-d') {
      name = argv[index + 1] ?? '';
      index += 1;
      continue;
    }

    if (token.startsWith('--database=')) {
      name = token.slice('--database='.length);
      continue;
    }

    if (!token.startsWith('-') && !name) {
      name = token;
    }
  }

  const target = name.trim() || fallback.trim();

  if (!target) {
    throw new Error(
      'Nama database wajib diisi, contoh: npm run db:drop klikkafe_db ' + 'atau set DATABASE_URL.',
    );
  }

  if (PROTECTED_DATABASES.includes(target)) {
    throw new Error(`Database "${target}" dilindungi dan tidak boleh dihapus.`);
  }

  return target;
};

/**
 * Meminta konfirmasi dengan mengetik ulang nama database.
 *
 * Konfirmasi dilewati bila argumen `--confirm` diberikan atau env
 * `DB_CONFIRM=1` disetel. Input boleh dipipe dari luar, mis.
 * `echo klikkafe_db | npm run db:drop klikkafe_db`.
 *
 * @param {string} name - nama database yang akan dikenai tindakan.
 * @param {string} action - keterangan tindakan (mis. "dihapus").
 * @returns {Promise<boolean>} `true` bila tindakan boleh dijalankan.
 */
export const confirmDatabaseAction = async (name, action) => {
  if (process.argv.includes('--confirm') || process.env.DB_CONFIRM === '1') return true;

  const readline = createInterface({ input: process.stdin, output: process.stdout });

  try {
    const answer = await readline.question(
      `Database "${name}" akan ${action}.\nKetik nama database untuk konfirmasi: `,
    );

    return answer.trim() === name;
  } finally {
    readline.close();
  }
};

/**
 * Membuka koneksi ke database tertentu.
 *
 * @param {string} connectionString - URL koneksi dasar.
 * @param {string} name - nama database tujuan.
 * @returns {Promise<Client>} koneksi database.
 */
export const connectToDatabase = async (connectionString, name) => {
  const client = new Client({ connectionString: withDatabaseName(connectionString, name) });

  await client.connect();

  return client;
};

/**
 * Memeriksa apakah sebuah database sudah ada.
 *
 * @param {Client} client - koneksi ke database pemeliharaan.
 * @param {string} name - nama database yang diperiksa.
 * @returns {Promise<boolean>} `true` bila database ada.
 */
export const databaseExists = async (client, name) => {
  const { rows } = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [name]);

  return rows.length > 0;
};

/**
 * Menghapus database beserta koneksi aktifnya.
 *
 * @param {Client} client - koneksi ke database pemeliharaan.
 * @param {string} name - nama database yang dihapus.
 * @returns {Promise<void>} selesai bila database terhapus.
 */
export const dropDatabase = async (client, name) => {
  await client.query(
    'SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = $1 AND pid <> pg_backend_pid()',
    [name],
  );

  await client.query(`DROP DATABASE ${client.escapeIdentifier(name)}`);
};

/**
 * Membuat database baru.
 *
 * @param {Client} client - koneksi ke database pemeliharaan.
 * @param {string} name - nama database yang dibuat.
 * @returns {Promise<void>} selesai bila database terbentuk.
 */
export const createDatabase = async (client, name) => {
  await client.query(`CREATE DATABASE ${client.escapeIdentifier(name)}`);
};
