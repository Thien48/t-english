import { selectOption } from "../select-option";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProfileForm } from "@/features/account/components/profile-form";
import { LocaleProvider } from "@/i18n/locale-provider";
import type { AdminProfile } from "@/features/auth/types";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

const profile: AdminProfile = {
  id: "00000000-0000-0000-0000-000000000002",
  email: "learner@example.test",
  displayName: "<img src=x onerror=alert(1)>",
  role: "USER",
  avatarUrl: "https://avatar.attacker.example/user.svg",
  preferredLanguage: "vi",
  timezone: null,
};

describe("ProfileForm", () => {
  beforeEach(() => {
    refresh.mockClear();
    vi.stubGlobal("fetch", vi.fn());
    localStorage.clear();
  });

  it("shows provider details as text and saves only validated preference fields with fresh CSRF", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.mocked(fetch);
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify({ token: "csrf-value", headerName: "X-XSRF-TOKEN", parameterName: "_csrf" }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ...profile, displayName: "Learner", preferredLanguage: "en", timezone: "America/Toronto" }), { status: 200 }));
    const { container } = render(<LocaleProvider><ProfileForm profile={profile} /></LocaleProvider>);

    expect(screen.getByText(profile.displayName)).toBeVisible();
    expect(container.querySelector("img[onerror]")).toBeNull();
    expect(container.querySelector("img.profile-avatar")).toBeNull();
    await selectOption(user, screen.getByLabelText("Ngôn ngữ ưu tiên"), "en");
    await user.type(screen.getByLabelText("Múi giờ"), "America/Toronto");
    await user.click(screen.getByRole("button", { name: "Lưu tùy chọn" }));

    await screen.findByRole("status");
    expect(fetchMock).toHaveBeenNthCalledWith(1, "/api/v1/auth/csrf", expect.objectContaining({
      credentials: "same-origin", cache: "no-store",
    }));
    expect(fetchMock).toHaveBeenNthCalledWith(2, "/api/v1/me", expect.objectContaining({
      method: "PATCH", credentials: "same-origin", cache: "no-store",
      headers: expect.objectContaining({ "X-XSRF-TOKEN": "csrf-value" }),
      body: JSON.stringify({ preferredLanguage: "en", timezone: "America/Toronto" }),
    }));
    expect(localStorage.getItem("tenglish-locale")).toBe("en");
    await waitFor(() => expect(refresh).toHaveBeenCalledOnce());
  });

  it("renders an allowlisted avatar without sending a referrer", () => {
    const safeProfile = { ...profile, displayName: "Learner", avatarUrl: "https://lh3.googleusercontent.com/avatar" };
    render(<LocaleProvider><ProfileForm profile={safeProfile} /></LocaleProvider>);
    expect(screen.getByRole("img", { name: "Ảnh hồ sơ" })).toHaveAttribute("referrerpolicy", "no-referrer");
  });

  it("shows a safe error when the server rejects an invalid timezone", async () => {
    const user = userEvent.setup();
    vi.mocked(fetch)
      .mockResolvedValueOnce(new Response(JSON.stringify({ token: "csrf-value", headerName: "X-XSRF-TOKEN", parameterName: "_csrf" }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ title: "Invalid profile update" }), { status: 400 }));
    render(<LocaleProvider><ProfileForm profile={{ ...profile, displayName: "Learner", avatarUrl: null }} /></LocaleProvider>);
    await user.type(screen.getByLabelText("Múi giờ"), "Not/A_Zone");
    await user.click(screen.getByRole("button", { name: "Lưu tùy chọn" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Không thể lưu");
  });

  it("requires recent reauthentication and a separate acknowledgement before deleting the account", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.mocked(fetch);
    fetchMock
      .mockResolvedValueOnce(new Response(JSON.stringify({ token: "csrf-value", headerName: "X-XSRF-TOKEN", parameterName: "_csrf" }), { status: 200 }))
      .mockResolvedValueOnce(new Response(null, { status: 202 }));
    render(<LocaleProvider><ProfileForm profile={{ ...profile, displayName: "Learner", avatarUrl: null }}
      deletionReauthComplete /></LocaleProvider>);

    const confirm = screen.getByRole("button", { name: "Xóa tài khoản của tôi" });
    expect(confirm).toBeDisabled();
    await user.click(screen.getByRole("checkbox"));
    await user.click(confirm);

    expect(await screen.findByRole("status")).toHaveTextContent("Yêu cầu xóa đã được ghi nhận");
    expect(fetchMock).toHaveBeenNthCalledWith(2, "/api/v1/me", expect.objectContaining({
      method: "DELETE", credentials: "same-origin", cache: "no-store",
      headers: expect.objectContaining({ "X-XSRF-TOKEN": "csrf-value" }),
    }));
  });
});
