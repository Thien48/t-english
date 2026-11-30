import { test, expect } from "./fixtures";
import { showSection } from "./listening-sections";
import AxeBuilder from "@axe-core/playwright";
import { additionalListeningLessons } from "@/features/listening/additional-lessons";
import { listeningLessons } from "@/features/listening/catalog";
import { gapFillExercises } from "@/features/listening/gap-fill";
import { listeningCopy } from "@/i18n/listening";
import { listeningPreviewCopy } from "@/i18n/listening-preview";
import { listeningAudioCopy } from "@/i18n/listening-audio";
import { gapFillCopy } from "@/i18n/gap-fill";
import { goToStep, stepNavigator } from "./lesson-steps";
for(const lesson of additionalListeningLessons) for(const locale of ['vi','en','es'] as const) test(`${lesson.id} real content journey in ${locale}`,async({page,context},testInfo)=>{
 const l=listeningCopy[locale],v=listeningPreviewCopy[locale],a=listeningAudioCopy[locale],g=gapFillCopy[locale];const guest=locale!=='vi';const privateRequests:string[]=[];
 if(!guest)await context.addCookies([{name:'e2e_admin',value:'2',url:'http://127.0.0.1:3100'}]);
 page.on('request',r=>{if(guest&&new URL(r.url()).pathname.startsWith('/api/v1/me/'))privateRequests.push(new URL(r.url()).pathname);});
 await page.addInitScript(locale=>{localStorage.setItem('tenglish-locale',locale);localStorage.setItem('theme',locale==='vi'?'light':'dark');},locale);
 await page.goto(guest?'/guest/listening':'/home/listening');await expect(page.getByRole('button',{name:new RegExp(`^${l.start}:`)})).toHaveCount(listeningLessons.length);
 await page.getByRole('radio',{name:lesson.level,exact:true}).check();await expect(page.getByRole('button',{name:new RegExp(`^${l.start}:`)})).toHaveCount(listeningLessons.filter(x=>x.level===lesson.level).length);
 await page.getByRole('button',{name:`${l.start}: ${lesson.title}`,exact:true}).click();const preview=page.locator('section[aria-labelledby="listening-preview-title"]'),previewAudio=preview.locator('audio');
 await expect(page.getByRole('heading',{name:v.title,exact:true})).toBeFocused();await expect(preview.getByRole('article')).toHaveCount(6);
 for(const word of lesson.vocabulary){await expect(preview.getByText(word.meaning[locale],{exact:true})).toBeVisible();await expect(preview.getByText(word.ipa,{exact:true})).toBeVisible();}
 const bytes=await page.evaluate(async url=>{const r=await fetch(url,{headers:{Range:'bytes=0-63'}});return {status:r.status,size:(await r.arrayBuffer()).byteLength,range:r.headers.get('content-range')};},lesson.audio.src);
 expect(bytes.status).toBe(206);expect(bytes.size).toBe(64);expect(bytes.range).toMatch(/^bytes 0-63\//);
 const word=lesson.vocabulary[3];await preview.getByRole('button',{name:`${v.listen}: ${word.word}`,exact:true}).click();
 await expect.poll(()=>previewAudio.evaluate((x:HTMLAudioElement)=>x.currentTime)).toBeGreaterThan(word.start+.05);
 await previewAudio.evaluate((x:HTMLAudioElement,end)=>{x.currentTime=end-.15;},word.end);await expect.poll(()=>previewAudio.evaluate((x:HTMLAudioElement)=>x.paused)).toBe(true);
 expect((await new AxeBuilder({page}).include('section[aria-labelledby="listening-preview-title"]').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()).violations).toEqual([]);
 await preview.screenshot({path:testInfo.outputPath('new-lesson-vocabulary.png')});await preview.getByRole('button',{name:v.next,exact:true}).click();
 const audio=page.locator('audio');await expect.poll(()=>audio.evaluate((x:HTMLAudioElement)=>x.duration)).toBeCloseTo(lesson.audio.duration,2);expect(await audio.evaluate((x:HTMLAudioElement)=>x.paused)).toBe(true);
 // One question per step (UI-010): five numbered steps per exercise, one visible at a time.
 await showSection(page,'gap');await expect(page.getByRole('textbox')).toHaveCount(1);await expect(stepNavigator(page).getByRole('button')).toHaveCount(5);
 await showSection(page,'quiz');await expect(page.getByRole('radio')).toHaveCount(3);await expect(stepNavigator(page).getByRole('button')).toHaveCount(5);
 for(const [i,q] of lesson.questions.entries()) { await goToStep(page,i+1); await page.getByRole('group',{name:`${i+1}. ${q.prompt}`,exact:true}).getByRole('radio',{name:q.options[q.correctIndex],exact:true}).check(); }
 await page.getByRole('button',{name:l.check,exact:true}).click();await expect(page.getByRole('heading',{name:`${l.result}: 5/5`,exact:true})).toBeFocused();
 await showSection(page,'gap');const gap=page.getByRole('region',{name:`${g.inlineTitle} · 5`,exact:true});
 for(const [i,item] of gapFillExercises[lesson.id].entries()){
  await goToStep(gap,i+6);await gap.getByRole('textbox').fill(item.answer.toUpperCase());await gap.getByRole('button',{name:`${g.jump} ${i+6}`,exact:true}).click();
  const cue=lesson.audio.cues.find(c=>c.text===item.clip)!;await expect(page.locator('[data-source-start]')).toHaveAttribute('data-source-start',String(cue.start));
  await expect(page.locator('[data-audio-range]')).toHaveCount(0);
 }
 const last=lesson.audio.cues[4];await audio.evaluate((x:HTMLAudioElement,end)=>{x.currentTime=end-.15;},last.end);await expect.poll(()=>audio.evaluate((x:HTMLAudioElement)=>x.paused)).toBe(true);
 await gap.getByRole('button',{name:g.checkAll,exact:true}).click();await expect(gap.getByRole('heading',{name:`${g.complete}: 5/5`,exact:true})).toBeFocused();
 await showSection(page,'listen');await page.getByText(l.transcript,{exact:true}).click();const transcript=page.getByRole('group',{name:a.transcriptSegments,exact:true});await expect(transcript.getByRole('button')).toHaveCount(lesson.audio.transcript.length);
 await transcript.getByRole('button').nth(1).click();await expect(transcript.getByRole('button').nth(1)).toHaveAttribute('aria-current','true');
 expect((await new AxeBuilder({page}).include('section[aria-labelledby="listening-lesson-title"]').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()).violations).toEqual([]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await transcript.screenshot({path:testInfo.outputPath('new-lesson-transcript.png')});
 await page.getByRole('button',{name:l.back,exact:true}).click();await expect(page.locator('audio')).toHaveCount(0);expect(privateRequests).toEqual([]);
});
