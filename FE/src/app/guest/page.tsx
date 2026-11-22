import type { Metadata } from "next";
import { guestHomeMetadata } from "@/features/seo/public-routes";
import { savedLocale } from "@/i18n/server-locale";
import { CourseChooser } from "@/features/home/components/course-chooser";
export async function generateMetadata(): Promise<Metadata> { return guestHomeMetadata((await savedLocale()) ?? undefined); }
export default function GuestHomePage() { return <CourseChooser guest />; }
