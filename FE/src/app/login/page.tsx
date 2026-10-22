import { LoginPanel } from "@/features/auth/components/login-panel";
import { redirect } from "next/navigation";
import { getOptionalAdminProfile } from "@/features/auth/server";

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const profile = await getOptionalAdminProfile();
  if (profile) redirect("/home");
  return <LoginPanel error={(await searchParams).error} />;
}
