import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import { defaultMetadataLocale, siteOrigin } from "@/features/seo/public-routes";
import { seoCopy } from "@/i18n/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin()),
  title: { default: "Tiny Steps · A little practice, every day", template: "%s · Tiny Steps" },
  description: seoCopy[defaultMetadataLocale].siteDescription,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi" suppressHydrationWarning><body><Providers>{children}</Providers></body></html>;
}
