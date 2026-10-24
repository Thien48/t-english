"use client";

import { useEffect, useRef, useState } from "react";
import { CircleStop, Mic, Play, RotateCcw, Sparkles, Square } from "lucide-react";
import { useLocale } from "@/i18n/locale-provider";

const MAX_DURATION_MS = 10_000;
const MAX_BYTES = 5 * 1024 * 1024;
const copy = {
  vi: { intro: "Bản ghi chỉ nằm trong trình duyệt cho đến khi bạn đồng ý gửi để chấm điểm.", start: "Bắt đầu ghi", stop: "Dừng ghi", play: "Nghe lại", reset: "Ghi lại", recording: "Đang ghi… tối đa 10 giây", ready: "Bản ghi đã sẵn sàng để nghe lại.", unsupported: "Trình duyệt này không hỗ trợ ghi âm.", denied: "Không thể dùng microphone. Hãy kiểm tra quyền truy cập hoặc thiết bị.", interrupted: "Quá trình ghi âm đã bị gián đoạn.", tooLarge: "Bản ghi vượt quá giới hạn 5 MB.", consent: "Tôi đồng ý gửi bản ghi này tới Microsoft Azure để chấm phát âm. T-English không lưu bản ghi sau khi xử lý.", assess: "Chấm phát âm", assessing: "Đang chấm…", unavailable: "Hiện chưa thể chấm phát âm. Bạn vẫn có thể nghe lại hoặc ghi lại.", estimated: "Điểm ước tính", accuracy: "Độ chính xác", lowConfidence: "Kết quả có độ tin cậy thấp. Hãy thử lại ở nơi yên tĩnh và nói rõ từ mẫu.", phonemes: "Chi tiết âm" },
  en: { intro: "Your recording stays in this browser until you consent to send it for assessment.", start: "Start recording", stop: "Stop recording", play: "Play recording", reset: "Record again", recording: "Recording… up to 10 seconds", ready: "Your recording is ready to play.", unsupported: "This browser does not support audio recording.", denied: "The microphone is unavailable. Check its permission or connection.", interrupted: "Recording was interrupted.", tooLarge: "The recording exceeded the 5 MB limit.", consent: "I agree to send this recording to Microsoft Azure for pronunciation assessment. T-English does not retain it after processing.", assess: "Assess pronunciation", assessing: "Assessing…", unavailable: "Pronunciation assessment is currently unavailable. You can still replay or record again.", estimated: "Estimated score", accuracy: "Accuracy", lowConfidence: "This result has low confidence. Try again in a quiet place and say the example clearly.", phonemes: "Sound details" },
  es: { intro: "La grabación permanece en este navegador hasta que aceptes enviarla para evaluarla.", start: "Iniciar grabación", stop: "Detener grabación", play: "Reproducir", reset: "Grabar de nuevo", recording: "Grabando… máximo 10 segundos", ready: "La grabación está lista para reproducirse.", unsupported: "Este navegador no permite grabar audio.", denied: "El micrófono no está disponible. Revisa el permiso o el dispositivo.", interrupted: "La grabación se interrumpió.", tooLarge: "La grabación superó el límite de 5 MB.", consent: "Acepto enviar esta grabación a Microsoft Azure para evaluar la pronunciación. T-English no la conserva después del proceso.", assess: "Evaluar pronunciación", assessing: "Evaluando…", unavailable: "La evaluación no está disponible ahora. Aún puedes escuchar o grabar de nuevo.", estimated: "Puntuación estimada", accuracy: "Precisión", lowConfidence: "El resultado tiene poca confianza. Inténtalo de nuevo en un lugar tranquilo.", phonemes: "Detalle de sonidos" },
} as const;

type State = "idle" | "recording" | "ready" | "error";
type MessageKey = "intro" | "recording" | "ready" | "unsupported" | "denied" | "interrupted" | "tooLarge";
type Feedback = { pronunciationScore: number; accuracyScore: number; confidence: string; phonemes: { phoneme: string; accuracyScore: number }[] };

