import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { ListeningPractice } from "@/features/listening/components/listening-practice";
import { listeningLessons } from "@/features/listening/catalog";
import { listeningPreviewCopy } from "@/i18n/listening-preview";
import { listeningCopy } from "@/i18n/listening";
import { mockListeningMedia } from "../fixtures/listening-media";
let media: ReturnType<typeof mockListeningMedia>;
beforeEach(()=>{media=mockListeningMedia();vi.stubGlobal("speechSynthesis",{cancel:vi.fn(),speak:vi.fn()});vi.stubGlobal("SpeechSynthesisUtterance",class {lang="";rate=1;constructor(public text:string){}});});
it("requires every lesson to have unique contextual vocabulary, IPA, locale meanings and bounded recording cues",()=>{
 for(const lesson of listeningLessons) {
  expect(lesson.vocabulary.length).toBeGreaterThanOrEqual(4);expect(new Set(lesson.vocabulary.map(w=>w.word.toLowerCase())).size).toBe(lesson.vocabulary.length);
  for(const w of lesson.vocabulary) {
   expect(lesson.script).toContain(w.clip);expect(w.clip.toLowerCase()).toContain(w.word.toLowerCase());expect(w.ipa).toMatch(/^\/[^/]+\/$/);
   for(const locale of ['vi','en','es'] as const)expect(w.meaning[locale].trim().length).toBeGreaterThan(5);
   expect(w.start).toBeGreaterThanOrEqual(0);expect(w.end).toBeGreaterThan(w.start);expect(w.end).toBeLessThanOrEqual(lesson.audio.duration);
   expect(new URL(w.reference).protocol).toBe('https:');
  }
 }
});
it.each(['vi','en','es'] as const)("previews meaning/IPA and human clips before the lesson in %s",async locale=>{
 localStorage.setItem('tenglish-locale',locale);const user=userEvent.setup(),t=listeningPreviewCopy[locale],l=listeningCopy[locale],lesson=listeningLessons[0];
 render(<LocaleProvider><ListeningPractice /></LocaleProvider>);await user.click(await screen.findByRole('button',{name:`${l.start}: ${lesson.title}`}));
 expect(screen.getByRole('heading',{name:t.title})).toHaveFocus();expect(screen.queryByRole('radio')).not.toBeInTheDocument();expect(media.play).not.toHaveBeenCalled();
 for(const w of lesson.vocabulary){expect(screen.getByText(w.ipa)).toBeVisible();expect(screen.getByText(w.meaning[locale])).toBeVisible();}
 const word=lesson.vocabulary[3];const article=screen.getByRole('heading',{name:word.word}).closest('article')!;
 await user.click(within(article).getByRole('button',{name:`${t.hearWord}: ${word.word}`}));expect(speechSynthesis.speak).toHaveBeenCalledTimes(1);expect(within(article).getByRole('button',{name:`${t.playingWord}: ${word.word}`})).toBeDisabled();
 await user.click(within(article).getByRole('button',{name:`${t.listen}: ${word.word}`}));expect(media.audio().currentTime).toBe(word.start);expect(media.audio().src).toContain('fox-grapes.wav');
 expect(within(article).getByRole('button',{name:`${t.listen}: ${word.word}`})).toBeDisabled();
 expect(within(article).queryByRole('button',{name:l.stop})).not.toBeInTheDocument();
 fireEvent.error(media.audio());expect(screen.getByRole('alert')).toBeVisible();
 const pauses=media.pause.mock.calls.length;await user.click(screen.getByRole('button',{name:t.next}));expect(media.pause.mock.calls.length).toBeGreaterThan(pauses);
 expect(screen.getByRole('heading',{level:1})).toHaveTextContent(lesson.title);expect(screen.getByRole('heading',{level:1})).toHaveFocus();expect(fetch).not.toHaveBeenCalled();
});
it("returns from preview without losing level filter or writing progress",async()=>{
 const user=userEvent.setup();render(<LocaleProvider><ListeningPractice /></LocaleProvider>);await user.click(screen.getByRole('radio',{name:'B1'}));await user.click(screen.getAllByRole('button',{name:/Bắt đầu nghe:/})[0]);
 await user.click(screen.getByRole('button',{name:'Về danh sách bài nghe'}));expect(screen.getByRole('radio',{name:'B1'})).toBeChecked();expect(screen.getAllByRole('button',{name:/Bắt đầu nghe:/})).toHaveLength(listeningLessons.filter(item=>item.level==='B1').length);expect(screen.getByRole('heading',{level:1})).toHaveFocus();expect(localStorage.length).toBe(0);
});
