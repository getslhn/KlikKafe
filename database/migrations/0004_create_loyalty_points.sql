-- Migration 0004: Loyalty points
--
-- 1. Poin loyalitas pelanggan disimpan sebagai ledger transaksi, sehingga
--    saldo selalu bisa ditelusuri (sumber poin dan pemakaiannya).
-- 2. Nilai poin per aktivitas dikelola lewat tabel `point_rules`, jadi
--    angka poin tidak perlu diubah di source code.

-- Aturan poin per aktivitas (dinamis, dikelola admin)
CREATE TABLE IF NOT EXISTS point_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) NOT NULL UNIQUE,
    label VARCHAR(100) NOT NULL,
    points INTEGER NOT NULL CHECK (points >= 0),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Ledger transaksi poin pelanggan
CREATE TABLE IF NOT EXISTS point_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL CHECK (type IN ('earn', 'redeem', 'adjust')),
    points INTEGER NOT NULL CHECK (points <> 0),
    description VARCHAR(200) NOT NULL DEFAULT '',
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_point_transactions_user
    ON point_transactions(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_point_transactions_order
    ON point_transactions(order_id);
