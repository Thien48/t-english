import type { Metadata } from "next";
import { Providers } from "@/components/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tiny Steps · A little practice, every day",
  description: "Không gian học tiếng Anh: IPA Lab, nghe, đọc và nói.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="vi" suppressHydrationWarning><body><Providers>{children}</Providers></body></html>;
}
