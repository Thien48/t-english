"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CircleStop, Mic, Play, RotateCcw, Square, Trash2 } from "lucide-react";
import { useGuest } from "@/features/guest/guest-context";
import { guestCopy } from "@/i18n/guest";
import { ipaText } from "@/i18n/ipa";
import { useLocale } from "@/i18n/locale-provider";
import { deleteCachedRecording, getCachedRecording, saveCachedRecording } from "./ipa-recording-cache";
import { IpaPronunciationFeedback } from "./ipa-pronunciation-feedback";

const MAX_DURATION_MS = 10_000;
const MAX_BYTES = 5 * 1024 * 1024;
const copy = {
  vi: { intro: "Bản ghi được lưu riêng trên trình duyệt này để bạn nghe lại. Bản ghi không được gửi lên máy chủ.", permission: "Đang mở micro…", start: "Bắt đầu ghi", stop: "Dừng ghi", play: "Nghe lại", playing: "Đang phát bản ghi…", reset: "Ghi lại", recording: "Đang ghi… tối đa 10 giây", ready: "Bản ghi đã lưu trên trình duyệt này.", unsupported: "Trình duyệt này không hỗ trợ ghi âm.", denied: "Không thể dùng microphone. Hãy kiểm tra quyền truy cập hoặc thiết bị.", interrupted: "Quá trình ghi âm đã bị gián đoạn.", tooLarge: "Bản ghi vượt quá giới hạn 5 MB.", storage: "Không thể lưu bản ghi trong bộ nhớ trình duyệt. Hãy kiểm tra dung lượng còn trống.", storageLimit: "Bộ nhớ luyện tập đã đầy. Hãy xóa bản ghi cũ trước khi lưu thêm.", remove: "Xóa bản ghi đã lưu", removed: "Đã xóa bản ghi khỏi trình duyệt này." },
  en: { intro: "Your recording is saved in this browser so you can replay it. It is not sent to a server.", permission: "Opening microphone…", start: "Start recording", stop: "Stop recording", play: "Play recording", playing: "Playing recording…", reset: "Record again", recording: "Recording… up to 10 seconds", ready: "Your recording is saved in this browser.", unsupported: "This browser does not support audio recording.", denied: "The microphone is unavailable. Check its permission or connection.", interrupted: "Recording was interrupted.", tooLarge: "The recording exceeded the 5 MB limit.", storage: "The recording could not be saved in this browser. Check available storage.", storageLimit: "Practice storage is full. Delete an older recording before saving another.", remove: "Delete saved recording", removed: "The recording was deleted from this browser." },
  es: { intro: "La grabación se guarda en este navegador para que puedas escucharla. No se envía a ningún servidor.", permission: "Abriendo el micrófono…", start: "Iniciar grabación", stop: "Detener grabación", play: "Reproducir", playing: "Reproduciendo grabación…", reset: "Grabar de nuevo", recording: "Grabando… máximo 10 segundos", ready: "La grabación está guardada en este navegador.", unsupported: "Este navegador no permite grabar audio.", denied: "El micrófono no está disponible. Revisa el permiso o el dispositivo.", interrupted: "La grabación se interrumpió.", tooLarge: "La grabación superó el límite de 5 MB.", storage: "No se pudo guardar la grabación en este navegador. Comprueba el espacio disponible.", storageLimit: "El almacenamiento de práctica está lleno. Borra una grabación anterior.", remove: "Eliminar grabación guardada", removed: "La grabación se eliminó de este navegador." },
  ja: { intro: "録音はこのブラウザー内に保存され、サーバーには送信されません。", permission: "マイクを起動しています…", start: "録音開始", stop: "録音停止", play: "録音を再生", playing: "録音を再生中…", reset: "録り直す", recording: "録音中…最大10秒", ready: "録音をこのブラウザーに保存しました。", unsupported: "このブラウザーは録音に対応していません。", denied: "マイクを使用できません。権限または接続を確認してください。", interrupted: "録音が中断されました。", tooLarge: "録音が5 MBの上限を超えました。", storage: "ブラウザーに録音を保存できません。空き容量を確認してください。", storageLimit: "練習用ストレージがいっぱいです。古い録音を削除してください。", remove: "保存した録音を削除", removed: "録音をこのブラウザーから削除しました。" },
} as const;

