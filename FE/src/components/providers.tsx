"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { LocaleProvider } from "@/i18n/locale-provider";
import type { Locale } from "@/i18n/messages";
import { FloatingDictionary } from "@/features/vocabulary/components/floating-dictionary";
import { TextSizeProvider } from "./text-size-provider";
import { darkModeEnabled } from "./dark-mode";

function CourseDictionary() {
  const pathname = usePathname();
  if (pathname === "/" || pathname === "/home" || pathname === "/guest" || /\/japanese(-[a-z]+)?$/.test(pathname)) return null;
  return <FloatingDictionary />;
}

export function Providers({ children, initialLocale = null }: { children: React.ReactNode; initialLocale?: Locale | null }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: { queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false } },
  }));
  return <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange forcedTheme={darkModeEnabled() ? undefined : "light"}>
    <QueryClientProvider client={queryClient}><LocaleProvider initialLocale={initialLocale}><TextSizeProvider>{children}<CourseDictionary /></TextSizeProvider></LocaleProvider></QueryClientProvider>
  </ThemeProvider>;
}
