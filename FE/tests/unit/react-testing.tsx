import type { ReactNode, ComponentType } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render as rtlRender, type RenderOptions } from "@testing-library/react";
import { lessonContentFixture } from "./lesson-content-fixture";
export * from "@testing-library/react";
export function render(ui: ReactNode, options: RenderOptions & { wrapper?: ComponentType<{ children: ReactNode }> } = {}) {
  const { wrapper: Inner, ...rest } = options;
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  for (const section of ["reading", "listening", "speaking", "writing"] as const) {
    client.setQueryData(["lesson-content", section], lessonContentFixture[section]);
  }
  const Wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{Inner ? <Inner>{children}</Inner> : children}</QueryClientProvider>;
  return rtlRender(ui, { ...rest, wrapper: Wrapper });
}
