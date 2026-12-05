import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { GrammarPractice } from "@/features/grammar/grammar-practice";
import { allGrammarPoints } from "@/features/grammar/points";
import { theoryA1 } from "@/features/grammar/theory/a1";
import { theoryA2 } from "@/features/grammar/theory/a2";
import { theoryB1 } from "@/features/grammar/theory/b1";
import { theoryB2 } from "@/features/grammar/theory/b2";
import { loadTheory } from "@/features/grammar/theory";
import type { Bi } from "@/features/grammar/theory/types";

const byLevel = { A1: theoryA1, A2: theoryA2, B1: theoryB1, B2: theoryB2 } as const;
const texts = (value: Bi) => [value.en, value.vi];
const words = (text: string) => text.replace(/\*\*/g, "").split("\n")[0].split(/\s+/).filter(Boolean).length;

it.each(Object.entries(byLevel))("has step-by-step theory in English and Vietnamese for every %s point (CONTENT-015/016)", (level, theories) => {
  expect(Object.keys(theories).sort()).toEqual(allGrammarPoints.filter(point => point.cefr === level).map(point => point.id).sort());
  for (const [id, theory] of Object.entries(theories)) {
    expect(theory.steps.length, id).toBeGreaterThanOrEqual(3);
    expect(theory.steps.length, id).toBeLessThanOrEqual(5);
    for (const text of [theory.idea, theory.tip, ...theory.steps.flatMap(step => [step.title, step.text])]) {
      for (const value of texts(text)) {
        expect(value.trim(), `${id}: ${JSON.stringify(text)}`).toBeTruthy();
        expect(value.split("**").length % 2, `${id}: unbalanced ** in ${value}`).toBe(1);
      }
    }
    for (const step of theory.steps) {
      expect(step.examples.length, `${id}: ${step.title.en}`).toBeGreaterThan(0);
      for (const example of step.examples) {
        expect(example.en.trim() && example.vi.trim(), `${id}: ${JSON.stringify(example)}`).toBeTruthy();
        expect(example.en.split("**").length % 2, `${id}: unbalanced ** in ${example.en}`).toBe(1);
        if (example.wrong) expect(example.wrong, id).not.toBe(example.en.replace(/\*\*/g, ""));
      }
      // Short steps for young learners: the lead sentence of a step stays short (lists follow on their own lines).
      expect(words(step.text.en), `${id}: ${step.text.en}`).toBeLessThanOrEqual(45);
    }
  }
});

it("loads theory per level and returns null for anything without theory", async () => {
  for (const point of allGrammarPoints) expect(await loadTheory(point.cefr, point.id), point.id).toBe(byLevel[point.cefr][point.id]);
  expect(await loadTheory("C1", "grammar.c1.anything")).toBeNull();
  expect(await loadTheory("A1", "grammar.a1.missing")).toBeNull();
});

it("shows the Vietnamese steps before the rule, which becomes the summary", async () => {
  const user = userEvent.setup();
  render(<LocaleProvider><GrammarPractice /></LocaleProvider>);
  await user.click(screen.getByRole("button", { name: "Mở: Động từ to be" }));
  const theory = await screen.findByRole("region", { name: "Học từng bước" });
  expect(within(theory).getByRole("heading", { name: "Hiểu ý trước" })).toBeVisible();
  expect(within(theory).getByRole("heading", { name: "Bước 1: Ba dạng: am, is, are" })).toBeVisible();
  expect(within(theory).getByRole("heading", { name: "Mẹo nhớ" })).toBeVisible();
  expect(within(theory).getByText("Tớ là Lan.")).toBeVisible(); // examples are translated for Vietnamese learners
  // A wrong sentence is marked by icon and text, with its correction next to it.
  expect(within(theory).getByText("I happy.", { selector: "s" })).toBeVisible();
  expect(within(theory).getAllByText("Sai").length).toBeGreaterThan(0);
  expect(within(theory).getAllByText("Đúng").length).toBeGreaterThan(0);
  const headings = screen.getAllByRole("heading", { level: 2 }).map(heading => heading.textContent);
  expect(headings).toEqual(["Học từng bước", "Ví dụ", "Lỗi thường gặp", "Tóm tắt"]);
});

it("shows the English steps without translations for Spanish learners at every level", async () => {
  const user = userEvent.setup();
  render(<LocaleProvider initialLocale="es"><GrammarPractice /></LocaleProvider>);
  await user.click(screen.getByRole("button", { name: "Abrir: El verbo to be" }));
  const theory = await screen.findByRole("region", { name: "Aprende paso a paso" });
  expect(within(theory).getByRole("heading", { name: "Paso 1: Three forms: am, is, are" })).toBeVisible();
  expect(within(theory).queryByText("Tớ là Lan.")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Toda la gramática" }));
  const b2 = allGrammarPoints.find(point => point.cefr === "B2")!;
  await user.click(screen.getByRole("button", { name: `Abrir: ${b2.title.es}` }));
  const b2Theory = await screen.findByRole("region", { name: "Aprende paso a paso" });
  expect(within(b2Theory).getByText(theoryB2[b2.id].steps[0].title.en, { exact: false })).toBeVisible();
  expect(screen.getByRole("heading", { level: 2, name: "Resumen" })).toBeVisible();
});
