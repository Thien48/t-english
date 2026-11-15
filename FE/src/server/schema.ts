import "server-only";
import type { Pool } from "pg";

export const catalogSql = `
SELECT 'column' AS kind, c.relname AS table_name, a.attname AS name,
       format_type(a.atttypid,a.atttypmod) || ':' || a.attnotnull::text || ':' || coalesce(pg_get_expr(d.adbin,d.adrelid),'') AS definition
FROM pg_attribute a JOIN pg_class c ON c.oid=a.attrelid JOIN pg_namespace n ON n.oid=c.relnamespace
LEFT JOIN pg_attrdef d ON d.adrelid=c.oid AND d.adnum=a.attnum
WHERE n.nspname='public' AND c.relkind='r' AND c.relname <> 'flyway_schema_history' AND a.attnum>0 AND NOT a.attisdropped
UNION ALL
SELECT 'constraint',c.relname,con.conname,pg_get_constraintdef(con.oid,true)
FROM pg_constraint con JOIN pg_class c ON c.oid=con.conrelid JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE n.nspname='public' AND c.relname <> 'flyway_schema_history'
UNION ALL
SELECT 'index',t.relname,i.relname,pg_get_indexdef(i.oid)
FROM pg_index x JOIN pg_class i ON i.oid=x.indexrelid JOIN pg_class t ON t.oid=x.indrelid JOIN pg_namespace n ON n.oid=t.relnamespace
WHERE n.nspname='public' AND t.relname <> 'flyway_schema_history'
ORDER BY kind,table_name,name`;

export interface CatalogRow { kind: string; table_name: string; name: string; definition: string }

export async function validateSchema(pool: Pick<Pool, "query">, expected: readonly CatalogRow[]): Promise<void> {
  const actual = await pool.query<CatalogRow>(catalogSql);
  // Compare structural values, never database identifiers or rows in error output.
  if (JSON.stringify(actual.rows) !== JSON.stringify(expected)) throw new Error("Database schema does not match the approved catalog");
}
