"use client";

import dynamic from "next/dynamic";
import { usePathOf } from "./path-return";

// Each path's schedule and labels load only when a finished lesson was opened from that path.
const ToeicPathNext = dynamic(() => import("@/features/toeic-path/toeic-path-next").then(module => module.ToeicPathNext), { ssr: false });
const CoursePathNext = dynamic(() => import("@/features/course/course-path-next").then(module => module.CoursePathNext), { ssr: false });

/** COURSE-007: put on a finish screen. Shows nothing unless `section:id` was opened from a learning path. */
export function PathNext({ section, id, heading }: { section: string; id: string; heading?: "h2" | "h3" }) {
  const path = usePathOf(section, id);
  if (path === "toeic") return <ToeicPathNext section={section} id={id} heading={heading} />;
  if (path === "course") return <CoursePathNext section={section} id={id} heading={heading} />;
  return null;
}
