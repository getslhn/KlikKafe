import { pool } from '@/lib/pg';

import type { CustomerProfile } from '@/@types/user';

/**
 * Mengambil data profil pelanggan (tanpa data sensitif).
 *
 * @param id - ID pelanggan.
 * @returns profil pelanggan, atau `undefined` bila tidak ada.
 */
export const getCustomerProfile = async (id: string): Promise<CustomerProfile | undefined> => {
  const result = await pool.query<CustomerProfile>(
    `
    SELECT id, name, phone, stamp_count, created_at
      FROM users
     WHERE id = $1 AND role = 'customer'
    `,
    [id],
  );

  return result.rows[0];
};
