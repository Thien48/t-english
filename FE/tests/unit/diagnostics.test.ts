import { expect, it } from "vitest";
import { safeReason } from "@/server/diagnostics";

it("keeps codes and our own messages but never URLs, addresses or credentials", () => {
  expect(safeReason(new Error("Missing required server configuration: AUTH_SECRET_KEY."))).toBe("Missing required server configuration: AUTH_SECRET_KEY.");
  expect(safeReason(Object.assign(new Error("connect ECONNREFUSED 10.0.0.5:5432"), { code: "ECONNREFUSED" }))).toBe("ECONNREFUSED");
  expect(safeReason(Object.assign(new Error("password authentication failed for user x"), { code: "28P01" }))).toBe("28P01");
  expect(safeReason(new Error("bad url postgresql://u:p@host/db"))).toBe("Error");
  expect(safeReason("text")).toBe("unknown");
});

it("logs a schema mismatch with the names of the differing objects", async () => {
  const { SchemaMismatchError } = await import("@/server/schema");
  const text = "Database schema does not match the approved catalog (2 differences, first index users ix_users_a, constraint users ck_b)";
  expect(safeReason(new SchemaMismatchError(text))).toBe(text);
});