export function IpaRecorder({ symbol, referenceText }: { symbol: string; referenceText: string }) {
  const { locale } = useLocale();
  const t = copy[locale];
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState<MessageKey>("intro");
  const [audioUrl, setAudioUrl] = useState<string>();
  const [consent, setConsent] = useState(false);
  const [assessing, setAssessing] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>();
  const [assessmentUnavailable, setAssessmentUnavailable] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const blobRef = useRef<Blob | null>(null);
  const bytesRef = useRef(0);
  const startedAtRef = useRef(0);
  const durationRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioUrlRef = useRef<string | null>(null);

  function releaseStream() { streamRef.current?.getTracks().forEach(track => track.stop()); streamRef.current = null; }
  function clearAudio() {
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    audioUrlRef.current = null; blobRef.current = null; setAudioUrl(undefined);
    setConsent(false); setFeedback(undefined); setAssessmentUnavailable(false);
  }

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (recorderRef.current) {
      recorderRef.current.ondataavailable = null; recorderRef.current.onstop = null; recorderRef.current.onerror = null;
      if (recorderRef.current.state === "recording") recorderRef.current.stop();
    }
    releaseStream();
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
  }, []);

  async function start() {
    clearAudio();
    if (!navigator.mediaDevices?.getUserMedia || !("MediaRecorder" in window)) { setState("error"); setMessage("unsupported"); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      streamRef.current = stream; recorderRef.current = recorder; chunksRef.current = []; bytesRef.current = 0; startedAtRef.current = Date.now();
      recorder.ondataavailable = event => {
        if (!event.data.size) return;
        bytesRef.current += event.data.size;
        if (bytesRef.current > MAX_BYTES) { setState("error"); setMessage("tooLarge"); if (recorder.state === "recording") recorder.stop(); return; }
        chunksRef.current.push(event.data);
      };
      recorder.onerror = () => { if (timerRef.current) clearTimeout(timerRef.current); if (recorder.state === "recording") recorder.stop(); setState("error"); setMessage("interrupted"); releaseStream(); };
      recorder.onstop = () => {
        if (timerRef.current) clearTimeout(timerRef.current);
        durationRef.current = Math.min(MAX_DURATION_MS, Math.max(100, Date.now() - startedAtRef.current)); releaseStream();
        if (bytesRef.current > MAX_BYTES || !chunksRef.current.length) return;
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        const url = URL.createObjectURL(blob); blobRef.current = blob; audioUrlRef.current = url; setAudioUrl(url); setState("ready"); setMessage("ready");
      };
      recorder.start(250); setState("recording"); setMessage("recording");
      timerRef.current = setTimeout(() => { if (recorder.state === "recording") recorder.stop(); }, MAX_DURATION_MS);
    } catch { releaseStream(); setState("error"); setMessage("denied"); }
  }

  function stop() { if (recorderRef.current?.state === "recording") recorderRef.current.stop(); }
  function reset() { clearAudio(); setState("idle"); setMessage("intro"); }

  async function assess() {
    if (!consent || !blobRef.current) return;
    setAssessing(true); setAssessmentUnavailable(false); setFeedback(undefined);
    try {
      const csrfResponse = await fetch("/api/v1/auth/csrf", { credentials: "same-origin", cache: "no-store" });
      if (!csrfResponse.ok) throw new Error("csrf");
      const csrf = await csrfResponse.json() as { headerName: string; token: string };
      const body = new FormData();
      body.append("audio", blobRef.current, "pronunciation.webm"); body.append("referenceText", referenceText); body.append("symbol", symbol);
      body.append("durationMs", String(durationRef.current)); body.append("consent", "true");
      const response = await fetch("/api/v1/me/pronunciation-feedback", { method: "POST", credentials: "same-origin", cache: "no-store", headers: { [csrf.headerName]: csrf.token }, body });
      if (!response.ok) throw new Error("assessment");
      setFeedback(await response.json() as Feedback);
    } catch { setAssessmentUnavailable(true); } finally { setAssessing(false); }
  }

  return <section className="ipa-recorder" aria-labelledby={`recorder-${symbol}`}>
    <div><Mic size={17} /><strong id={`recorder-${symbol}`}>Luyện ghi âm {symbol}</strong></div>
    <p role="status">{t[message]}</p>
    <div className="ipa-recorder-actions">
      {(state === "idle" || state === "error") && <button type="button" onClick={start}><Mic size={16} />{t.start}</button>}
      {state === "recording" && <button type="button" onClick={stop}><Square size={16} />{t.stop}</button>}
      {state === "ready" && <><audio ref={audioRef} src={audioUrl} preload="metadata" /><button type="button" onClick={() => void audioRef.current?.play()}><Play size={16} />{t.play}</button><button type="button" onClick={reset}><RotateCcw size={16} />{t.reset}</button></>}
    </div>
    {state === "recording" && <CircleStop className="ipa-recording-indicator" aria-hidden="true" />}
    {state === "ready" && <div className="ipa-assessment">
      <label><input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} /><span>{t.consent}</span></label>
      <button type="button" disabled={!consent || assessing} onClick={() => void assess()}><Sparkles size={16} />{assessing ? t.assessing : t.assess}</button>
      {assessmentUnavailable && <p role="alert">{t.unavailable}</p>}
      {feedback && <div className="ipa-assessment-result" aria-live="polite"><strong>{t.estimated}: {Math.round(feedback.pronunciationScore)}/100</strong><span>{t.accuracy}: {Math.round(feedback.accuracyScore)}/100</span>{feedback.confidence === "low" && <p>{t.lowConfidence}</p>}{feedback.phonemes.length > 0 && <div><span>{t.phonemes}</span><ul>{feedback.phonemes.map((item, index) => <li key={`${item.phoneme}-${index}`}>{item.phoneme}: {Math.round(item.accuracyScore)}/100</li>)}</ul></div>}</div>}
    </div>}
  </section>;
}
