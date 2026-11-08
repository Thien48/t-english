import type { HTMLAttributes } from "react";

type AppCardProps = HTMLAttributes<HTMLElement> & { as?: "article" | "section" | "div"; tone?: "default" | "accent" };

/** Shared content surface; feature classes retain ownership of layout and spacing. */
export function AppCard({ as: Tag = "article", tone = "default", className, ...props }: AppCardProps) {
  return <Tag {...props} data-app-card={tone} className={["app-card", className].filter(Boolean).join(" ")} />;
}
