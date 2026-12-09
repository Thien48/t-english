import type { AudioSource, FormField } from "./exam-listening-logic";
import { checkFormField, textSupportsAnswer, withinWordLimit } from "./exam-listening-logic";
import type { ToeicListeningSet } from "./toeic-listening";
import type { Segment } from "./use-script-speech";

// LISTENING-010: B1–B2 item types for TOEIC Part 3/4 with a graphic and for IELTS Sections 2–4 (map/plan labelling,
// matching, multiple-answer choice, note/table/flow-chart completion). All material is original practice in the style
// of the public task formats, read by the browser's synthesized voice. It is not official test material.
export type Phase2Level = "B1" | "B2";
export type IeltsSection = 2 | 3 | 4;

// ---- graphics (always with a text equivalent) -------------------------------------------------------------------
/** A plan is drawn in a 100-wide box. `notes` and each area's `where` are the text version of the picture. */
export type PlanArea = { key: string; name: string; x: number; y: number; w: number; h: number; where: string };
export type PlanFixture = { label: string; x: number; y: number; w: number; h: number };
export type Plan = { caption: string; height: number; showNames: boolean; areas: PlanArea[]; fixtures: PlanFixture[]; notes: string[] };
export type TableGraphic = { kind: "table"; caption: string; headers: string[]; rows: string[][] };
export type PlanGraphic = { kind: "plan"; plan: Plan };
export type Graphic = TableGraphic | PlanGraphic;

/** Every text a graphic shows or says, flattened for the validator ("is this evidence really in the picture?"). */
export function graphicText(graphic: Graphic): string {
  if (graphic.kind === "table") return [graphic.caption, ...graphic.headers, ...graphic.rows.flat()].join(" ");
  const { plan } = graphic;
  return [plan.caption, ...plan.notes, ...plan.areas.flatMap(area => [area.name, area.where]), ...plan.fixtures.map(fixture => fixture.label)].join(" ");
}

// ---- IELTS set shapes ---------------------------------------------------------------------------------------------
type IeltsBase = { id: string; level: Phase2Level; section: IeltsSection; title: string; audioSource: AudioSource; lines: Segment[] };
export type MatchOption = { key: string; text: string };
export type MatchItem = { id: string; prompt: string; answer: string; evidence: string };
/** Matching, or labelling when `plan` is set: the learner picks a letter for each prompt. Letters may be used once only unless `reuse`. */
export type MatchSet = IeltsBase & { kind: "match"; plan?: Plan; options: MatchOption[]; reuse: boolean; items: MatchItem[] };
export type MultiItem = { id: string; prompt: string; options: MatchOption[]; answers: string[]; evidence: string[] };
export type MultiSet = IeltsBase & { kind: "multi"; items: MultiItem[] };
export type CompletionStructure =
  | { layout: "notes"; groups: { title: string; rows: string[] }[] }
  | { layout: "table"; headers: string[]; rows: string[][] }
  | { layout: "flow"; steps: string[] };
/** The structure holds `{{f1}}` style tokens, one per field. */
export type CompletionSet = IeltsBase & { kind: "completion"; heading: string; structure: CompletionStructure; fields: FormField[] };
export type IeltsListeningSet = MatchSet | MultiSet | CompletionSet;
export type Phase2Set = IeltsListeningSet | Extract<ToeicListeningSet, { part: 3 | 4 }>;

export const isIeltsSet = (set: { id: string }): set is IeltsListeningSet => "kind" in set && ["match", "multi", "completion"].includes((set as IeltsListeningSet).kind);

export const gapToken = (id: string) => `{{${id}}}`;
export function structureStrings(structure: CompletionStructure): string[] {
  return structure.layout === "notes" ? structure.groups.flatMap(group => [group.title, ...group.rows]) : structure.layout === "table" ? [...structure.headers, ...structure.rows.flat()] : structure.steps;
}

