import { expect, it } from "vitest";
import { createDictionaryService, type Client } from "@/server/dictionary/service";
import type { DictionaryProvider } from "@/server/dictionary/provider";
import type { Limiter } from "@/server/rate-limit";
import { translatedText } from "@/server/translate/service";

const clock = { now: () => new Date("2026-12-26T10:00:00Z") };
const client: Client = { scope: "dictionary-user", id: "user-1" };
const notices = ["MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS FOR TODAY.", "QUERY LENGTH LIMIT EXCEEDED. MAX ALLOWED QUERY : 500 CHARS"];
const reply = (translatedText: string) => ({ status: 200, body: { responseStatus: 200, responseData: { translatedText } } });
const body = [{ word: "run", phonetic: "/rʌn/", meanings: [{ partOfSpeech: "verb", definitions: [{ definition: "move fast", example: "I run." }, { definition: "operate" }] }] }];
function setup(text: string, globalLimit = Infinity) {
  let definitions = 0, used = 0;
  const provider: DictionaryProvider = { definition: async () => { definitions++; return { status: 200, body }; }, translate: async () => reply(text) };
  const limiter: Limiter = { consume: async scope => scope !== "dictionary-global" || ++used <= globalLimit, reserveDaily: async () => true, acquireLease: async () => async () => {} };
  return { service: createDictionaryService({ limiter, provider, clock }), calls: () => definitions };
}

it.each(notices)("never shows a provider notice as a translation: %s", async notice => {
  const { service } = setup(notice);
  const entry = await service.lookup(client, "run", "vi");
  expect(entry).toMatchObject({ meaningEn: "move fast", meaningVi: "", exampleTranslation: "", partial: true, translationSource: "Dictionary API" });
  expect((await service.senses(client, "run", "vi")).senses).toEqual([expect.objectContaining({ definition: "operate", translation: "", translationSource: "" })]);
  expect(translatedText(200, reply(notice).body)).toBeNull();
});

it("still shows a normal translation", async () => {
  expect(await setup("chạy").service.lookup(client, "run", "vi")).toMatchObject({ meaningVi: "chạy", exampleTranslation: "chạy", partial: false });
});

it("counts the provider call of every senses request against the shared bound, cached lookup or not", async () => {
  const { service, calls } = setup("chạy", 3);
  await service.senses(client, "run", "vi"); // lookup + senses
  await service.senses(client, "run", "vi"); // cached lookup + senses
  await expect(service.senses(client, "run", "vi")).rejects.toMatchObject({ status: 429 });
  expect(calls()).toBe(3);
});
