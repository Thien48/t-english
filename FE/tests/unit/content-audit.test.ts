// CONTENT-008: the audit's normalizers and filters decide what counts as a finding, so their edge cases are pinned here.
import { describe, expect, it } from "vitest";
import {
  collectTexts, compareIpa, coverage, fillGap, isCheckableSentence, isFormulaOrQuote, lemmaCandidates, ltSeverity,
  maskQuotedForms, normalizeIpa, packBatches, parseCefrList, parseWikipron, tokenLevel, translationIssues,
} from "../../scripts/content-audit/lib.mjs";

describe("IPA normalizer", () => {
  it("maps reference symbols onto the IPA Lab set and records stress", () => {
    expect(normalizeIpa("/ˈhʌŋ.ɡri/")).toEqual({ segments: "hʌŋɡri", stress: [0] });
    expect(normalizeIpa("t͡ʃɛə").segments).toBe("tʃeə");
    expect(normalizeIpa("ˈɹɛd").segments).toBe("red");
    expect(normalizeIpa("hat").segments).toBe("hæt");
    expect(normalizeIpa("taɪm").segments).toBe("taɪm");
    expect(normalizeIpa("ˈdɪdʒɪtl̩").segments).toBe("dɪdʒɪtəl");
  });

  it("separates conventions and accepted variants from real differences", () => {
    expect(compareIpa("ˈtəʊtəl", ["təʊtl̩"]).verdict).toBe("match");
    expect(compareIpa("tʃuːz", ["t͡ʃuz", "t͡ʃuːz"]).verdict).toBe("match");
    expect(compareIpa("ˈhæpi", ["hæpɪ"]).verdict).toBe("loose");
    expect(compareIpa("ˈkɒmpɪtəns", ["kɒmpətəns"]).verdict).toBe("variant");
    expect(compareIpa("ˌsɪtʃʊˈeɪʃən", ["sɪtjueɪʃən"]).verdict).toBe("variant");
    expect(compareIpa("rɪˈferəl", ["ɹɪfɜːɹəl"])).toMatchObject({ verdict: "mismatch" });
    expect(compareIpa("ˈhəʊtel", ["həʊˈtɛl"]).verdict).toBe("stress");
    expect(compareIpa("kæt", []).verdict).toBe("unlisted");
    // CONTENT-009 refinements: rhotic noise in the UK file, PRICE written /ʌɪ/, unstressed /jʊ/~/jə/, two-syllable /ʊ.ə/.
    expect(compareIpa("ˈkɔːdlɪs", ["kɔɹdlɪs"]).verdict).toBe("loose");
    expect(compareIpa("ˈnaɪsli", ["nʌɪsli"]).verdict).toBe("match");
    expect(compareIpa("ˌpɒpjʊˈlærɪti", ["pɒpjəlæɹɪti"]).verdict).toBe("variant");
    expect(compareIpa("ˈgrædjʊli", ["ɡɹæd͡ʒuəli"]).verdict).toBe("variant");
  });

  it("parses WikiPron rows and expands optional segments", () => {
    const map = parseWikipron("Water\tˈ w ɔː t ə\nwater\tˈ w ɔː t ə (ɹ)\n");
    expect(map.get("water")).toEqual(["ˈwɔːtə", "ˈwɔːtə(ɹ)"]);
    expect(compareIpa("ˈwɔːtə", map.get("water") ?? []).verdict).toBe("match");
  });
});

describe("text collection", () => {
  it("tags English and translations, skips identifiers and marks intentional errors", () => {
    const texts = collectTexts({
      id: "x", example: { en: "She likes tea.", vi: "Cô ấy thích trà.", es: "Le gusta el té." },
      errors: [{ wrong: "She like tea.", right: "She likes tea." }],
      drills: [{ mode: "error", item: { body: { prompt: "My parents is kind." } } }],
    });
    expect(texts.find(t => t.text === "She likes tea." && t.path === "example.en")?.lang).toBe("en");
    expect(texts.find(t => t.text === "Cô ấy thích trà.")?.lang).toBe("vi");
    expect(texts.find(t => t.text === "She like tea.")?.intentional).toBe(true);
    expect(texts.find(t => t.text === "My parents is kind.")?.intentional).toBe(true);
    expect(texts.some(t => t.text === "x")).toBe(false);
    expect(collectTexts({ guide: "Khép hai môi và bật hơi ra." })[0].lang).toBe("vi");
    const options = collectTexts({ prompt: "Choose.", options: ["should have read", "should had read"], answer: 0 });
    expect(options.find(t => t.text === "should had read")?.intentional).toBe(true);
    expect(options.find(t => t.text === "should have read")?.intentional).toBe(false);
  });

  it("fills gaps with the first accepted answer or the correct option", () => {
    expect(fillGap({ prompt: "The shops ___ open on Sunday. (negative)", accepted: ["aren't"] })).toBe("The shops aren't open on Sunday.");
    expect(fillGap({ prompt: "I ___ tea.", options: ["likes", "like"], answer: 1 })).toBe("I like tea.");
    expect(fillGap({ prompt: "No gap here." })).toBeNull();
  });

  it("checks only sentences, not patterns or fragments", () => {
    expect(isCheckableSentence("She likes tea.")).toBe(true);
    expect(isCheckableSentence("I am / you are / he is")).toBe(false);
    expect(isCheckableSentence("two words")).toBe(false);
  });
});

