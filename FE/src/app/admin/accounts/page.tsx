import { redirect } from "next/navigation";
import { AdminAccounts } from "@/features/admin/components/admin-accounts";
import { getAdminAccounts } from "@/features/admin/server";
import { getAdminProfile } from "@/features/auth/server";

export default async function AdminAccountsPage() {
  const profile = await getAdminProfile();
  if (!profile) redirect("/login");
  if (!(profile.roles?.includes("ADMIN") || profile.role === "ADMIN")) return <main className="admin-accounts-page"><h1>403</h1><p>Account administration is restricted to administrators.</p></main>;
  let accounts;
  try { accounts = await getAdminAccounts(); }
  catch { return <main className="admin-accounts-page"><h1>Account administration</h1><p role="alert">Accounts could not be loaded. Try again.</p></main>; }
  return <AdminAccounts initial={accounts} />;
}
