"use client";

import { BusyIcon } from "@/components/busy-icon";
import { useState } from "react";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import type { CsrfResponse } from "../types";
import { useLocale } from "@/i18n/locale-provider";

export function LogoutButton() {
  const queryClient = useQueryClient();
  const { t } = useLocale(); const router = useRouter(); const [busy, setBusy] = useState(false); const [failed, setFailed] = useState(false);
  async function logout() {
    setBusy(true); setFailed(false);
    try {
      const csrfResponse = await fetch("/api/v1/auth/csrf", { credentials: "same-origin", cache: "no-store" });
      if (!csrfResponse.ok) throw new Error("csrf");
      const csrf = await csrfResponse.json() as CsrfResponse;
      const response = await fetch("/logout", { method: "POST", credentials: "same-origin", headers: { [csrf.headerName]: csrf.token } });
      if (!response.ok) throw new Error("logout");
      queryClient.clear();
      router.replace("/login"); router.refresh();
    } catch { setFailed(true); setBusy(false); }
  }
  return <div><button className="secondary-button logout-button" type="button" onClick={logout} disabled={busy} aria-busy={busy}>
    <BusyIcon busy={busy} size={16}><LogOut size={16} aria-hidden="true" /></BusyIcon>{busy ? t.signingOut : t.signOut}
  </button>{failed && <p className="logout-error" role="alert">{t.logoutFailed}</p>}</div>;
}
