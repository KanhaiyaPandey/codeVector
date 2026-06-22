import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import { testConnection, query } from "./db.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ message: "server is healthy" });
});

// GET /products?limit=20&category=Electronics&cursor=<base64>
app.get("/products", async (req, res) => {
  try {
    const limit = Math.min(Number.parseInt(req.query.limit) || 20, 100);
    const { cursor, category } = req.query;

    const conditions = [];
    const params = [];

    if (category) {
      params.push(category);
      conditions.push(`category = $${params.length}`);
    }

    if (cursor) {
      const { created_at, id } = JSON.parse(
        Buffer.from(cursor, "base64").toString()
      );
      params.push(created_at, id);
      conditions.push(
        `(created_at, id) < ($${params.length - 1}::timestamptz, $${params.length}::int)`
      );
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    params.push(limit + 1);

    const result = await query(
      `SELECT id, name, category, price, created_at, updated_at
       FROM products
       ${where}
       ORDER BY created_at DESC, id DESC
       LIMIT $${params.length}`,
      params
    );

    const rows = result.rows;
    const hasMore = rows.length > limit;
    const data = hasMore ? rows.slice(0, limit) : rows;

    const last = data[data.length - 1];
    const nextCursor = hasMore && last
      ? Buffer.from(
          JSON.stringify({ created_at: last.created_at, id: last.id })
        ).toString("base64")
      : null;

    res.json({ data, nextCursor, hasMore });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Something went wrong" });
  }
});


const port = process.env.PORT || 3000;
app.listen(port, async () => {
  console.log(`Server running on port ${port}`);
  await testConnection();
});