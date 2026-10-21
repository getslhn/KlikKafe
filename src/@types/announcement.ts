/** sasaran penerima pengumuman. */
export type AnnouncementTarget = 'all' | 'admin' | 'customer';

/** Baris tabel `announcements`. */
export type Announcement = {
  id: string;
  title: string;
  body: string;
  target_role: AnnouncementTarget;
  is_active: boolean;
  created_by: string | null;
  created_at: Date;
  updated_at: Date;
};

/** Pengumuman beserta penanda sudah dibaca untuk satu pengguna. */
export type AnnouncementView = Announcement & {
  /** Apakah pengumuman sudah dibaca pengguna. */
  is_read: boolean;
};

/** Input hasil validasi untuk menyimpan pengumuman. */
export type AnnouncementInput = {
  /** ID pengumuman saat menyunting, `null` saat membuat baru. */
  id: string | null;
  /** Judul pengumuman. */
  title: string;
  /** Isi pengumuman. */
  body: string;
  /** Sasaran penerima pengumuman. */
  targetRole: AnnouncementTarget;
  /** Apakah pengumuman masih ditayangkan. */
  isActive: boolean;
};
