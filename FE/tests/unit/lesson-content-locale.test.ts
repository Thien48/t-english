import { expect, it } from "vitest";
import { localizedText } from "@/features/lesson-content";

it("reads a localized field whether it arrives as an object or as one shared string", () => {
  expect(localizedText({ en: "Because", vi: "Vì", es: "Porque" }, "vi")).toBe("Vì");
  // The client merges identical locale texts into one string (for example "TRUE: ‘…’" in every language).
  expect(localizedText("TRUE: ‘who often have greater access’.", "vi")).toBe("TRUE: ‘who often have greater access’.");
  expect(localizedText({ en: "Only English" }, "es")).toBe("Only English");
  expect(localizedText(undefined, "en")).toBe("");
});