// ---- answering -----------------------------------------------------------------------------------------------------
export const optionLetters = "ABCDEFGHIJ";
/** One mark per matched prompt; the set is scored out of `items.length`. */
export function matchVerdict(set: MatchSet, picks: Record<string, string>) { return set.items.map(item => picks[item.id] === item.answer); }
/** IELTS gives one mark per correct letter; picking more letters than asked is blocked in the interface and scores nothing here. */
export function multiMarks(item: MultiItem, picked: readonly string[]): number {
  if (picked.length > item.answers.length) return 0;
  return picked.filter(key => item.answers.includes(key)).length;
}
export const multiTotal = (set: MultiSet) => set.items.reduce((sum, item) => sum + item.answers.length, 0);
export const completionVerdict = (set: CompletionSet, texts: Record<string, string>) => set.fields.map(field => checkFormField(texts[field.id] ?? "", field) === "correct");

// ---- validator -------------------------------------------------------------------------------------------------------
export type Phase2Issue = { id: string; message: string };
const compact = (text: string) => text.normalize("NFKC").toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim();
const scriptOf = (lines: readonly Segment[]) => compact(lines.map(line => line.text).join(" "));

function planIssues(id: string, plan: Plan, report: (id: string, message: string) => void) {
  if (plan.areas.length < 4) report(id, "a plan needs at least four areas");
  if (!plan.notes.length) report(id, "a plan needs a text version (notes)");
  if (new Set(plan.areas.map(area => area.key)).size !== plan.areas.length) report(id, "plan area keys repeat");
  if (!plan.showNames) {
    // The text version of a labelling plan must not give the answers away.
    const text = compact([...plan.notes, ...plan.areas.map(area => area.where)].join(" "));
    for (const area of plan.areas) if (new RegExp(`\\b${compact(area.name)}\\b`).test(text)) report(`${id}/${area.key}`, `the text version names "${area.name}"`);
  }
  for (const area of plan.areas) {
    if (!area.where.trim()) report(`${id}/${area.key}`, "area has no text description");
    if (area.x < 0 || area.y < 0 || area.x + area.w > 100 || area.y + area.h > plan.height) report(`${id}/${area.key}`, "area is outside the plan");
  }
  for (const [i, a] of plan.areas.entries()) for (const b of plan.areas.slice(i + 1)) {
    if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) report(id, `areas ${a.key} and ${b.key} overlap`);
  }
}

