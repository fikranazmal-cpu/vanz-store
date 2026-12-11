import { NextRequest, NextResponse } from "next/server";
import { getSql, databaseConfigured, ensureTable, dbErrorMessage } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  if (!databaseConfigured()) {
    return NextResponse.json({ error: "Database belum dikonfigurasi." }, { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const q = searchParams.get("q")?.trim() ?? "";

  try {
    await ensureTable();
    const sql = getSql();
    const products = await sql`
      SELECT id, name, game_category, rank, level, price, listing_type,
             rental_price_per_day, min_rental_days, description, image_url,
             status, created_at
      FROM products
      WHERE (${category || null}::text IS NULL OR game_category = ${category || null})
        AND (${q} = '' OR name ILIKE ${"%" + q + "%"} OR description ILIKE ${"%" + q + "%"})
      ORDER BY created_at DESC
    `;
    return NextResponse.json({ products });
  } catch (error) {
    console.error("GET products failed", error);
    return NextResponse.json({ error: dbErrorMessage(error) }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!databaseConfigured()) {
    return NextResponse.json({ error: "Database belum dikonfigurasi." }, { status: 503 });
  }

  try {
    const body = await request.json();
    const {
      name, game_category, rank, level, price, listing_type,
      rental_price_per_day, min_rental_days, description, image_url, status,
    } = body;

    const type = listing_type || "Jual";
    const numericLevel = Number(level);
    const numericPrice = Number(price ?? 0);
    const dailyRate = Number(rental_price_per_day || 0);
    const minimumDays = Number(min_rental_days || 1);

    if (
      typeof name !== "string" || !name.trim() || name.trim().length > 160 ||
      !["Free Fire", "Mobile Legends", "PUBG Mobile"].includes(game_category) ||
      typeof rank !== "string" || !rank.trim() ||
      !Number.isInteger(numericLevel) || numericLevel < 1 ||
      !Number.isFinite(numericPrice) || numericPrice < 0 ||
      typeof description !== "string" || !description.trim() ||
      (image_url != null && typeof image_url !== "string") ||
      !["Jual", "Rental"].includes(type) ||
      (type === "Rental" && (!Number.isFinite(dailyRate) || dailyRate <= 0 || !Number.isInteger(minimumDays) || minimumDays < 1))
    ) {
      return NextResponse.json({ error: "Periksa kembali semua kolom wajib." }, { status: 400 });
    }

    const defaults: Record<string, string> = {
      "Free Fire": "/images/ff-product.jpg",
      "Mobile Legends": "/images/ml-product.jpg",
      "PUBG Mobile": "/images/pubg-product.jpg",
    };
    let image = typeof image_url === "string" ? image_url.trim() : "";
    if (!image) image = defaults[game_category];
    const okImage =
      (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(image) && image.length <= 600_000) ||
      /^https?:\/\//.test(image) || image.startsWith("/images/");
    if (!okImage) {
      return NextResponse.json({ error: "Gambar tidak valid atau terlalu besar. Pilih foto lain." }, { status: 400 });
    }

    await ensureTable();
    const sql = getSql();
    const rows = await sql`
      INSERT INTO products (
        name, game_category, rank, level, price, listing_type,
        rental_price_per_day, min_rental_days, description, image_url, status
      )
      VALUES (
        ${name.trim()}, ${game_category}, ${rank.trim()}, ${numericLevel}, ${numericPrice}, ${type},
        ${dailyRate}, ${minimumDays}, ${description.trim()}, ${image},
        ${status === "Terjual" ? "Terjual" : "Tersedia"}
      )
      RETURNING id, name, game_category, rank, level, price, listing_type,
                rental_price_per_day, min_rental_days, description, image_url,
                status, created_at
    `;

    return NextResponse.json({ product: rows[0] }, { status: 201 });
  } catch (error) {
    console.error("POST product failed", error);
    return NextResponse.json({ error: dbErrorMessage(error) }, { status: 500 });
  }
}
