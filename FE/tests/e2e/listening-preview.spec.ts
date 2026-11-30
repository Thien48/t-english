import { test, expect } from "./fixtures";
import { showSection } from "./listening-sections";
import AxeBuilder from "@axe-core/playwright";
import { listeningLessons } from "@/features/listening/catalog";
import { listeningCopy } from "@/i18n/listening";
import { listeningPreviewCopy } from "@/i18n/listening-preview";
import { stepNavigator } from "./lesson-steps";
for(const locale of ['vi','en','es'] as const)test(`human vocabulary preview before listening in ${locale}`,async({page,context},testInfo)=>{
 const lesson=listeningLessons[locale==='vi'?0:1],t=listeningPreviewCopy[locale],l=listeningCopy[locale];
 if(locale==='vi')await context.addCookies([{name:'e2e_admin',value:'2',url:'http://127.0.0.1:3100'}]);
 const privateRequests:string[]=[];page.on('request',r=>{if(new URL(r.url()).pathname.startsWith('/api/v1/me/')&&locale!=='vi')privateRequests.push(new URL(r.url()).pathname);});
 await page.addInitScript(locale=>{localStorage.setItem('tenglish-locale',locale);localStorage.setItem('theme',locale==='vi'?'light':'dark');class Utterance{lang="";rate=1;constructor(public text:string){}}Object.defineProperty(window,'SpeechSynthesisUtterance',{configurable:true,value:Utterance});Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{cancel(){},speak(){}}});},locale);
 await page.goto(locale==='vi'?'/home/listening':'/guest/listening');await page.getByRole('radio',{name:lesson.level,exact:true}).check();
 await page.getByRole('button',{name:`${l.start}: ${lesson.title}`,exact:true}).click();await expect(page.getByRole('heading',{name:t.title,exact:true})).toBeFocused();
 const section=page.locator('section[aria-labelledby="listening-preview-title"]'),audio=section.locator('audio');expect(await audio.evaluate((a:HTMLAudioElement)=>a.paused)).toBe(true);await expect(page.getByRole('radio')).toHaveCount(0);
 for(const word of lesson.vocabulary){await expect(section.getByText(word.ipa,{exact:true})).toBeVisible();await expect(section.getByText(word.meaning[locale],{exact:true})).toBeVisible();}
 const spoken=lesson.vocabulary[0],speakButton=section.getByRole('button',{name:`${t.hearWord}: ${spoken.word}`,exact:true});await expect(speakButton.locator('svg')).toBeVisible();expect(await speakButton.locator('svg').evaluate(svg=>getComputedStyle(svg).stroke)).not.toBe('none');await speakButton.click();await expect(section.getByRole('button',{name:`${t.playingWord}: ${spoken.word}`,exact:true})).toBeDisabled();
 const word=lesson.vocabulary[3],button=section.getByRole('button',{name:`${t.listen}: ${word.word}`,exact:true});await button.focus();await button.press('Enter');
 await expect(button).toBeDisabled();await expect.poll(()=>audio.evaluate((a:HTMLAudioElement)=>a.currentTime)).toBeGreaterThanOrEqual(word.start);
 await expect.poll(()=>audio.evaluate((a:HTMLAudioElement)=>a.paused)).toBe(true);expect(await audio.evaluate((a:HTMLAudioElement)=>a.currentTime)).toBeCloseTo(word.end,1);
 const nextWord=lesson.vocabulary[4];await section.getByRole('button',{name:`${t.listen}: ${nextWord.word}`,exact:true}).click();await expect.poll(()=>audio.evaluate((a:HTMLAudioElement)=>a.currentTime)).toBeGreaterThanOrEqual(nextWord.start);
 await expect(section.getByRole('button',{name:l.stop,exact:true})).toHaveCount(0);await expect.poll(()=>audio.evaluate((a:HTMLAudioElement)=>a.paused)).toBe(true);
 expect((await new AxeBuilder({page}).include('section[aria-labelledby="listening-preview-title"]').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()).violations).toEqual([]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await section.screenshot({path:testInfo.outputPath('vocabulary-preview.png')});
 await section.getByRole('button',{name:t.back,exact:true}).click();await expect(page.getByRole('radio',{name:lesson.level,exact:true})).toBeChecked();
 await page.getByRole('button',{name:`${l.start}: ${lesson.title}`,exact:true}).click();await page.getByRole('button',{name:t.next,exact:true}).click();
 await expect(page.getByRole('heading',{level:1})).toHaveText(lesson.title);await expect(page.getByRole('heading',{level:1})).toBeFocused();
 expect(await page.locator('audio').evaluate((a:HTMLAudioElement)=>a.paused)).toBe(true);expect(privateRequests).toEqual([]);
});
test('missing preview audio does not block entering exercises',async({page})=>{
 await page.route('**/audio/listening/*.wav',route=>route.abort());await page.goto('/guest/listening');await page.getByRole('button',{name:`Bắt đầu nghe: ${listeningLessons[0].title}`,exact:true}).click();
 await page.getByRole('button',{name:'Nghe trong bài: hungry',exact:true}).click();await expect(page.locator('section[aria-labelledby="listening-preview-title"]').getByRole('alert')).toBeVisible();
 await page.getByRole('button',{name:'Vào bài nghe',exact:true}).click();await showSection(page,'quiz');await expect(page.getByRole('radio')).toHaveCount(3);await expect(stepNavigator(page).getByRole('button')).toHaveCount(5);
});
