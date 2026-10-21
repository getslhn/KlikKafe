-- Seed data untuk pengembangan lokal.
--
-- Akun admin bawaan (HAPUS/ganti kredensial sebelum production):
--   Nomor HP : 08123456789
--   Password : KlikKafe123
--
-- Jalankan setelah schema.sql. Perintah ini idempoten.

INSERT INTO users (phone, name, password_hash, role)
VALUES (
    '08123456789',
    'Admin KlikKafe',
    '$2b$10$5DzgqmCrCFXLYl8m5IFOw.gBfABD0eQpr6pP1M6AgBKhtIWpyo4i2',
    'admin'
)
ON CONFLICT (phone) DO UPDATE
SET name = EXCLUDED.name,
    password_hash = EXCLUDED.password_hash,
    role = EXCLUDED.role,
    updated_at = NOW();

-- Akun pelanggan contoh (login lewat OTP).
INSERT INTO users (phone, name, password_hash, role)
VALUES (
    '081298765432',
    'Budi Santoso',
    '$2b$10$5DzgqmCrCFXLYl8m5IFOw.gBfABD0eQpr6pP1M6AgBKhtIWpyo4i2',
    'customer'
)
ON CONFLICT (phone) DO UPDATE
SET name = EXCLUDED.name,
    updated_at = NOW();
