import { redirect } from "next/navigation";
import { getOptionalAdminProfile } from "@/features/auth/server";

export const dynamic = "force-dynamic";

export default async function UnknownPathPage() {
  const profile = await getOptionalAdminProfile();
  redirect(profile ? "/home" : "/login");
}
