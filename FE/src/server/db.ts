import "server-only";

import { Pool, type PoolClient, type QueryResultRow } from "pg";
import { serverConfig } from "./config";

let pool: Pool | undefined;
export type TransactionClient = Pick<PoolClient, "query">;

export function databasePool(): Pool {
  if (!pool) {
    const config = serverConfig();
    pool = new Pool({ connectionString: config.databaseUrl, max: config.databasePoolMax, connectionTimeoutMillis: 3_000, idleTimeoutMillis: 30_000, statement_timeout: 5_000, query_timeout: 6_000 });
  }
  return pool;
}

export async function inTransaction<T>(work: (client: TransactionClient) => Promise<T>): Promise<T> {
  const client = await databasePool().connect();
  return runTransaction(client, work);
}

export async function runTransaction<T>(client: Pick<PoolClient, "query" | "release">, work: (client: TransactionClient) => Promise<T>): Promise<T> {
  let broken = false;
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    try { await client.query("ROLLBACK"); } catch { broken = true; }
    throw error;
  } finally {
    client.release(broken);
  }
}

export async function query<Row extends QueryResultRow>(text: string, values: readonly unknown[] = []) {
  return databasePool().query<Row>({ text, values: [...values] });
}

export async function closeDatabasePoolForTests() {
  if (pool) await pool.end();
  pool = undefined;
}
