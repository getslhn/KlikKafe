-- Migration 0006: Announcements, articles, and cafe settings
--
-- 1. Pengumuman (announcement) untuk(admin dan pelanggan), dengan penanda
--    baca per pengguna supaya bisa menghitung notifikasi belum dibaca.
-- 2. Artikel (informasi cafe) yang dikelola admin dan dibaca pelanggan.
-- 3. Pengaturan cafe sederhana (key-value), dipakai untuk menyalakan atau
--    mematikan papan peringkat poin.

-- Pengumuman cafe
CREATE TABLE IF NOT EXISTS announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(150) NOT NULL,
    body TEXT NOT NULL,
    target_role VARCHAR(20) NOT NULL DEFAULT 'customer'
        CHECK (target_role IN ('all', 'admin', 'customer')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_announcements_target ON announcements(target_role, is_active);

-- Penanda pengumuman yang sudah dibaca pengguna
CREATE TABLE IF NOT EXISTS announcement_reads (
    announcement_id UUID NOT NULL REFERENCES announcements(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    read_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (announcement_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_announcement_reads_user ON announcement_reads(user_id);

-- Artikel informasi cafe
CREATE TABLE IF NOT EXISTS articles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(150) NOT NULL,
    slug VARCHAR(180) NOT NULL UNIQUE,
    content TEXT NOT NULL,
    category VARCHAR(20) NOT NULL DEFAULT 'INFO'
        CHECK (category IN ('PROMO', 'TIPS', 'CERITA', 'INFO')),
    status VARCHAR(20) NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'published')),
    published_at TIMESTAMPTZ,
    author_id UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_articles_status ON articles(status, published_at DESC);

-- Pengaturan cafe (key-value)
CREATE TABLE IF NOT EXISTS cafe_settings (
    key VARCHAR(50) PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
