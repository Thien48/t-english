import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import { siteOrigin } from "@/features/seo/public-routes";
import { DEFAULT_LOCALE } from "@/i18n/locale-cookie";
import { seoCopy } from "@/i18n/seo";
import { savedLocale } from "@/i18n/server-locale";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const locale = (await savedLocale()) ?? DEFAULT_LOCALE;
  return {
    metadataBase: new URL(siteOrigin()),
    title: { default: "Tiny Steps · A little practice, every day", template: "%s · Tiny Steps" },
    description: seoCopy[locale].siteDescription,
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = await savedLocale();
  return <html lang={locale ?? DEFAULT_LOCALE} suppressHydrationWarning><body><Providers initialLocale={locale}>{children}</Providers></body></html>;
}
