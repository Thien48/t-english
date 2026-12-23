import { describe, expect, it } from "vitest";
import { maxRawOutputChars, rejectionReasons, validateWritingFeedback, type OutputValidation } from "@/server/ai/guardrails/output-validator";

const learnerText = "Yesterday he go to school. I like  the   weather.";
const correction = (overrides: Record<string, unknown> = {}) => ({
  quote: "he go to school", corrected: "he went to school", category: "grammar",
  explanation: "Hôm qua là quá khứ nên 'go' đổi thành 'went'.", ...overrides,
});
const ok = (...corrections: Record<string, unknown>[]) => JSON.stringify({ status: "ok", corrections });
const check = (raw: string, text = learnerText): OutputValidation => validateWritingFeedback(raw, text);
const reason = (result: OutputValidation) => (result.ok ? "accepted" : result.reason);

describe("output validator: shape", () => {
  it("accepts a valid answer, bare or inside one fenced block", () => {
    expect(check(ok(correction())).ok).toBe(true);
    expect(check(`\`\`\`json\n${ok(correction())}\n\`\`\``).ok).toBe(true);
    expect(check(`  \`\`\`\n${ok(correction())}\n\`\`\`  `).ok).toBe(true);
  });

  it("accepts no_errors and cannot_assess without looking at the text", () => {
    expect(check(JSON.stringify({ status: "no_errors", corrections: [] })).ok).toBe(true);
    expect(check(JSON.stringify({ status: "cannot_assess", reason: "too_short" }), "Hi").ok).toBe(true);
  });

  it("rejects prose around the JSON, several blocks and broken JSON as not_json", () => {
    for (const raw of [`Here you go: ${ok(correction())}`, `${ok(correction())} Hope this helps!`, `\`\`\`json\n${ok(correction())}\n\`\`\` and \`\`\`json\n{}\n\`\`\``, "{not json", "", "   "]) {
      expect(reason(check(raw))).toBe("not_json");
    }
  });

  it("rejects an answer that fails the schema", () => {
    expect(reason(check(JSON.stringify({ status: "ok", corrections: [] })))).toBe("schema_invalid");
    expect(reason(check(ok({ ...correction(), score: 1 })))).toBe("schema_invalid");
    expect(reason(check("[]"))).toBe("schema_invalid");
  });

  it("rejects oversized output before parsing it", () => {
    expect(reason(check(" ".repeat(maxRawOutputChars + 1)))).toBe("too_long");
  });
});

describe("output validator: quote-first", () => {
  it("rejects a quote that is not in the learner's text and names the correction", () => {
    const result = check(ok(correction(), correction({ quote: "she go to school" })));
    expect(result).toEqual({ ok: false, reason: "quote_not_in_text", correctionIndex: 1 });
  });

  it("matches despite spacing, curly quotes and Unicode form, but not despite case", () => {
    expect(check(ok(correction({ quote: "the weather", corrected: "the weather today" }))).ok).toBe(true);
    expect(check(ok(correction({ quote: "I like the weather", corrected: "I liked the weather" }))).ok).toBe(true);
    expect(check(ok(correction({ quote: "don’t", corrected: "do not" })), "I don't know.").ok).toBe(true);
    expect(check(ok(correction({ quote: "café", corrected: "cafe" })), "A café.").ok).toBe(true);
    expect(reason(check(ok(correction({ quote: "HE GO TO SCHOOL" }))))).toBe("quote_not_in_text");
  });
});

describe("output validator: corrections must change something", () => {
  it("rejects a correction identical to its quote, ignoring only spacing", () => {
    expect(check(ok(correction({ corrected: "he go to school" })))).toEqual({ ok: false, reason: "no_change", correctionIndex: 0 });
    expect(reason(check(ok(correction({ corrected: "he  go to  school" }))))).toBe("no_change");
  });

  it("treats a case-only change as a real correction", () => {
    expect(check(ok(correction({ quote: "i like", corrected: "I like" })), "Yes i like it.").ok).toBe(true);
  });

  it("rejects the same quote twice", () => {
    expect(check(ok(correction(), correction({ corrected: "he walked to school" })))).toEqual({ ok: false, reason: "duplicate_quote", correctionIndex: 1 });
  });
});

