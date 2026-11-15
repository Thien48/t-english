import "server-only";

const databaseProtocols = new Set(["postgres:", "postgresql:"]);

export type ServerConfig = Readonly<{
  databaseUrl: string;
  databasePoolMax: number;
  developmentOrigins: readonly string[];
}>;

type Environment = Readonly<Record<string, string | undefined>>;

function requireServerValue(env: Environment, name: string): string {
  if (name.startsWith("NEXT_PUBLIC_")) throw new Error(`Server configuration must not use ${name}.`);
  const value = env[name]?.trim();
  if (!value) throw new Error(`Missing required server configuration: ${name}.`);
  return value;
}

function parseDatabaseUrl(value: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("DATABASE_URL must be a PostgreSQL URL.");
  }
  if (!databaseProtocols.has(url.protocol) || !url.hostname) {
    throw new Error("DATABASE_URL must be a PostgreSQL URL.");
  }
  return value;
}

function parsePoolMax(value: string | undefined): number {
  if (value === undefined || value.trim() === "") return 10;
  const result = Number(value);
  if (!Number.isInteger(result) || result < 1 || result > 30) {
    throw new Error("DATABASE_POOL_MAX must be an integer between 1 and 30.");
  }
  return result;
}

function parseOrigins(value: string | undefined): string[] {
  if (!value?.trim()) return [];
  return value.split(",").map(item => item.trim()).filter(Boolean).map(origin => {
    const parsed = new URL(origin);
    if (!/^https?:$/.test(parsed.protocol) || parsed.username || parsed.password || parsed.pathname !== "/" || parsed.search || parsed.hash) {
      throw new Error("APP_DEVELOPMENT_ORIGINS must contain exact HTTP origins.");
    }
    return parsed.origin;
  });
}

export function serverConfig(env: Environment = process.env): ServerConfig {
  return Object.freeze({
    databaseUrl: parseDatabaseUrl(requireServerValue(env, "DATABASE_URL")),
    databasePoolMax: parsePoolMax(env.DATABASE_POOL_MAX),
    developmentOrigins: Object.freeze(env.NODE_ENV === "production" ? [] : parseOrigins(env.APP_DEVELOPMENT_ORIGINS)),
  });
}
