import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { ListeningPractice } from "@/features/listening/components/listening-practice";
import { listeningLessons } from "@/features/listening/catalog";
import { audioTime } from "@/features/listening/use-listening-audio";
import { listeningAudioCopy } from "@/i18n/listening-audio";
import { listeningCopy } from "@/i18n/listening";
import { mockListeningMedia } from "../fixtures/listening-media";
let media: ReturnType<typeof mockListeningMedia>;
beforeEach(() => { media = mockListeningMedia(); });
it("covers each whole transcript and timeline exactly once, with real cue boundaries", () => {
 for(const lesson of listeningLessons) {
  const segments=lesson.audio.transcript;expect(segments.map(s=>s.text).join(" ")).toBe(lesson.script);
  expect(segments[0].start).toBe(0);expect(segments.at(-1)?.end).toBe(lesson.audio.duration);
  for(const [i,s] of segments.entries()) { expect(s.end).toBeGreaterThan(s.start);if(i)expect(s.start).toBe(segments[i-1].end); }
 }
 expect(audioTime(65)).toBe("1:05");
});
it.each(["vi","en","es"] as const)("seeks, restarts, highlights by playback time and clears on Stop in %s",async locale=>{
 localStorage.setItem("tenglish-locale",locale);const user=userEvent.setup(),lesson=listeningLessons[1],t=listeningAudioCopy[locale],l=listeningCopy[locale];
 render(<LocaleProvider><ListeningPractice /></LocaleProvider>);
 await user.click(await screen.findByRole("button",{name:`${l.start}: ${lesson.title}`}));
 await user.click(screen.getByRole("button", { name: /^(Vào bài nghe|Continue to listening|Continuar a la escucha)$/ }));
 expect(media.play).not.toHaveBeenCalled();await user.click(screen.getByText(l.transcript));
 const transcript=screen.getByRole("group",{name:t.transcriptSegments}); const buttons=within(transcript).getAllByRole("button");
 await user.click(buttons[2]);expect(media.audio().currentTime).toBe(lesson.audio.transcript[2].start);expect(buttons[2]).toHaveAttribute("aria-current","true");
 media.audio().currentTime=lesson.audio.transcript[3].start+.01;fireEvent.timeUpdate(media.audio());
 expect(buttons[3]).toHaveAttribute("aria-current","true");expect(buttons[2]).not.toHaveAttribute("aria-current");
 await user.click(buttons[2]);expect(media.audio().currentTime).toBe(lesson.audio.transcript[2].start);
 expect(screen.getByRole("region",{name:l.player})).toHaveAttribute("data-source-end",String(lesson.audio.duration));
 await user.click(screen.getByRole("button",{name:l.stop}));expect(buttons.every(b=>!b.hasAttribute("aria-current"))).toBe(true);
 await user.click(buttons[1]);fireEvent.error(media.audio());expect(buttons[1]).not.toHaveAttribute("aria-current");expect(buttons[1]).toBeEnabled();
 expect(fetch).not.toHaveBeenCalled();
});
it("tracks whole-recording and gap replay through the same transcript", async () => {
 const user=userEvent.setup(),lesson=listeningLessons[0];render(<LocaleProvider><ListeningPractice /></LocaleProvider>);
 await user.click(screen.getByRole("button",{name:`Bắt đầu nghe: ${lesson.title}`}));
 await user.click(screen.getByRole("button", { name: /^(Vào bài nghe|Continue to listening|Continuar a la escucha)$/ }));await user.click(screen.getByText("Xem transcript tiếng Anh"));
 const rows=within(screen.getByRole("group",{name:"Transcript theo thời gian"})).getAllByRole("button");
 await user.click(screen.getByRole("button",{name:"Phát bài nghe"}));expect(rows[0]).toHaveAttribute("aria-current","true");
 await user.click(screen.getByRole("button",{name:"Điền từ còn thiếu · 5"}));await user.click(screen.getByRole("button",{name:/^Câu 10(,|$)/}));
 await user.click(screen.getByRole("button",{name:"Nghe lại đoạn này 10"}));expect(rows.at(-1)).toHaveAttribute("aria-current","true");
 expect(screen.getByRole("region",{name:"Nghe nội dung bài"})).toHaveAttribute("data-source-start",String(lesson.audio.cues[4].start));
});
