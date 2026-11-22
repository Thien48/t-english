import type { Metadata } from "next";
import { guestHomeMetadata } from "@/features/seo/public-routes";
import { CourseChooser } from "@/features/home/components/course-chooser";
export const metadata: Metadata = guestHomeMetadata();
export default function GuestHomePage() { return <CourseChooser guest />; }
