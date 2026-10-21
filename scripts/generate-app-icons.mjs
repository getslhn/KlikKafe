/**
 * Generator ikon aplikasi (PWA).
 *
 * Menghasilkan berkas PNG dan ICO untuk manifest PWA, favicon, dan
 * apple-touch-icon. Tidak memakai dependency eksternal: PNG ditulis manual
 * memakai `zlib` bawaan Node.js.
 *
 * Jalankan dengan: `node scripts/generate-app-icons.mjs`
 */

import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = join(rootDir, 'public');
const iconsDir = join(publicDir, 'icons');

/** Warna latar (primary KlikKafe). */
const BACKGROUND = [0x3f, 0x7d, 0x58];
/** Warna glyph (putih). */
const GLYPH = [0xff, 0xff, 0xff];

/** Jumlah sampel per piksel (4x4) untuk anti-aliasing. */
const SAMPLES = 4;

/**
 * Menghitung tabel CRC32 (standar PNG).
 *
 * @returns tabel CRC32 256 elemen.
 */
const buildCrcTable = () => {
  const table = new Uint32Array(256);

  for (let n = 0; n < 256; n += 1) {
    let c = n;

    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }

    table[n] = c >>> 0;
  }

  return table;
};

const CRC_TABLE = buildCrcTable();

/**
 * Menghitung nilai CRC32 dari data.
 *
 * @param {Uint8Array} data - byte yang dihitung.
 * @returns {number} nilai CRC32.
 */
const crc32 = (data) => {
  let crc = 0xffffffff;

  for (const byte of data) {
    crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }

  return (crc ^ 0xffffffff) >>> 0;
};

/**
 * Membuat satu chunk PNG.
 *
 * @param {string} type - empat karakter tipe chunk.
 * @param {Uint8Array} data - isi chunk.
 * @returns {Buffer} byte chunk lengkap.
 */
const chunk = (type, data) => {
  const typeBytes = Buffer.from(type, 'ascii');
  const length = Buffer.alloc(4);

  length.writeUInt32BE(data.length, 0);

  const crcInput = Buffer.concat([typeBytes, data]);
  const crc = Buffer.alloc(4);

  crc.writeUInt32BE(crc32(crcInput), 0);

  return Buffer.concat([length, typeBytes, data, crc]);
};

/**
 * Memeriksa apakah titik berada di dalam persegi panjang membulat.
 *
 * @returns {boolean} true bila titik berada di dalam bentuk.
 */
const inRoundedRect = (x, y, left, top, right, bottom, r) => {
  if (x < left || x > right || y < top || y > bottom) return false;

  const cx = Math.min(Math.max(x, left + r), right - r);
  const cy = Math.min(Math.max(y, top + r), bottom - r);

  const dx = x - cx;
  const dy = y - cy;

  return dx * dx + dy * dy <= r * r;
};

/**
 * Memeriksa apakah titik berada di dalam cangkir berbentuk trapesium.
 *
 * @returns {boolean} true bila titik berada di dalam cangkir.
 */
const inCup = (x, y) => {
  if (y < 0.42 || y > 0.66) return false;

  const t = (y - 0.42) / (0.66 - 0.42);
  const left = 0.3 + t * 0.06;
  const right = 0.62 - t * 0.06;

  return x >= left && x <= right;
};

/**
 * Memeriksa apakah titik berada di dalam cincin (handle cangkir).
 *
 * @returns {boolean} true bila titik berada di dalam cincin.
 */
const inHandle = (x, y) => {
  const dx = x - 0.655;
  const dy = y - 0.5;
  const distance = Math.sqrt(dx * dx + dy * dy);

  return distance <= 0.078 && distance >= 0.048;
};

/**
 * Menggambar ikon ke buffer piksel RGBA.
 *
 * @param {number} size - ukuran sisi ikon dalam piksel.
 * @param {boolean} maskable - apakah ikon memakai latar penuh (maskable).
 * @returns {Buffer} buffer piksel RGBA.
 */
