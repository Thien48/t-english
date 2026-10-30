"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Search, ShieldCheck, ShieldMinus } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import type { CsrfResponse } from "@/features/auth/types";
import type { AdminAccountPage } from "../types";

export function AdminAccounts({ initial }: { initial: AdminAccountPage }) {
  const { t } = useLocale();
  const [data, setData] = useState(initial);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState<string>();
  const [message, setMessage] = useState<{ error: boolean; text: string }>();

  async function load(page: number, search = query) {
    setMessage(undefined);
    try {
      const params = new URLSearchParams({ query: search, page: String(page), size: String(data.size) });
      const response = await fetch(`/api/v1/admin/accounts?${params}`, { credentials: "same-origin", cache: "no-store" });
      if (response.status === 401) throw new Error(t.adminAccountsUnauthorized);
      if (response.status === 403) throw new Error(t.adminAccountsForbidden);
      if (!response.ok) throw new Error(t.adminAccountsLoadError);
      setData(await response.json() as AdminAccountPage);
    } catch (error) { setMessage({ error: true, text: error instanceof Error ? error.message : t.adminAccountsLoadError }); }
  }

  async function mutate(userId: string, grant: boolean) {
    setBusy(userId); setMessage(undefined);
    try {
      const csrfResponse = await fetch("/api/v1/auth/csrf", { credentials: "same-origin", cache: "no-store" });
      if (!csrfResponse.ok) throw new Error(t.adminAccountsUnauthorized);
      const csrf = await csrfResponse.json() as CsrfResponse;
      const response = await fetch(`/api/v1/admin/accounts/${userId}/roles/ADMIN`, { method: grant ? "PUT" : "DELETE", credentials: "same-origin", cache: "no-store", headers: { [csrf.headerName]: csrf.token } });
      if (response.status === 409) throw new Error(t.adminAccountsLastAdmin);
      if (response.status === 401) throw new Error(t.adminAccountsUnauthorized);
      if (response.status === 403) throw new Error(t.adminAccountsForbidden);
      if (!response.ok) throw new Error(t.adminAccountsSaveError);
      await load(data.page);
      setMessage({ error: false, text: t.adminAccountsSaved });
    } catch (error) { setMessage({ error: true, text: error instanceof Error ? error.message : t.adminAccountsSaveError }); }
    finally { setBusy(undefined); }
  }

  return <main className="admin-accounts-page">
    <header><div><p className="eyebrow">{t.adminAccountsEyebrow}</p><h1>{t.adminAccountsTitle}</h1><p>{t.adminAccountsDescription}</p></div><Link href="/home">{t.adminAccountsBack}</Link></header>
    <form className="admin-search" onSubmit={event => { event.preventDefault(); void load(0); }}>
      <label htmlFor="admin-account-search">{t.adminAccountsSearch}</label>
      <div><input id="admin-account-search" value={query} maxLength={100} onChange={event => setQuery(event.target.value)} /><button type="submit"><Search size={16} />{t.adminAccountsSearchButton}</button></div>
    </form>
    {message && <p role={message.error ? "alert" : "status"} className={message.error ? "admin-message error" : "admin-message"}>{message.text}</p>}
    {data.items.length === 0 ? <p className="admin-empty">{t.adminAccountsEmpty}</p> : <section className="admin-account-grid" aria-label={t.adminAccountsTitle}>
      {data.items.map(account => { const isAdmin = account.roles.includes("ADMIN"); return <article key={account.id} className="admin-account-card">
        <div><strong>{account.displayName || t.profileUnavailable}</strong><span>{account.email || t.profileUnavailable}</span></div>
        <div className="admin-badges"><span>{account.status}</span>{account.roles.map(role => <span key={role}>{role}</span>)}</div>
        <button type="button" disabled={busy === account.id || account.status !== "active"} onClick={() => void mutate(account.id, !isAdmin)}>{isAdmin ? <ShieldMinus size={16} /> : <ShieldCheck size={16} />}{busy === account.id ? t.adminAccountsSaving : isAdmin ? t.adminAccountsRevoke : t.adminAccountsGrant}</button>
      </article>; })}
    </section>}
    <nav className="admin-pagination" aria-label={t.adminAccountsPagination}>
      <button type="button" disabled={data.page === 0} onClick={() => void load(data.page - 1)}><ChevronLeft size={16} />{t.adminAccountsPrevious}</button><span>{data.page + 1} · {data.total}</span><button type="button" disabled={!data.hasMore} onClick={() => void load(data.page + 1)}>{t.adminAccountsNext}<ChevronRight size={16} /></button>
    </nav>
  </main>;
}
