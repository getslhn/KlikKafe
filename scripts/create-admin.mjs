/**
 * Membuat akun admin baru di database KlikKafe.
 *
 * Cara pakai:
 *   npm run admin:create identifier="asep@gmail.com" password="rahasia123"
 *   npm run admin:create identifier="asep@gmail.com" password="rahasia123" name="Asep"
 *   node scripts/create-admin.mjs --identifier asep@gmail.com --password "rahasia123"
 *
 * `identifier` boleh berupa username atau email. Nilai yang mengandung
 * `@` dianggap email, selain itu username. Opsi tambahan: `name`
 * (nama tampilan), `phone` (nomor HP), `username`, dan `email`.
 * Bila `email` dipakai tanpa `username`, username diturunkan dari
 * bagian lokal email bila valid.
 *
 * Catatan: `npm run` menolak flag tak dikenal, jadi lewat `npm run`
 * gunakan bentuk `kunci=nilai`. Bentuk `--kunci nilai` hanya berlaku
 * saat skrip dipanggil langsung lewat `node`.
 *
 * Nomor HP dibuat otomatis sebagai placeholder unik bila tidak
 * diberikan, karena kolom `users.phone` wajib terisi dan unik. Login
 * admin memakai identifier (username atau email), bukan nomor HP.
 *
 * Password di-hash dengan bcrypt 10 putaran, sama seperti
 * `src/lib/password.ts`. Aturan validasi identifier, password, nama, dan
 * nomor HP diambil langsung dari `src/validators/inputs/user.ts` supaya
 * tidak ada aturan ganda.
 *
 * Koneksi dibaca dari `DATABASE_URL`. Bila variabel itu belum ada di
 * environment, nilainya diambil dari berkas `.env.local` atau `.env`.
 */

import { hash } from 'bcryptjs';
import { Client } from 'pg';

import {
  validateIdentifier,
  validateName,
  validatePassword,
  validatePhone,
} from '../src/validators/inputs/user.ts';

import { resolveDatabaseUrl } from './lib/env.mjs';

/** Jumlah putaran bcrypt, sama dengan `src/lib/password.ts`. */
const SALT_ROUNDS = 10;

/** Panjang maksimum kolom `users.phone`. */
const PHONE_MAX_LENGTH = 20;

/**
 * Membaca argumen baris perintah menjadi pasangan kunci-nilai.
 *
 * Bentuk yang didukung: `kunci=nilai`, `--kunci=nilai`, `--kunci nilai`.
 * Argumen yang tidak berpasangan ditulis sebagai nilai posisional
 * (pertama identifier, kedua password).
 *
 * @param {string[]} argv - argumen baris perintah.
 * @returns {{ values: Record<string, string>, positional: string[] }} argumen terurai.
 */
const parseArguments = (argv) => {
  /** @type {Record<string, string>} */
  const values = {};
  /** @type {string[]} */
  const positional = [];

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];

    if (token.startsWith('--')) {
      const body = token.slice(2);
      const separator = body.indexOf('=');

      if (separator !== -1) {
        values[body.slice(0, separator)] = body.slice(separator + 1);
        continue;
      }

      const next = argv[index + 1];

      if (next !== undefined && !next.startsWith('--')) {
        values[body] = next;
        index += 1;
      } else {
        values[body] = '';
      }

      continue;
    }

    const pair = /^([A-Za-z][A-Za-z0-9-]*)=([\s\S]*)$/.exec(token);

    if (pair) {
      values[pair[1]] = pair[2];
      continue;
    }

    positional.push(token);
  }

  return { values, positional };
};

/**
 * Menurunkan username dari bagian lokal email.
 *
 * @param {string} email - alamat email.
 * @returns {string | null} username turunan, atau `null` bila tidak valid.
 */
const deriveUsername = (email) => {
  const local = email.split('@')[0] ?? '';
  const isValid = /^[a-zA-Z0-9._-]+$/.test(local) && local.length >= 3 && local.length <= 50;

  return isValid ? local : null;
};

/**
 * Membuat nomor HP placeholder yang unik dan tetap mengikuti format
 * nomor HP Indonesia, dipakai bila opsi `--phone` tidak diberikan.
 *
 * @returns {string} nomor HP placeholder.
 */
const generatePlaceholderPhone = () => {
  const suffix =
    String(Date.now()).slice(-8) + String(Math.floor(Math.random() * 1000)).padStart(3, '0');

  return `08${suffix}`.slice(0, PHONE_MAX_LENGTH);
};

/**
 * Menyusun data akun admin dari argumen baris perintah.
 *
 * @param {string[]} argv - argumen baris perintah.
 * @returns {{ identifier: string, username: string | null, email: string | null, password: string, name: string, phone: string, isPhoneProvided: boolean }} data akun.
 */
