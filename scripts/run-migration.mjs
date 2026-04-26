import pg from "pg";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is required");
  process.exit(1);
}
const client = new pg.Client({ connectionString: url });
const sql = readFileSync(
  join(__dirname, "../server/db/migrations/001_init.sql"),
  "utf8",
);
await client.connect();
await client.query(sql);
await client.end();
console.log("Migration applied: 001_init.sql");
