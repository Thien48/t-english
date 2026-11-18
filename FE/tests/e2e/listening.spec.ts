import { selectOption } from "./select-option";
import { test, expect } from "./fixtures";
import { showSection } from "./listening-sections";
import AxeBuilder from "@axe-core/playwright";
import { listeningCopy } from "@/i18n/listening";
import { listeningAudioCopy } from "@/i18n/listening-audio";
import { listeningLessons } from "@/features/listening/catalog";
import { goToStep, stepNavigator } from "./lesson-steps";
import { lessonStepsCopy } from "@/i18n/lesson-steps";

test("listening remains protected", async ({ page }) => {
 await page.goto("/home/listening"); await expect(page).toHaveURL(/\/login$/);
});
for (const locale of ["vi", "en", "es"] as const) test(`real recording and volatile choices in ${locale}`, async ({ page, context, progress, completions }, testInfo) => {
 const t=listeningCopy[locale], a=listeningAudioCopy[locale], lesson=listeningLessons[locale==="vi"?0:1];
 await context.addCookies([{name:"e2e_admin",value:"2",url:"http://127.0.0.1:3100"}]);
 await page.addInitScript(locale=>{localStorage.setItem("tenglish-locale",locale);localStorage.setItem("theme",locale==="vi"?"light":"dark");},locale);
 await page.goto("/home/listening"); await page.getByRole("radio",{name:lesson.level,exact:true}).check();
 await page.getByRole("button",{name:`${t.start}: ${lesson.title}`,exact:true}).click();
 await page.getByRole("button",{name:/^(Vào bài nghe|Continue to listening|Continuar a la escucha)$/}).click();
 const audio=page.locator("audio"); await expect(page.getByRole("heading",{level:1})).toBeFocused();
 await expect.poll(()=>audio.evaluate((a:HTMLAudioElement)=>a.duration)).toBeCloseTo(lesson.audio.duration,1);
 expect(await audio.evaluate((a:HTMLAudioElement)=>a.paused)).toBe(true);
 await selectOption(page.getByRole("combobox",{name:t.speed,exact:true}), "0.75"); await page.getByRole("button",{name:t.play,exact:true}).click();
 await expect.poll(()=>audio.evaluate((a:HTMLAudioElement)=>a.currentTime)).toBeGreaterThan(.1);
 expect(await audio.evaluate((a:HTMLAudioElement)=>a.playbackRate)).toBe(.75);
 await page.getByRole("button",{name:t.stop,exact:true}).click(); expect(await audio.evaluate((a:HTMLAudioElement)=>a.paused)).toBe(true);
 const slider=page.getByRole("slider",{name:a.timeline}); await slider.focus(); await slider.press("ArrowRight");
 expect(await audio.evaluate((a:HTMLAudioElement)=>a.currentTime)).toBeGreaterThan(.1);
 await page.getByText(t.transcript,{exact:true}).click(); await expect(page.getByText(lesson.audio.transcript[0].text,{exact:true})).toBeVisible();
 await page.getByText(locale==="en"?t.summary:t.translation,{exact:true}).click(); await expect(page.getByText(lesson.support[locale],{exact:true})).toBeVisible();
 // One question per step (UI-010).
 await showSection(page,"gap"); await expect(page.getByRole("textbox")).toHaveCount(1); await showSection(page,"quiz"); await expect(page.getByRole("radio")).toHaveCount(3); await expect(stepNavigator(page).getByRole("button")).toHaveCount(5);
 for(const [i,q] of lesson.questions.entries()) { await goToStep(page,i+1); await page.getByRole("group",{name:`${i+1}. ${q.prompt}`,exact:true}).getByRole("radio",{name:q.options[q.correctIndex],exact:true}).check(); }
 await page.getByRole("button",{name:t.check,exact:true}).click(); await expect(page.getByRole("heading",{name:`${t.result}: 5/5`,exact:true})).toBeFocused();
 expect((await new AxeBuilder({page}).include('section[aria-labelledby="listening-lesson-title"]').withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze()).violations).toEqual([]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:testInfo.outputPath("human-listening.png"),fullPage:true});
 await page.getByRole("button",{name:t.retry,exact:true}).click(); await expect(page.getByRole("button",{name:t.check,exact:true})).toHaveCount(0); await expect(page.getByRole("button",{name:lessonStepsCopy[locale].next,exact:true})).toBeVisible();
 await page.getByRole("button",{name:t.play,exact:true}).click(); await page.getByRole("button",{name:t.back,exact:true}).click();
 await expect(page.locator("audio")).toHaveCount(0); await page.reload(); await expect(page.getByRole("heading",{name:t.title,exact:true})).toBeVisible();
 expect(progress.requests.filter(r=>r.method!=="GET")).toEqual([]);expect(completions.requests.filter(r=>r.method!=="GET")).toEqual([]);
});
test("failed audio leaves transcript and questions usable in guest mode",async({page})=>{
 await page.route("**/audio/listening/*.wav",route=>route.abort()); await page.goto("/guest/listening");
 await page.getByRole("button",{name:`Bắt đầu nghe: ${listeningLessons[0].title}`,exact:true}).click();
 await page.getByRole("button",{name:/^(Vào bài nghe|Continue to listening|Continuar a la escucha)$/}).click();
 await page.getByRole("button",{name:"Phát bài nghe",exact:true}).click();
 await expect(page.locator('section[aria-labelledby="listening-lesson-title"]').getByRole("alert").first()).toContainText("Không phát được");
 await page.getByText("Xem transcript tiếng Anh",{exact:true}).click();await expect(page.getByText(listeningLessons[0].audio.transcript[0].text,{exact:true})).toBeVisible();
 await showSection(page,"quiz"); await page.getByRole("radio",{name:"Grapes",exact:true}).check();
});
