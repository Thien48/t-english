"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Gauge, RotateCcw } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";
import { assessPronunciation, getPronunciationAvailability, PronunciationApiError, type PronunciationFeedback } from "../pronunciation-api";
import { toWav16k } from "../wav";

/**
 * IPA-003: optional pronunciation check for a recording in the IPA lab (signed-in learners only).
 * The learner consents before every check; the audio goes to Azure through the server and nothing is stored.
 * Scores are estimates from the service, never a verdict on the learner.
 */
const copy = {
  en: {
    title: "Pronunciation check (estimate)", word: "Word you said", consent: "Send this recording to Microsoft Azure for analysis. It is checked once and not stored.",
    check: "Check pronunciation", checking: "Checking your recording…", score: "Estimated score", outOf: "out of 100", accuracy: "Sound accuracy",
    high: "The service is fairly sure about this result.", medium: "The service is only partly sure. Compare with the model audio too.", low: "The service is not sure. Record again in a quiet place, close to the microphone.",
    sounds: "Sounds in the word", good: "clear", close: "nearly", practise: "practise",
    note: "This is an automatic estimate, not a test result. Your ear and the model audio matter more.",
    again: "Check again", unavailable: "Pronunciation check is unavailable right now. Your recording is still saved here.", timeout: "The check took too long. Try again.",
    limit: "Too many checks in a minute. Wait a moment and try again.", invalid: "This recording could not be checked. Record the word again (0.1–10 seconds).", failed: "The check failed. Try again.",
  },
  vi: {
    title: "Kiểm tra phát âm (ước lượng)", word: "Từ bạn đã đọc", consent: "Gửi bản ghi này tới Microsoft Azure để phân tích. Bản ghi chỉ được kiểm tra một lần và không được lưu.",
    check: "Kiểm tra phát âm", checking: "Đang kiểm tra bản ghi…", score: "Điểm ước lượng", outOf: "trên 100", accuracy: "Độ chính xác của âm",
    high: "Dịch vụ khá chắc chắn về kết quả này.", medium: "Dịch vụ chỉ chắc chắn một phần. Hãy so sánh thêm với audio mẫu.", low: "Dịch vụ không chắc chắn. Hãy ghi lại ở nơi yên tĩnh, gần micro hơn.",
    sounds: "Các âm trong từ", good: "rõ", close: "gần đúng", practise: "cần luyện",
    note: "Đây là ước lượng tự động, không phải kết quả bài kiểm tra. Tai của bạn và audio mẫu quan trọng hơn.",
    again: "Kiểm tra lại", unavailable: "Hiện chưa kiểm tra phát âm được. Bản ghi của bạn vẫn được giữ ở đây.", timeout: "Kiểm tra quá lâu. Hãy thử lại.",
    limit: "Bạn đã kiểm tra quá nhiều lần trong một phút. Hãy đợi một chút rồi thử lại.", invalid: "Không kiểm tra được bản ghi này. Hãy ghi lại từ đó (0,1–10 giây).", failed: "Kiểm tra không thành công. Hãy thử lại.",
  },
  es: {
    title: "Revisión de pronunciación (estimación)", word: "Palabra que dijiste", consent: "Enviar esta grabación a Microsoft Azure para analizarla. Se revisa una vez y no se guarda.",
    check: "Revisar pronunciación", checking: "Revisando tu grabación…", score: "Puntuación estimada", outOf: "de 100", accuracy: "Precisión de los sonidos",
    high: "El servicio está bastante seguro de este resultado.", medium: "El servicio solo está parcialmente seguro. Compáralo también con el audio modelo.", low: "El servicio no está seguro. Graba de nuevo en un lugar tranquilo, cerca del micrófono.",
    sounds: "Sonidos de la palabra", good: "claro", close: "casi", practise: "practicar",
    note: "Es una estimación automática, no el resultado de un examen. Tu oído y el audio modelo importan más.",
    again: "Revisar de nuevo", unavailable: "La revisión de pronunciación no está disponible ahora. Tu grabación sigue guardada aquí.", timeout: "La revisión tardó demasiado. Inténtalo de nuevo.",
    limit: "Demasiadas revisiones en un minuto. Espera un momento e inténtalo de nuevo.", invalid: "No se pudo revisar esta grabación. Graba la palabra de nuevo (0,1–10 segundos).", failed: "La revisión falló. Inténtalo de nuevo.",
  },
  ja: {
    title: "発音チェック（推定）", word: "読んだ語", consent: "この録音を分析のため Microsoft Azure に送信します。チェックは1回だけで、保存されません。",
    check: "発音をチェック", checking: "録音をチェックしています…", score: "推定スコア", outOf: "/ 100", accuracy: "音の正確さ",
    high: "この結果はかなり確かです。", medium: "この結果は一部だけ確かです。お手本の音声とも比べてください。", low: "この結果は確かではありません。静かな場所でマイクに近づいて録り直してください。",
    sounds: "語に含まれる音", good: "はっきり", close: "もう少し", practise: "要練習",
    note: "これは自動の推定で、テストの結果ではありません。自分の耳とお手本の音声のほうが大切です。",
    again: "もう一度チェック", unavailable: "現在、発音チェックは使用できません。録音はここに保存されたままです。", timeout: "チェックに時間がかかりすぎました。もう一度お試しください。",
    limit: "1分間のチェック回数が多すぎます。少し待ってからお試しください。", invalid: "この録音はチェックできません。もう一度録音してください（0.1〜10秒）。", failed: "チェックに失敗しました。もう一度お試しください。",
  },
} as const;

