import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { irregularVerbRows } from "@/features/irregular-verbs/data";
import { findIrregularVerbs, groupOf, ingForm, irregularVerbs, searchIrregularVerbs, thirdPerson, verbGroups } from "@/features/irregular-verbs/verbs";
import { IrregularVerbs } from "@/features/irregular-verbs/irregular-verbs";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("VOCAB-016 data check (AC1)", () => {
  it("has at least 100 verbs, no duplicates and every field filled", () => {
    expect(irregularVerbRows.length).toBeGreaterThanOrEqual(100);
    expect(new Set(irregularVerbRows.map(row => row[0])).size).toBe(irregularVerbRows.length);
    for (const row of irregularVerbRows) {
      for (const field of row) expect(field.trim(), row[0]).not.toBe("");
      for (const form of [row[0], ...row[1].split("/"), ...row[2].split("/")]) expect(form, row[0]).toMatch(/^[a-z]+$/);
      expect(["A1", "A2", "B1", "B2"]).toContain(row[3]);
    }
  });
  it("lists only verbs with at least one irregular form", () => {
    const regular = (base: string) => [`${base}ed`, `${base}d`, `${base.replace(/y$/, "i")}ed`];
    // hear → heard is spelled like -ed but its vowel changes (/hɪə/ → /hɜːd/), so it is taught as irregular.
    const soundChange = new Set(["hear"]);
    for (const verb of irregularVerbs.filter(item => !soundChange.has(item.base))) {
      const forms = [...verb.past, ...verb.participle];
      expect(forms.some(form => !regular(verb.base).includes(form)), verb.base).toBe(true);
    }
  });
  it("puts every verb in the group its usual forms show, and every group has verbs", () => {
    expect(groupOf("cut", "cut", "cut")).toBe("aaa"); expect(groupOf("buy", "bought", "bought")).toBe("abb");
    expect(groupOf("come", "came", "come")).toBe("aba"); expect(groupOf("beat", "beat", "beaten")).toBe("aab"); expect(groupOf("go", "went", "gone")).toBe("abc");
    for (const verb of irregularVerbs) expect(verb.group).toBe(groupOf(verb.base, verb.past[0], verb.participle[0]));
    for (const group of verbGroups) expect(irregularVerbs.some(verb => verb.group === group), group).toBe(true);
  });
});

describe("form lookup (AC3)", () => {
  it("finds the verb from any form, case and spaces ignored", () => {
    for (const form of ["go", "goes", "went", "gone", "going", " Went "]) expect(findIrregularVerbs(form).map(verb => verb.base)).toEqual(["go"]);
    expect(findIrregularVerbs("learned").map(verb => verb.base)).toEqual(["learn"]);
    expect(findIrregularVerbs("am").map(verb => verb.base)).toEqual(["be"]);
    expect(findIrregularVerbs("lay").map(verb => verb.base).toSorted()).toEqual(["lay", "lie"]);
    expect(findIrregularVerbs("walked")).toEqual([]);
  });
  it("builds -s and -ing forms", () => {
    expect([thirdPerson("teach"), thirdPerson("fly"), thirdPerson("go"), thirdPerson("have")]).toEqual(["teaches", "flies", "goes", "has"]);
    expect([ingForm("run"), ingForm("make"), ingForm("lie"), ingForm("see"), ingForm("begin"), ingForm("read")]).toEqual(["running", "making", "lying", "seeing", "beginning", "reading"]);
  });
  it("searches forms by prefix and meanings in the learner's language", () => {
    expect(searchIrregularVerbs("bough", "en").map(verb => verb.base)).toContain("buy");
    expect(searchIrregularVerbs("ăn", "vi").map(verb => verb.base)).toContain("eat");
    expect(searchIrregularVerbs("", "en")).toHaveLength(irregularVerbs.length);
    expect(searchIrregularVerbs("zzz", "en")).toEqual([]);
  });
});

describe("table page (AC2)", () => {
  const renderPage = () => render(<LocaleProvider><IrregularVerbs /></LocaleProvider>);
  it("shows every group with its rule and the three forms side by side", () => {
    renderPage();
    expect(screen.getByRole("heading", { level: 1, name: "Động từ bất quy tắc" })).toBeVisible();
    expect(screen.getAllByRole("table")).toHaveLength(verbGroups.length);
    const row = screen.getByRole("row", { name: /^go\b/ });
    expect(within(row).getAllByRole("cell").map(cell => cell.textContent)).toEqual(["went", "gone", ""]);
    expect(screen.getByText(`${irregularVerbs.length}/${irregularVerbs.length} động từ`)).toBeInTheDocument();
  });
  it("filters by any form, by group and shows an empty state", async () => {
    const user = userEvent.setup(); renderPage();
    const search = screen.getByRole("searchbox", { name: "Tìm động từ" });
    await user.type(search, "gone");
    expect(screen.getAllByRole("row").filter(row => within(row).queryAllByRole("cell").length)).toHaveLength(1);
    await user.clear(search); await user.click(screen.getByRole("button", { name: "Không đổi" }));
    expect(screen.getByRole("button", { name: "Không đổi" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByRole("table")).toHaveLength(1);
    await user.type(search, "walked");
    expect(screen.getByText(/Không có động từ bất quy tắc nào khớp “walked”/)).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Xoá tìm kiếm" })); expect(search).toHaveValue("");
  });
  it("reads the three forms aloud", async () => {
    const speak = vi.fn(); vi.stubGlobal("speechSynthesis", { cancel: vi.fn(), speak });
    vi.stubGlobal("SpeechSynthesisUtterance", class { lang = ""; rate = 1; constructor(public text: string) {} });
    const user = userEvent.setup(); renderPage();
    await user.click(screen.getByRole("button", { name: "Nghe: go – went – gone" }));
    expect(speak).toHaveBeenCalledTimes(1); expect(speak.mock.calls[0][0].text).toBe("go, went, gone");
  });
});
