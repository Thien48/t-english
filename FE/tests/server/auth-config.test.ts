import { expect, it } from "vitest";
import { authConfig } from "@/server/auth/config";

const base = { AUTH_SECRET_KEY: Buffer.alloc(32, 1).toString("base64"), NODE_ENV: "production" };

it("requires an HTTPS public origin in production unless the explicit loopback test switch is set", () => {
  expect(() => authConfig({ ...base, APP_PUBLIC_ORIGIN: "http://127.0.0.1:3104" })).toThrow("HTTPS");
  expect(() => authConfig({ ...base, APP_PUBLIC_ORIGIN: "http://app.example.test", AUTH_ALLOW_LOOPBACK_HTTP: "true" })).toThrow("HTTPS"); // the switch never opens a public host
  expect(() => authConfig({ ...base, APP_PUBLIC_ORIGIN: "http://127.0.0.1:3104", AUTH_ALLOW_LOOPBACK_HTTP: "yes" })).toThrow("HTTPS");
  const loopback = authConfig({ ...base, APP_PUBLIC_ORIGIN: "http://127.0.0.1:3104", AUTH_ALLOW_LOOPBACK_HTTP: "true" });
  expect([loopback.origin, loopback.secureCookies]).toEqual(["http://127.0.0.1:3104", false]);
  const secure = authConfig({ ...base, APP_PUBLIC_ORIGIN: "https://app.example.test" });
  expect(secure.secureCookies).toBe(true);
});
