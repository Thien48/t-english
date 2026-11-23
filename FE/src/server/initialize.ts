import "server-only";
import catalog from "./schema-catalog.json";
import { databasePool } from "./db";
import { validateSchema } from "./schema";

// ARCH-003 calls this before Next dispatch/readiness; an invalid backend selector never opens this pool.
export async function initializeServer(): Promise<void> {
  await validateSchema(databasePool(), catalog);
}
