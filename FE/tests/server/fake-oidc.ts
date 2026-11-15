import { createServer, type Server } from "node:http";
import { createHash, generateKeyPairSync, randomUUID, sign, type KeyObject } from "node:crypto";
import type { AddressInfo } from "node:net";

// Controlled OIDC provider double: discovery, JWKS, and a PKCE-enforcing token endpoint. Never contacts Google.
export type Claims = Record<string, unknown>;
export type Issuance = { claims?: Claims; omit?: string[]; signWith?: "primary" | "rogue" };

const b64 = (value: Buffer | string) => Buffer.from(value).toString("base64url");

export type FakeOidc = Awaited<ReturnType<typeof startFakeOidc>>;

export async function startFakeOidc(clientId: string, clientSecret: string) {
  const primary = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const rogue = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const codes = new Map<string, { challenge: string; nonce: string; issuance: Issuance; subject: string }>();
  let issuer = "";
  const jwk = { ...primary.publicKey.export({ format: "jwk" }), kid: "primary", alg: "ES256", use: "sig" };

  const jwt = (payload: Claims, key: KeyObject, kid: string) => {
    const data = `${b64(JSON.stringify({ alg: "ES256", typ: "JWT", kid }))}.${b64(JSON.stringify(payload))}`;
    return `${data}.${b64(sign("sha256", Buffer.from(data), { key, dsaEncoding: "ieee-p1363" }))}`;
  };

  const server: Server = createServer((req, res) => {
    const url = new URL(req.url ?? "/", issuer);
    const json = (status: number, body: unknown) => { res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(body)); };
    if (url.pathname === "/.well-known/openid-configuration") {
      return json(200, {
        issuer, authorization_endpoint: `${issuer}/authorize`, token_endpoint: `${issuer}/token`, jwks_uri: `${issuer}/jwks`,
        response_types_supported: ["code"], subject_types_supported: ["public"], id_token_signing_alg_values_supported: ["ES256"],
        token_endpoint_auth_methods_supported: ["client_secret_post"], code_challenge_methods_supported: ["S256"],
      });
    }
    if (url.pathname === "/jwks") return json(200, { keys: [jwk] });
    if (url.pathname === "/token" && req.method === "POST") {
      let body = "";
      req.on("data", chunk => { body += chunk; });
      req.on("end", () => {
        const form = new URLSearchParams(body);
        const entry = codes.get(form.get("code") ?? "");
        codes.delete(form.get("code") ?? ""); // single use
        const challenge = createHash("sha256").update(form.get("code_verifier") ?? "").digest("base64url");
        if (form.get("client_id") !== clientId || form.get("client_secret") !== clientSecret || form.get("grant_type") !== "authorization_code"
          || !entry || entry.challenge !== challenge) return json(400, { error: "invalid_grant" });
        const now = Math.floor(Date.now() / 1000);
        const payload: Claims = { iss: issuer, sub: entry.subject, aud: clientId, iat: now, exp: now + 300, nonce: entry.nonce,
          email: "learner@example.test", email_verified: true, name: "Fixture Learner", ...entry.issuance.claims };
        for (const name of entry.issuance.omit ?? []) delete payload[name];
        const rogueKey = entry.issuance.signWith === "rogue";
        return json(200, { access_token: "discarded", token_type: "Bearer", expires_in: 3600,
          id_token: jwt(payload, (rogueKey ? rogue : primary).privateKey, "primary") });
      });
      return;
    }
    res.writeHead(404).end();
  });
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  issuer = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

  return {
    issuer,
    /** Simulates the user approving: returns the callback query the provider would redirect with. */
    approve(authorizationUrl: URL, subject = `sub-${randomUUID()}`, issuance: Issuance = {}): URLSearchParams {
      const code = randomUUID();
      codes.set(code, { challenge: authorizationUrl.searchParams.get("code_challenge") ?? "", nonce: authorizationUrl.searchParams.get("nonce") ?? "", issuance, subject });
      return new URLSearchParams({ code, state: authorizationUrl.searchParams.get("state") ?? "" });
    },
    close: () => new Promise<void>(resolve => { server.close(() => resolve()); server.closeAllConnections(); }),
  };
}
