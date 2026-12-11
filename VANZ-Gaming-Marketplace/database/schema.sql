CREATE TABLE IF NOT EXISTS products (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  game_category VARCHAR(40) NOT NULL CHECK (game_category IN ('Free Fire','Mobile Legends','PUBG Mobile')),
  rank VARCHAR(100) NOT NULL DEFAULT '-',
  level INTEGER NOT NULL DEFAULT 1 CHECK (level > 0),
  price BIGINT NOT NULL DEFAULT 0 CHECK (price >= 0),
  listing_type VARCHAR(12) NOT NULL DEFAULT 'Jual' CHECK (listing_type IN ('Jual','Rental')),
  rental_price_per_day BIGINT NOT NULL DEFAULT 0 CHECK (rental_price_per_day >= 0),
  min_rental_days INTEGER NOT NULL DEFAULT 1 CHECK (min_rental_days >= 1),
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '/images/ff-product.jpg',
  status VARCHAR(20) NOT NULL DEFAULT 'Tersedia' CHECK (status IN ('Tersedia','Terjual')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Migrasi aman untuk database VANZ yang sudah pernah dibuat.
ALTER TABLE products ADD COLUMN IF NOT EXISTS listing_type VARCHAR(12) NOT NULL DEFAULT 'Jual';
ALTER TABLE products ADD COLUMN IF NOT EXISTS rental_price_per_day BIGINT NOT NULL DEFAULT 0;
ALTER TABLE products ADD COLUMN IF NOT EXISTS min_rental_days INTEGER NOT NULL DEFAULT 1;

CREATE INDEX IF NOT EXISTS products_category_idx ON products(game_category);
CREATE INDEX IF NOT EXISTS products_created_at_idx ON products(created_at DESC);

-- Data contoh untuk demonstrasi. Jalankan sekali setelah membuat tabel.
INSERT INTO products (name, game_category, rank, level, price, description, image_url, status)
SELECT * FROM (VALUES
 ('Akun Sultan FF','Free Fire','Grandmaster',72,750000,'Akun Free Fire dengan koleksi item pilihan.','/images/ff-product.jpg','Tersedia'),
 ('Akun Epic ML','Mobile Legends','Epic',45,320000,'Akun Mobile Legends untuk pemain yang ingin melanjutkan progres.','/images/ml-product.jpg','Tersedia'),
 ('Akun Conqueror PUBG','PUBG Mobile','Conqueror',70,1200000,'Akun PUBG Mobile dengan rank Conqueror.','/images/pubg-product.jpg','Tersedia'),
 ('Akun Legend FF','Free Fire','Heroic',69,550000,'Akun Free Fire dengan berbagai item menarik.','/images/ff-product-2.jpg','Tersedia')
) AS v(name,game_category,rank,level,price,description,image_url,status)
WHERE NOT EXISTS (SELECT 1 FROM products);

INSERT INTO products (name, game_category, rank, level, price, listing_type, rental_price_per_day, min_rental_days, description, image_url, status)
SELECT 'Rental Akun Mythic ML','Mobile Legends','Mythical Glory',65,0,'Rental',15000,2,'Akun Mobile Legends untuk rental. Minimal sewa dua hari. Ketersediaan dikonfirmasi admin.','/images/ml-product.jpg','Tersedia'
WHERE NOT EXISTS (SELECT 1 FROM products WHERE name = 'Rental Akun Mythic ML');
