import { AppError } from '@/helpers/appError';
import { pool, withTransaction } from '@/lib/pg';

import type { MenuCategory, MenuItem, MenuItemOption } from '@/@types/catalog';

/** Item menu dengan nama kategori (untuk halaman kelola menu). */
export type AdminMenuItem = MenuItem & {
  /** Nama kategori item. */
  category_name: string;
};

/**
 * Mengambil seluruh kategori menu (termasuk yang tanpa item).
 *
 * @returns daftar kategori.
 */
export const listAllCategories = async (): Promise<MenuCategory[]> => {
  const result = await pool.query<MenuCategory>(
    `
    SELECT id, name, slug, sort_order FROM menu_categories ORDER BY sort_order, name
    `,
  );

  return result.rows;
};

/**
 * Mengambil seluruh item menu untuk halaman kelola menu.
 *
 * @returns daftar item beserta kategori dan opsinya.
 */
export const listAdminMenuItems = async (): Promise<AdminMenuItem[]> => {
  const result = await pool.query<AdminMenuItem>(
    `
    SELECT i.id, i.category_id, c.name AS category_name, i.name, i.description, i.price,
           i.image_url, i.is_available, i.sort_order
      FROM menu_items i
      JOIN menu_categories c ON c.id = i.category_id
     ORDER BY c.sort_order, i.sort_order, i.name
    `,
  );

  const items = result.rows;

  if (items.length === 0) return items;

  const optionsResult = await pool.query<MenuItemOption>(
    `
    SELECT id, item_id, name, values, sort_order
      FROM menu_item_options
     WHERE item_id = ANY($1::uuid[])
     ORDER BY sort_order, name
    `,
    [items.map((item) => item.id)],
  );

  const grouped = new Map<string, MenuItemOption[]>();

  for (const option of optionsResult.rows) {
    const list = grouped.get(option.item_id) ?? [];

    list.push(option);
    grouped.set(option.item_id, list);
  }

  return items.map((item) => ({ ...item, options: grouped.get(item.id) ?? [] }));
};

/**
 * Menyimpan item menu baru atau memperbarui yang ada.
 *
 * Opsi item diganti seluruhnya agar tidak ada opsi nyassa yang tertinggal.
 *
 * @param input - data item menu.
 * @returns item menu yang tersimpan.
 */
export const upsertMenuItem = async (input: {
  id: string | null;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  isAvailable: boolean;
  options: Array<{ name: string; values: string[] }>;
}): Promise<AdminMenuItem> => {
  return withTransaction(async (client) => {
    const result = input.id
      ? await client.query<{ id: string }>(
          `
          UPDATE menu_items
             SET category_id = $2,
                 name = $3,
                 description = $4,
                 price = $5,
                 is_available = $6,
                 updated_at = NOW()
           WHERE id = $1
           RETURNING id
          `,
          [
            input.id,
            input.categoryId,
            input.name,
            input.description,
            input.price,
            input.isAvailable,
          ],
        )
      : await client.query<{ id: string }>(
          `
          INSERT INTO menu_items (category_id, name, description, price, is_available)
          VALUES ($1, $2, $3, $4, $5)
          RETURNING id
          `,
          [input.categoryId, input.name, input.description, input.price, input.isAvailable],
        );

    const itemId = result.rows[0]?.id;

    if (!itemId) throw new AppError('NOT_FOUND');

    await client.query(`DELETE FROM menu_item_options WHERE item_id = $1`, [itemId]);

    for (const [index, option] of input.options.entries()) {
      await client.query(
        `
        INSERT INTO menu_item_options (item_id, name, values, sort_order)
        VALUES ($1, $2, $3, $4)
        `,
        [itemId, option.name, option.values, index + 1],
      );
    }

    const saved = await client.query<AdminMenuItem>(
      `
      SELECT i.id, i.category_id, c.name AS category_name, i.name, i.description, i.price,
             i.image_url, i.is_available, i.sort_order
        FROM menu_items i
        JOIN menu_categories c ON c.id = i.category_id
       WHERE i.id = $1
      `,
      [itemId],
    );

    const item = saved.rows[0];

    if (!item) throw new AppError('INTERNAL');

    const optionsResult = await client.query<MenuItemOption>(
      `
      SELECT id, item_id, name, values, sort_order
        FROM menu_item_options
       WHERE item_id = $1
       ORDER BY sort_order, name
      `,
      [itemId],
    );

    return { ...item, options: optionsResult.rows };
  });
};

/**
 * Mengubah ketersediaan item menu (tandai habis atau stok kembali).
 *
 * @param itemId - ID item.
 * @param isAvailable - `false` berarti ditandai habis.
 * @returns nama item bila item ditemukan dan diubah, `null` bila tidak ada.
 */
export const setItemAvailability = async (
  itemId: string,
  isAvailable: boolean,
): Promise<string | null> => {
  const result = await pool.query<{ name: string }>(
    `
    UPDATE menu_items SET is_available = $2, updated_at = NOW() WHERE id = $1
    RETURNING name
    `,
    [itemId, isAvailable],
  );

  return result.rows[0]?.name ?? null;
};
