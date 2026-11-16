"use client";

/* eslint-disable @next/next/no-html-link-for-pages -- OAuth must use a full document navigation to the backend. */

import { LogIn, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { Preferences } from "@/components/preferences";
import { guestCopy } from "@/i18n/guest";
import { useLocale } from "@/i18n/locale-provider";

export function LoginPanel({ error }: { error?: string }) {
  const { t, locale } = useLocale();
  const message = error === "configuration" ? t.authConfiguration
    : error === "unauthorized" ? t.authUnauthorized
      : error === "unavailable" ? t.authUnavailable
      : error === "canceled" ? t.authCanceled
        : error === "persistence" ? t.authPersistence : error ? t.authFailed : null;
  return <main className="auth-page">
    <div className="auth-top"><Link className="brand auth-brand" href="/"><span className="brand-mark">T</span><span>Tiny Steps</span></Link><Preferences /></div>
    <section className="auth-card" aria-labelledby="login-title">
      <span className="auth-icon"><ShieldCheck aria-hidden="true" /></span>
      <p className="eyebrow">{t.authEyebrow}</p>
      <h1 id="login-title">{t.authTitle}</h1>
      <p>{t.authBody}</p>
      {message && <div className="auth-error" role="alert">{message}</div>}
      <a className="google-button" href="/oauth2/authorization/google"><LogIn size={18} aria-hidden="true" />{t.signInGoogle}</a>
      <Link href="/guest" className="google-button guest-entry">{guestCopy[locale].enter}</Link>
      <small>{t.authPrivacy}</small>
    </section>
  </main>;
}
