import { act, render, renderHook, screen, waitFor, within } from "./react-testing";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { GuestProvider } from "@/features/guest/guest-context";
import { GuestHome, GuestPersonalGate } from "@/features/guest/guest-pages";
import { LoginPanel } from "@/features/auth/components/login-panel";
import { IpaLab } from "@/features/ipa/components/ipa-lab";
import { useIpaCompletions } from "@/features/ipa/use-ipa-completions";
import { IpaRecorder } from "@/features/ipa/components/ipa-recorder";
import { ReadingPractice } from "@/features/reading/components/reading-practice";
import { guestCopy } from "@/i18n/guest";
import { TextSizeProvider } from "@/components/text-size-provider";
const cache = vi.hoisted(() => ({ get: vi.fn(), save: vi.fn(), remove: vi.fn() }));
vi.mock("@/features/ipa/components/ipa-recording-cache", () => ({ getCachedRecording: cache.get, saveCachedRecording: cache.save, deleteCachedRecording: cache.remove }));
function Guest({ children }: { children: React.ReactNode }) { return <LocaleProvider><TextSizeProvider><GuestProvider>{children}</GuestProvider></TextSizeProvider></LocaleProvider>; }
beforeEach(() => {
  cache.get.mockReset(); cache.save.mockReset(); cache.remove.mockReset();
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, value() { this.open = true; } }); Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, value() { this.open = false; } });
});
it("offers guest entry and only guest learning links without fabricated identity", () => {
  const login = render(<LocaleProvider><TextSizeProvider><LoginPanel /></TextSizeProvider></LocaleProvider>); expect(screen.getByRole("link", { name: guestCopy.vi.enter })).toHaveAttribute("href", "/guest"); login.unmount();
  render(<Guest><GuestHome /></Guest>); expect(screen.getAllByRole("link")).toHaveLength(15); expect(screen.getByRole("link", { name: /Cẩm nang AI/ })).toHaveAttribute("href", "/guest/ai-engineering"); expect(screen.getByRole("link", { name: /Động từ bất quy tắc/ })).toHaveAttribute("href", "/guest/irregular-verbs"); expect(screen.getByRole("link", { name: /Khóa học/ })).toHaveAttribute("href", "/guest/course"); expect(screen.getByRole("link", { name: /Kiểm tra/ })).toHaveAttribute("href", "/guest/tests"); expect(screen.getByRole("link", { name: /Từ vựng theo unit/ })).toHaveAttribute("href", "/guest/unit-words"); expect(screen.getByRole("link", { name: /Ngữ pháp/ })).toHaveAttribute("href", "/guest/grammar"); expect(screen.getByRole("link", { name: /Lộ trình TOEIC 650/ })).toHaveAttribute("href", "/guest/toeic-path"); expect(screen.getByRole("link", { name: /Bộ từ A1–C2 & TOEIC/ })).toHaveAttribute("href", "/guest/word-sets"); expect(screen.getByRole("link", { name: /Luyện viết/ })).toHaveAttribute("href", "/guest/writing"); for (const link of screen.getAllByRole("link")) expect(link.getAttribute("href")).toMatch(/^\/guest\//); expect(fetch).not.toHaveBeenCalled();
});
it("does not load IPA flags or send marks even on focus/toggle/reload", () => {
  const { result } = renderHook(useIpaCompletions, { wrapper: Guest }); expect(result.current.status).toBe("ready"); expect(result.current.completed?.size).toBe(0);
  act(() => { void result.current.toggle("i-long"); result.current.reload(); window.dispatchEvent(new Event("focus")); }); expect(result.current.completed?.size).toBe(0); expect(fetch).not.toHaveBeenCalled();
});
it("renders 0/12 incomplete status and disables save controls in guest IPA", () => {
  render(<Guest><IpaLab /></Guest>); expect(screen.getAllByText("0/12 đã xong").length).toBeGreaterThan(0); expect(screen.getAllByText("Chưa xong").length).toBe(12); for (const button of screen.getAllByRole("button", { name: guestCopy.vi.save })) expect(button).toBeDisabled(); expect(fetch).not.toHaveBeenCalled();
});
it("keeps IPA guest recording in memory and never touches existing cache", async () => {
  const stopTrack = vi.fn(); Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: vi.fn().mockResolvedValue({ getTracks: () => [{ stop: stopTrack }] }) } });
  class Recorder { state: RecordingState = "inactive"; mimeType = "audio/webm"; ondataavailable: ((event: BlobEvent) => void) | null = null; onstop: (() => void) | null = null; onerror = null; start() { this.state = "recording"; } stop() { this.state = "inactive"; this.ondataavailable?.({ data: new Blob(["guest audio"]) } as BlobEvent); this.onstop?.(); } }
  vi.stubGlobal("MediaRecorder", Recorder); Object.defineProperty(URL, "createObjectURL", { configurable: true, value: vi.fn(() => "blob:guest") }); Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: vi.fn() }); vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  const user = userEvent.setup(), view = render(<Guest><IpaRecorder symbol="/iː/" /></Guest>); await user.click(screen.getByRole("button", { name: "Bắt đầu ghi" })); await user.click(screen.getByRole("button", { name: "Dừng ghi" })); await waitFor(() => expect(screen.getByRole("button", { name: "Nghe lại" })).toBeVisible());
  expect(stopTrack).toHaveBeenCalledTimes(1); expect(cache.get).not.toHaveBeenCalled(); expect(cache.save).not.toHaveBeenCalled(); await user.click(screen.getByRole("button", { name: "Xóa bản ghi đã lưu" })); expect(cache.remove).not.toHaveBeenCalled(); expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:guest"); view.unmount();
});
it("resolves authored Reading words locally with login-to-save and gates unknown lookup", async () => {
  const user = userEvent.setup(); render(<Guest><ReadingPractice /></Guest>); await user.click(screen.getByRole("button", { name: /Bắt đầu đọc: A morning/ })); await user.click(screen.getByRole("button", { name: "usually" }));
  expect(await within(screen.getByRole("dialog")).findByText("thường", { exact: true })).toBeVisible(); expect(screen.getByRole("link", { name: guestCopy.vi.save })).toHaveAttribute("href", "/login"); expect(screen.queryByRole("button", { name: "Lưu vào từ vựng của tôi" })).not.toBeInTheDocument(); await user.click(screen.getByRole("button", { name: "Đóng tra từ" }));
  expect(fetch).not.toHaveBeenCalled();
});
it.each(["en", "es"] as const)("gates personal vocabulary in %s without account/cache reads", async locale => {
  localStorage.setItem("tenglish-locale", locale); render(<Guest><GuestPersonalGate /></Guest>); expect(await screen.findByText(guestCopy[locale].personal)).toBeVisible(); expect(screen.getByRole("link", { name: guestCopy[locale].reading })).toHaveAttribute("href", "/guest/reading"); expect(fetch).not.toHaveBeenCalled();
});
