import { apiWrite } from '@/lib/api-client';

// JPN-007: same-origin call to the Next translator (POST body, so the text never appears in a URL).
export type TranslateDirection = 'ja-vi' | 'vi-ja';
export type TranslationResult = { direction: TranslateDirection; text: string; translation: string; reading?: string | null; source: string; sourceUrl: string };
/** Mirrors MAX_TRANSLATE_CHARS on the server (MyMemory accepts 500 bytes; Japanese uses 3 bytes a character). */
export const MAX_TRANSLATE_CHARS = 150;

/** Romaji of typed Japanese (computed on the server, no translation provider involved). */
export function readJapanese(text: string, signal?: AbortSignal): Promise<{ reading: string | null }> {
  return apiWrite<{ reading: string | null }>('POST', '/api/v1/translate/reading', { text }, { signal });
}

export function translateText(text: string, direction: TranslateDirection, signal?: AbortSignal): Promise<TranslationResult> {
  return apiWrite<TranslationResult>('POST', '/api/v1/translate', { text, direction }, { signal });
}
