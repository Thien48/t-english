import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { ReadingPractice } from "@/features/reading/components/reading-practice";
import { ListeningPractice } from "@/features/listening/components/listening-practice";
import { SpeakingLab } from "@/features/speaking/speaking-lab";
import { LocaleProvider } from "@/i18n/locale-provider";

const visit = (path: string) => window.history.replaceState(null, "", path);

describe("?lesson= deep links from level check suggestions", () => {
  beforeEach(() => { localStorage.setItem("tenglish-locale", "en"); });

  it("opens a reading lesson from any collection and clears the parameter", async () => {
    visit("/home/reading?lesson=toeic-office-move");
    render(<LocaleProvider><ReadingPractice /></LocaleProvider>);
    await waitFor(() => expect(screen.getByRole("heading", { level: 1, name: "Moving to the fourth floor" })).toBeVisible());
    expect(window.location.pathname + window.location.search).toBe("/home/reading");
  });

  it("opens the listening vocabulary preview for the lesson", async () => {
    visit("/guest/listening?lesson=horse-groom");
    render(<LocaleProvider><ListeningPractice /></LocaleProvider>);
    await waitFor(() => expect(screen.getByText(/The Horse and the Groom/)).toBeVisible());
    expect(screen.queryByRole("heading", { level: 1, name: /Listening/i })).toBeNull();
    expect(window.location.search).toBe("");
  });

  it("opens a speaking topic", async () => {
    visit("/home/speaking?lesson=weekend-plans");
    render(<LocaleProvider><SpeakingLab /></LocaleProvider>);
    await waitFor(() => expect(screen.getByRole("heading", { level: 1, name: "Make weekend plans" })).toBeVisible());
    expect(window.location.search).toBe("");
  });

  it("leaves the library in place for an unknown id", async () => {
    visit("/home/speaking?lesson=missing&tab=1");
    render(<LocaleProvider><SpeakingLab /></LocaleProvider>);
    await waitFor(() => expect(window.location.search).toBe("?tab=1"));
    expect(screen.getAllByRole("heading", { level: 2 }).length).toBeGreaterThan(1);
  });
});
