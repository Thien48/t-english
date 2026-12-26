"use client";
import { ChevronDown, Quote } from "lucide-react";
import Link from "next/link";
import { Fragment, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocale } from "@/i18n/locale-provider";
import loading from "./word-notebook.module.css";
import styles from "./dictionary-senses.module.css";
import { normalizeTerm, safeWordSource, WordApiError } from "../word-notes-api";

type Sense = { id: string; homograph?: number; ipa?: string; partOfSpeech: string; definition: string; example: string; translation?: string; translationSource?: string; sourceUrl?: string; licenseName?: string; licenseUrl?: string };
type Senses = { senses: Sense[]; sourceUrl?: string; licenseName?: string; licenseUrl?: string };

const COPY = {
  en: { title: "Other meanings", loading: "Loading…", empty: "No additional meanings available.", count: (n: number) => `Meanings: ${n}`, word: "Word", homographs: "These are different words with the same spelling.",
    failed: "Unable to load other meanings.", busy: "Too many lookups. Wait a minute, then try again.", expired: "Your session has ended.", signIn: "Sign in again", retry: "Retry",
    meaning: "Vietnamese meaning", missing: "Vietnamese translation unavailable.", partial: "Some meanings have no Vietnamese translation yet.", loadMissing: "Load missing translations", machine: "Reference machine translation" },
  vi: { title: "Các nghĩa khác", loading: "Đang tải…", empty: "Chưa có nghĩa bổ sung cho từ này.", count: (n: number) => `Số nghĩa: ${n}`, word: "Từ", homographs: "Đây là những từ khác nhau nhưng viết giống nhau.",
    failed: "Không thể tải các nghĩa khác.", busy: "Bạn tra cứu quá nhiều. Hãy đợi một phút rồi thử lại.", expired: "Phiên đăng nhập đã hết.", signIn: "Đăng nhập lại", retry: "Thử lại",
    meaning: "Nghĩa", missing: "Chưa tải được nghĩa tiếng Việt.", partial: "Một số nghĩa chưa có bản dịch tiếng Việt.", loadMissing: "Tải bản dịch còn thiếu", machine: "Bản dịch máy tham khảo" },
  es: { title: "Otros significados", loading: "Cargando…", empty: "No hay más significados.", count: (n: number) => `Significados: ${n}`, word: "Palabra", homographs: "Son palabras distintas que se escriben igual.",
    failed: "No se pudieron cargar los significados.", busy: "Demasiadas consultas. Espera un minuto y vuelve a intentarlo.", expired: "Tu sesión ha terminado.", signIn: "Volver a iniciar sesión", retry: "Reintentar",
    meaning: "Significado en vietnamita", missing: "Traducción al vietnamita no disponible.", partial: "Algunos significados aún no tienen traducción al vietnamita.", loadMissing: "Cargar traducciones pendientes", machine: "Traducción automática de referencia" },
  ja: { title: "その他の意味", loading: "読み込み中…", empty: "追加の意味はありません。", count: (n: number) => `意味の数：${n}`, word: "単語", homographs: "つづりが同じ別の単語です。",
    failed: "意味を取得できません。", busy: "検索回数が多すぎます。1分ほど待ってから再試行してください。", expired: "セッションが終了しました。", signIn: "もう一度ログイン", retry: "再試行",
    meaning: "ベトナム語の意味", missing: "ベトナム語訳を取得できません。", partial: "ベトナム語訳がまだない意味があります。", loadMissing: "残りの翻訳を読み込む", machine: "機械翻訳（参考）" },
};

// The server's worst case (definition calls plus the translation window) is longer than the shared API client's timeout.
const TIMEOUT_MS = 30_000;
const OPEN_IN_POPUP = 3;
/** The server never translates a definition over 500 bytes, so asking again cannot help. */
const canBeCompleted = (sense: Sense) => !sense.translation && new TextEncoder().encode(sense.definition).length <= 500;

async function fetchSenses(term: string, includePrimary: boolean, signal: AbortSignal): Promise<Senses> {
  // The answer is the same for every interface language (translations are Vietnamese).
  const response = await fetch(`/api/v1/dictionary/senses?term=${encodeURIComponent(term)}&locale=en${includePrimary ? "&primary=include" : ""}`,
    { signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]), credentials: "same-origin", cache: "no-store" });
  // A word or phrase the dictionary does not know has no other meanings; retrying cannot change that.
  if (response.status === 404) return { senses: [] };
  if (!response.ok) throw new WordApiError(response.status);
  return response.json();
}

/** What the saved word already shows, so the same meaning is not repeated and no other one is lost. */
export type SavedMeaning = { meaningEn: string; sourceTitle: string };
const sameText = (a: string, b: string) => a.trim().replace(/\s+/g, " ").toLowerCase() === b.trim().replace(/\s+/g, " ").toLowerCase();

