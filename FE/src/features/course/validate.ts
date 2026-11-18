import { cefrLevels, type Asset, type CourseContent, type ExamTag, type Item, type Localized } from "./model";
import { itemTypeByCode } from "./item-types";
import { ieltsSpeakingPart2, ieltsWritingMinWords, toeicSpeakingQuestions, toeicWritingQuestions } from "./exam-formats";

/** Every rule the content validator enforces (COURSE-002-AC3 plus structural checks). See harness/course-authoring.md. */
export type CourseRule =
  | "duplicate-id" | "unknown-reference" | "unknown-type" | "kind-mismatch" | "slot-mismatch" | "stage-range"
  | "answer-out-of-range" | "evidence-missing" | "evidence-not-found" | "missing-translation"
  | "invalid-exam-tag" | "invalid-cefr" | "word-limit" | "task-timing"
  | "asset-rights" | "asset-alt" | "review-record" | "unreviewed-published";

export type CourseIssue = { rule: CourseRule; path: string; message: string };

const locales = ["en", "vi", "es"] as const;
const isoDate = /^\d{4}-\d{2}-\d{2}$/;

/** Words with at least one letter or digit, so punctuation-only tokens do not count. */
export function countWords(text: string) {
  return text.trim().split(/\s+/).filter(token => /[\p{L}\p{N}]/u.test(token)).length;
}
/** Evidence comparison ignores whitespace runs and typographic quote variants, nothing else. */
function normalize(text: string) {
  return text.replace(/[‘’]/g, "'").replace(/[“”]/g, "\"").replace(/\s+/g, " ").trim();
}
const isNotGiven = (item: Item) => item.body.kind === "choice" && /^not given$/i.test(item.body.options[item.body.answer] ?? "");

