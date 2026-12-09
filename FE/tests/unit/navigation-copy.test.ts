import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { availableSections, featureGroups, learningSections } from "@/features/home/navigation";
import { locales, messages } from "@/i18n/messages";

// LOCALE-001: navigation copy comes from typed dictionaries and unavailable sections are hidden.
describe("learning navigation copy", () => {
  it("has a non-empty label and description for every section in every locale", () => {
    for (const locale of locales) for (const item of learningSections) {
      expect(messages[locale][item.labelKey], `${locale} ${item.labelKey}`).toMatch(/\S/);
      expect(messages[locale][item.descriptionKey], `${locale} ${item.descriptionKey}`).toMatch(/\S/);
    }
  });

  it("exposes only available sections to navigation", () => {
    expect(availableSections.map(item => item.slug)).toContain("course"); // COURSE-001-AC3: the course path is available
    expect(availableSections.map(item => item.slug)).not.toContain("songs");
    for (const group of featureGroups) for (const item of group.items) expect(item.available).toBe(true);
    expect(featureGroups.flatMap(group => group.items).length).toBe(availableSections.length);
  });

  it("keeps hard-coded Vietnamese out of the navigation and section page sources", () => {
    for (const path of ["src/features/home/navigation.ts", "src/app/home/[section]/page.tsx", "src/features/home/components/section-unavailable.tsx"]) {
      expect(readFileSync(path, "utf8"), path).not.toMatch(/[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹ]/i);
    }
  });
});
