-- Migration 0005: Promo and point redemption
--
-- 1. Promo adalah hadiah yang bisa ditukar pelanggan dengan poin.
-- 2. Setiap penukaran dicatat di tabel `redemptions` dan mengurangi saldo
--    poin lewat ledger `point_transactions`.

-- Promo yang bisa ditukar dengan poin
CREATE TABLE IF NOT EXISTS promos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    points_cost INTEGER NOT NULL CHECK (points_cost > 0),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Riwayat penukaran promo oleh pelanggan
CREATE TABLE IF NOT EXISTS redemptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    promo_id UUID NOT NULL REFERENCES promos(id) ON DELETE CASCADE,
    promo_name VARCHAR(100) NOT NULL,
    points_cost INTEGER NOT NULL CHECK (points_cost > 0),
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'fulfilled', 'rejected')),
    note TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_redemptions_user ON redemptions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_redemptions_status ON redemptions(status);

-- Ledger poin mencatat promo dan penukaran terkait
ALTER TABLE point_transactions ADD COLUMN IF NOT EXISTS promo_id UUID
    REFERENCES promos(id) ON DELETE SET NULL;
ALTER TABLE point_transactions ADD COLUMN IF NOT EXISTS redemption_id UUID
    REFERENCES redemptions(id) ON DELETE SET NULL;