describe("vocabulary level", () => {
  const list = parseCefrList('headword,pos,CEFR\ngo,verb,A1\n"run, away",verb,B1\na.m./am,adverb,A1\nchild,noun,A1\nhappy,adjective,A1\n');
  it("parses CEFR-J rows including slash headwords and quoted cells", () => {
    expect(list.get("go")).toBe(1);
    expect(list.get("am")).toBe(1);
    expect(list.get("run, away")).toBe(3);
  });
  it("lemmatizes common inflections", () => {
    expect(lemmaCandidates("went")).toContain("go");
    expect(lemmaCandidates("happier")).toContain("happy");
    expect(lemmaCandidates("children")).toContain("child");
    expect(tokenLevel("going", list)).toBe(1);
  });
  it("measures coverage without counting names", () => {
    // "Ben" is skipped as a mid-sentence capital; a sentence-initial name cannot be told apart from an ordinary word.
    const result = coverage(["Mia and Ben go home."], 1, (token: string) => tokenLevel(token, list));
    expect(result.tokens).toBe(4);
    expect(result.unlisted).toEqual(["mia", "and", "home"]);
  });
});

describe("LanguageTool filter and batching", () => {
  it("ignores formatting rules and allowlisted spellings, ranks grammar high", () => {
    expect(ltSeverity({ rule: { id: "EN_QUOTES", category: { id: "TYPOGRAPHY" } } })).toBeNull();
    expect(ltSeverity({ rule: { id: "HE_VERB_AGR", category: { id: "GRAMMAR" } } })).toBe("high");
    const spelling = { rule: { id: "MORFOLOGIK_RULE_EN_GB", category: { id: "TYPOS" } }, context: { text: "an e-book here", offset: 3, length: 6 } };
    expect(ltSeverity(spelling, new Set(["e-book"]))).toBeNull();
    expect(ltSeverity(spelling)).toBe("medium");
    expect(ltSeverity({ ...spelling, context: { text: "Visit FastLink now", offset: 6, length: 8 } })).toBeNull();
    expect(ltSeverity({ rule: { id: "MISSING_COMMA_AFTER_INTRODUCTORY_PHRASE", category: { id: "PUNCTUATION" } } })).toBe("low");
  });
  it("maps every text to its span in a batch", () => {
    const [batch] = packBatches(["One two three.", "Four five six."]);
    expect(batch.text.slice(batch.spans[1].start, batch.spans[1].end)).toBe("Four five six.");
  });
  it("masks forms quoted in bold so only the sentence around them is checked", () => {
    expect(maskQuotedForms("With **we**, use **are**.")).toBe("With X, use X.");
    const [batch] = packBatches(["**Students** is countable, so use **many**."]);
    expect(batch.text).toBe("X is countable, so use X.");
    expect(batch.spans[0].source).toBe("**Students** is countable, so use **many**.");
  });
});

describe("translation checks", () => {
  it("reports empty and untranslated values, not formulas or absent locales", () => {
    expect(translationIssues({ en: "Book a table", vi: "" })).toEqual([{ lang: "vi", issue: "empty" }]);
    expect(translationIssues({ en: "Repair before you replace", vi: "Repair before you replace" }).map(i => i.issue)).toContain("same-as-english");
    expect(translationIssues({ en: "Give up + -ing.", vi: "Give up + -ing.", es: "Give up + -ing." })).toEqual([]);
    expect(translationIssues({ en: "Wanting food", vi: "Đói" })).toEqual([]);
    expect(isFormulaOrQuote("‘will close early today’")).toBe(true);
    expect(translationIssues({ en: "Bad → worse.", vi: "Bad → worse.", es: "Bad → worse." })).toEqual([]);
    expect(translationIssues({ en: "Will have ended.", vi: "Will have ended." }).map(i => i.issue)).toEqual(["same-as-english"]);
  });
});
