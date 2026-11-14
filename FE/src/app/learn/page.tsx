import { redirect } from "next/navigation";
import { getOptionalAdminProfile } from "@/features/auth/server";

export const dynamic = "force-dynamic";

// Legacy entry point retired by NAV-002; IPA now lives inside the learning shell.
export default async function LearnPage() {
  const profile = await getOptionalAdminProfile();
  redirect(profile ? "/home/ipa" : "/guest/ipa");
}