const renderIcon = (size, maskable) => {
  const pixels = Buffer.alloc(size * size * 4);
  const radius = maskable ? 0 : 0.22;

  for (let py = 0; py < size; py += 1) {
    for (let px = 0; px < size; px += 1) {
      let backgroundHits = 0;
      let glyphHits = 0;

      for (let sy = 0; sy < SAMPLES; sy += 1) {
        for (let sx = 0; sx < SAMPLES; sx += 1) {
          const x = (px + (sx + 0.5) / SAMPLES) / size;
          const y = (py + (sy + 0.5) / SAMPLES) / size;

          const isBackground = maskable ? true : inRoundedRect(x, y, 0, 0, 1, 1, radius);

          if (!isBackground) continue;

          backgroundHits += 1;

          const isCup = inCup(x, y);
          const isHandle = inHandle(x, y);
          const isSaucer = inRoundedRect(x, y, 0.26, 0.7, 0.68, 0.745, 0.022);
          const isSteam =
            inRoundedRect(x, y, 0.4, 0.26, 0.435, 0.36, 0.017) ||
            inRoundedRect(x, y, 0.5, 0.22, 0.535, 0.34, 0.017);

          if (isCup || isHandle || isSaucer || isSteam) glyphHits += 1;
        }
      }

      const total = SAMPLES * SAMPLES;
      const offset = (py * size + px) * 4;

      if (backgroundHits === 0) {
        pixels[offset] = 0;
        pixels[offset + 1] = 0;
        pixels[offset + 2] = 0;
        pixels[offset + 3] = 0;

        continue;
      }

      const glyphRatio = glyphHits / backgroundHits;
      const alpha = backgroundHits / total;

      pixels[offset] = Math.round(BACKGROUND[0] * (1 - glyphRatio) + GLYPH[0] * glyphRatio);
      pixels[offset + 1] = Math.round(BACKGROUND[1] * (1 - glyphRatio) + GLYPH[1] * glyphRatio);
      pixels[offset + 2] = Math.round(BACKGROUND[2] * (1 - glyphRatio) + GLYPH[2] * glyphRatio);
      pixels[offset + 3] = Math.round(alpha * 255);
    }
  }

  return pixels;
};

/**
 * Mengubah buffer piksel RGBA menjadi berkas PNG.
 *
 * @param {number} size - ukuran sisi ikon dalam piksel.
 * @param {Buffer} pixels - buffer piksel RGBA.
 * @returns {Buffer} buffer PNG.
 */
const encodePng = (size, pixels) => {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  const ihdr = Buffer.alloc(13);

  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr.writeUInt8(8, 8);
  ihdr.writeUInt8(6, 9);
  ihdr.writeUInt8(0, 10);
  ihdr.writeUInt8(0, 11);
  ihdr.writeUInt8(0, 12);

  const raw = Buffer.alloc((size * 4 + 1) * size);

  for (let y = 0; y < size; y += 1) {
    raw[y * (size * 4 + 1)] = 0;
    pixels.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }

  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
};

/**
 * Membungkus PNG menjadi berkas ICO (format Vista+).
 *
 * @param {number} size - ukuran sisi ikon dalam piksel.
 * @param {Buffer} png - buffer PNG.
 * @returns {Buffer} buffer ICO.
 */
const encodeIco = (size, png) => {
  const header = Buffer.alloc(6);

  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(1, 4);

  const entry = Buffer.alloc(16);

  entry.writeUInt8(size >= 256 ? 0 : size, 0);
  entry.writeUInt8(size >= 256 ? 0 : size, 1);
  entry.writeUInt8(0, 2);
  entry.writeUInt8(0, 3);
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(png.length, 8);
  entry.writeUInt32LE(22, 12);

  return Buffer.concat([header, entry, png]);
};

mkdirSync(iconsDir, { recursive: true });

const targets = [
  { file: join(iconsDir, 'icon-192.png'), size: 192, maskable: false },
  { file: join(iconsDir, 'icon-512.png'), size: 512, maskable: false },
  { file: join(iconsDir, 'icon-maskable-512.png'), size: 512, maskable: true },
  { file: join(publicDir, 'apple-touch-icon.png'), size: 180, maskable: false },
  { file: join(publicDir, 'favicon.ico'), size: 32, maskable: false, ico: true },
];

for (const target of targets) {
  const pixels = renderIcon(target.size, target.maskable);
  const png = encodePng(target.size, pixels);

  writeFileSync(target.file, target.ico ? encodeIco(target.size, png) : png);

  console.log(`[OK] ${target.file}`);
}
