import { openMoreModes } from "./listening-sections";
import { test, expect } from "./fixtures";
import AxeBuilder from "@axe-core/playwright";
import { gapFillCopy } from "@/i18n/gap-fill";
import { listeningCopy } from "@/i18n/listening";
import { listeningLessons } from "@/features/listening/catalog";
import { gapFillExercises } from "@/features/listening/gap-fill";
import { goToStep } from "./lesson-steps";
for(const locale of ["vi","en","es"] as const) test(`guest real-file timed gap playback in ${locale}`,async({page},testInfo)=>{
 const t=gapFillCopy[locale],l=listeningCopy[locale],lesson=listeningLessons[locale==="vi"?0:1],items=gapFillExercises[lesson.id];
 const privateRequests:string[]=[];page.on("request",r=>{if(new URL(r.url()).pathname.startsWith("/api/v1/me/"))privateRequests.push(new URL(r.url()).pathname);});
 await page.addInitScript(locale=>{localStorage.setItem("tenglish-locale",locale);localStorage.setItem("theme",locale==="vi"?"light":"dark");},locale);
 await page.goto("/guest/listening");await openMoreModes(page, lesson.title);await page.getByRole("button",{name:`${t.open}: ${lesson.title}`,exact:true}).click();
 await page.getByRole("button",{name:/^(Vào bài nghe|Continue to listening|Continuar a la escucha)$/}).click();
 const gap=page.getByRole("region",{name:`${t.inlineTitle} · 5`,exact:true}),audio=page.locator("audio");await expect(page.getByRole("dialog")).toHaveCount(0);
 await expect.poll(()=>audio.evaluate((a:HTMLAudioElement)=>a.readyState)).toBeGreaterThan(0);
 await goToStep(gap,8);await gap.getByRole("button",{name:`${t.jump} 8`,exact:true}).click();
 await expect.poll(()=>audio.evaluate((a:HTMLAudioElement)=>a.currentTime)).toBeGreaterThanOrEqual(lesson.audio.cues[2].start);
 await expect(gap.getByRole("button",{name:`${t.jump} 8`,exact:true})).toBeDisabled();
 await audio.evaluate((a:HTMLAudioElement)=>{a.currentTime=Number(document.querySelector('[data-source-end]')?.getAttribute('data-source-end'))-.2;});
 await expect.poll(()=>audio.evaluate((a:HTMLAudioElement)=>a.paused)).toBe(true);
 expect(await audio.evaluate((a:HTMLAudioElement)=>a.currentTime)).toBeCloseTo(lesson.audio.cues[2].end,1);
 await goToStep(gap,10);await gap.getByRole("button",{name:`${t.jump} 10`,exact:true}).click();
 const cue=lesson.audio.cues[4];await expect.poll(()=>audio.evaluate((a:HTMLAudioElement)=>a.currentTime)).toBeGreaterThanOrEqual(cue.start);
 // Let the actual recording play its last half second and reach the clip boundary.
 await audio.evaluate((a:HTMLAudioElement)=>{a.currentTime=a.duration-.5;});
 await expect.poll(()=>audio.evaluate((a:HTMLAudioElement)=>a.paused)).toBe(true);
 expect(await audio.evaluate((a:HTMLAudioElement)=>a.currentTime)).toBeCloseTo(cue.end,1);
 // One gap per step (UI-010).
 for(const [i,item] of items.entries()){await goToStep(gap,i+6);await gap.getByRole("textbox").fill(i===1?"wrong":item.answer.toUpperCase());}
 await gap.getByRole("button",{name:t.checkAll,exact:true}).click();await expect(gap.getByRole("heading",{name:`${t.complete}: 4/5`,exact:true})).toBeFocused();
 expect((await new AxeBuilder({page}).include('section[aria-labelledby="listening-lesson-title"]').withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze()).violations).toEqual([]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:testInfo.outputPath("timed-gaps.png"),fullPage:true});
 await gap.getByRole("button",{name:l.retry,exact:true}).click();await expect(gap.getByRole("textbox").first()).toHaveValue("");
 await gap.getByRole("button",{name:`${t.jump} 6`,exact:true}).click();await page.getByRole("button",{name:l.back,exact:true}).click();await expect(page.locator("audio")).toHaveCount(0);
 expect(privateRequests).toEqual([]);expect(await page.evaluate(()=>Object.keys(localStorage).filter(k=>!['tenglish-locale','theme','tenglish-text-size'].includes(k)))).toEqual([]);
});
