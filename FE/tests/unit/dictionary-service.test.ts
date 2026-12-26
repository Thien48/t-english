import { expect, it } from "vitest";
import { createDictionaryService, type Client } from "@/server/dictionary/service";
import type { DictionaryProvider, ProviderResult } from "@/server/dictionary/provider";
import type { Limiter } from "@/server/rate-limit";

const clock = { now: () => new Date("2026-12-26T10:00:00Z") };
const client: Client = { scope: "dictionary-user", id: "user-1" };
const reply = (translatedText: string, extra: object = {}): ProviderResult => ({ status: 200, body: { responseStatus: 200, responseData: { translatedText }, ...extra } });
const words = (definitions: string[]) => [{ word: "run", phonetic: "/rʌn/", meanings: [{ partOfSpeech: "verb", definitions: ["primary", ...definitions].map(definition => ({ definition })) }] }];
const numbered = (count: number) => Array.from({ length: count }, (_, i) => `sense ${i}`);

function setup(definitions: string[], translate: (text: string) => ProviderResult = text => reply(`vi:${text}`)) {
  const calls: string[] = [];
  let reserved = 0, leases = 0, peak = 0;
  const provider: DictionaryProvider = {
    definition: async term => { calls.push(`def:${term}`); return { status: 200, body: words(definitions) }; },
    translate: async text => { calls.push(`tr:${text}`); return translate(text); },
  };
  const limiter: Limiter = {
    consume: async () => true,
    reserveDaily: async (_scope, amount) => { reserved += amount; return true; },
    acquireLease: async () => { peak = Math.max(peak, ++leases); return async () => { leases--; }; },
  };
  const service = createDictionaryService({ limiter, provider, clock });
  return { service, calls, translations: () => calls.filter(c => c.startsWith("tr:")), reserved: () => reserved, peak: () => peak, open: () => leases };
}

it("fetches a definition once and reuses it and the translations", async () => {
  const { service, calls } = setup(["operate"]);
  await service.senses(client, "run", "vi");
  await service.senses(client, "run", "vi");
  expect(calls).toEqual(["def:run", "tr:operate"]);
});

it("requests at most ten new translations per request and fills the rest on the next one", async () => {
  const { service, translations, peak, open } = setup(numbered(14));
  const first = await service.senses(client, "run", "vi");
  expect(first.senses.filter(s => s.translation)).toHaveLength(10);
  expect(translations()).toHaveLength(10);
  const second = await service.senses(client, "run", "vi");
  expect(second.senses.filter(s => s.translation)).toHaveLength(14);
  expect(translations()).toHaveLength(14);
  expect(peak()).toBe(2);
  expect(open()).toBe(0);
});

it.each([
  ["quota flag", reply("x", { quotaFinished: true })],
  ["quota notice", reply("MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS FOR TODAY.")],
  ["429", { status: 429, body: null }],
])("stops translating and pauses after a %s", async (_name, refusal) => {
  const { service, translations, reserved } = setup(numbered(8), () => refusal);
  const result = await service.senses(client, "run", "vi");
  expect(result.senses).toHaveLength(8);
  const sent = translations().length;
  expect(sent).toBeLessThanOrEqual(2); // only the calls already in flight
  const charged = reserved();
  await service.senses(client, "run", "vi");
  expect(translations()).toHaveLength(sent);
  expect(reserved()).toBe(charged);
});

it("does not send a definition over 500 bytes and remembers an unchanged translation", async () => {
  const long = "é".repeat(251);
  const { service, translations } = setup([long, "Paris"], text => reply(text));
  await service.senses(client, "run", "vi");
  await service.senses(client, "run", "vi");
  expect(translations()).toEqual(["tr:Paris"]);
});

it("shares one provider call between concurrent requests", async () => {
  const { service, translations } = setup(["operate"]);
  const results = await Promise.all([service.senses(client, "run", "vi"), service.senses(client, "run", "vi")]);
  expect(results.map(r => r.senses[0].translation)).toEqual(["vi:operate", "vi:operate"]);
  expect(translations()).toEqual(["tr:operate"]);
});

it("reports a base-form outage as unavailable, not as an unknown word", async () => {
  const provider: DictionaryProvider = { definition: async term => ({ status: term === "books" ? 404 : 503, body: null }), translate: async () => reply("") };
  const limiter: Limiter = { consume: async () => true, reserveDaily: async () => true, acquireLease: async () => async () => {} };
  await expect(createDictionaryService({ limiter, provider, clock }).senses(client, "books", "en")).rejects.toMatchObject({ status: 503 });
});

it("keeps long definitions within a third of the daily budget and fills the rest later", async () => {
  const long = Array.from({ length: 8 }, (_, i) => `${i}`.padEnd(400, "x"));
  const { service, translations, reserved } = setup(long);
  await service.senses(client, "run", "vi");
  expect(translations()).toHaveLength(3);
  expect(reserved()).toBeLessThanOrEqual(1500);
  await service.senses(client, "run", "vi");
  expect(translations()).toHaveLength(6);
});

it("returns the first sense only when asked, with the same ids for the others", async () => {
  const { service } = setup(["operate"]);
  const usual = await service.senses(client, "run", "vi");
  const all = await service.senses(client, "run", "vi", true);
  expect(usual.senses.map(s => s.definition)).toEqual(["operate"]);
  expect(all.senses.map(s => s.definition)).toEqual(["primary", "operate"]);
  expect(all.senses[1].id).toBe(usual.senses[0].id);
  expect(all.senses[0]).toMatchObject({ homograph: 0, ipa: "/rʌn/" });
});
