"use client";

import { useEffect, useRef } from "react";

/**
 * Opens a lesson named by `?lesson=<id>` (or another parameter `name`) once, after hydration: level check
 * suggestions use `?lesson=`, the home due-words link uses `?review=due`.
 * The parameter is then removed with the native History API, so leaving the lesson shows the library and a
 * reload does not reopen it. `open` returns false for an unknown id, which leaves the library in place.
 * Reading `window.location` here, rather than `useSearchParams`, keeps the prerendered library HTML intact.
 */
export function useLessonParam(open: (id: string) => boolean, name = "lesson", enabled = true) {
  const handler = useRef(open);
  useEffect(() => { handler.current = open; });
  useEffect(() => {
    if (!enabled) return;
    const url = new URL(window.location.href);
    const id = url.searchParams.get(name);
    if (!id) return;
    handler.current(id);
    url.searchParams.delete(name);
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  }, [name, enabled]);
}
