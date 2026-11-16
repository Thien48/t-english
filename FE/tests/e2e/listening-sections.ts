import type { Page } from "@playwright/test";
import { listeningLayoutCopy } from "@/i18n/listening-layout";
import { readingToeicCopy } from "@/i18n/reading-toeic";

const escape = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** On phone widths the lesson shows one section at a time; elsewhere this is a no-op. */
export async function showSection(page: Page, key: "listen" | "quiz" | "gap") {
  const copies = Object.values(listeningLayoutCopy);
  const nav = page.getByRole("navigation", { name: new RegExp(`^(${copies.map(c => escape(c.sections)).join("|")})$`) });
  if (!(await nav.count())) return;
  await nav.getByRole("button", { name: new RegExp(`^(${copies.map(c => escape(c[key])).join("|")})`) }).click();
}

/** Reading uses the same phone pattern with "Text" and "Questions" tabs. */
export async function showReadingSection(page: Page, key: "passage" | "questions") {
  const copies = Object.values(readingToeicCopy);
  const nav = page.getByRole("navigation", { name: new RegExp(`^(${copies.map(c => escape(c.sections)).join("|")})$`) });
  if (!(await nav.count())) return;
  await nav.getByRole("button", { name: new RegExp(`^(${copies.map(c => escape(c[key])).join("|")})`) }).click();
}
