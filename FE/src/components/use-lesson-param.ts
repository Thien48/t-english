"use client";

import { useEffect, useRef } from "react";
import { LESSON_PARAM_EVENT } from "./path-return";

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
    function read(event?: Event) {
      // COURSE-007: a path's "next" link to another lesson of this same page sends its URL in the event instead.
      const sent = event instanceof CustomEvent && typeof event.detail === "string" ? new URL(event.detail, window.location.href) : null;
      const url = sent ?? new URL(window.location.href);
      const id = url.searchParams.get(name);
      if (!id) return;
      handler.current(id);
      if (sent) return;
      url.searchParams.delete(name);
      window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
    }
    read();
    window.addEventListener(LESSON_PARAM_EVENT, read);
    return () => window.removeEventListener(LESSON_PARAM_EVENT, read);
  }, [name, enabled]);
}
