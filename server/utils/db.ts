import { Kysely, PostgresDialect } from "kysely";
import { Pool } from "pg";
import type { Database } from "../db/types";

let db: Kysely<Database> | null = null;

export function getDb(): Kysely<Database> {
  if (db) {
    return db;
  }
  const url = useRuntimeConfig().databaseUrl;
  if (!url) {
    throw new Error("Missing databaseUrl in runtime config");
  }
  const pool = new Pool({ connectionString: url });
  db = new Kysely<Database>({
    dialect: new PostgresDialect({ pool }),
  });
  return db;
}
