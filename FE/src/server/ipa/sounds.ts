import "server-only";
import type { Database } from "../db";
import { problem, problemResponse } from "../problem";

// Port of IpaSoundController/IpaSoundService: public, read-only, DTO shapes and ordering unchanged.
export type IpaSoundResponse = Readonly<{
  id: number; symbol: string; category: "VOWEL" | "CONSONANT"; examples: readonly string[];
  instructions: Readonly<{ en: string; vi: string; es: string }>;
}>;

type Row = { id: string | number; symbol: string; category: "VOWEL" | "CONSONANT"; example_words: string; instruction_en: string; instruction_vi: string; instruction_es: string };
const COLUMNS = "id,symbol,category,example_words,instruction_en,instruction_vi,instruction_es";

function examples(value: string): string[] {
  const parts = value.split(",").map(part => part.trim());
  while (parts.length > 0 && parts[parts.length - 1] === "") parts.pop(); // java.lang.String.split drops trailing empties
  return parts;
}

const toResponse = (row: Row): IpaSoundResponse => ({
  id: Number(row.id), symbol: row.symbol, category: row.category, examples: examples(row.example_words),
  instructions: { en: row.instruction_en, vi: row.instruction_vi, es: row.instruction_es },
});

export async function listSounds(db: Database, category?: "VOWEL" | "CONSONANT"): Promise<IpaSoundResponse[]> {
  const result = category
    ? await db.query<Row>(`SELECT ${COLUMNS} FROM ipa_sounds WHERE category=$1 ORDER BY id ASC`, [category])
    : await db.query<Row>(`SELECT ${COLUMNS} FROM ipa_sounds ORDER BY id ASC`);
  return result.rows.map(toResponse);
}

export async function findSound(db: Database, id: string): Promise<IpaSoundResponse | null> {
  const result = await db.query<Row>(`SELECT ${COLUMNS} FROM ipa_sounds WHERE id=$1`, [id]);
  return result.rows[0] ? toResponse(result.rows[0]) : null;
}

// Spring Security's default response headers for responses that do not set their own cache policy.
const SPRING_DEFAULT_HEADERS = { "Cache-Control": "no-cache, no-store, max-age=0, must-revalidate", Pragma: "no-cache", Expires: "0" };

const bad = () => problemResponse(problem(400, "Bad Request", "Invalid request."));

export async function handleSounds(request: Request, db: Database, idSegment?: string): Promise<Response> {
  if (request.method !== "GET") return problemResponse(problem(405, "Method Not Allowed"), { Allow: "GET" });
  if (idSegment === undefined) {
    const category = new URL(request.url).searchParams.get("category");
    if (category !== null && category !== "VOWEL" && category !== "CONSONANT") return bad();
    return Response.json(await listSounds(db, category ?? undefined), { headers: SPRING_DEFAULT_HEADERS });
  }
  if (!/^[0-9]{1,18}$/.test(idSegment)) return bad();
  const sound = await findSound(db, idSegment);
  if (!sound) {
    const response = problemResponse(problem(404, "IPA sound not found", `IPA sound ${BigInt(idSegment)} was not found.`));
    for (const [name, value] of Object.entries(SPRING_DEFAULT_HEADERS)) response.headers.set(name, value);
    return response;
  }
  return Response.json(sound, { headers: SPRING_DEFAULT_HEADERS });
}
