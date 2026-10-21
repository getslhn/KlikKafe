/** Baris tabel `audit_logs`. */
export type AuditLog = {
  id: string;
  /** ID pelaku aksi (bisa `null` bila akun sudah dihapus). */
  actor_id: string | null;
  /** Nama pelaku aksi. */
  actor_name: string;
  /** Kode aktivitas, contoh: `order.status_updated`. */
  action: string;
  /** Jenis objek yang diubah, contoh: `order`. */
  entity_type: string;
  /** ID objek yang diubah. */
  entity_id: string;
  /** Keterangan singkat perubahan. */
  detail: string;
  /** Waktu pencatatan. */
  created_at: Date;
};
