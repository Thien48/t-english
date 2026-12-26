import { describe, expect, it } from "vitest";
import { documentIssues } from "@/server/content/document-schemas";
import { sourceErrors } from "@/server/content/import-plan";
import { collectLessonDocuments, type LessonDocument } from "@/server/content/lesson-documents";
import { lessonFormats, sourceIssues } from "@/server/content/source-rules";

const documents = collectLessonDocuments();
type Loose = Record<string, unknown> & { [key: string]: never };
type Change = (body: Loose, document: LessonDocument) => void;
const part = (document: LessonDocument) => (document.body.set ?? document.body.task ?? document.body.lesson ?? {}) as Record<string, unknown>;
const broken = (pick: (document: LessonDocument) => boolean, change: Change): LessonDocument => {
  const found = documents.find(pick);
  if (!found) throw new Error("No lesson of this kind");
  const copy = structuredClone(found);
  change(part(copy) as Loose, copy);
  return copy;
};
const set = (kind: string) => (document: LessonDocument) => (document.body.set as { kind?: string } | undefined)?.kind === kind;
const format = (name: string) => (document: LessonDocument) => document.format === name;
const taskKind = (kind: string) => (document: LessonDocument) => document.format === "exam-speaking" && part(document).kind === kind;
const at = (value: unknown, ...path: (string | number)[]): Record<string, unknown> =>
  path.reduce((node, key) => (node as Record<string | number, unknown>)[key], value) as Record<string, unknown>;

describe("rules between the fields of a lesson (import only)", () => {
  it("every shipped lesson passes, and every known format is one that is used", () => {
    for (const document of documents) expect(sourceIssues(document), document.key).toEqual([]);
    for (const section of Object.keys(lessonFormats) as (keyof typeof lessonFormats)[])
      expect([...new Set(documents.filter(item => item.section === section).map(item => item.format))].filter(name => !lessonFormats[section].has(name))).toEqual([]);
  });

  const cases: [string, LessonDocument, RegExp][] = [
    ["an answer key outside the options", broken(set("passage"), body => { at(body, "questions", 0).correctIndex = 9; }), /correctIndex is out of range/],
    ["notes that do not line up with the options", broken(set("passage"), body => { at(body, "questions", 0).optionNotes = [{ vi: "Sai" }]; }), /optionNotes/],
    ["a repeated answer in a multiple-answer item", broken(format("ielts-listening-multi"), body => { const item = at(body, "items", 0); item.answers = (item.answers as string[]).map((_, __, all) => all[0]); }), /repeat/],
    ["evidence in a passage that does not exist", broken(document => set("multi")(document) && (part(document).passages as unknown[] | undefined)?.length === 2, body => { at(body, "questions", 0, "evidence", 0).passage = 2; }), /missing passage/],
    ["an IELTS answer outside its choices", broken(set("ielts"), body => { const group = (at(body, "groups") as unknown as { type: string; items: { answer: number }[] }[]).find(item => item.type !== "completion")!; group.items[0].answer = 99; }), /answer is out of range/],
    ["a heading for a paragraph that does not exist", broken(document => set("ielts")(document) && JSON.stringify(document.body).includes('"headings"'), body => { const group = (at(body, "groups") as unknown as { type: string; items: { paragraph: number }[] }[]).find(item => item.type === "headings")!; group.items[0].paragraph = 99; }), /paragraph does not exist/],
    ["a cue that ends before it starts", broken(format("recorded"), body => { at(body, "audio", "cues", 0).start = 9999; }), /end must be after start/],
    ["a cue after the end of the audio", broken(format("recorded"), body => { at(body, "audio", "cues", 0).end = 9999; }), /after the audio/],
    ["a chart series of the wrong length", broken(document => (part(document).chart as { kind?: string } | undefined)?.kind === "bar", body => { at(body, "chart", "series", 0).values = [1]; }), /categories/],
    ["an impossible word range", broken(document => typeof part(document).minWords === "number", body => { Object.assign(body, { minWords: 200, maxWords: 100 }); }), /maxWords/],
    ["a read-aloud task with no text", broken(taskKind("read-aloud"), body => { delete body.text; }), /needs text/],
    ["a picture task with no picture", broken(taskKind("describe-picture"), body => { delete body.scene; }), /needs scene/],
    ["an unknown exam format", broken(set("passage"), (_, document) => { document.format = "exam-typo"; }), /unknown reading format/],
    ["a level that differs from the lesson", broken(format("story"), (_, document) => { document.cefr = "C2"; }), /differs/],
    ["a key with a second colon", broken(format("story"), (_, document) => { document.key += ":extra"; }), /one colon/],
  ];
  it.each(cases)("refuses %s", (_, document, message) => {
    expect(sourceIssues(document).join("\n")).toMatch(message);
    expect(sourceErrors([document], [document.key], []).join("\n")).toMatch(message);
    // Reading stays as it was: a stricter import rule must not take down a lesson that is already published.
    expect(documentIssues(document)).toEqual([]);
  });
});
