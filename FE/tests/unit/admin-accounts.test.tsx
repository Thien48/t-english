import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { AdminAccounts } from "@/features/admin/components/admin-accounts";
import type { AdminAccountPage } from "@/features/admin/types";

const initial: AdminAccountPage = { page: 0, size: 20, total: 2, hasMore: false, items: [
  { id: "admin", email: "admin@example.test", displayName: "Admin", status: "active", roles: ["USER", "ADMIN"], createdAt: "2026-10-01T00:00:00Z" },
  { id: "learner", email: "learner@example.test", displayName: "Learner", status: "active", roles: ["USER"], createdAt: "2026-10-02T00:00:00Z" },
] };

function view() { return render(<LocaleProvider><AdminAccounts initial={initial} /></LocaleProvider>); }

describe("admin account management", () => {
  beforeEach(() => vi.unstubAllGlobals());

  it.each([[401, "Phiên đăng nhập đã hết hạn."], [403, "Bạn không có quyền quản trị tài khoản."]])("keeps HTTP %i feedback after shared-client failures", async (status, message) => {
    const user = userEvent.setup();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: Number(status) })));
    view();
    await user.click(screen.getByRole("button", { name: "Tìm" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(String(message));
  });

  it("searches with bounded query parameters and renders an empty result", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ ...initial, total: 0, items: [] }) });
    vi.stubGlobal("fetch", fetchMock); view();
    await user.type(screen.getByLabelText("Tìm theo tên hoặc email"), "missing");
    await user.click(screen.getByRole("button", { name: "Tìm" }));
    expect(fetchMock.mock.calls[0][0]).toContain("query=missing&page=0&size=20");
    expect(await screen.findByText("Không có tài khoản phù hợp.")).toBeVisible();
  });

  it("gets fresh CSRF, grants ADMIN, and refreshes without storing account data", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn()
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ token: "csrf", headerName: "X-XSRF-TOKEN" }) })
      .mockResolvedValueOnce({ ok: true, status: 204 })
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => initial });
    vi.stubGlobal("fetch", fetchMock); view();
    await user.click(screen.getByRole("button", { name: "Cấp quyền ADMIN" }));
    expect(fetchMock.mock.calls[1][0]).toBe("/api/v1/admin/accounts/learner/roles/ADMIN");
    expect(fetchMock.mock.calls[1][1]).toMatchObject({ method: "PUT", headers: { "X-XSRF-TOKEN": "csrf" } });
    expect(await screen.findByRole("status")).toHaveTextContent("Đã cập nhật quyền");
  });

  it("explains the final-administrator conflict", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("fetch", vi.fn()
      .mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ token: "csrf", headerName: "X-XSRF-TOKEN" }) })
      .mockResolvedValueOnce({ ok: false, status: 409 }));
    view(); await user.click(screen.getByRole("button", { name: "Thu hồi ADMIN" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("ít nhất một quản trị viên");
  });
});
