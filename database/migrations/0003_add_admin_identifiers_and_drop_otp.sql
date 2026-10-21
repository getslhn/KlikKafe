-- Migration 0003: Add admin identifiers and remove OTP columns
--
-- 1. Admin login memakai "username atau email" (bukan nomor HP).
-- 2. Pelanggan login memakai nomor HP + password, sehingga alur OTP
--    beserta kolomnya di `auth_sessions` dihapus.

-- Kolom identifier untuk akun admin
ALTER TABLE users ADD COLUMN IF NOT EXISTS username VARCHAR(50);
ALTER TABLE users ADD COLUMN IF NOT EXISTS email VARCHAR(150);

-- Unik secara case-insensitive; hanya berlaku bila nilainya diisi
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username ON users (LOWER(username))
    WHERE username IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users (LOWER(email))
    WHERE email IS NOT NULL;

-- Alur OTP pelanggan diganti login nomor HP + password
ALTER TABLE auth_sessions DROP COLUMN IF EXISTS otp_code;
ALTER TABLE auth_sessions DROP COLUMN IF EXISTS otp_expires_at;
ALTER TABLE auth_sessions DROP COLUMN IF EXISTS otp_attempts;
