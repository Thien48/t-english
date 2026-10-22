import { redirect } from "next/navigation";
import { getAdminProfile } from "@/features/auth/server";
import { LearningShell } from "@/features/home/components/learning-shell";

export const dynamic = "force-dynamic";

export default async function HomeLayout({ children }: { children: React.ReactNode }) {
  const profile = await getAdminProfile(); if (!profile) redirect("/login");
  return <LearningShell profile={profile}>{children}</LearningShell>;
}
