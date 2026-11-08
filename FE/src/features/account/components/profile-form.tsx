"use client";

import { AppSelect } from "@/components/app-select";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/i18n/locale-provider";
import type { AdminProfile, CsrfResponse } from "@/features/auth/types";

function trustedAvatarUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.port && !url.hash
      && (url.hostname === "googleusercontent.com" || url.hostname.endsWith(".googleusercontent.com"))
      ? url.href
      : null;
  } catch {
    return null;
  }
}

export function ProfileForm({ profile, deletionReauthComplete = false }: {
  profile: AdminProfile;
  deletionReauthComplete?: boolean;
}) {
  const router = useRouter();
  const { t, setLocale } = useLocale();
  const [language, setLanguage] = useState(profile.preferredLanguage ?? "vi");
  const [timezone, setTimezone] = useState(profile.timezone ?? "");
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [failed, setFailed] = useState(false);
  const deletionConfirmed = deletionReauthComplete;
  const [deletionAgreed, setDeletionAgreed] = useState(false);
  const [deletionBusy, setDeletionBusy] = useState(false);
  const [deletionFailed, setDeletionFailed] = useState(false);
  const [deletionComplete, setDeletionComplete] = useState(false);
  const avatar = trustedAvatarUrl(profile.avatarUrl);

  useEffect(() => {
    if (deletionReauthComplete) window.history.replaceState(null, "", "/home/profile");
  }, [deletionReauthComplete]);

  async function getCsrf(): Promise<CsrfResponse> {
    const response = await fetch("/api/v1/auth/csrf", { credentials: "same-origin", cache: "no-store" });
    if (!response.ok) throw new Error("csrf");
    return response.json() as Promise<CsrfResponse>;
  }

  async function beginDeletion() {
    setDeletionBusy(true); setDeletionFailed(false);
    try {
      const csrf = await getCsrf();
      const response = await fetch("/api/v1/me/deletion/reauth", {
        method: "POST", credentials: "same-origin", cache: "no-store",
        headers: { Accept: "application/json", [csrf.headerName]: csrf.token },
      });
      if (!response.ok) throw new Error("reauth");
      const body = await response.json() as { authorizationUrl: string };
      if (!body.authorizationUrl.startsWith("/oauth2/authorization/google?reauth=deletion")) throw new Error("url");
      window.location.assign(body.authorizationUrl);
    } catch {
      setDeletionFailed(true); setDeletionBusy(false);
    }
  }

  async function confirmDeletion() {
    setDeletionBusy(true); setDeletionFailed(false);
    try {
      const csrf = await getCsrf();
      const response = await fetch("/api/v1/me", {
        method: "DELETE", credentials: "same-origin", cache: "no-store",
        headers: { Accept: "application/json", [csrf.headerName]: csrf.token },
      });
      if (!response.ok) throw new Error("delete");
      setDeletionComplete(true);
    } catch {
      setDeletionFailed(true);
    } finally {
      setDeletionBusy(false);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setSaved(false); setFailed(false);
    try {
      const csrfResponse = await fetch("/api/v1/auth/csrf", {
        credentials: "same-origin", cache: "no-store",
      });
      if (!csrfResponse.ok) throw new Error("csrf");
      const csrf = await csrfResponse.json() as CsrfResponse;
      const response = await fetch("/api/v1/me", {
        method: "PATCH",
        credentials: "same-origin",
        cache: "no-store",
        headers: { Accept: "application/json", "Content-Type": "application/json", [csrf.headerName]: csrf.token },
        body: JSON.stringify({ preferredLanguage: language, timezone: timezone || null }),
      });
      if (!response.ok) throw new Error("profile");
      const updated = await response.json() as AdminProfile;
      setLanguage(updated.preferredLanguage ?? language);
      setTimezone(updated.timezone ?? "");
      if (updated.preferredLanguage) setLocale(updated.preferredLanguage);
      setSaved(true);
      router.refresh();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return <section className="profile-editor" aria-labelledby="profile-title">
    {deletionComplete ? <div className="profile-deletion-complete" role="status">
      <h1>{t.profileDeletionDoneTitle}</h1><p>{t.profileDeletionComplete}</p>
    </div> : <>
    <div className="profile-editor-heading">
      {avatar
        // Keep this browser-only: using Next's image optimizer would fetch provider URLs server-side.
        // eslint-disable-next-line @next/next/no-img-element
        ? <img className="profile-avatar" src={avatar} alt={t.profileAvatar} referrerPolicy="no-referrer" />
        : <div className="profile-avatar profile-avatar-fallback" aria-hidden="true">{(profile.displayName || profile.email || "U").slice(0, 1).toUpperCase()}</div>}
      <div><p className="eyebrow">{t.profileEyebrow}</p><h1 id="profile-title">{t.profileTitle}</h1><p>{t.profileDescription}</p></div>
    </div>
    <dl className="profile-details">
      <div><dt>{t.profileName}</dt><dd>{profile.displayName || t.profileUnavailable}</dd></div>
      <div><dt>{t.profileEmail}</dt><dd>{profile.email || t.profileUnavailable}</dd></div>
    </dl>
    {profile.role === "USER" ? <form className="profile-form" onSubmit={save}>
      <label>{t.profileLanguage}
        <AppSelect value={language} onValueChange={value => setLanguage(value as typeof language)}>
          <option value="vi">Tiếng Việt</option><option value="en">English</option><option value="es">Español</option>
        </AppSelect>
      </label>
      <label>{t.profileTimezone}
        <input value={timezone} onChange={event => setTimezone(event.target.value)} maxLength={100}
          autoComplete="off" placeholder="Asia/Ho_Chi_Minh" />
      </label>
      <p className="profile-hint">{t.profileTimezoneHint}</p>
      <button className="primary-button" type="submit" disabled={busy}>{busy ? t.profileSaving : t.profileSave}</button>
      {saved && <p role="status">{t.profileSaved}</p>}
      {failed && <p role="alert">{t.profileSaveFailed}</p>}
    </form> : <p className="profile-hint">{t.profileReadOnly}</p>}
    {profile.role === "USER" && <section className="profile-deletion" aria-labelledby="profile-deletion-title">
      <h2 id="profile-deletion-title">{t.profileDeletionTitle}</h2>
      <p>{t.profileDeletionDescription}</p>
      {deletionConfirmed ? <>
        <p role="status">{t.profileDeletionReauthDone}</p>
        <label className="profile-deletion-agreement"><input type="checkbox" checked={deletionAgreed}
          onChange={event => setDeletionAgreed(event.target.checked)} />{t.profileDeletionAgreement}</label>
        <button className="profile-deletion-button" type="button" disabled={!deletionAgreed || deletionBusy}
          onClick={confirmDeletion}>{deletionBusy ? t.profileDeletionWorking : t.profileDeletionConfirm}</button>
      </> : <button className="profile-deletion-button" type="button" disabled={deletionBusy}
        onClick={beginDeletion}>{deletionBusy ? t.profileDeletionWorking : t.profileDeletionStart}</button>}
      {deletionFailed && <p role="alert">{t.profileDeletionError}</p>}
    </section>}
    </>}
  </section>;
}
