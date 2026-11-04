"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { LocaleProvider } from "@/i18n/locale-provider";
import { FloatingDictionary } from "@/features/vocabulary/components/floating-dictionary";
import { TextSizeProvider } from "./text-size-provider";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: { queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false } },
  }));
  return <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
    <QueryClientProvider client={queryClient}><LocaleProvider><TextSizeProvider>{children}<FloatingDictionary /></TextSizeProvider></LocaleProvider></QueryClientProvider>
  </ThemeProvider>;
}
