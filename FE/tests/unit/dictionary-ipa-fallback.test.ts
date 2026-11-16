import { expect, it } from "vitest";
import { createDictionaryService, ipaFrom, type Client } from "@/server/dictionary/service";
import type { DictionaryProvider, ProviderResult } from "@/server/dictionary/provider";
import type { Limiter } from "@/server/rate-limit";

// In-memory doubles: no database or network. Limits always allow.
const limiter: Limiter = { consume: async () => true, reserveDaily: async () => true, acquireLease: async () => async () => {} };
const clock = { now: () => new Date("2026-11-16T10:00:00Z") };
const client: Client = { scope: "dictionary-user", id: "user-1" };
const entry = (word: string, extra: object = {}) => ({ word, meanings: [{ partOfSpeech: "noun", definitions: [{ definition: `meaning of ${word}` }] }], ...extra });
function provider(definitions: Record<string, unknown>) {
  const calls: string[] = [];
  const stub: DictionaryProvider = {
    async definition(term) { calls.push(term); return (term in definitions ? { status: 200, body: definitions[term] } : { status: 404, body: null }) as ProviderResult; },
    async translate() { return { status: 200, body: { responseStatus: 200, responseData: { translatedText: "" } } }; },
  };
  return { stub, calls };
}

it("reads phonetic, then phonetics, across every entry in order", () => {
  expect(ipaFrom([entry("a"), entry("a", { phonetics: [{ audio: "x" }, { text: "/eɪ/" }] })])).toBe("/eɪ/");
  expect(ipaFrom([entry("a", { phonetic: "/first/" }), entry("a", { phonetic: "/second/" })])).toBe("/first/");
  expect(ipaFrom([entry("a"), "junk", null])).toBe("");
});
it("uses a later entry's transcription when the first entry has none", async () => {
  const { stub, calls } = provider({ book: [entry("book"), entry("book", { phonetic: "/bʊk/" })] });
  const result = await createDictionaryService({ limiter, provider: stub, clock }).lookup(client, "book", "en");
  expect(result.ipa).toBe("/bʊk/"); expect(result.partial).toBe(false); expect(calls).toEqual(["book"]);
});
it("borrows the base form's IPA with a visible label when the inflected entry has none", async () => {
  const { stub, calls } = provider({ rentals: [entry("rentals")], rental: [entry("rental", { phonetics: [{ text: "/ˈrentəl/" }] })] });
  const result = await createDictionaryService({ limiter, provider: stub, clock }).lookup(client, "rentals", "en");
  expect(result.ipa).toBe("/ˈrentəl/ (rental)"); expect(result.term).toBe("rentals"); expect(calls).toEqual(["rentals", "rental"]);
});
it("stays empty and partial when neither form has IPA, without extra calls for base words", async () => {
  const { stub, calls } = provider({ rentals: [entry("rentals")], rental: [entry("rental")], fee: [entry("fee")] });
  const service = createDictionaryService({ limiter, provider: stub, clock });
  const plural = await service.lookup(client, "rentals", "en"); expect(plural.ipa).toBe(""); expect(plural.partial).toBe(true);
  const base = await service.lookup(client, "fee", "en"); expect(base.ipa).toBe(""); expect(calls).toEqual(["rentals", "rental", "fee"]);
});
