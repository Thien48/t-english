import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  levelCheckItems, levelCheckStorageKey, parseLevelCheckRecord, scoreLevelCheck, startLevels, suggestionPlan, suggestionsFor,
  type LevelCheckAnswer,
} from "@/features/onboarding/level-check";
import { LevelCheckGate } from "@/features/onboarding/level-check-panel";
import { resetLevelCheckMemory } from "@/features/onboarding/use-level-check-record";
import { GuestProvider } from "@/features/guest/guest-context";
import { readingLessons } from "@/features/reading/catalog";
import { listeningLessons } from "@/features/listening/catalog";
import { speakingTopics } from "@/features/speaking/catalog";
import { LocaleProvider } from "@/i18n/locale-provider";
import { levelCheckCopy } from "@/i18n/level-check";
import { locales } from "@/i18n/messages";

const correct = levelCheckItems.map(item => item.answer);
const wrong = (index: number) => (levelCheckItems[index].answer + 1) % levelCheckItems[index].options.length;
/** Answers with only the listed item indexes correct; the rest are "I don't know yet". */
const only = (...indexes: number[]): LevelCheckAnswer[] => levelCheckItems.map((item, index) => indexes.includes(index) ? item.answer : null);

describe("level check scoring", () => {
  it("has eight valid items: two A1, three A2, three B1", () => {
    expect(levelCheckItems).toHaveLength(8);
    expect(new Set(levelCheckItems.map(item => item.id)).size).toBe(8);
    expect(levelCheckItems.map(item => item.level)).toEqual(["A1", "A1", "A2", "A2", "A2", "B1", "B1", "B1"]);
    for (const item of levelCheckItems) {
      expect(item.answer).toBeGreaterThanOrEqual(0);
      expect(item.answer).toBeLessThan(item.options.length);
      expect(new Set(item.options).size).toBe(item.options.length);
    }
  });

  it("maps every answer pattern to A0, A1, A2 or B1", () => {
    expect(scoreLevelCheck(correct)).toMatchObject({ correct: 8, total: 8, level: "B1", byLevel: { A1: 2, A2: 3, B1: 3 } });
    expect(scoreLevelCheck(levelCheckItems.map(() => null))).toMatchObject({ correct: 0, level: "A0" });
    expect(scoreLevelCheck(levelCheckItems.map((_, index) => wrong(index))).level).toBe("A0");
    expect(scoreLevelCheck(only(0)).level).toBe("A0");
    expect(scoreLevelCheck(only(0, 1)).level).toBe("A1");
    expect(scoreLevelCheck(only(0, 2, 5)).level).toBe("A1");
    expect(scoreLevelCheck(only(0, 1, 2, 3, 4)).level).toBe("A2");
    expect(scoreLevelCheck(only(0, 1, 2, 3, 4, 5)).level).toBe("A2");
    expect(scoreLevelCheck(only(0, 1, 2, 3, 5, 6, 7)).level).toBe("B1");
  });

  it("needs evidence at each band, so lucky guesses on hard items do not lift the level", () => {
    // Three B1 items right but nothing below: total rule gives A1, never B1 or A2.
    expect(scoreLevelCheck(only(5, 6, 7)).level).toBe("A1");
    // Five right but only one A2 item: stays at A1.
    expect(scoreLevelCheck(only(0, 1, 2, 5, 6)).level).toBe("A1");
    // Seven right is not B1 without two B1 items (impossible with 8 items, so 6 right with one B1 is A2).
    expect(scoreLevelCheck(only(0, 1, 2, 3, 4, 7)).level).toBe("A2");
  });
});

describe("level check suggestions", () => {
  it("point to lessons that exist with the same title and level", () => {
    for (const level of startLevels) {
      const plan = suggestionPlan[level];
      const reading = readingLessons.find(item => item.id === plan.reading.lessonId);
      expect(reading, plan.reading.lessonId).toMatchObject({ title: plan.reading.title, level: plan.reading.level });
      const speaking = speakingTopics.find(item => item.id === plan.speaking.lessonId);
      expect(speaking, plan.speaking.lessonId).toMatchObject({ title: plan.speaking.title, level: plan.speaking.level });
      if (plan.listening) {
        const listening = listeningLessons.find(item => item.id === plan.listening!.lessonId);
        expect(listening, plan.listening.lessonId).toMatchObject({ title: plan.listening.title, level: plan.listening.level });
      }
    }
  });

  it("cover every skill, start beginners with sounds and leave listening until A1", () => {
    expect(suggestionsFor("A0").map(item => item.skill)).toEqual(["pronunciation", "reading", "speaking"]);
    expect(suggestionsFor("A1").map(item => item.skill)).toEqual(["pronunciation", "reading", "listening", "speaking"]);
    expect(suggestionsFor("B1").map(item => item.skill)).toEqual(["reading", "listening", "speaking", "pronunciation"]);
  });
});

