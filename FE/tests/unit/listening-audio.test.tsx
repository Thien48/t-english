import { act, fireEvent, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useListeningAudio } from "@/features/listening/use-listening-audio";
import { listeningLessons, audioCue } from "@/features/listening/catalog";
import { dictationSentences } from "@/features/listening/dictation";
import { mockListeningMedia } from "../fixtures/listening-media";
let media: ReturnType<typeof mockListeningMedia>;
beforeEach(() => { media = mockListeningMedia(); });
afterEach(() => { vi.useRealTimers(); });
function Harness() {
 const ref = useRef<HTMLAudioElement>(null), player = useListeningAudio(ref);
 return <><audio ref={ref} /><button onClick={() => player.play(2,4,1)}>First</button><button onClick={() => player.play(6,8,.75)}>Second</button><button onClick={player.stop}>Stop</button><button onClick={() => player.scrub(3)}>Seek</button><output>{player.state}:{player.error}:{player.currentTime}</output></>;
}
it("stops at clip end, rejects duplicates, switches one element and cleans up on exit", () => {
 const view = render(<Harness />); expect(media.play).not.toHaveBeenCalled();
 fireEvent.click(screen.getByText("First")); fireEvent.click(screen.getByText("First")); expect(media.play).toHaveBeenCalledTimes(1);
 fireEvent.click(screen.getByText("Second")); expect(media.audio().currentTime).toBe(6); expect(media.audio().playbackRate).toBe(.75);
 media.audio().currentTime=8.2; fireEvent.timeUpdate(media.audio()); expect(media.audio().currentTime).toBe(8); expect(screen.getByRole("status")).toHaveTextContent("ended:");
 const pauses = media.pause.mock.calls.length; view.unmount(); expect(media.pause.mock.calls.length).toBeGreaterThan(pauses);
});
it("ignores stale rejected promises, handles current failure and recovers on retry", async () => {
 let reject!: (reason: Error) => void; media.play.mockImplementationOnce(() => new Promise((_,r) => { reject=r; }));
 render(<Harness />); fireEvent.click(screen.getByText("First")); fireEvent.click(screen.getByText("Second"));
 await act(async () => { reject(new Error("stale")); }); expect(screen.getByRole("status")).toHaveTextContent("playing:");
 fireEvent.error(media.audio()); expect(screen.getByRole("status")).toHaveTextContent("idle:failed");
 fireEvent.click(screen.getByText("First")); expect(screen.getByRole("status")).toHaveTextContent("playing::2");
});
it("bounds startup and cancels clip end on manual scrubbing", () => {
 vi.useFakeTimers(); media.play.mockImplementation(() => new Promise(() => {})); render(<Harness />);
 fireEvent.click(screen.getByText("First")); act(() => vi.advanceTimersByTime(12000)); expect(screen.getByRole("status")).toHaveTextContent("idle:failed");
 Object.defineProperty(media.audio(),"duration",{value:25}); fireEvent.loadedMetadata(media.audio());
 fireEvent.click(screen.getByText("Second")); fireEvent.click(screen.getByText("Seek")); expect(media.audio().currentTime).toBe(3);
 media.audio().currentTime=9; fireEvent.timeUpdate(media.audio()); expect(screen.getByRole("status")).toHaveTextContent("idle::9");
});
it("aligns all exercises to bounded cues in their source recording", () => {
 for (const lesson of listeningLessons) {
  for (const cue of lesson.audio.cues) { expect(lesson.script).toContain(cue.text); expect(cue.start).toBeGreaterThanOrEqual(0); expect(cue.end).toBeGreaterThan(cue.start); expect(cue.end).toBeLessThanOrEqual(lesson.audio.duration); }
  for (const text of dictationSentences[lesson.id]) expect(audioCue(lesson,text).text).toBe(text);
 }
});
