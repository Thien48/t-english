import { afterAll, expect, it } from "vitest";
import { Pool } from "pg";
import catalog from "@/server/schema-catalog.json";
import { validateSchema } from "@/server/schema";

if (!/^[0-9a-f]{16}$/.test(process.env.ARCH_TEST_RUN ?? "")) throw new Error("Owned disposable runner required");
const url = new URL(process.env.ARCH_TEST_DATABASE_URL!);
const suffix=process.env.ARCH_TEST_FRESH === "1" ? "_fresh" : "";
if (url.hostname !== "127.0.0.1" || url.pathname !== `/test_${process.env.ARCH_TEST_RUN}${suffix}` || url.username !== "fixture") throw new Error("Invalid isolated database");
const pool = new Pool({ connectionString: url.toString() });
afterAll(async () => pool.end());

it("validates the approved PostgreSQL catalog", async () => { await validateSchema(pool,catalog); });
it("rejects missing columns and restores the disposable schema", async () => {
  const client=await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("ALTER TABLE next_sessions DROP COLUMN last_seen_at");
    await expect(validateSchema(client,catalog)).rejects.toThrow("approved catalog");
  } finally { await client.query("ROLLBACK"); client.release(); }
  await validateSchema(pool,catalog);
});
it("rolls back failed writes without partially persisting data", async () => {
  const client=await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("INSERT INTO next_provider_leases(scope,lease_id,expires_at,created_at) VALUES ('test','00000000-0000-0000-0000-000000000001',now(),now())");
    await expect(client.query("INSERT INTO next_provider_leases(scope,lease_id,expires_at,created_at) VALUES ('test','00000000-0000-0000-0000-000000000001',now(),now())")).rejects.toThrow();
  } finally { await client.query("ROLLBACK"); client.release(); }
  expect((await pool.query("SELECT count(*)::int AS count FROM next_provider_leases")).rows[0].count).toBe(0);
});