describe("level check storage", () => {
  it("accepts only well-formed version 1 records", () => {
    const at = "2026-11-18T00:00:00.000Z";
    expect(parseLevelCheckRecord(null)).toBeNull();
    expect(parseLevelCheckRecord("{")).toBeNull();
    expect(parseLevelCheckRecord(JSON.stringify({ version: 2, status: "skipped", updatedAt: at }))).toBeNull();
    expect(parseLevelCheckRecord(JSON.stringify({ version: 1, status: "done", level: "C2", source: "check", updatedAt: at }))).toBeNull();
    expect(parseLevelCheckRecord(JSON.stringify({ version: 1, status: "done", level: "A2", source: "guess", updatedAt: at }))).toBeNull();
    expect(parseLevelCheckRecord(JSON.stringify({ version: 1, status: "skipped", updatedAt: at }))).toEqual({ version: 1, status: "skipped", updatedAt: at });
    expect(parseLevelCheckRecord(JSON.stringify({ version: 1, status: "done", level: "A2", source: "check", correct: 5, total: 8, updatedAt: at })))
      .toEqual({ version: 1, status: "done", level: "A2", source: "check", correct: 5, total: 8, updatedAt: at });
  });
});

describe("level check copy", () => {
  it("is complete in every interface locale", () => {
    for (const locale of locales) {
      const copy = levelCheckCopy[locale];
      for (const [key, value] of Object.entries(copy)) {
        if (typeof value === "string") expect(value.trim(), `${locale}.${key}`).not.toBe("");
      }
      for (const level of startLevels) {
        expect(copy.levelNames[level]).toContain(level);
        expect(copy.levelDescriptions[level].trim()).not.toBe("");
      }
    }
  });
});

function renderGate({ guest = false } = {}) {
  const page = <LocaleProvider><LevelCheckGate intro={<h1>English</h1>}><p>Home content</p></LevelCheckGate></LocaleProvider>;
  render(guest ? <GuestProvider>{page}</GuestProvider> : page);
  return userEvent.setup();
}

const t = levelCheckCopy.en;

async function answerAll(user: ReturnType<typeof userEvent.setup>, answers: LevelCheckAnswer[]) {
  for (const [index, answer] of answers.entries()) {
    const group = screen.getByRole("group", { name: levelCheckItems[index].prompt });
    await user.click(within(group).getByRole("radio", { name: answer === null ? t.dontKnow : levelCheckItems[index].options[answer] }));
    await user.click(screen.getByRole("button", { name: index === answers.length - 1 ? t.finish : t.next }));
  }
}

