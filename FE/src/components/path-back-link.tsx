"use client";

import Link from "next/link";
import { Route } from "lucide-react";
import { useGuest } from "@/features/guest/guest-context";
import { useLocale } from "@/i18n/locale-provider";
import { pathNextCopy } from "@/i18n/path-next";
import { usePathOf } from "./path-return";
import styles from "./path-back-link.module.css";

/** Put beside a lesson's back button: a way back to the learning path, shown only when `section:id` was opened from one. */
export function PathBackLink({ section, id }: { section: string; id: string }) {
  const path = usePathOf(section, id);
  const guest = useGuest();
  const { locale } = useLocale();
  if (!path) return null;
  const base = guest ? "/guest" : "/home";
  return <Link className={styles.link} href={`${base}/${path === "toeic" ? "toeic-path" : "course"}`} data-path-back={path}><Route size={17} aria-hidden="true" /><span data-compact-hide="" className={styles.label}>{pathNextCopy[locale].back}</span></Link>;
}
