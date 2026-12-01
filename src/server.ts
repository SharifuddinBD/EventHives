import { pool } from "./config/db";

const test = async () => {
  const result = await pool.query("SELECT NOW() AS now");
  console.log("DB connected:", result.rows[0].now);

  const tables = await pool.query(
    "SELECT table_name FROM information_schema.tables WHERE table_schema = $1 ORDER BY table_name",
    ["public"]
  );
  console.log("Tables:", tables.rows.map((r) => r.table_name));

  await pool.end();
};

test().catch((err) => {
  console.error("Connection failed:", err.message);
  process.exit(1);
});