type ErrorKey = "unavailable" | "timeout" | "limit" | "invalid" | "failed";
const errorKey = (error: unknown): ErrorKey => {
  if (error instanceof PronunciationApiError) return error.status === 429 ? "limit" : error.status === 504 ? "timeout" : error.status === 400 || error.status === 413 || error.status === 415 ? "invalid" : error.status === 503 ? "unavailable" : "failed";
  if (error instanceof DOMException && (error.name === "TimeoutError" || error.name === "AbortError")) return "timeout";
  return "failed";
};
export const soundLevel = (score: number) => (score >= 80 ? "good" : score >= 60 ? "close" : "practise");

export function IpaPronunciationFeedback({ symbol, words, recording }: { symbol: string; words: readonly string[]; recording: { audio: Blob; durationMs: number } }) {
  const { locale } = useLocale();
  const t = copy[locale];
  const id = useId();
  const [available, setAvailable] = useState(false);
  const [word, setWord] = useState(words[0]);
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<PronunciationFeedback>();
  const [error, setError] = useState<ErrorKey>();
  const controller = useRef<AbortController | null>(null);

  useEffect(() => {
    const abort = new AbortController();
    getPronunciationAvailability(abort.signal).then(value => { if (!abort.signal.aborted) setAvailable(value); }, () => { /* hidden when the check cannot be reached */ });
    return () => abort.abort();
  }, []);
  // The recorder remounts this component for every new recording; a new word clears the old result and consent.
  function chooseWord(option: string) { controller.current?.abort(); setWord(option); setResult(undefined); setError(undefined); setConsent(false); setBusy(false); }
  useEffect(() => () => controller.current?.abort(), []);

  if (!available) return null;

  async function check() {
    if (!consent || busy) return;
    const abort = new AbortController();
    controller.current = abort;
    setBusy(true); setError(undefined); setResult(undefined);
    try {
      const audio = await toWav16k(recording.audio);
      const feedback = await assessPronunciation({ audio, referenceText: word, symbol, durationMs: recording.durationMs }, abort.signal);
      if (!abort.signal.aborted) setResult(feedback);
    } catch (failure) {
      if (!abort.signal.aborted) setError(failure instanceof Error && failure.message === "Invalid feedback" ? "failed" : errorKey(failure));
    } finally {
      if (controller.current === abort) { setBusy(false); setConsent(false); }
    }
  }

  return <section className="ipa-feedback" aria-labelledby={`${id}-title`}>
    <div className="ipa-feedback-head"><Gauge size={17} aria-hidden="true" /><strong id={`${id}-title`}>{t.title}</strong></div>
    <fieldset className="ipa-feedback-words">
      <legend>{t.word}</legend>
      {words.map(option => <button key={option} type="button" aria-pressed={option === word} disabled={busy} onClick={() => chooseWord(option)}>{option}</button>)}
    </fieldset>
    {!result && <>
      <label className="ipa-feedback-consent"><input type="checkbox" checked={consent} disabled={busy} onChange={event => setConsent(event.target.checked)} /><span>{t.consent}</span></label>
      <button type="button" className="ipa-feedback-check" disabled={!consent || busy} onClick={() => void check()}><Gauge size={16} aria-hidden="true" />{t.check}</button>
    </>}
    <p role="status" aria-live="polite" className="ipa-feedback-status">{busy ? t.checking : error ? t[error] : ""}</p>
    {result && <div className="ipa-feedback-result">
      <p className="ipa-feedback-score"><span>{t.score}</span> <strong>{Math.round(result.pronunciationScore)}</strong> {t.outOf}</p>
      <p>{t.accuracy}: {Math.round(result.accuracyScore)} {t.outOf}</p>
      <p>{t[result.confidence]}</p>
      {result.phonemes.length > 0 && <>
        <p className="ipa-feedback-label">{t.sounds}</p>
        <ul className="ipa-feedback-sounds">
          {result.phonemes.map((phoneme, index) => { const level = soundLevel(phoneme.accuracyScore); return <li key={`${phoneme.phoneme}-${index}`} data-level={level}>
            <span lang="en">{phoneme.phoneme || "?"}</span> <span>{Math.round(phoneme.accuracyScore)} · {t[level]}</span>
          </li>; })}
        </ul>
      </>}
      <p className="ipa-feedback-note">{t.note}</p>
      <button type="button" className="ipa-feedback-check" onClick={() => { setResult(undefined); setConsent(false); }}><RotateCcw size={16} aria-hidden="true" />{t.again}</button>
    </div>}
  </section>;
}
