-- Seed data untuk pengembangan lokal.
--
-- Akun admin bawaan (HAPUS/ganti kredensial sebelum production):
--   Username : admin
--   Email    : admin@klikkafe.id
--   Password : KlikKafe123
--
-- Jalankan setelah schema.sql. Perintah ini idempoten.

INSERT INTO users (phone, name, password_hash, role, username, email)
VALUES (
    '08123456789',
    'Admin KlikKafe',
    '$2b$10$is6oflDMzJqNkXjr672q4OV2S6rdaJoX8oI4.exxLu.GW4yg4sH6i',
    'admin',
    'admin',
    'admin@klikkafe.id'
)
ON CONFLICT (phone) DO UPDATE
SET name = EXCLUDED.name,
    password_hash = EXCLUDED.password_hash,
    role = EXCLUDED.role,
    username = EXCLUDED.username,
    email = EXCLUDED.email,
    updated_at = NOW();

-- Akun pelanggan contoh (login dengan nomor HP + password).
--
--   Nomor HP : 081298765432
--   Password : KlikKafe123
--
INSERT INTO users (phone, name, password_hash, role)
VALUES (
    '081298765432',
    'Budi Santoso',
    '$2b$10$Ak0x9fdpcZJR3sn8Gn//mOW1U5tpTOF0PbEsPdvFoJ1A6mGzc6HzG',
    'customer'
)
ON CONFLICT (phone) DO UPDATE
SET name = EXCLUDED.name,
    password_hash = EXCLUDED.password_hash,
    updated_at = NOW();

-- Kategori menu
INSERT INTO menu_categories (name, slug, sort_order)
VALUES
    ('Kopi', 'coffee', 1),
    ('Non-Kopi', 'non-coffee', 2),
    ('Makanan', 'food', 3)
ON CONFLICT (slug) DO UPDATE
SET name = EXCLUDED.name,
    sort_order = EXCLUDED.sort_order;

-- Item menu
INSERT INTO menu_items (category_id, name, description, price, sort_order)
SELECT c.id, v.name, v.description, v.price, v.sort_order
  FROM (VALUES
    ('coffee', 'Espresso', 'Kopi hitam pekat dengan crema kental', 18000, 1),
    ('coffee', 'Cappuccino', 'Espresso, susu steamed, dan busa lembut', 25000, 2),
    ('coffee', 'Cafe Latte', 'Espresso dengan susu dan busa tipis', 27000, 3),
    ('coffee', 'Manual Brew', 'Kopi diseduh manual dengan teknik pour over', 32000, 4),
    ('non-coffee', 'Matcha Latte', 'Matcha premium dengan susu segar', 29000, 1),
    ('non-coffee', 'Cokelat Panas', 'Cokelat premium pekat, ukuran sedang', 25000, 2),
    ('non-coffee', 'Teh Melati', 'Teh melati wangi pilihan', 15000, 3),
    ('food', 'Croissant', 'Croissant mentega panggang setiap pagi', 22000, 1),
    ('food', 'Nasi Goreng', 'Nasi goreng khas dengan saus dan telur', 32000, 2),
    ('food', 'Roti Bakar Cokelat', 'Roti bakar dengan selai dan cokelat', 20000, 3)
) AS v(category_slug, name, description, price, sort_order)
  JOIN menu_categories c ON c.slug = v.category_slug
 WHERE NOT EXISTS (
    SELECT 1
      FROM menu_items m
     WHERE m.name = v.name
       AND m.category_id = c.id
 );

-- Opsi item
INSERT INTO menu_item_options (item_id, name, values, sort_order)
SELECT i.id, v.option_name, v.option_values, v.sort_order
  FROM (VALUES
    ('Cappuccino', 'Ukuran', ARRAY['Single', 'Double'], 1),
    ('Cappuccino', 'Suhu', ARRAY['Panas', 'Es'], 2),
    ('Cafe Latte', 'Ukuran', ARRAY['Regular', 'Large'], 1),
    ('Cafe Latte', 'Suhu', ARRAY['Panas', 'Es'], 2),
    ('Matcha Latte', 'Suhu', ARRAY['Panas', 'Es'], 1),
    ('Manual Brew', 'Metode', ARRAY['Pour Over', 'V60', 'Aeropress'], 1)
  ) AS v(item_name, option_name, option_values, sort_order)
  JOIN menu_items i ON i.name = v.item_name
 WHERE NOT EXISTS (
    SELECT 1
      FROM menu_item_options o
     WHERE o.item_id = i.id
       AND o.name = v.option_name
 );