type State = "idle" | "recording" | "ready" | "error";
type MessageKey = "intro" | "recording" | "ready" | "unsupported" | "denied" | "interrupted" | "tooLarge" | "storage" | "storageLimit" | "removed";

/** `words` enables the optional pronunciation check (IPA-003) for signed-in learners; guests never see it. */
export function IpaRecorder({ symbol, words }: { symbol: string; words?: readonly string[] }) {
  const { locale } = useLocale(); const guest = useGuest();
  const recorderId = useId();
  const t = copy[locale];
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState<MessageKey>("intro");
  const [audioUrl, setAudioUrl] = useState<string>();
  const [isPlaying, setIsPlaying] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [recording, setRecording] = useState<{ audio: Blob; durationMs: number }>();
  const mounted = useRef(false);
  const pending = useRef(false);
  const requestVersion = useRef(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const bytesRef = useRef(0);
  const startedAtRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const audioUrlRef = useRef<string | null>(null);

  function releaseStream() { streamRef.current?.getTracks().forEach(track => track.stop()); streamRef.current = null; }
  function showRecording(blob: Blob, durationMs: number) {
    audioRef.current?.pause(); setIsPlaying(false);
    setRecording({ audio: blob, durationMs });
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    const url = URL.createObjectURL(blob);
    audioUrlRef.current = url;
    setAudioUrl(url);
  }
  function clearAudio() {
    audioRef.current?.pause(); setIsPlaying(false);
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    audioUrlRef.current = null;
    setAudioUrl(undefined); setRecording(undefined);
  }

  useEffect(() => {
    let active = true;
    mounted.current = true;
    requestVersion.current++;
    if (!guest) getCachedRecording(symbol).then(recording => {
      if (active && recording && !pending.current && recorderRef.current?.state !== "recording") { showRecording(recording.audio, recording.durationMs); setState("ready"); setMessage("ready"); }
    }).catch(() => { if (active) { setState("error"); setMessage("storage"); } });
    return () => {
      active = false;
      mounted.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
      if (recorderRef.current) {
        recorderRef.current.ondataavailable = null; recorderRef.current.onstop = null; recorderRef.current.onerror = null;
        if (recorderRef.current.state === "recording") recorderRef.current.stop();
      }
      releaseStream();
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    };
  }, [symbol, guest]);
  useEffect(() => { const node = audioRef.current; return () => node?.pause(); }, [audioUrl]);

  async function start() {
    if (pending.current || recorderRef.current?.state === "recording") return;
    audioRef.current?.pause(); setIsPlaying(false);
    if (!navigator.mediaDevices?.getUserMedia || !("MediaRecorder" in window)) { setState("error"); setMessage("unsupported"); return; }
    pending.current = true; setRequesting(true);
    const version = ++requestVersion.current;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!mounted.current || version !== requestVersion.current) { stream.getTracks().forEach(track => track.stop()); return; }
      const recorder = new MediaRecorder(stream);
      streamRef.current = stream; recorderRef.current = recorder; chunksRef.current = []; bytesRef.current = 0; startedAtRef.current = Date.now();
      recorder.ondataavailable = event => {
        if (!event.data.size) return;
        bytesRef.current += event.data.size;
        if (bytesRef.current > MAX_BYTES) { setState("error"); setMessage("tooLarge"); if (recorder.state === "recording") recorder.stop(); return; }
        chunksRef.current.push(event.data);
      };
      recorder.onerror = () => {
        if (!mounted.current || recorderRef.current !== recorder) return;
        if (timerRef.current) clearTimeout(timerRef.current);
        recorder.ondataavailable = null;
        chunksRef.current = [];
        bytesRef.current = 0;
        if (recorder.state === "recording") recorder.stop();
        setState("error"); setMessage("interrupted"); releaseStream();
      };
      recorder.onstop = () => {
        if (!mounted.current || recorderRef.current !== recorder) return;
        if (timerRef.current) clearTimeout(timerRef.current);
        const durationMs = Math.min(MAX_DURATION_MS, Math.max(100, Date.now() - startedAtRef.current)); releaseStream();
        if (bytesRef.current > MAX_BYTES || !chunksRef.current.length) return;
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
        (guest ? Promise.resolve() : saveCachedRecording({ symbol, audio: blob, durationMs, savedAt: Date.now() })).then(() => {
          if (mounted.current && recorderRef.current === recorder && version === requestVersion.current) { showRecording(blob, durationMs); setState("ready"); setMessage("ready"); }
        }).catch(error => { if (mounted.current && version === requestVersion.current) { setState("error"); setMessage(error instanceof Error && error.message === "storage-limit" ? "storageLimit" : "storage"); } });
      };
      recorder.start(250); setState("recording"); setMessage("recording");
      timerRef.current = setTimeout(() => { if (recorder.state === "recording") recorder.stop(); }, MAX_DURATION_MS);
    } catch { if (mounted.current && version === requestVersion.current) { releaseStream(); setState("error"); setMessage("denied"); } }
    finally { if (version === requestVersion.current) { pending.current = false; if (mounted.current) setRequesting(false); } }
  }

  function stop() { if (recorderRef.current?.state === "recording") recorderRef.current.stop(); }
  async function playRecording() {
    const audio = audioRef.current;
    if (!audio || isPlaying) return;
    setIsPlaying(true);
    try { await audio.play(); } catch { if (mounted.current) setIsPlaying(false); }
  }
  async function removeRecording() {
    try {
      if (!guest) await deleteCachedRecording(symbol);
      if (mounted.current) { clearAudio(); setState("idle"); setMessage("removed"); }
    } catch { if (mounted.current) { setState("error"); setMessage("storage"); } }
  }

  return <section className="ipa-recorder" aria-labelledby={recorderId}>
    <div><Mic size={17} /><strong id={recorderId}>{ipaText(locale, "Luyện tập âm {sound}", { sound: symbol })}</strong></div>
    <p role="status" aria-live="polite">{requesting ? t.permission : isPlaying ? t.playing : guest && (message === "intro" || message === "ready") ? guestCopy[locale].temporary : t[message]}</p>
    <div className="ipa-recorder-actions">
      {(state === "idle" || state === "error") && <button type="button" disabled={requesting} onClick={start}><Mic size={16} />{t.start}</button>}
      {state === "recording" && <button type="button" onClick={stop}><Square size={16} />{t.stop}</button>}
      {audioUrl && <audio ref={audioRef} src={audioUrl} preload="metadata" onEnded={() => setIsPlaying(false)} onPause={() => setIsPlaying(false)} />}
      {audioUrl && state !== "recording" && <><button type="button" disabled={isPlaying || requesting} onClick={() => void playRecording()}><Play size={16} />{isPlaying ? t.playing : t.play}</button><button type="button" disabled={requesting} onClick={start}><RotateCcw size={16} />{t.reset}</button><button type="button" disabled={requesting} onClick={() => void removeRecording()}><Trash2 size={16} />{t.remove}</button></>}
    </div>
    {!guest && words?.length && recording && state === "ready" ? <IpaPronunciationFeedback key={audioUrl} symbol={symbol} words={words} recording={recording} /> : null}
    {state === "recording" && <CircleStop className="ipa-recording-indicator" aria-hidden="true" />}
  </section>;
}
