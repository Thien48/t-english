import type { Page } from "@playwright/test";
import { listeningLayoutCopy } from "@/i18n/listening-layout";
import { readingToeicCopy } from "@/i18n/reading-toeic";
import { speakingCopy } from "@/i18n/speaking";

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** On phone widths the lesson shows one section at a time; elsewhere this is a no-op. */
export async function showSection(page: Page, key: "listen" | "quiz" | "gap") {
  const copies = Object.values(listeningLayoutCopy);
  const nav = page.getByRole("navigation", { name: new RegExp(`^(${copies.map(c => escape(c.sections)).join("|")})$`) });
  if (await nav.count()) {
    await nav.getByRole("button", { name: new RegExp(`^(${copies.map(c => escape(c[key])).join("|")})`) }).click();
    return;
  }
  // Wider screens keep the player visible and show one exercise at a time in the exercise pane (UI-010).
  if (key === "listen") return;
  const pane = page.getByRole("navigation", { name: new RegExp(`^(${copies.map(c => escape(c.exercises)).join("|")})$`) });
  if (await pane.count()) await pane.getByRole("button").nth(key === "quiz" ? 0 : 1).click();
}

/** Reading uses the same phone pattern with "Text" and "Questions" tabs. */
export async function showReadingSection(page: Page, key: "passage" | "questions") {
  const copies = Object.values(readingToeicCopy);
  const nav = page.getByRole("navigation", { name: new RegExp(`^(${copies.map(c => escape(c.sections)).join("|")})$`) });
  if (!(await nav.count())) return;
  await nav.getByRole("button", { name: new RegExp(`^(${copies.map(c => escape(c[key])).join("|")})`) }).click();
}

/** Speaking uses the same phone pattern with "Guide" and "Recorder" tabs (UI-010); elsewhere this is a no-op. */
export async function showSpeakingSection(page: Page, key: "guide" | "recorder") {
  const nav = page.getByRole("navigation", { name: new RegExp(`^(${Object.values(listeningLayoutCopy).map(c => escape(c.sections)).join("|")})$`) });
  if (!(await nav.count())) return;
  await nav.getByRole("button", { name: new RegExp(`^(${Object.values(speakingCopy).map(c => escape(c[key])).join("|")})$`) }).click();
}
