import dotenv from "dotenv";
dotenv.config();

import { query } from "./db.js";

async function seed() {
  // Create table
  await query(`
    CREATE TABLE IF NOT EXISTS products (
      id         SERIAL PRIMARY KEY,
      name       TEXT           NOT NULL,
      category   TEXT           NOT NULL,
      price      NUMERIC(10,2)  NOT NULL,
      created_at TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ    NOT NULL DEFAULT NOW()
    )
  `);

  // Index for fast pagination (newest first) and category filter
  await query(`
    CREATE INDEX IF NOT EXISTS idx_products_created_at_id
    ON products (created_at DESC, id DESC)
  `);

  await query(`
    CREATE INDEX IF NOT EXISTS idx_products_category_created_at_id
    ON products (category, created_at DESC, id DESC)
  `);

  await query(`TRUNCATE products RESTART IDENTITY`);

  // Insert 200,000 rows in one shot using generate_series — no loop needed
  await query(`
    INSERT INTO products (name, category, price, created_at, updated_at)
    SELECT
      'Product ' || i,
      (ARRAY['Electronics', 'Clothing', 'Books', 'Food', 'Sports'])[floor(random() * 5 + 1)::int],
      round((random() * 999 + 1)::numeric, 2),
      NOW() - (random() * interval '365 days'),
      NOW() - (random() * interval '30 days')
    FROM generate_series(1, 200000) AS s(i)
  `);

  console.log("Seeded 200,000 products");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
