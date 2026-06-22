import dotenv from "dotenv";
dotenv.config();

import pkg from "pg";

const { Pool } = pkg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

export async function query(text, params) {
  return pool.query(text, params);
}

export async function testConnection() {
  try {
    const res = await pool.query("SELECT NOW() as now");
    console.log("Connected to DB, server time:", res.rows[0].now);
  } catch (error) {
    console.error("DB connection failed:", error.message);
    process.exit(1);
  }
}

export default pool;