/** Checks every new IELTS set: shape, answer keys, evidence in the script and, for gaps, the COURSE-002 word-limit rules. */
export function validateIeltsSets(sets: readonly IeltsListeningSet[]): Phase2Issue[] {
  const issues: Phase2Issue[] = []; const report = (id: string, message: string) => issues.push({ id, message });
  const seen = new Set<string>();
  for (const set of sets) {
    if (seen.has(set.id)) report(set.id, "duplicate set id"); seen.add(set.id);
    if (set.audioSource !== "browser-voice") report(set.id, "audio source label missing");
    if (!["B1", "B2"].includes(set.level)) report(set.id, `level ${set.level} outside B1–B2`);
    if (![2, 3, 4].includes(set.section)) report(set.id, "section must be 2, 3 or 4");
    if (set.lines.length < 4) report(set.id, "script is too short");
    const script = scriptOf(set.lines);
    if (set.kind === "match") {
      const keys = set.options.map(option => option.key);
      if (set.items.length < 5) report(set.id, "needs at least five prompts");
      if (new Set(keys).size !== keys.length) report(set.id, "option letters repeat");
      if (!set.reuse && set.options.length < set.items.length + 1) report(set.id, "needs more options than prompts");
      if (set.plan) {
        planIssues(set.id, set.plan, report);
        if (set.plan.showNames) report(set.id, "a labelling plan must hide the place names");
        for (const key of keys) if (!set.plan.areas.some(area => area.key === key)) report(set.id, `option ${key} is not an area of the plan`);
      } else if (set.options.some(option => !option.text.trim())) report(set.id, "a matching set needs option text");
      const used = set.items.map(item => item.answer);
      if (!set.reuse && new Set(used).size !== used.length) report(set.id, "a letter is used twice but reuse is not allowed");
      for (const item of set.items) {
        const id = `${set.id}/${item.id}`;
        if (!keys.includes(item.answer)) report(id, "answer is not one of the options");
        if (!compact(item.evidence) || !script.includes(compact(item.evidence))) report(id, "evidence is not in the script");
        if (set.plan && !compact(item.evidence).includes(compact(item.prompt))) report(id, "the evidence must name the place that the prompt asks for");
      }
    } else if (set.kind === "multi") {
      if (set.items.length < 2) report(set.id, "needs at least two questions");
      for (const item of set.items) {
        const id = `${set.id}/${item.id}`; const keys = item.options.map(option => option.key);
        if (item.options.length < item.answers.length + 2) report(id, "needs at least two more options than answers");
        if (new Set(keys).size !== keys.length) report(id, "option letters repeat");
        if (new Set(item.answers).size !== item.answers.length || item.answers.some(key => !keys.includes(key))) report(id, "answers must be distinct option letters");
        if (item.evidence.length !== item.answers.length) report(id, "needs one evidence quote per answer");
        for (const quote of item.evidence) if (!compact(quote) || !script.includes(compact(quote))) report(id, "evidence is not in the script");
      }
    } else {
      if (set.fields.length < 5) report(set.id, "needs at least five gaps");
      const text = structureStrings(set.structure).join(" ");
      for (const field of set.fields) {
        const id = `${set.id}/${field.id}`;
        if (text.split(gapToken(field.id)).length !== 2) report(id, "the gap token must appear exactly once in the structure");
        if (!field.accepted.length) report(id, "no accepted answer");
        if (!compact(field.evidence) || !script.includes(compact(field.evidence))) report(id, "evidence is not in the script");
        else if (!textSupportsAnswer(field.evidence, field.accepted[0])) report(id, "evidence does not say the first accepted answer");
        for (const answer of field.accepted) if (!withinWordLimit(answer, field.limit)) report(id, `accepted answer "${answer}" exceeds the word limit`);
      }
      const tokens = [...text.matchAll(/\{\{([a-z0-9]+)\}\}/g)].map(match => match[1]);
      if (tokens.some(token => !set.fields.some(field => field.id === token))) report(set.id, "the structure has a gap without a field");
    }
  }
  return issues;
}

/** Checks the TOEIC Part 3/4 sets that carry a graphic: each needs a graphic question and an implied-meaning question. */
export function validateGraphicToeicSets(sets: readonly Extract<ToeicListeningSet, { part: 3 | 4 }>[]): Phase2Issue[] {
  const issues: Phase2Issue[] = []; const report = (id: string, message: string) => issues.push({ id, message });
  const seen = new Set<string>();
  for (const set of sets) {
    if (seen.has(set.id)) report(set.id, "duplicate set id"); seen.add(set.id);
    if (set.audioSource !== "browser-voice") report(set.id, "audio source label missing");
    if (!["B1", "B2"].includes(set.level)) report(set.id, `level ${set.level} outside B1–B2`);
    const graphic = set.graphic;
    if (!graphic) { report(set.id, "no graphic"); continue; }
    if (graphic.kind === "plan") planIssues(set.id, graphic.plan, report);
    else if (!graphic.rows.length || graphic.rows.some(row => row.length !== graphic.headers.length)) report(set.id, "table rows must match the headers");
    const script = scriptOf(set.lines); const picture = compact(graphicText(graphic));
    if (set.questions.length !== 3) report(set.id, "needs exactly three questions");
    if (!set.questions.some(question => question.kind === "graphic")) report(set.id, "needs a question that uses the graphic");
    if (!set.questions.some(question => question.kind === "implied")) report(set.id, "needs an implied-meaning question");
    for (const question of set.questions) {
      const id = `${set.id}/${question.id}`;
      if (new Set(question.options).size !== 4) report(id, "needs four different options");
      if (!question.evidence || !script.includes(compact(question.evidence))) report(id, "evidence is not in the script");
      if (question.kind === "graphic" && (!question.graphicEvidence || !picture.includes(compact(question.graphicEvidence)))) report(id, "the graphic evidence is not in the graphic");
      if (question.kind !== "graphic" && question.graphicEvidence) report(id, "only a graphic question has graphic evidence");
    }
  }
  return issues;
}
