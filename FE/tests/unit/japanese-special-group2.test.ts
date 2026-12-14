import { describe, expect, it } from "vitest";
import { verbForms } from "@/features/japanese/japanese-forms";
import { grammarSections, verbs, type Verb } from "@/features/japanese/minna-content";

const allVerbs = verbs;
const form = (verb: Verb, key: string) => verbForms(verb).forms.find(item => item.key === key)!.value.kana;

describe("special group II verbs (い-row before ます)", () => {
  const table = grammarSections.find(section => section.id === "the-masu")!.compares![0];

  it("lists the ten verbs of the mnemonic with ます / て / ない / dictionary forms", () => {
    expect(table.head).toEqual(["", "Thể ます", "Thể て", "Thể ない", "Thể từ điển"]);
    expect(table.rows.map(row => row[0].split(" · ")[0])).toEqual(["起きます", "見ます", "浴びます", "落ちます", "できます", "足ります", "信じます", "降ります", "借ります", "着ます"]);
  });

  // Every row must agree with the vocabulary data and the app's conjugator, so a wrong group (足ります was group I) fails here.
  it.each(table.rows.map(row => [row[0].split(" · ")[0], row] as const))("%s is group II in the vocabulary and conjugates as in the table", (kanji, row) => {
    const verb = allVerbs.find(item => item.kanji === kanji && item.kana === row[1])!;
    expect(verb, kanji).toBeDefined();
    expect(verb.group).toBe("2");
    expect([verb.kana, form(verb, "te"), form(verb, "nai"), form(verb, "dict")]).toEqual(row.slice(1));
  });
});

describe("plain-form verb examples (thể thông thường)", () => {
  const table = grammarSections.find(section => section.id === "the-thuong")!.compares!.find(item => item.title === "Ví dụ động từ")!;
  // Each example must match the vocabulary group and the app's conjugator (dictionary, ない, た, なかった).
  it.each(table.rows.map(row => [row[0], row] as const))("%s", (label, row) => {
    const kanji = label.split(" · ")[0];
    const verb = verbs.find(item => item.kanji === kanji && form(item, "dict") === row[1])!;
    expect(verb, kanji).toBeDefined();
    const group = label.match(/nhóm (\d)/)?.[1];
    if (group) expect(verb.group.charAt(0)).toBe(group);
    expect([form(verb, "dict"), form(verb, "nai"), form(verb, "ta"), form(verb, "nakatta")]).toEqual(row.slice(1));
  });
});
