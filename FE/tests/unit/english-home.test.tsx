import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EnglishHome } from "@/features/home/components/english-home";
import { LocaleProvider } from "@/i18n/locale-provider";
import { courseCopy } from "@/i18n/courses";
import { messages } from "@/i18n/messages";

describe("English learning home", () => {
  for (const locale of ["vi", "en", "es", "ja"] as const) {
    it(`renders the localized course and skills in ${locale}`, async () => {
      localStorage.setItem("tenglish-locale", locale);
      render(<LocaleProvider><EnglishHome /></LocaleProvider>);

      await waitFor(() => expect(screen.getByRole("heading", { level: 1, name: courseCopy[locale].englishTitle })).toBeVisible());
      expect(screen.getByRole("heading", { level: 2, name: courseCopy[locale].englishHome.courseTitle })).toBeVisible();
      expect(screen.getByRole("link", { name: new RegExp(courseCopy[locale].englishHome.openCourse) })).toHaveAttribute("href", "/home/ipa");
      expect(screen.getByRole("heading", { level: 2, name: courseCopy[locale].englishHome.skillsTitle })).toBeVisible();
      expect(screen.getByRole("link", { name: new RegExp(messages[locale].learningReadingLabel) })).toHaveAttribute("href", "/home/reading");
      // LOCALE-001: unavailable sections (course, songs) are not advertised.
      expect(screen.queryByText(courseCopy[locale].englishHome.comingSoonTitle)).toBeNull();
      expect(screen.queryByRole("link", { name: new RegExp(messages[locale].learningSongsLabel) })).toBeNull();
    });
  }
});
