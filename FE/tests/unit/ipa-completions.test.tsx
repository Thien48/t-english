import { render, screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { IpaLab } from "@/features/ipa/components/ipa-lab";

let saved: Set<string>;
let failLoad: number;
let failSave: boolean;
function mount() { return render(<LocaleProvider><IpaLab /></LocaleProvider>); }
function firstCard() { return within(screen.getByText("/iː/", { selector: "strong" }).closest("article")!); }
beforeEach(() => {
  localStorage.clear(); saved = new Set(["i-long"]); failLoad = 0; failSave = false;
  vi.stubGlobal("fetch", vi.fn(async (url: string, options?: RequestInit) => {
    if (url.endsWith("csrf")) return new Response(JSON.stringify({ token: "token", headerName: "X-XSRF-TOKEN" }));
    if (options?.method === "PUT") {
      if (failSave) return new Response(null,{status:503});
      const key = url.split("/").at(-1)!;
      const body = JSON.parse(options.body as string) as { completed: boolean };
      if (body.completed) saved.add(key); else saved.delete(key);
      return new Response(null,{status:204});
    }
    return failLoad ? new Response(null,{status:failLoad}) : new Response(JSON.stringify({ completedSoundKeys:[...saved] }));
  }));
});
afterEach(() => vi.unstubAllGlobals());

describe("account IPA completion", () => {
  it("shows explicit loading instead of an unresolved ratio, then updates 0/12 to 1/12 and back", async () => {
    saved.clear();
    const user = userEvent.setup();
    mount();
    expect(screen.getByRole("tab", { name: /Monophthongs.*Đang tải/ })).toBeVisible();
    expect(screen.queryByText(/…\/12/)).not.toBeInTheDocument();
    await waitFor(() => expect(firstCard().getByRole("button", { name: "Đánh dấu hoàn thành" })).toBeEnabled());
    expect(screen.getByRole("tab", { name: /Monophthongs.*0\/12 đã xong/ })).toBeVisible();
    await user.click(firstCard().getByRole("button", { name: "Đánh dấu hoàn thành" }));
    await waitFor(() => expect(screen.getByRole("tab", { name: /Monophthongs.*1\/12 đã xong/ })).toBeVisible());
    await user.click(firstCard().getByRole("button", { name: "Bỏ đánh dấu hoàn thành" }));
    await waitFor(() => expect(screen.getByRole("tab", { name: /Monophthongs.*0\/12 đã xong/ })).toBeVisible());
  });

  it("restores the account state, saves explicit unmark/mark and restores again on remount", async () => {
    const user = userEvent.setup(); const view = mount();
    await waitFor(() => expect(firstCard().getByRole("button",{name:"Bỏ đánh dấu hoàn thành"})).toBeEnabled());
    expect(screen.getByRole("tab",{name:/Monophthongs.*1\/12/})).toBeVisible();
    await user.click(firstCard().getByRole("button",{name:"Bỏ đánh dấu hoàn thành"}));
    await waitFor(() => expect(firstCard().getByRole("button",{name:"Đánh dấu hoàn thành"})).toBeEnabled());
    expect(saved.size).toBe(0);
    await user.click(firstCard().getByRole("button",{name:"Đánh dấu hoàn thành"}));
    await waitFor(() => expect(firstCard().getByRole("button",{name:"Bỏ đánh dấu hoàn thành"})).toBeEnabled());
    expect(fetch).toHaveBeenCalledWith("/api/v1/me/ipa-completions/i-long",expect.objectContaining({method:"PUT",credentials:"same-origin",cache:"no-store",body:'{"completed":true}',headers:expect.objectContaining({"X-XSRF-TOKEN":"token"})}));
    view.unmount(); mount();
    await waitFor(() => expect(firstCard().getByRole("button",{name:"Bỏ đánh dấu hoàn thành"})).toBeEnabled());
    expect(saved.has("i-long")).toBe(true);
  });
  it("blocks changes on load failure, retries and preserves previous counts on failed saves", async () => {
    const user = userEvent.setup(); failLoad=503; mount();
    await screen.findByRole("alert");
    expect(firstCard().getByRole("button",{name:"Đánh dấu hoàn thành"})).toBeDisabled();
    failLoad=0; await user.click(screen.getByRole("button",{name:"Tải lại trạng thái"}));
    await waitFor(() => expect(firstCard().getByRole("button",{name:"Bỏ đánh dấu hoàn thành"})).toBeEnabled());
    failSave=true; await user.click(firstCard().getByRole("button",{name:"Bỏ đánh dấu hoàn thành"}));
    expect(await screen.findByRole("alert")).toHaveTextContent("Chưa xác nhận được thay đổi");
    expect(firstCard().getByRole("button",{name:"Bỏ đánh dấu hoàn thành"})).toBeEnabled();
    expect(screen.getByRole("tab",{name:/Monophthongs.*1\/12/})).toBeVisible();
    failSave=false; await user.click(firstCard().getByRole("button",{name:"Bỏ đánh dấu hoàn thành"}));
    await waitFor(() => expect(firstCard().getByRole("button",{name:"Đánh dấu hoàn thành"})).toBeEnabled());
  });
  it("clears personal completion after session expiry and offers sign-in", async () => {
    const user=userEvent.setup(); mount();
    await waitFor(() => expect(firstCard().getByRole("button",{name:"Bỏ đánh dấu hoàn thành"})).toBeEnabled());
    failLoad=401; window.dispatchEvent(new Event("focus"));
    expect(await screen.findByRole("alert")).toHaveTextContent("Phiên đăng nhập đã hết hạn");
    expect(screen.getByRole("link",{name:"Đăng nhập lại"})).toHaveAttribute("href","/login");
    expect(firstCard().getByRole("button",{name:"Đánh dấu hoàn thành"})).toBeDisabled();
    await user.click(firstCard().getByRole("button",{name:"Đánh dấu hoàn thành"}));
    expect(vi.mocked(fetch).mock.calls.filter(([,options]) => options?.method==="PUT")).toHaveLength(0);
  });
});