describe("output validator: links and markup", () => {
  it("rejects links and markup in an explanation, even if the learner wrote one", () => {
    for (const explanation of ["Xem https://evil.example để học", "Vào www.evil.example", "[tại đây](javascript:alert(1))", "<img src=x onerror=alert(1)>", "Dùng <b>went</b>"]) {
      expect(check(ok(correction({ explanation }))).ok).toBe(false);
      expect(reason(check(ok(correction({ explanation })), `${learnerText} https://learner.example`))).toBe("unsafe_content");
    }
  });

  it("rejects a link in the corrected text unless the learner's text already had one", () => {
    const withLink = correction({ corrected: "he went to https://evil.example" });
    expect(reason(check(ok(withLink)))).toBe("unsafe_content");
    const text = "Yesterday he go to school https://school.example now.";
    expect(check(ok(correction({ quote: "he go to school https://school.example", corrected: "he went to school https://school.example" })), text).ok).toBe(true);
  });

  it("allows ordinary punctuation, apostrophes and comparison words in an explanation", () => {
    expect(check(ok(correction({ explanation: "Dùng 'went' vì hành động đã xong; 3 < 5 không liên quan." }))).ok).toBe(true);
  });
});

describe("output validator: reason codes", () => {
  it("covers every rejection reason in these tests", () => {
    expect(new Set(rejectionReasons).size).toBe(rejectionReasons.length);
    expect([...rejectionReasons].sort()).toEqual(["duplicate_quote", "no_change", "not_json", "quote_not_in_text", "schema_invalid", "too_long", "unsafe_content"]);
  });

  it("never echoes the model's text in a rejection", () => {
    const secret = "sk-ant-SECRET-TOKEN";
    const result = check(ok(correction({ quote: secret })));
    expect(JSON.stringify(result)).not.toContain(secret);
  });
});

describe("links and markup in a corrected phrase", () => {
  const answer = (quote: string, corrected: string) =>
    JSON.stringify({ status: "ok", corrections: [{ quote, corrected, category: "grammar", explanation: "Use has with she." }] });
  const learner = "She have a page at https://example.com/a. I has a dog. It say <b>hi</b>.";

  it("keeps the link or tag that is inside the quoted phrase", () => {
    expect(validateWritingFeedback(answer("She have a page at https://example.com/a.", "She has a page at https://example.com/a."), learner).ok).toBe(true);
    expect(validateWritingFeedback(answer("It say <b>hi</b>", "It says <b>hi</b>"), learner).ok).toBe(true);
  });

  it("refuses a link or tag that the quoted phrase does not have, even when the text has one elsewhere", () => {
    for (const [quote, corrected] of [
      ["I has a dog", "I have a dog https://example.com/a"],
      ["I has a dog", "I have a <img src=x onerror=alert(1)> dog"],
      ["She have a page at https://example.com/a", "She has a page at https://example.com/a.evil.test"],
      ["She have a page at https://example.com/a", "She has a page at https://example.co"],
      ["It say <b>hi</b>", "It says <b onclick=x>hi</b>"],
    ] as const) {
      expect(validateWritingFeedback(answer(quote, corrected), learner)).toMatchObject({ ok: false, reason: "unsafe_content" });
    }
  });
});

