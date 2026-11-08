"use client";
import { ChevronDown, Quote } from "lucide-react";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocale } from "@/i18n/locale-provider";
import styles from "./word-notebook.module.css";
import { normalizeTerm, safeWordSource, WordApiError } from "../word-notes-api";

type Senses = { senses: { id: string; partOfSpeech: string; definition: string; example: string; translation?: string; translationSource?: string; sourceUrl?: string; licenseName?: string; licenseUrl?: string }[]; sourceUrl: string; licenseName: string; licenseUrl: string };
export function DictionarySenses({ term, initiallyExpanded = false }: { term: string; initiallyExpanded?: boolean }) {
  const { locale } = useLocale();
  const [expanded, setExpanded] = useState(initiallyExpanded);
  const labels = locale === "vi" ? ["Các nghĩa khác", "Đang tải…", "Chưa có nghĩa bổ sung cho từ này.", "Không thể tải các nghĩa khác.", "Thử lại"] : locale === "ja" ? ["その他の意味", "読み込み中…", "追加の意味はありません。", "意味を取得できません。", "再試行"] : locale === "es" ? ["Otros significados", "Cargando…", "No hay más significados.", "No se pudieron cargar los significados.", "Reintentar"] : ["Other meanings", "Loading…", "No additional meanings available.", "Unable to load other meanings.", "Retry"];
  const query = useQuery({
    queryKey: ["dictionary", "senses", normalizeTerm(term), locale],
    enabled: expanded,
    staleTime: 30 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
    retry: 1,
    queryFn: async ({ signal }): Promise<Senses> => {
      const response = await fetch("/api/v1/dictionary/senses?term=" + encodeURIComponent(normalizeTerm(term)) + "&locale=" + (locale === "ja" ? "en" : locale), { signal, credentials: "same-origin", cache: "no-store" });
      if (!response.ok) throw new WordApiError(response.status);
      return response.json();
    },
  });
  const source = safeWordSource(query.data?.sourceUrl ?? "");
  const license = safeWordSource(query.data?.licenseUrl ?? "");
  return <details data-senses open={initiallyExpanded} onToggle={event => setExpanded(event.currentTarget.open)}>
    <summary>{labels[0]}</summary>
    {expanded && <div>
      {query.isPending && <div className={styles.sensesLoading} role="status" aria-busy="true"><span>{labels[1]}</span><i aria-hidden="true" /><i aria-hidden="true" /></div>}
      {query.isFetching && !query.isPending && <p role="status">{labels[1]}</p>}
      {query.isError && <div role="alert"><p>{labels[3]}</p><button type="button" onClick={() => void query.refetch()}>{labels[4]}</button></div>}
      {query.data?.senses.length === 0 && <p>{labels[2]}</p>}
      {query.data?.senses.map((sense, index) => <details key={sense.id} data-sense-card open={initiallyExpanded}>
        <summary lang="en">
          <span data-sense-number aria-hidden="true">{index + 1}</span>
          <span data-sense-heading>{sense.partOfSpeech && <><span data-sense-part>{sense.partOfSpeech}</span><span aria-hidden="true"> — </span></>}<span>{sense.definition}</span></span>
          <ChevronDown data-sense-chevron size={16} aria-hidden="true" />
        </summary>
        <div data-sense-content>
          {sense.translation && <p lang="vi"><span data-sense-label>{locale === "vi" ? "Nghĩa" : locale === "ja" ? "意味" : locale === "es" ? "Significado" : "Meaning"}: </span>{sense.translation}</p>}
          {!sense.translation && <p data-sense-translation-missing>{locale === "vi" ? "Chưa tải được nghĩa tiếng Việt." : locale === "ja" ? "ベトナム語訳を取得できません。" : locale === "es" ? "Traducción al vietnamita no disponible." : "Vietnamese translation unavailable."}</p>}
          {sense.translationSource === "MyMemory" && <small>{locale === "vi" ? "Bản dịch máy tham khảo" : locale === "ja" ? "機械翻訳（参考）" : locale === "es" ? "Traducción automática de referencia" : "Reference machine translation"} · <a href="https://mymemory.translated.net/" target="_blank" rel="noopener noreferrer">MyMemory</a></small>}
          {sense.example && <p lang="en" data-sense-example><Quote size={16} aria-hidden="true" />{sense.example}</p>}
          {safeWordSource(sense.sourceUrl ?? "") && <a href={safeWordSource(sense.sourceUrl ?? "")} target="_blank" rel="noopener noreferrer">Dictionary API</a>}
          {safeWordSource(sense.licenseUrl ?? "") && <> · <a href={safeWordSource(sense.licenseUrl ?? "")} target="_blank" rel="noopener noreferrer">{sense.licenseName || "License"}</a></>}
        </div>
      </details>)}
      {source && <a href={source} target="_blank" rel="noopener noreferrer">Dictionary API</a>}
      {license && <> · <a href={license} target="_blank" rel="noopener noreferrer">{query.data?.licenseName}</a></>}
    </div>}
  </details>;
}
