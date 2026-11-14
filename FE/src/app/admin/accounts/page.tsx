import { redirect } from "next/navigation";
import { AdminAccounts } from "@/features/admin/components/admin-accounts";
import { getAdminAccounts } from "@/features/admin/server";
import { getAdminProfile } from "@/features/auth/server";
import { AppCard } from "@/components/app-card";
import Link from "next/link";

export default async function AdminAccountsPage() {
  const profile = await getAdminProfile();
  if (!profile) redirect("/login");
  if (!(profile.roles?.includes("ADMIN") || profile.role === "ADMIN")) return <main className="admin-accounts-page"><AppCard as="section" aria-labelledby="admin-forbidden-title"><h1 id="admin-forbidden-title">403</h1><p>Account administration is restricted to administrators.</p><Link className="admin-state-link" href="/home">Return to learning</Link></AppCard></main>;
  let accounts;
  try { accounts = await getAdminAccounts(); }
  catch { return <main className="admin-accounts-page"><AppCard as="section" aria-labelledby="admin-load-title"><h1 id="admin-load-title">Account management</h1><p role="alert">Accounts could not be loaded. Try again.</p></AppCard></main>; }
  return <AdminAccounts initial={accounts} />;
}