-- Meja
INSERT INTO cafe_tables (code, capacity, status)
VALUES
    ('A1', 2, 'available'),
    ('A2', 2, 'available'),
    ('A3', 4, 'available'),
    ('A4', 4, 'available'),
    ('B1', 6, 'available'),
    ('B2', 8, 'available')
ON CONFLICT (code) DO UPDATE
SET capacity = EXCLUDED.capacity,
    updated_at = NOW();

-- Pesanan contoh
INSERT INTO orders (order_number, customer_id, customer_name, order_type, status, total, payment_method, is_paid)
SELECT 'ORD-20241215-001', u.id, u.name, 'dine_in', 'ready', 73000, 'manual', FALSE
  FROM users u
 WHERE u.phone = '081298765432'
ON CONFLICT (order_number) DO NOTHING;

INSERT INTO order_items (order_id, item_id, name, price, quantity, options)
SELECT o.id, i.id, 'Cappuccino', i.price, 2, '[{"name":"Ukuran","value":"Single"}]'::jsonb
  FROM orders o
  JOIN menu_items i ON i.name = 'Cappuccino'
 WHERE o.order_number = 'ORD-20241215-001'
   AND NOT EXISTS (
    SELECT 1
      FROM order_items oi
     WHERE oi.order_id = o.id
       AND oi.item_id = i.id
   );

-- Booking contoh
-- Booking contoh (dengan penanda agar seed tetap idempoten).
INSERT INTO bookings (customer_id, customer_name, table_id, booking_date, booking_time, party_size, notes, status)
SELECT u.id, u.name, t.id, CURRENT_DATE, '18:30', 4, 'Booking contoh', 'pending'
  FROM users u
  JOIN cafe_tables t ON t.code = 'A3'
 WHERE u.phone = '081298765432'
   AND NOT EXISTS (
    SELECT 1
      FROM bookings b
     WHERE b.customer_id = u.id
       AND b.notes = 'Booking contoh'
   );

-- Aturan poin (nilai bisa diubah admin lewat dasbor)
INSERT INTO point_rules (code, label, points, is_active)
VALUES
    ('order_completed', 'Poin per pesanan selesai', 10, TRUE),
    ('stamp_full', 'Bonus saat kartu stamp penuh', 50, TRUE)
ON CONFLICT (code) DO UPDATE
SET label = EXCLUDED.label,
    points = EXCLUDED.points,
    updated_at = NOW();

-- Pengaturan cafe
INSERT INTO cafe_settings (key, value)
VALUES ('leaderboard_visible', 'true')
ON CONFLICT (key) DO UPDATE
SET value = EXCLUDED.value,
    updated_at = NOW();

-- Artikel contoh (dengan penanda slug agar seed tetap idempoten)
INSERT INTO articles (title, slug, content, category, status, published_at)
VALUES
    (
        'Tips Seduh Manual Brew yang Enak',
        'tips-seduh-manual-brew',
        'Gunakan air 92 derajat, tampung air secukupnya, dan tuang perlahan agar kopi mellow.',
        'TIPS',
        'published',
        NOW()
    ),
    (
        'Promo Kopi Hemat Setiap Hari Kerja',
        'promo-kopi-hemat',
        'Tunjukkan kartu stamp yang sudah terisi 5 stamp untuk potongan harga saat jam sibuk.',
        'PROMO',
        'published',
        NOW()
    )
ON CONFLICT (slug) DO NOTHING;

-- Pengumuman contoh (dengan penanda judul agar seed tetap idempoten)
INSERT INTO announcements (title, body, target_role, is_active)
SELECT 'Selamat datang di KlikKafe',
       'Kumpulkan stamp dan tukarkan poin loyalitas dengan promo pilihan kami.',
       'customer',
       TRUE
WHERE NOT EXISTS (
    SELECT 1
      FROM announcements
     WHERE title = 'Selamat datang di KlikKafe'
);