describe("level check panel", () => {
  beforeEach(() => { localStorage.setItem("tenglish-locale", "en"); resetLevelCheckMemory(); });

  it("offers the check on a first visit and remembers a skip locally", async () => {
    const user = renderGate();
    await waitFor(() => expect(screen.getByRole("heading", { level: 2, name: t.offerTitle })).toBeVisible());
    expect(screen.getByText("Home content")).toBeVisible();
    await user.click(screen.getByRole("button", { name: t.skip }));
    expect(screen.getByText(t.skipped)).toHaveFocus();
    expect(screen.queryByRole("heading", { name: t.offerTitle })).toBeNull();
    expect(JSON.parse(localStorage.getItem(levelCheckStorageKey)!)).toMatchObject({ version: 1, status: "skipped" });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("asks one question at a time, needs an answer, and suggests lessons from the result", async () => {
    const user = renderGate();
    await user.click(await screen.findByRole("button", { name: new RegExp(t.start) }));
    expect(screen.getByRole("heading", { level: 1, name: t.checkTitle })).toHaveFocus();
    expect(screen.queryByText("Home content")).toBeNull();
    expect(screen.getByText(t.step(1, 8))).toBeVisible();
    expect(screen.getAllByRole("group", { name: /./ }).filter(group => group.tagName === "FIELDSET")).toHaveLength(1);

    await user.click(screen.getByRole("button", { name: t.next }));
    expect(screen.getByRole("alert")).toHaveTextContent(t.chooseFirst);
    expect(screen.getByText(t.step(1, 8))).toBeVisible();

    await answerAll(user, only(0, 1, 2, 3, 4));
    const result = screen.getByRole("heading", { level: 2, name: t.levelNames.A2 });
    expect(result).toHaveFocus();
    expect(screen.getByText(new RegExp(t.score(5, 8)))).toBeVisible();
    expect(screen.getByText("Home content")).toBeVisible();
    expect(screen.getByRole("link", { name: /A different way to travel/ })).toHaveAttribute("href", "/home/reading?lesson=a-different-way-to-travel");
    expect(screen.getByRole("link", { name: /The Horse and the Groom/ })).toHaveAttribute("href", "/home/listening?lesson=horse-groom");
    expect(screen.getByRole("link", { name: /Make weekend plans/ })).toHaveAttribute("href", "/home/speaking?lesson=weekend-plans");
    expect(screen.getByRole("link", { name: new RegExp(t.soundsCourse.replace(/[()]/g, "\\$&")) })).toHaveAttribute("href", "/home/ipa");
    expect(JSON.parse(localStorage.getItem(levelCheckStorageKey)!)).toMatchObject({ status: "done", level: "A2", source: "check", correct: 5, total: 8 });
  });

  it("goes back without losing answers and can be stopped", async () => {
    const user = renderGate();
    await user.click(await screen.findByRole("button", { name: new RegExp(t.start) }));
    await user.click(screen.getByRole("radio", { name: "is" }));
    await user.click(screen.getByRole("button", { name: t.next }));
    expect(screen.getByRole("group", { name: levelCheckItems[1].prompt })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Previous" }));
    expect(screen.getByRole("radio", { name: "is" })).toBeChecked();
    await user.click(screen.getByRole("button", { name: t.cancel }));
    expect(screen.getByRole("heading", { level: 2, name: t.offerTitle })).toHaveFocus();
    expect(localStorage.getItem(levelCheckStorageKey)).toBeNull();
  });

  it("retakes the check and lets the learner change the level by hand", async () => {
    localStorage.setItem(levelCheckStorageKey, JSON.stringify({ version: 1, status: "done", level: "A1", source: "check", correct: 3, total: 8, updatedAt: "2026-11-18T00:00:00.000Z" }));
    const user = renderGate({ guest: true });
    await waitFor(() => expect(screen.getByRole("heading", { level: 2, name: t.levelNames.A1 })).toBeVisible());
    expect(screen.getByRole("link", { name: /A bag at the library/ })).toHaveAttribute("href", "/guest/reading?lesson=library-bag");

    await user.click(screen.getByRole("button", { name: t.change }));
    const choices = screen.getByRole("group", { name: t.changeLegend });
    expect(within(choices).getByRole("button", { name: t.levelNames.A1 })).toHaveAttribute("aria-pressed", "true");
    await user.click(within(choices).getByRole("button", { name: t.levelNames.B1 }));
    expect(screen.getByRole("heading", { level: 2, name: t.levelNames.B1 })).toHaveFocus();
    expect(screen.getByText(new RegExp(t.manual))).toBeVisible();
    expect(JSON.parse(localStorage.getItem(levelCheckStorageKey)!)).toMatchObject({ level: "B1", source: "manual" });

    await user.click(screen.getByRole("button", { name: t.retake }));
    await answerAll(user, levelCheckItems.map(() => null));
    expect(screen.getByRole("heading", { level: 2, name: t.levelNames.A0 })).toHaveFocus();
    expect(screen.getByRole("link", { name: /English sounds/ })).toHaveAttribute("href", "/guest/ipa");
    expect(screen.queryByRole("link", { name: /Listening/ })).toBeNull();
  });

  it("still works for this visit when storage is blocked", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    const user = renderGate();
    // The locale preference cannot be read either, so the interface stays in its default Vietnamese.
    await user.click(await screen.findByRole("button", { name: levelCheckCopy.vi.skip }));
    expect(screen.getByText(levelCheckCopy.vi.skipped)).toBeVisible();
    vi.restoreAllMocks();
  });
});
