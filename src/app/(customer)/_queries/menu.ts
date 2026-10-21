import { pool } from '@/lib/pg';

import type { MenuCategory, MenuItem, MenuItemOption } from '@/@types/catalog';

/**
 * Mengambil seluruh kategori menu yang punya minimal satu item.
 *
 * @returns daftar kategori terurut.
 */
export const listMenuCategories = async (): Promise<MenuCategory[]> => {
  const result = await pool.query<MenuCategory>(
    `
    SELECT c.id, c.name, c.slug, c.sort_order
      FROM menu_categories c
      JOIN menu_items i ON i.category_id = c.id
     GROUP BY c.id, c.name, c.slug, c.sort_order
     ORDER BY c.sort_order, c.name
    `,
  );

  return result.rows;
};

/**
 * Mengambil opsi item untuk sekumpulan item sekaligus.
 *
 * @param itemIds - daftar ID item.
 * @returns peta ID item ke daftar opsi.
 */
const listItemOptions = async (itemIds: string[]): Promise<Map<string, MenuItemOption[]>> => {
  if (itemIds.length === 0) return new Map();

  const result = await pool.query<MenuItemOption>(
    `
    SELECT id, item_id, name, values, sort_order
      FROM menu_item_options
     WHERE item_id = ANY($1::uuid[])
     ORDER BY sort_order, name
    `,
    [itemIds],
  );

  const grouped = new Map<string, MenuItemOption[]>();

  for (const option of result.rows) {
    const list = grouped.get(option.item_id) ?? [];

    list.push(option);
    grouped.set(option.item_id, list);
  }

  return grouped;
};

/**
 * Mengambil daftar item menu dengan filter kategori dan pencarian.
 *
 * @param options - slug kategori (`null`/`'all'` = semua), kata kunci
 * pencarian, dan apakah hanya item yang tersedia.
 * @returns daftar item menu lengkap dengan opsinya.
 */
export const listMenuItems = async (options: {
  categorySlug?: string | null;
  search?: string | null;
  onlyAvailable?: boolean;
}): Promise<MenuItem[]> => {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (options.categorySlug && options.categorySlug !== 'all') {
    params.push(options.categorySlug);
    conditions.push(`c.slug = $${params.length}`);
  }

  if (options.search) {
    params.push(`%${options.search}%`);
    conditions.push(`(i.name ILIKE $${params.length} OR i.description ILIKE $${params.length})`);
  }

  if (options.onlyAvailable) conditions.push('i.is_available = TRUE');

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const result = await pool.query<MenuItem>(
    `
    SELECT i.id, i.category_id, i.name, i.description, i.price, i.image_url,
           i.is_available, i.sort_order
      FROM menu_items i
      JOIN menu_categories c ON c.id = i.category_id
      ${where}
     ORDER BY c.sort_order, i.sort_order, i.name
    `,
    params,
  );

  const items = result.rows;

  if (items.length === 0) return items;

  const optionMap = await listItemOptions(items.map((item) => item.id));

  return items.map((item) => ({ ...item, options: optionMap.get(item.id) ?? [] }));
};

/**
 * Mengambil satu item menu beserta opsinya.
 *
 * @param id - ID item.
 * @returns item menu, atau `undefined` bila tidak ada.
 */
export const getMenuItemById = async (id: string): Promise<MenuItem | undefined> => {
  const result = await pool.query<MenuItem>(
    `
    SELECT i.id, i.category_id, i.name, i.description, i.price, i.image_url,
           i.is_available, i.sort_order
      FROM menu_items i
     WHERE i.id = $1
    `,
    [id],
  );

  const item = result.rows[0];

  if (!item) return undefined;

  const optionMap = await listItemOptions([item.id]);

  return { ...item, options: optionMap.get(item.id) ?? [] };
};