export function validateCourse(content: CourseContent): CourseIssue[] {
  const issues: CourseIssue[] = [];
  const report = (rule: CourseRule, path: string, message: string) => issues.push({ rule, path, message });
  const localized = (value: Localized | undefined, path: string) => {
    for (const locale of locales) if (!value?.[locale]?.trim()) report("missing-translation", path, `missing ${locale} text`);
  };
  const cefr = (value: string, path: string) => { if (!(cefrLevels as readonly string[]).includes(value)) report("invalid-cefr", path, `unknown CEFR level "${value}"`); };
  const unique = (ids: string[], label: string) => {
    const seen = new Set<string>();
    for (const id of ids) { if (seen.has(id)) report("duplicate-id", label, `duplicate id "${id}"`); seen.add(id); }
  };

  unique(content.phases.map(phase => phase.id), "phases");
  unique(content.stages.map(stage => stage.id), "stages");
  unique(content.lessons.map(lesson => lesson.id), "lessons");
  unique(content.stimuli.map(stimulus => stimulus.id), "stimuli");
  unique(content.items.map(item => item.id), "items");
  unique([...content.stimuli, ...content.items].flatMap(owner => owner.assets ?? []).map(asset => asset.id), "assets");

  const phases = new Map(content.phases.map(phase => [phase.id, phase]));
  const stages = new Map(content.stages.map(stage => [stage.id, stage]));
  const lessons = new Map(content.lessons.map(lesson => [lesson.id, lesson]));
  const stimuli = new Map(content.stimuli.map(stimulus => [stimulus.id, stimulus]));
  const items = new Map(content.items.map(item => [item.id, item]));

  // Phases and stages: every phase's stages tile its unit range without gaps or overlaps.
  for (const phase of content.phases) {
    localized(phase.title, `phases.${phase.id}.title`);
    const own = phase.stageIds.map(id => stages.get(id));
    phase.stageIds.forEach((id, index) => { if (!own[index]) report("unknown-reference", `phases.${phase.id}`, `unknown stage "${id}"`); });
    const ranges = own.filter(stage => stage !== undefined).map(stage => stage.units).toSorted((a, b) => a[0] - b[0]);
    ranges.forEach((range, index) => {
      if (range[1] < range[0]) report("stage-range", `phases.${phase.id}`, `stage range ${range[0]}–${range[1]} is reversed`);
      if (index > 0 && range[0] !== ranges[index - 1][1] + 1) report("stage-range", `phases.${phase.id}`, `units ${ranges[index - 1][1]} and ${range[0]} are not contiguous`);
    });
  }
  for (const stage of content.stages) {
    localized(stage.title, `stages.${stage.id}.title`);
    cefr(stage.from, `stages.${stage.id}.from`); cefr(stage.to, `stages.${stage.id}.to`);
    if (!phases.has(stage.phase)) report("unknown-reference", `stages.${stage.id}`, `unknown phase "${stage.phase}"`);
  }

  // Units: inside their stage range, unique per phase, referencing existing lessons; published units need published lessons.
  const unitKeys: string[] = [];
  for (const unit of content.units) {
    const path = `units.${unit.stageId}.${unit.number}`;
    const stage = stages.get(unit.stageId);
    localized(unit.title, `${path}.title`);
    if (!stage) { report("unknown-reference", path, `unknown stage "${unit.stageId}"`); continue; }
    unitKeys.push(`${stage.phase}:${unit.number}`);
    if (unit.number < stage.units[0] || unit.number > stage.units[1]) report("stage-range", path, `unit ${unit.number} is outside stage ${stage.id} (${stage.units[0]}–${stage.units[1]})`);
    for (const [slot, ids] of Object.entries(unit.lessons)) for (const id of ids ?? []) {
      const lesson = lessons.get(id);
      if (!lesson) report("unknown-reference", `${path}.lessons.${slot}`, `unknown lesson "${id}"`);
      else {
        if (lesson.slot !== slot) report("slot-mismatch", `${path}.lessons.${slot}`, `lesson "${id}" is a ${lesson.slot} lesson`);
        if (unit.published && !lesson.published) report("unreviewed-published", path, `published unit contains unpublished lesson "${id}"`);
      }
    }
  }
  unique(unitKeys, "units");

  // Lessons: references, slot/skill agreement, lesson-level activities and the published-content gate.
  for (const lesson of content.lessons) {
    const path = `lessons.${lesson.id}`;
    localized(lesson.title, `${path}.title`);
    cefr(lesson.cefr, `${path}.cefr`);
    if (lesson.activity) {
      const activity = itemTypeByCode.get(lesson.activity);
      if (!activity) report("unknown-type", path, `unknown activity "${lesson.activity}"`);
      else if (activity.level !== "lesson") report("kind-mismatch", path, `"${lesson.activity}" is an item type, not a lesson activity`);
    }
    for (const id of lesson.stimulusIds) if (!stimuli.has(id)) report("unknown-reference", path, `unknown stimulus "${id}"`);
    for (const id of lesson.itemIds) {
      const item = items.get(id);
      if (!item) { report("unknown-reference", path, `unknown item "${id}"`); continue; }
      const skill = itemTypeByCode.get(item.type)?.skill;
      if (skill && lesson.slot !== "review" && skill !== lesson.slot) report("slot-mismatch", path, `item "${id}" (${skill}) in a ${lesson.slot} lesson`);
      if (lesson.published && item.review.status === "draft") report("unreviewed-published", path, `published lesson contains draft item "${id}"`);
    }
  }

  for (const stimulus of content.stimuli) {
    cefr(stimulus.cefr, `stimuli.${stimulus.id}.cefr`);
    for (const asset of stimulus.assets ?? []) checkAsset(asset, `stimuli.${stimulus.id}.assets.${asset.id}`);
  }
  for (const item of content.items) checkItem(item);
  return issues;

  function checkAsset(asset: Asset, path: string) {
    const rights = asset.rights;
    const valid = rights.source === "original" ? Boolean(rights.author?.trim())
      : rights.source === "browser-speech" ? rights.disclosed === true
        : rights.source === "third-party" ? Boolean(rights.license?.trim() && rights.attribution?.trim() && /^https:\/\//.test(rights.url ?? ""))
          : false;
    if (!valid) report("asset-rights", path, "asset needs complete rights data (author, disclosure, or licence + attribution + https URL)");
    if (asset.kind === "image") for (const locale of locales) if (!asset.alt?.[locale]?.trim()) report("asset-alt", path, `image needs ${locale} alternative text`);
  }

  function checkExam(item: Item, path: string) {
    const tag: ExamTag = item.exam;
    const type = itemTypeByCode.get(item.type);
    const inRange = tag.exam === "toeic" && tag.section === "speaking" ? Number.isInteger(tag.question) && tag.question >= 1 && tag.question <= 11
      : tag.exam === "toeic" && tag.section === "writing" ? Number.isInteger(tag.question) && tag.question >= 1 && tag.question <= 8
        : tag.exam === "ielts" && (tag.module === "reading" || tag.module === "writing") ? tag.variant === "academic" || tag.variant === "general_training"
          : true;
    if (!inRange || (type && !type.accepts(tag))) report("invalid-exam-tag", `${path}.exam`, `${JSON.stringify(tag)} is not valid for ${item.type}`);
  }

  function checkItem(item: Item) {
    const path = `items.${item.id}`;
    const type = itemTypeByCode.get(item.type);
    cefr(item.cefr, `${path}.cefr`);
    localized(item.explanation, `${path}.explanation`);
    if (!type) report("unknown-type", path, `unknown item type "${item.type}"`);
    else if (type.level !== "item" || !type.kinds.includes(item.body.kind)) report("kind-mismatch", path, `${item.body.kind} is not a ${item.type} item`);
    checkExam(item, path);
    for (const asset of item.assets ?? []) checkAsset(asset, `${path}.assets.${asset.id}`);

    // Review record: reviewed/published items name a reviewer and an ISO date.
    if (item.review.status !== "draft" && (!item.review.reviewer?.trim() || !isoDate.test(item.review.reviewedOn ?? "")))
      report("review-record", `${path}.review`, `${item.review.status} items need a reviewer and an ISO review date`);

    // Evidence: comprehension items quote the stimulus verbatim, except "Not Given" answers.
    if (item.evidence) {
      const stimulus = stimuli.get(item.evidence.stimulusId);
      if (!stimulus) report("unknown-reference", `${path}.evidence`, `unknown stimulus "${item.evidence.stimulusId}"`);
      else if (!item.evidence.quote.trim() || !normalize(stimulus.text).includes(normalize(item.evidence.quote)))
        report("evidence-not-found", `${path}.evidence`, `quote not found in stimulus "${stimulus.id}"`);
    } else if (type?.evidence && !isNotGiven(item)) report("evidence-missing", path, `${item.type} items need an evidence quote`);

    const body = item.body, bodyPath = `${path}.body`;
    const outOfRange = (message: string) => report("answer-out-of-range", bodyPath, message);
    switch (body.kind) {
      case "choice":
        if (body.options.length < 2 || new Set(body.options).size !== body.options.length) outOfRange("needs at least two distinct options");
        if (!Number.isInteger(body.answer) || body.answer < 0 || body.answer >= body.options.length) outOfRange(`answer ${body.answer} is not an option index`);
        break;
      case "multi-choice":
        if (!body.answers.length || new Set(body.answers).size !== body.answers.length || body.answers.some(answer => !Number.isInteger(answer) || answer < 0 || answer >= body.options.length))
          outOfRange("answers must be distinct option indexes");
        break;
      case "gap":
        if (!body.accepted.length || body.accepted.some(answer => !answer.trim())) outOfRange("needs at least one non-empty accepted answer");
        if (item.exam.exam === "ielts" && body.wordLimit === undefined) report("word-limit", bodyPath, "IELTS completion items state their word limit");
        if (body.wordLimit !== undefined) for (const answer of body.accepted) if (countWords(answer) > body.wordLimit) report("word-limit", bodyPath, `"${answer}" exceeds the ${body.wordLimit}-word limit`);
        break;
      case "match":
        if (body.answers.length !== body.items.length || body.answers.some(answer => !Number.isInteger(answer) || answer < 0 || answer >= body.targets.length))
          outOfRange("every matched item needs one valid target index");
        break;
      case "order": {
        const sorted = (tokens: string[]) => tokens.toSorted().join("\u0000");
        if (body.tokens.length < 2 || !body.accepted.length || body.accepted.some(sequence => sorted(sequence) !== sorted(body.tokens)))
          outOfRange("each accepted order must use exactly the given tokens");
        break;
      }
      case "open-writing": {
        const official = item.exam.exam === "ielts" && item.exam.module === "writing" ? ieltsWritingMinWords[item.exam.task]
          : item.exam.exam === "toeic" && item.exam.section === "writing" ? toeicWritingQuestions[item.exam.question]?.minWords ?? null : null;
        const words = countWords(body.modelAnswer);
        if (body.minWords < 1 || (body.maxWords !== undefined && body.maxWords < body.minWords)) report("word-limit", bodyPath, "word range is invalid");
        if (official !== null && body.minWords < official) report("word-limit", bodyPath, `minimum ${body.minWords} is below the official ${official} words`);
        if (words < body.minWords || (body.maxWords !== undefined && words > body.maxWords)) report("word-limit", bodyPath, `model answer has ${words} words`);
        body.checklist.forEach((line, index) => localized(line, `${bodyPath}.checklist.${index}`));
        break;
      }
      case "speaking-task": {
        if (body.responseSeconds <= 0 || body.prepSeconds < 0) report("task-timing", bodyPath, "timings must be positive");
        if (item.exam.exam === "toeic" && item.exam.section === "speaking") {
          const official = toeicSpeakingQuestions[item.exam.question];
          if (official && (body.responseSeconds !== official.responseSeconds || (official.prepSeconds !== null && body.prepSeconds !== official.prepSeconds)))
            report("task-timing", bodyPath, `TOEIC Speaking question ${item.exam.question} uses ${official.prepSeconds ?? "?"} s preparation and ${official.responseSeconds} s response`);
        }
        if (item.exam.exam === "ielts" && item.exam.module === "speaking" && item.exam.part === 2
          && (body.prepSeconds !== ieltsSpeakingPart2.prepSeconds || body.responseSeconds > ieltsSpeakingPart2.maxResponseSeconds))
          report("task-timing", bodyPath, "IELTS Speaking Part 2 uses one minute to prepare and up to two minutes to speak");
        body.checklist.forEach((line, index) => localized(line, `${bodyPath}.checklist.${index}`));
        break;
      }
    }
  }
}