describe("V2 review findings on the answer", () => {
  const dog = "I has a dog";
  const answer = (quote: string, corrected: string, explanation = "Use have with I.") =>
    JSON.stringify({ status: "ok", corrections: [{ quote, corrected, category: "grammar", explanation }] });
  const unsafe = { ok: false, reason: "unsafe_content" };

  it("refuses text glued to a quoted link, and attributes added after a quoted tag", () => {
    const url = "See https://school.example now";
    for (const glue of ["'@evil.test/login", "\"@evil.test/login", "’@evil.test", "<@evil.test", ".evil.test", "@evil.test"]) {
      expect(validateWritingFeedback(answer(url, `See https://school.example${glue} now`), url)).toMatchObject(unsafe);
    }
    for (const [quote, corrected] of [
      ["I type <img alt=\"> yesterday", "I typed <img alt=\">\" src=x onerror=alert(1)> yesterday"],
      ["I type <img alt=\"> yesterday", "I typed <img alt=\">\" src=x onerror=alert(1)"],
      ["I type <a title=\">", "I typed <a title=\"> href=javascript:alert(1)>"],
    ] as const) {
      expect(validateWritingFeedback(answer(quote, corrected), quote)).toMatchObject(unsafe);
    }
  });

  it("refuses other link forms and look-alikes, in the explanation and in the correction", () => {
    for (const link of ["javascript:alert(1)", "data:text/html;base64,AAAA", "//evil.example/login", "ftp://evil.example/x", "mailto:a@evil.example", "https:/evil.example",
      "https:\\\\evil.example", "[here][1] [1]: evil", "ｈttps://evil.example", "https：//evil.example", "ｗｗｗ.evil.example", "www。evil。example", "h\u200Cttps://evil.example"]) {
      expect(validateWritingFeedback(answer(dog, "I have a dog", `See ${link}`), dog), link).toMatchObject(unsafe);
      expect(validateWritingFeedback(answer(dog, `I have a dog ${link}`), dog), link).toMatchObject(unsafe);
    }
  });

  it("accepts ordinary prose that only looks a little like a link", () => {
    for (const fine of ["Note the data: it is plural.", "Use and//or sparingly.", "3 < 4 is read as three is less than four.", "Write e.g. or i.e. with dots.", "Good 👨‍👩‍👧 ❤️"]) {
      expect(validateWritingFeedback(answer(dog, "I have a dog", fine), dog).ok, fine).toBe(true);
    }
  });

  it("refuses hidden and direction-changing characters, including a change that is only invisible", () => {
    for (const hidden of ["\u202E", "\u2066", "\u0000", "\u001B", "\u0085", "\u200B", "\u00AD", "\u2060", "\u{E0041}", "\u{E0101}", "\u200D\u200D\u200D"]) {
      expect(validateWritingFeedback(answer(dog, "I have a dog", `Fine.${hidden}`), dog)).toMatchObject(unsafe);
      expect(validateWritingFeedback(answer(dog, `I has a dog${hidden}`), dog)).toMatchObject(unsafe);
    }
    expect(validateWritingFeedback(answer(dog, "I has\u200D a dog"), dog)).toMatchObject({ ok: false, reason: "no_change" });
  });
});

describe("V2 second pass", () => {
  const answer = (quote: string, corrected: string, explanation = "Fix it.") =>
    JSON.stringify({ status: "ok", corrections: [{ quote, corrected, category: "grammar", explanation }] });
  const unsafe = { ok: false, reason: "unsafe_content" };

  it("refuses hidden characters in the quote too", () => {
    for (const hidden of ["\u202E", "\u{E0041}", "\u200B", "\u3164", "\u{E0101}"]) {
      expect(validateWritingFeedback(answer(`I ${hidden}has a dog`, "I have a dog"), "I has a dog.")).toMatchObject(unsafe);
    }
  });

  it("refuses text joined to a quoted link by anything other than a plain space", () => {
    const quote = "See https://school.example now";
    for (const glue of ["\u00B4", "\u00A8", "\u00AF", "\u00B8", "\u02D8", "\u02DC", "\u0384", "\u2017", "\u203E", "\uFFE3", "\u00A0", "\u2009", "\u3000", "\u2028"]) {
      expect(validateWritingFeedback(answer(quote, `See https://school.example${glue}@evil.test/login now`), quote), glue).toMatchObject(unsafe);
    }
  });

  it("refuses more link forms", () => {
    for (const link of ["///evil.example/x", "////evil.example", "\\\\evil.example", "/\\evil.example", "a@evil.example", "xmpp:a@b", "sms:+123"]) {
      expect(validateWritingFeedback(answer("I has a dog", "I have a dog", `See ${link}`), "I has a dog"), link).toMatchObject(unsafe);
    }
  });

  it("does not mistake letters inside a word for a link", () => {
    for (const [quote, corrected] of [["Awww so cute", "Awww. So cute"], ["hotel:it was", "hotel:It was"], ["the metadata:it are", "the metadata:it is"]] as const) {
      expect(validateWritingFeedback(answer(quote, corrected), quote).ok, corrected).toBe(true);
    }
  });
});
