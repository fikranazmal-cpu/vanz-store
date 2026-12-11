import { neon } from "@neondatabase/serverless";

/** Lazy initialization keeps the project buildable before Marketplace env vars are added. */
export function getSql() {
  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL belum diatur. Hubungkan Neon Postgres dari Vercel Marketplace.");
  }
  return neon(connectionString);
}

export function databaseConfigured() {
  return Boolean(process.env.DATABASE_URL || process.env.POSTGRES_URL);
}

let ready: Promise<void> | null = null;

/**
 * Membuat tabel `products` otomatis (aman dijalankan berulang kali).
 * Jadi tidak perlu lagi menjalankan database/schema.sql secara manual.
 */
export function ensureTable() {
  if (!ready) {
    ready = (async () => {
      const sql = getSql();
      await sql`CREATE TABLE IF NOT EXISTS products (
        id BIGSERIAL PRIMARY KEY,
        name VARCHAR(160) NOT NULL,
        game_category VARCHAR(40) NOT NULL,
        rank VARCHAR(100) NOT NULL DEFAULT '-',
        level INTEGER NOT NULL DEFAULT 1,
        price BIGINT NOT NULL DEFAULT 0,
        listing_type VARCHAR(12) NOT NULL DEFAULT 'Jual',
        rental_price_per_day BIGINT NOT NULL DEFAULT 0,
        min_rental_days INTEGER NOT NULL DEFAULT 1,
        description TEXT NOT NULL DEFAULT '',
        image_url TEXT NOT NULL DEFAULT '/images/ff-product.jpg',
        status VARCHAR(20) NOT NULL DEFAULT 'Tersedia',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`;
      await sql`ALTER TABLE products ADD COLUMN IF NOT EXISTS listing_type VARCHAR(12) NOT NULL DEFAULT 'Jual'`;
      await sql`ALTER TABLE products ADD COLUMN IF NOT EXISTS rental_price_per_day BIGINT NOT NULL DEFAULT 0`;
      await sql`ALTER TABLE products ADD COLUMN IF NOT EXISTS min_rental_days INTEGER NOT NULL DEFAULT 1`;
      await sql`CREATE INDEX IF NOT EXISTS products_category_idx ON products(game_category)`;
      await sql`CREATE INDEX IF NOT EXISTS products_created_at_idx ON products(created_at DESC)`;
    })().catch((e) => {
      ready = null; // coba lagi pada permintaan berikutnya
      throw e;
    });
  }
  return ready;
}

/** Pesan error yang menjelaskan penyebab sebenarnya. */
export function dbErrorMessage(e: unknown) {
  const msg = e instanceof Error ? e.message : String(e);
  if (/DATABASE_URL belum/.test(msg)) return "DATABASE_URL belum diatur. Isi di .env.local (lokal) atau Environment Variables Vercel, lalu restart/redeploy.";
  if (/password authentication|authentication failed/i.test(msg)) return "Koneksi database ditolak: username/password pada DATABASE_URL salah.";
  if (/fetch failed|ENOTFOUND|ECONNREFUSED|getaddrinfo|Failed to fetch|Error connecting/i.test(msg)) return "Tidak bisa terhubung ke database. Periksa DATABASE_URL dan koneksi internet.";
  return "Database error: " + msg.slice(0, 160);
}