export function DictionarySenses({ term, saved, initiallyExpanded = false }: { term: string; saved?: SavedMeaning; initiallyExpanded?: boolean }) {
  const { locale } = useLocale();
  const copy = COPY[locale];
  const [expanded, setExpanded] = useState(initiallyExpanded);
  const status = useRef<HTMLParagraphElement>(null);
  const normalized = normalizeTerm(term);
  // A word saved from a lesson has the lesson's own meaning, so the first dictionary sense is new to the learner.
  const includePrimary = !!saved && saved.sourceTitle !== "Dictionary API";
  const query = useQuery<Senses>({
    queryKey: ["dictionary", "senses", normalized, includePrimary],
    enabled: expanded,
    // A result with missing translations goes stale quickly, so reopening can fill the gaps.
    staleTime: current => current.state.data?.senses.some(canBeCompleted) ? 60_000 : 30 * 60_000,
    gcTime: 60 * 60_000,
    // Offline must end in the error state, not in an endless paused skeleton.
    networkMode: "always",
    retry: (failures, error) => failures < 1 && error.name !== "TimeoutError" && !(error instanceof WordApiError && error.status < 500),
    queryFn: ({ signal }) => fetchSenses(normalized, includePrimary, signal),
  });
  const senses = (query.data?.senses ?? []).filter(sense => !includePrimary || !sameText(sense.definition, saved!.meaningEn));
  const homographs = senses.some(sense => sense.homograph);
  const failure = query.error instanceof WordApiError ? query.error.status : 0;
  const source = safeWordSource(query.data?.sourceUrl || senses[0]?.sourceUrl || "");
  const licenses = new Map<string, string>();
  for (const item of [query.data, ...senses]) {
    const url = safeWordSource(item?.licenseUrl ?? "");
    if (url) licenses.set(url, item?.licenseName || licenses.get(url) || "License");
  }
  const machine = senses.some(sense => sense.translationSource === "MyMemory");
  // The button that was pressed disappears or is disabled, so focus moves to the status line.
  const reload = () => { status.current?.focus(); void query.refetch(); };
  return <details data-senses className={styles.root} open={initiallyExpanded} onToggle={event => setExpanded(event.currentTarget.open)}>
    <summary>{copy.title}</summary>
    {expanded && <div>
      <p ref={status} role="status" tabIndex={-1} className={styles.status}>
        {query.isFetching ? copy.loading : !query.data ? "" : senses.length === 0 ? copy.empty : copy.count(senses.length)}
      </p>
      {query.isPending && <div className={loading.sensesLoading} aria-hidden="true"><i /><i /></div>}
      {query.isError && <div role="alert">
        <p>{failure === 429 ? copy.busy : failure === 401 ? copy.expired : copy.failed}</p>
        {failure === 401 ? <Link href="/login">{copy.signIn}</Link> : <button type="button" onClick={reload}>{copy.retry}</button>}
      </div>}
      {senses.some(canBeCompleted) && <div>
        <p>{copy.partial}</p>
        <button type="button" disabled={query.isFetching} onClick={reload}>{copy.loadMissing}</button>
      </div>}
      {homographs && <p>{copy.homographs}</p>}
      {senses.map((sense, index) => <Fragment key={sense.id}>
      {!!sense.homograph && sense.homograph !== senses[index - 1]?.homograph && <p data-sense-word>{copy.word} {sense.homograph}{sense.ipa && <> · <span lang="en">{sense.ipa}</span></>}</p>}
      <details data-sense-card open={initiallyExpanded && index < OPEN_IN_POPUP}>
        <summary lang="en">
          <span data-sense-number aria-hidden="true">{index + 1}</span>
          <span data-sense-heading>{sense.partOfSpeech && <><span data-sense-part>{sense.partOfSpeech}</span><span aria-hidden="true"> — </span></>}<span>{sense.definition}</span></span>
          <ChevronDown data-sense-chevron size={16} aria-hidden="true" />
        </summary>
        <div data-sense-content>
          {sense.translation
            ? <p><span data-sense-label>{copy.meaning}: </span><span lang="vi">{sense.translation}</span></p>
            : <p data-sense-translation-missing>{copy.missing}</p>}
          {sense.example && <p lang="en" data-sense-example><Quote size={16} aria-hidden="true" />{sense.example}</p>}
        </div>
      </details>
      </Fragment>)}
      {(source || licenses.size > 0 || machine) && <div data-sense-attribution>
        {source && <a href={source} target="_blank" rel="noopener noreferrer">Dictionary API</a>}
        {[...licenses].map(([url, name]) => <a key={url} href={url} target="_blank" rel="noopener noreferrer">{name}</a>)}
        {machine && <span>{copy.machine} · <a href="https://mymemory.translated.net/" target="_blank" rel="noopener noreferrer">MyMemory</a></span>}
      </div>}
    </div>}
  </details>;
}
