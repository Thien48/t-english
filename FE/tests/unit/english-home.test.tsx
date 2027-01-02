import { render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EnglishHome } from "@/features/home/components/english-home";
import { LocaleProvider } from "@/i18n/locale-provider";
import { courseCopy } from "@/i18n/courses";
import { messages } from "@/i18n/messages";
import { toeicPathCopy } from "@/i18n/toeic-path";

describe("English learning home", () => {
  for (const locale of ["vi", "en", "es", "ja"] as const) {
    it(`renders today first and the localized course in ${locale}`, async () => {
      localStorage.setItem("tenglish-locale", locale);
      render(<LocaleProvider><EnglishHome /></LocaleProvider>);

      await waitFor(() => expect(screen.getByRole("heading", { level: 1, name: courseCopy[locale].englishTitle })).toBeVisible());
      expect(screen.getByRole("heading", { level: 2, name: courseCopy[locale].englishHome.courseTitle })).toBeVisible();
      expect(screen.getByRole("link", { name: new RegExp(courseCopy[locale].englishHome.openCourse) })).toHaveAttribute("href", "/home/ipa");
      // Today first, then every section grouped as in the sidebar (UI-10).
      expect(screen.getByRole("heading", { level: 2, name: courseCopy[locale].englishHome.pathLabel })).toBeVisible();
      expect(screen.getByRole("link", { name: new RegExp(toeicPathCopy[locale].startTitle) })).toHaveAttribute("href", "/home/toeic-path");
      const skills = screen.getByRole("region", { name: messages[locale].learningSkills });
      expect(within(skills).getAllByRole("link").map(link => link.getAttribute("href"))).toContain("/home/reading");
      // LOCALE-001: unavailable sections (course, songs) are not advertised.
      expect(screen.queryByText(courseCopy[locale].englishHome.comingSoonTitle)).toBeNull();
      expect(screen.queryByRole("link", { name: new RegExp(messages[locale].learningSongsLabel) })).toBeNull();
    });
  }
});