const resolveAccount = (argv) => {
  const { values, positional } = parseArguments(argv);

  const identifier = (
    values.identifier ??
    values.username ??
    values.email ??
    positional[0] ??
    ''
  ).trim();
  const password = values.password ?? positional[1] ?? '';

  if (!identifier) {
    throw new Error('Identifier wajib diisi, contoh: identifier="admin@klikkafe.id".');
  }

  if (!password) {
    throw new Error('Password wajib diisi, contoh: password="rahasia123".');
  }

  const identifierError = validateIdentifier(identifier);

  if (identifierError) throw new Error(identifierError);

  const passwordError = validatePassword(password);

  if (passwordError) throw new Error(passwordError);

  const isEmail = identifier.includes('@');
  const username = values.username
    ? values.username.trim()
    : isEmail
      ? deriveUsername(identifier)
      : identifier;
  const email = values.email ? values.email.trim() : isEmail ? identifier : null;

  if (username !== null && username !== '') {
    const usernameError = validateIdentifier(username);

    if (usernameError) throw new Error(`Username: ${usernameError}`);
  }

  if (email !== null && email !== '') {
    const emailError = validateIdentifier(email);

    if (emailError) throw new Error(`Email: ${emailError}`);
  }

  const name = (values.name ?? 'Admin KlikKafe').trim();
  const nameError = validateName(name);

  if (nameError) throw new Error(nameError);

  const isPhoneProvided = Boolean(values.phone);
  const phone = isPhoneProvided ? values.phone.trim() : generatePlaceholderPhone();

  if (isPhoneProvided) {
    const phoneError = validatePhone(phone);

    if (phoneError) throw new Error(phoneError);
  }

  return {
    identifier,
    username: username ?? null,
    email: email ?? null,
    password,
    name,
    phone,
    isPhoneProvided,
  };
};

/**
 * Memeriksa apakah nomor HP, username, atau email sudah dipakai akun lain.
 *
 * @param {Client} client - koneksi database.
 * @param {{ phone: string, username: string | null, email: string | null }} account - data akun.
 * @returns {Promise<void>} selesai bila data tidak bentrok.
 */
const ensureUnique = async (client, account) => {
  const { rows } = await client.query(
    `SELECT id, phone, username, email
       FROM users
      WHERE phone = $1
         OR (username IS NOT NULL AND LOWER(username) = LOWER($2))
         OR (email IS NOT NULL AND LOWER(email) = LOWER($3))`,
    [account.phone, account.username, account.email],
  );

  if (rows.length === 0) return;

  const conflict = rows[0];
  const details = [];

  if (conflict.phone === account.phone) details.push(`nomor HP ${account.phone}`);
  if (account.username && conflict.username?.toLowerCase() === account.username.toLowerCase()) {
    details.push(`username ${account.username}`);
  }
  if (account.email && conflict.email?.toLowerCase() === account.email.toLowerCase()) {
    details.push(`email ${account.email}`);
  }

  throw new Error(
    `Data sudah dipakai akun lain (${details.join(', ') || 'identifier yang sama'}). ` +
      'Gunakan nilai lain untuk melanjutkan.',
  );
};

/**
 * Menjalankan pembuatan akun admin.
 *
 * @returns {Promise<void>} selesai bila akun berhasil dibuat.
 */
const main = async () => {
  const argv = process.argv.slice(2);

  if (argv.includes('--help') || argv.includes('-h')) {
    console.log(
      [
        'Membuat akun admin baru di database KlikKafe.',
        '',
        'Cara pakai:',
        '  npm run admin:create identifier="admin@klikkafe.id" password="rahasia123"',
        '  npm run admin:create identifier="admin@klikkafe.id" password="rahasia123" name="Admin"',
        '',
        'Opsi (bentuk kunci=nilai):',
        '  identifier  Username atau email untuk login admin (wajib).',
        '  password    Password admin, minimal 6 karakter (wajib).',
        '  name        Nama tampilan, bawaan "Admin KlikKafe".',
        '  phone       Nomor HP, bawaan placeholder unik.',
        '  username    Username terpisah bila identifier berupa email.',
        '  email       Email terpisah bila identifier berupa username.',
      ].join('\n'),
    );

    return;
  }

  const account = resolveAccount(argv);
  const databaseUrl = await resolveDatabaseUrl();
  const passwordHash = await hash(account.password, SALT_ROUNDS);
  const client = new Client({ connectionString: databaseUrl });

  await client.connect();

  try {
    await ensureUnique(client, account);

    const { rows } = await client.query(
      `INSERT INTO users (phone, name, password_hash, role, username, email)
            VALUES ($1, $2, $3, 'admin', $4, $5)
         RETURNING id, phone, name, username, email`,
      [account.phone, account.name, passwordHash, account.username, account.email],
    );

    const created = rows[0];

    console.log('Akun admin berhasil dibuat.');
    console.log(`  Identifier : ${account.identifier}`);
    console.log(`  Username   : ${created.username ?? '-'}`);
    console.log(`  Email      : ${created.email ?? '-'}`);
    console.log(`  Nama       : ${created.name}`);
    console.log(
      `  Nomor HP   : ${created.phone}${account.isPhoneProvided ? '' : ' (placeholder)'}`,
    );
    console.log('  Password   : (disembunyikan, simpan di tempat aman)');
    console.log('');
    console.log('Login admin memakai identifier di halaman /signin.');
  } finally {
    await client.end();
  }
};

main().catch((error) => {
  if (error.code === '42P01') {
    console.error('Tabel `users` belum ada. Jalankan `npm run db:migrate` lebih dulu.');
    process.exit(1);
  }

  if (error.code === '23505') {
    console.error('Data admin sudah dipakai akun lain. Gunakan nilai berbeda.');
    process.exit(1);
  }

  console.error('Gagal membuat akun admin:', error.message);
  process.exit(1);
});
