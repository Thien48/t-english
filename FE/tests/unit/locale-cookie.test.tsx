import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { LOCALE_COOKIE, localeCookieString, parseLocale } from "@/i18n/locale-cookie";
import { LocaleProvider, useLocale } from "@/i18n/locale-provider";

function clearLocaleCookie() { document.cookie = `${LOCALE_COOKIE}=; Path=/; Max-Age=0`; }
function cookieLocale() { return document.cookie.split("; ").find(part => part.startsWith(`${LOCALE_COOKIE}=`))?.slice(LOCALE_COOKIE.length + 1) ?? null; }

function Probe() { const { locale, setLocale } = useLocale(); return <><p>{`locale:${locale}`}</p><button type="button" onClick={() => setLocale("es")}>Español</button></>; }

afterEach(() => { clearLocaleCookie(); });

describe("locale cookie helpers", () => {
  it("accepts only supported locales", () => {
    expect(parseLocale("en")).toBe("en");
    expect(parseLocale("ja")).toBe("ja");
    for (const value of [undefined, null, "", "fr", "EN", "en; Path=/", "<script>"]) expect(parseLocale(value)).toBeNull();
  });

  it("builds a long-lived, site-wide, Lax cookie that is Secure on HTTPS", () => {
    expect(localeCookieString("es", false)).toBe("tenglish-locale=es; Path=/; Max-Age=31536000; SameSite=Lax");
    expect(localeCookieString("es", true)).toMatch(/; Secure$/);
  });
});

describe("LocaleProvider", () => {
  it("renders the server locale on the first paint and keeps it when storage agrees", () => {
    localStorage.setItem("tenglish-locale", "en");
    render(<LocaleProvider initialLocale="en"><Probe /></LocaleProvider>);
    expect(screen.getByText("locale:en")).toBeVisible();
    expect(document.documentElement.lang).toBe("en");
    expect(cookieLocale()).toBeNull();
  });

  it("re-syncs the cookie when another tab saved a different choice", async () => {
    localStorage.setItem("tenglish-locale", "es");
    render(<LocaleProvider initialLocale="en"><Probe /></LocaleProvider>);
    expect(await screen.findByText("locale:es")).toBeVisible();
    expect(cookieLocale()).toBe("es");
  });

  it("migrates a localStorage-only choice once into the cookie", async () => {
    localStorage.setItem("tenglish-locale", "ja");
    render(<LocaleProvider><Probe /></LocaleProvider>);
    expect(await screen.findByText("locale:ja")).toBeVisible();
    expect(cookieLocale()).toBe("ja");
    expect(document.documentElement.lang).toBe("ja");
  });

  it("keeps the default and writes no cookie when nothing valid was saved", () => {
    localStorage.setItem("tenglish-locale", "fr");
    render(<LocaleProvider><Probe /></LocaleProvider>);
    expect(screen.getByText("locale:vi")).toBeVisible();
    expect(cookieLocale()).toBeNull();
  });

  it("saves a new choice to both the cookie and localStorage", async () => {
    render(<LocaleProvider initialLocale="vi"><Probe /></LocaleProvider>);
    await userEvent.setup().click(screen.getByRole("button", { name: "Español" }));
    expect(screen.getByText("locale:es")).toBeVisible();
    expect(cookieLocale()).toBe("es");
    expect(localStorage.getItem("tenglish-locale")).toBe("es");
  });
});
