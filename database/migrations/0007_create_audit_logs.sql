-- Migration 0007: Audit log
--
-- 1. Catatan aktivitas mutasi (pesanan, pelanggan, promo, poin, artikel)
--    supaya perubahan data bisa ditelusuri kembali.
-- 2. Penulisan audit log tidak boleh menggagalkan aksi utama, jadi tabel
--    ini hanya menyimpan data, tanpa foreign key wajib.

-- Catatan aktivitas mutasi
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
    actor_name VARCHAR(100) NOT NULL DEFAULT '',
    action VARCHAR(50) NOT NULL,
    entity_type VARCHAR(30) NOT NULL DEFAULT '',
    entity_id VARCHAR(60) NOT NULL DEFAULT '',
    detail TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
