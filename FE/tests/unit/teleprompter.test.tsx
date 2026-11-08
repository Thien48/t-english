import { selectOption } from "../select-option";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { LocaleProvider, useLocale } from "@/i18n/locale-provider";
import { Teleprompter } from "@/features/teleprompter/components/teleprompter";
import { TELEPROMPTER_LIMIT, teleprompterSamples } from "@/features/teleprompter/catalog";

let frameId = 0;
let frames: Map<number, FrameRequestCallback>;
let observers: ResizeObserverCallback[];
function step(time: number) { act(() => { const pending = [...frames.values()]; frames.clear(); for (const callback of pending) callback(time); }); }
function Languages() { const { setLocale } = useLocale(); return <><button onClick={() => setLocale("en")}>English UI</button><button onClick={() => setLocale("es")}>Spanish UI</button></>; }
function setup(maximum = 800) {
  const view = render(<LocaleProvider><Languages /><Teleprompter /></LocaleProvider>);
  const viewport = screen.getByRole("region", { name: "Khung đọc" });
  Object.defineProperty(viewport, "clientHeight", { configurable: true, value: 200 });
  Object.defineProperty(viewport, "scrollHeight", { configurable: true, value: 200 + maximum });
  step(0);
  return { ...view, viewport, user: userEvent.setup() };
}
beforeEach(() => {
  localStorage.clear(); frameId = 0; frames = new Map(); observers = [];
  vi.stubGlobal("fetch", vi.fn());
  vi.stubGlobal("requestAnimationFrame", vi.fn((callback: FrameRequestCallback) => { const id = ++frameId; frames.set(id, callback); return id; }));
  vi.stubGlobal("cancelAnimationFrame", vi.fn((id: number) => frames.delete(id)));
  vi.stubGlobal("ResizeObserver", class { constructor(callback: ResizeObserverCallback) { observers.push(callback); } observe() {} disconnect() {} });
});
afterEach(() => { Reflect.deleteProperty(document, "hidden"); vi.unstubAllGlobals(); });

it("starts only on demand, scrolls by speed, pauses/resumes, ends and restarts", async () => {
  const { user, viewport } = setup(20);
  expect(screen.getByRole("status")).toHaveTextContent("Sẵn sàng");
  expect(viewport.scrollTop).toBe(0);
  expect(frames.size).toBe(0);
  await user.click(screen.getByRole("button", { name: "Bắt đầu cuộn" }));
  step(0); step(100); expect(viewport.scrollTop).toBe(4);
  await user.click(screen.getByRole("button", { name: "Tạm dừng" }));
  step(200); expect(viewport.scrollTop).toBe(4); expect(frames.size).toBe(0);
  await user.click(screen.getByRole("button", { name: "Bắt đầu cuộn" }));
  step(300); step(400); step(500); step(600); step(700);
  expect(viewport.scrollTop).toBe(20);
  expect(screen.getByRole("progressbar")).toHaveAttribute("value", "100");
  expect(screen.getByRole("status")).toHaveTextContent("cuối văn bản");
  expect(frames.size).toBe(0);
  await user.click(screen.getByRole("button", { name: "Đọc lại" }));
  expect(viewport.scrollTop).toBe(0);
  await user.click(screen.getByRole("button", { name: "Về đầu bài" }));
  expect(screen.getByRole("progressbar")).toHaveAttribute("value", "0");
});

it("pauses on manual input, hidden documents and resize; cancels on unmount and bounds long frame gaps", async () => {
  const { user, viewport, unmount } = setup();
  await user.click(screen.getByRole("button", { name: "Bắt đầu cuộn" }));
  step(0); step(10_000); expect(viewport.scrollTop).toBe(4);
  act(() => viewport.dispatchEvent(new WheelEvent("wheel", { bubbles: true })));
  expect(screen.getByRole("status")).toHaveTextContent("Đã tạm dừng");
  await user.click(screen.getByRole("button", { name: "Bắt đầu cuộn" }));
  Object.defineProperty(document, "hidden", { configurable: true, value: true });
  act(() => document.dispatchEvent(new Event("visibilitychange")));
  expect(frames.size).toBe(0);
  Object.defineProperty(document, "hidden", { configurable: true, value: false });
  await user.click(screen.getByRole("button", { name: "Bắt đầu cuộn" }));
  act(() => observers[0]([], {} as ResizeObserver));
  expect(screen.getByRole("status")).toHaveTextContent("Đã tạm dừng");
  await user.click(screen.getByRole("button", { name: "Bắt đầu cuộn" }));
  const stale = [...frames.values()][0]; unmount();
  expect(frames.size).toBe(0);
  act(() => stale(20_000));
  expect(frames.size).toBe(0);
});

it("handles short and empty scripts, bounds plain custom text, retains its draft within the visit and writes nothing", async () => {
  const { user, viewport } = setup(0);
  expect(screen.getByRole("button", { name: "Bắt đầu cuộn" })).toBeDisabled();
  expect(screen.getByRole("status")).toHaveTextContent("vừa khung đọc");
  await selectOption(user, screen.getByLabelText("Chọn văn bản"), "custom");
  expect(screen.getByRole("status")).toHaveTextContent("nhập văn bản");
  const editor = screen.getByRole("textbox", { name: "Văn bản tiếng Anh" });
  expect(editor).toHaveAttribute("maxLength", String(TELEPROMPTER_LIMIT));
  await user.click(editor); await user.paste('<img src=x onerror="alert(1)">');
  expect(viewport.querySelector("img")).toBeNull();
  expect(viewport).toHaveTextContent('<img src=x onerror="alert(1)">');
  await selectOption(user, screen.getByLabelText("Chọn văn bản"), teleprompterSamples[1].id);
  await selectOption(user, screen.getByLabelText("Chọn văn bản"), "custom");
  expect(editor).toHaveValue('<img src=x onerror="alert(1)">');
  fireEvent.change(editor, { target: { value: "x".repeat(TELEPROMPTER_LIMIT + 1) } });
  expect(editor).toHaveValue("x".repeat(TELEPROMPTER_LIMIT));
  expect(fetch).not.toHaveBeenCalled();
  expect(localStorage.length).toBe(0);
});

it("keeps text/position on locale change and resets scrolling on script/font changes", async () => {
  const { user, viewport } = setup();
  await user.click(screen.getByRole("button", { name: "Bắt đầu cuộn" })); step(0); step(100);
  await user.click(screen.getByRole("button", { name: "English UI" }));
  expect(viewport.scrollTop).toBe(4);
  expect(screen.getByRole("button", { name: "Pause" })).toBeVisible();
  await selectOption(user, screen.getByLabelText("Text size"), "40");
  expect(viewport.scrollTop).toBe(0);
  viewport.scrollTop = 20; step(200);
  expect(viewport.scrollTop).toBe(20);
  expect(screen.getByRole("button", { name: "Start scrolling" })).toBeVisible();
  await selectOption(user, screen.getByLabelText("Choose a script"), teleprompterSamples[1].id); step(300);
  expect(viewport).toHaveTextContent("Last spring");
  await user.click(screen.getByRole("button", { name: "Spanish UI" }));
  expect(screen.getByRole("button", { name: "Iniciar desplazamiento" })).toBeVisible();
});
