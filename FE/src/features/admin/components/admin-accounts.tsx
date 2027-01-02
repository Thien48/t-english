"use client";

import { PageHeader } from "@/components/page-header";
import { BusyIcon } from "@/components/busy-icon";
import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Search, ShieldCheck, ShieldMinus } from "lucide-react";
import { AppCard } from "@/components/app-card";
import { useLocale } from "@/i18n/locale-provider";
import { apiGet, apiWrite, ApiError } from "@/lib/api-client";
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
      setData(await apiGet<AdminAccountPage>(`/api/v1/admin/accounts?${params}`));
    } catch (error) { setMessage({ error: true, text: error instanceof ApiError && error.status === 401 ? t.adminAccountsUnauthorized : error instanceof ApiError && error.status === 403 ? t.adminAccountsForbidden : t.adminAccountsLoadError }); }
  }

  async function mutate(userId: string, grant: boolean) {
    setBusy(userId); setMessage(undefined);
    try {
      await apiWrite(grant ? "PUT" : "DELETE", `/api/v1/admin/accounts/${userId}/roles/ADMIN`, undefined, { response: "none" });
      await load(data.page);
      setMessage({ error: false, text: t.adminAccountsSaved });
    } catch (error) { setMessage({ error: true, text: error instanceof ApiError && error.status === 409 ? t.adminAccountsLastAdmin : error instanceof ApiError && error.status === 401 ? t.adminAccountsUnauthorized : error instanceof ApiError && error.status === 403 ? t.adminAccountsForbidden : t.adminAccountsSaveError }); }
    finally { setBusy(undefined); }
  }

  return <main className="admin-accounts-page">
    <PageHeader id="admin-accounts-title" title={t.adminAccountsTitle} intro={t.adminAccountsDescription} actions={<Link className="admin-back" href="/home">{t.adminAccountsBack}</Link>} />
    <form className="admin-search" onSubmit={event => { event.preventDefault(); void load(0); }}>
      <label htmlFor="admin-account-search">{t.adminAccountsSearch}</label>
      <div><input id="admin-account-search" value={query} maxLength={100} onChange={event => setQuery(event.target.value)} /><button type="submit"><Search size={16} />{t.adminAccountsSearchButton}</button></div>
    </form>
    {message && <p role={message.error ? "alert" : "status"} className={message.error ? "admin-message error" : "admin-message"}>{message.text}</p>}
    {data.items.length === 0 ? <p className="admin-empty">{t.adminAccountsEmpty}</p> : <section className="admin-account-grid" aria-label={t.adminAccountsTitle}>
      {data.items.map(account => { const isAdmin = account.roles.includes("ADMIN"); return <AppCard key={account.id} className="admin-account-card">
        <div><strong>{account.displayName || t.profileUnavailable}</strong><span>{account.email || t.profileUnavailable}</span></div>
        <div className="admin-badges"><span>{account.status}</span>{account.roles.map(role => <span key={role}>{role}</span>)}</div>
        <button type="button" disabled={busy === account.id || account.status !== "active"} aria-busy={busy === account.id} onClick={() => void mutate(account.id, !isAdmin)}><BusyIcon busy={busy === account.id} size={16}>{isAdmin ? <ShieldMinus size={16} /> : <ShieldCheck size={16} />}</BusyIcon>{busy === account.id ? t.adminAccountsSaving : isAdmin ? t.adminAccountsRevoke : t.adminAccountsGrant}</button>
      </AppCard>; })}
    </section>}
    <nav className="admin-pagination" aria-label={t.adminAccountsPagination}>
      <button type="button" disabled={data.page === 0} onClick={() => void load(data.page - 1)}><ChevronLeft size={16} />{t.adminAccountsPrevious}</button><span>{data.page + 1} · {data.total}</span><button type="button" disabled={!data.hasMore} onClick={() => void load(data.page + 1)}>{t.adminAccountsNext}<ChevronRight size={16} /></button>
    </nav>
  </main>;
}
