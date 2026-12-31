import { expect, test, type Page } from "@playwright/test";
import anthropic from "../../src/features/ai-engineering/anthropic-coverage.json";
import quizBank from "../../src/features/ai-engineering/deep-quiz-bank.json";
import AxeBuilder from "@axe-core/playwright";

async function openPart(page: Page, name: string) {
  const menu = page.getByRole("navigation", {name:"Trong bài học"});
  await menu.getByRole("link",{name,exact:true}).click();
  await expect(menu.getByRole("link",{name,exact:true})).toHaveAttribute("aria-current","location");
}

test("AI handbook is paginated, bookmarkable and readable", async ({ page }, testInfo) => {
  await page.goto("/ai-engineering");
  await expect(page.getByRole("heading", { name: "Cẩm nang AI Engineering" })).toBeVisible();
  await page.getByRole("link", { name: /G1 Prompting/ }).click();
  await expect(page.getByRole("heading", { name: "Prompting", exact: true })).toBeVisible();
  await openPart(page,"Lý thuyết & vận hành");
  await expect(page.getByRole("heading", { name: "Lý thuyết & vận hành" })).toBeVisible();
  await openPart(page,"Lý thuyết & vận hành");
  await expect(page.getByRole("heading", { name: "Lý thuyết & vận hành" })).toBeVisible();
  await page.getByText("Đọc thêm: Luồng kỹ thuật từng bước",{exact:true}).click();
  await page.getByText("Sơ đồ toàn module",{exact:true}).click();
  await expect(page.getByRole("region", { name: "Sơ đồ toàn module" }).getByRole("img").first()).toBeVisible();
  await page.getByRole("region", { name: "Sơ đồ toàn module" }).getByRole("img").first().scrollIntoViewIfNeeded();
  await expect.poll(() => page.getByRole("region", { name: "Sơ đồ toàn module" }).getByRole("img").first().evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  if (page.viewportSize()!.width <= 700) await expect(page.getByLabel("Luồng đọc trên điện thoại")).toBeVisible();
  await openPart(page,"Ví dụ thực tế");
  await expect(page.getByRole("heading", { name: /Ví dụ thực tế/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Đầu vào" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Kết quả mong đợi" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sao chép ví dụ" })).toBeVisible();
  await openPart(page,"Tự kiểm tra");
  await expect(page.getByRole("heading", { name: "Tự kiểm tra & lỗi thường gặp" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: testInfo.outputPath("guide-topic.png"), fullPage: true });
  await page.getByRole("link", { name: "Bài tiếp theo" }).click();
  await expect(page).toHaveURL(/module=G1&topic=2(?:#lesson-top)?$/);
  await expect(page.getByRole("navigation", { name: "Chọn chủ đề" }).locator('a[aria-current="page"]')).toHaveText("2");
  await page.reload();
  await expect(page.getByText("Chủ đề 2/4", { exact: true })).toBeVisible();
  await openPart(page,"Nguồn & checkpoint");
  await page.getByText("Nguồn tham khảo (8)", { exact: true }).click();
  await expect(page.getByRole("link", { name: /OpenAI · Prompt engineering/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("link", { name: "Bài trước" }).click();
  await expect(page).toHaveURL(/module=G1&topic=1(?:#lesson-top)?$/);
  await page.getByRole("link", { name: "Mục lục" }).click();
  await expect(page.getByRole("heading", { name: "Cẩm nang AI Engineering" })).toBeVisible();
});

test("signed-in guide uses the independent AI shell", async ({ page, context }) => {
  await context.addCookies([{ name: "e2e_admin", value: "2", url: "http://127.0.0.1:3100" }]);
  await page.goto("/home/ai-engineering?module=G9&topic=6#ai-theory");
  await expect(page).toHaveURL(/\/ai-engineering\?module=G9&topic=6#ai-theory$/);
  await expect(page.locator("[data-ai-engineering-shell]")).toBeVisible();
  await expect(page.locator(".learning-sidebar")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "RAG", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Bài tiếp theo" }).click();
  await expect(page).toHaveURL(/module=10&topic=1(?:#lesson-top)?$/);
  await expect(page.getByRole("heading", { name: "Applications & production mindset" })).toBeVisible();
  await page.locator("html").evaluate(el => el.classList.add("dark"));
  await openPart(page,"Lý thuyết & vận hành");
  await page.getByText("Đọc thêm: Luồng kỹ thuật từng bước",{exact:true}).click();
  await page.getByText("Sơ đồ toàn module",{exact:true}).click();
  await expect(page.getByRole("region", { name: "Sơ đồ toàn module" }).getByRole("img")).toBeVisible();
  await page.screenshot({ path: "test-results/guide-dark-deep-"+page.viewportSize()?.width+".png", fullPage: true });
});

test("all eleven Archify modules render and the worked example can be copied", async ({ page, context }, info) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  for (const id of ["00", "G1", "G2", "G3", "G4", "G5", "G6", "G7", "G8", "G9", "10"]) {
    await page.goto(`/ai-engineering?module=${id}&topic=1#ai-steps`);
    await page.getByText("Đọc thêm: Luồng kỹ thuật từng bước",{exact:true}).click();
    await page.getByText("Sơ đồ toàn module",{exact:true}).click();
    const figure = page.getByRole("region", { name: "Sơ đồ toàn module" });
    await expect(figure.getByRole("img")).toBeVisible();
    await figure.getByRole("img").scrollIntoViewIfNeeded();
    await expect.poll(() => figure.getByRole("img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (["G5", "G9"].includes(id)) await figure.screenshot({ path: info.outputPath(`archify-${id}.png`) });
  }
  await page.goto("/ai-engineering?module=G1&topic=1#ai-example");
  await page.getByRole("button", { name: "Sao chép ví dụ" }).click();
  await expect(page.getByRole("button", { name: "Đã sao chép" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("She go to school every day.");
});

test("diagram preview opens a readable in-app viewer without a new tab", async ({ page, context }, info) => {
  await page.goto("/ai-engineering?module=00&topic=1#ai-steps");
  const originalUrl = page.url();
  await page.getByText("Đọc thêm: Luồng kỹ thuật từng bước",{exact:true}).click();
  await page.getByText("Sơ đồ toàn module",{exact:true}).click();
  const preview = page.getByRole("button", { name: /Mở sơ đồ LLM:/ });
  await preview.getByText("Mở sơ đồ Archify",{exact:true}).click();
  const viewer = page.getByRole("dialog", { name: "LLM: từ câu đến token" });
  await expect(viewer).toBeVisible();
  expect(context.pages()).toHaveLength(1);
  expect(page.url()).toBe(originalUrl);
  const viewport = viewer.getByRole("region", { name: "Sơ đồ phóng to có thể cuộn" });
  const img = viewport.getByRole("img");
  await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  await expect(viewer.getByLabel("Mức phóng to")).toHaveText("100%");
  const width = await img.evaluate(el => el.getBoundingClientRect().width);
  expect(width).toBeGreaterThan(1000);
  if (page.viewportSize()!.width <= 700) {
    expect(await viewport.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
    await viewport.evaluate(el => { el.scrollLeft = 300; });
    expect(await viewport.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  }
  await viewer.getByRole("button", { name: "Phóng to", exact: true }).click();
  await expect(viewer.getByLabel("Mức phóng to")).toHaveText("125%");
  expect(await img.evaluate(el => el.getBoundingClientRect().width)).toBeGreaterThan(width);
  await viewer.getByRole("button", { name: "Thu nhỏ" }).click();
  await expect(viewer.getByLabel("Mức phóng to")).toHaveText("100%");
  await viewer.screenshot({ path: info.outputPath("diagram-viewer-readable.png") });
  await viewer.getByRole("button", { name: "Vừa màn hình" }).click();
  expect(await viewport.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  await viewer.getByRole("button", { name: "Quay lại bài học" }).click();
  await expect(viewer).not.toBeVisible();
  await expect(preview).toBeFocused();
  await expect(page.getByRole("heading", { name: "LLM và Transformer" })).toBeVisible();
  await preview.getByText("Mở sơ đồ Archify",{exact:true}).click();
  await expect(viewer.getByLabel("Mức phóng to")).toHaveText("100%");
  await page.keyboard.press("Escape");
  await expect(viewer).not.toBeVisible();
});

test("beginner-first lesson preserves technical material and conceals challenge answers", async ({ page }, info) => {
  await page.goto("/ai-engineering?module=G9&topic=6");
  const scenario = page.locator("#ai-scenario");
  await expect(scenario).toBeVisible();
  await expect(scenario).toContainText("chỉ 2 đoạn liên quan");
  await openPart(page,"Lý thuyết & vận hành");
  await expect(page.locator("#ai-theory")).toContainText("MRR");
  await page.goto("/ai-engineering?module=G9&topic=6#ai-theory-review");
  const theory = page.getByText("Đọc thêm: Lý thuyết chuyên sâu", { exact: true });
  await expect(theory.locator("..")).not.toHaveAttribute("open", "");
  await theory.click();
  await expect(theory.locator("..")).toHaveAttribute("open", "");
  await openPart(page,"Lý thuyết & vận hành");
  await page.getByText("Đọc thêm: Luồng kỹ thuật từng bước", { exact: true }).click();
  await expect(page.locator("#ai-steps > ol")).toBeVisible();
  await openPart(page,"Thử thách");
  const challenge = page.locator("#ai-challenge");
  await expect(challenge.getByRole("heading", { name: "Câu hỏi nâng cao" })).toBeVisible();
  await expect(challenge).toContainText("user B");
  const hint = challenge.getByText("Xem gợi ý", { exact: true });
  const answer = challenge.getByText("A · Hướng giải cơ bản", { exact: true });
  await expect(hint.locator("..")).not.toHaveAttribute("open", "");
  await expect(answer.locator("..")).not.toHaveAttribute("open", "");
  await hint.click();
  await expect(hint.locator("..")).toHaveAttribute("open", "");
  await expect(answer.locator("..")).not.toHaveAttribute("open", "");
  await answer.click();
  await expect(answer.locator("..")).toHaveAttribute("open", "");
  await expect(challenge.getByText(/Dừng việc trả chunk/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await challenge.screenshot({ path: info.outputPath("challenge.png") });
  await openPart(page,"Bài toán");
  await scenario.scrollIntoViewIfNeeded();
  await page.screenshot({ path: info.outputPath("beginner-first.png") });
  await page.getByRole("link", { name: "Bài tiếp theo" }).click();
  await expect(page).toHaveURL(/module=10&topic=1/);
  await expect(page.getByText("A · Hướng giải cơ bản", { exact: true }).locator("..")).not.toHaveAttribute("open", "");
});

test("Agent production guide explains stopping, validation and trace debugging", async ({ page }, info) => {
  await page.goto("/ai-engineering?module=G4&topic=1");
  await page.getByRole("link", { name: "Production", exact: true }).click();
  const production = page.locator("#ai-production");
  await expect(production).toBeVisible();
  await expect(production.getByRole("heading", { name: /Agent trong xử lý sự cố API/ })).toBeVisible();
  await expect(production.getByRole("heading", { name: /Max iterations/ })).toBeVisible();
  await expect(production.getByRole("heading", { name: /No-progress detection/ })).toBeVisible();
  await expect(production.getByRole("heading", { name: /Validation nằm ở đâu/ })).toBeVisible();
  await expect(production.locator("pre").first()).toContainText('"status": "incomplete"');
  await production.getByText("Pseudocode Python: ai điều khiển loop?", { exact: true }).click();
  const loop = production.locator("pre").nth(1);
  await expect(loop).toBeVisible();
  await expect(loop).toContainText("while state.turns < MAX_TURNS");
  await expect(loop).toContainText("state.turns += 1");
  await expect(loop).toContainText("record_verified_observation");
  await expect(loop).toContainText("state.stalls >= NO_PROGRESS_LIMIT");
  await expect(production.getByRole("link", {name: /OpenAI Agents SDK · Agent loop/})).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await production.getByRole("heading", { name: /Max iterations/ }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: info.outputPath("agent-max-iterations.png") });
  for (let topic = 2; topic <= 8; topic++) {
    await page.goto("/ai-engineering?module=G4&topic="+topic+"#ai-production");
    await expect(page.locator("#ai-production h3")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await expect(page.locator("#ai-production")).toContainText("Phân biệt nguyên nhân");
  await expect(page.locator("#ai-production pre")).toContainText("trace_id=incident-demo-42");
  await page.goto("/ai-engineering?module=G1&topic=1");
  await expect(page.locator("#ai-production")).toHaveCount(0);
});

test("deep-dive quiz presents ten questions per topic and conceals feedback before checking", async ({page},info)=>{
  test.setTimeout(120000);
  const modules=Object.keys(quizBank);
  for(const key of info.project.name==="desktop"?modules:modules.filter(id=>id.endsWith("/1"))){
    const [module,topic]=key.split("/");
    await page.goto(`/ai-engineering?module=${module}&topic=${topic}#ai-deep-dive`);
    const quiz=page.locator(`[data-deep-quiz="${key}"]`);
    await expect(quiz).toBeVisible();
    await expect(quiz).toContainText("Câu 1/10");
    await expect(quiz.getByRole("radio")).toHaveCount(4);
    await expect(quiz.locator("[data-quiz-feedback]")).toHaveCount(0);
    await expect(quiz.getByRole("button",{name:"Kiểm tra đáp án"})).toBeDisabled();
    await expect(page.locator("#ai-deep-dive details[open]")).toHaveCount(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
});

test("deep-dive quiz checks wrong and right choices, scores, reviews and resets per lesson",async({page},info)=>{
  await page.goto("/ai-engineering?module=G4&topic=1#ai-deep-dive");
  const key="G4/1", items=quizBank[key];
  const quiz=page.locator(`[data-deep-quiz="${key}"]`);
  const heading=quiz.getByRole("heading").first();
  const radios=quiz.getByRole("radio");
  await expect(heading).toHaveText(items[0].question);
  const wrong=(items[0].answer+1)%4;
  await radios.nth(wrong).check();
  await expect(quiz.locator("[data-quiz-feedback]")).toHaveCount(0);
  await page.screenshot({path:info.outputPath("deep-quiz-question.png")});
  await quiz.getByRole("button",{name:"Kiểm tra đáp án"}).click();
  const feedback=quiz.locator("[data-quiz-feedback]");
  await expect(feedback).toHaveAttribute("data-correct","false");
  await expect(feedback).toContainText(items[0].optionNotes[wrong]!);
  await expect(feedback).toContainText(items[0].explanation);
  await expect(radios.first()).toBeDisabled();
  await page.screenshot({path:info.outputPath("deep-quiz-feedback.png")});
  const light=await new AxeBuilder({page}).include("[data-deep-quiz]").analyze();
  expect(light.violations).toEqual([]);
  await page.evaluate(()=>document.documentElement.classList.add("dark"));
  await page.screenshot({path:info.outputPath("deep-quiz-dark.png")});
  const dark=await new AxeBuilder({page}).include("[data-deep-quiz]").analyze();
  expect(dark.violations).toEqual([]);
  await page.evaluate(()=>document.documentElement.classList.remove("dark"));
  await quiz.getByRole("button",{name:"Câu tiếp theo"}).click();
  await expect(heading).toHaveText(items[1].question);
  await expect(feedback).toHaveCount(0);
  await quiz.getByRole("button",{name:"Câu trước"}).click();
  await expect(feedback).toHaveAttribute("data-correct","false");
  await quiz.getByRole("button",{name:"Câu tiếp theo"}).click();
  for(let i=1;i<10;i++){
    await expect(quiz).toContainText(`Câu ${i+1}/10`);
    await radios.nth(items[i].answer).check();
    await quiz.getByRole("button",{name:"Kiểm tra đáp án"}).click();
    await expect(feedback).toHaveAttribute("data-correct","true");
    await quiz.getByRole("button",{name:i===9?"Xem kết quả":"Câu tiếp theo"}).click();
  }
  await expect(quiz.getByRole("heading",{name:"Kết quả: 9/10 câu đúng"})).toBeVisible();
  await page.screenshot({path:info.outputPath("deep-quiz-result.png")});
  await quiz.getByRole("button",{name:"Xem lại câu 1, sai",exact:true}).click();
  await expect(feedback).toHaveAttribute("data-correct","false");
  await quiz.getByRole("button",{name:"Về kết quả"}).click();
  await quiz.getByRole("button",{name:"Luyện lại"}).click();
  await expect(quiz).toContainText("0/10 đã trả lời");
  await expect(feedback).toHaveCount(0);
  await page.getByRole("link",{name:"Bài tiếp theo"}).click();
  await openPart(page,"Hỏi sâu");
  await expect(page.locator('[data-deep-quiz="G4/2"]')).toContainText("Câu 1/10");
  await expect(page.locator("[data-quiz-feedback]")).toHaveCount(0);
});

test("topic-specific diagrams render for every lesson on desktop, tablet and phone", async ({ page }, info) => {
  test.setTimeout(90000);
  const modules: [string,number][] = [["00",6],["G1",4],["G2",7],["G3",6],["G4",8],["G5",4],["G6",4],["G7",4],["G8",4],["G9",6],["10",4]];
  const titles = new Set<string>();
  for (const [module, count] of modules) {
    for (let topic=1; topic<=count; topic++) {
      await page.goto(`/ai-engineering?module=${module}&topic=${topic}#ai-steps`);
      const figure=page.locator('figure[aria-labelledby="topic-diagram-title"]');
      await expect(figure).toBeVisible();
      const h=figure.locator("#topic-diagram-title");
      const title=await h.innerText();
      expect(titles.has(title)).toBe(false);
      titles.add(title);
      const flow = figure.getByRole("list",{name:"Luồng vận hành của chủ đề"});
      const image = figure.getByRole("region", { name: "Sơ đồ Archify chủ đề" }).getByRole("img");
      const asset = module==="G4" ? "A0"+topic : "topic-"+module+"-"+String(topic).padStart(2,"0");
      await expect(image).toBeVisible();
      await expect(image).toHaveAttribute("src", "/ai-engineering/diagrams/"+asset+"-light.svg");
      await image.scrollIntoViewIfNeeded();
      await expect.poll(()=>image.evaluate((el:HTMLImageElement)=>el.naturalWidth)).toBeGreaterThan(0);
      await expect(flow).not.toBeVisible();
      await figure.getByText("Đọc luồng vận hành bằng văn bản", {exact:true}).click();
      await expect(flow).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      if (module==="00" && topic===1) {
        await expect(flow).toContainText("Masked self-attention");
        await expect(flow).toContainText("MLP / FFN");
        await figure.locator("figcaption").scrollIntoViewIfNeeded();
        await page.screenshot({path:info.outputPath("llm-internals-viewport.png")});
        await figure.screenshot({path:info.outputPath("llm-internals.png")});
      }
      await figure.getByText("Đọc luồng vận hành bằng văn bản", {exact:true}).click();
      if (module==="00" && topic===2) {
        await expect(figure.getByText("Trước compact",{exact:true})).toBeVisible();
        await expect(figure.getByText("Sau compact + truy hồi",{exact:true})).toBeVisible();
        await expect(figure.getByText(/Mất điều kiện/)).toBeVisible();
        await expect(figure.getByText("Khôi phục chi tiết từ nguồn gốc",{exact:true})).toBeVisible();
        await figure.getByText("Trước compact",{exact:true}).scrollIntoViewIfNeeded();
        await page.screenshot({path:info.outputPath("compact-viewport.png")});
        await figure.locator("section").screenshot({path:info.outputPath("compact-visual.png")});
      }
      if (module==="G4" && topic===1) await figure.screenshot({path:info.outputPath("agent-topic-diagram.png")});
    }
  }
  expect(titles.size).toBe(57);
});

test("topic diagrams stay readable in dark mode with large text on narrow and landscape screens", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "explicit viewport matrix");
  await page.addInitScript(() => {localStorage.setItem("theme","dark");localStorage.setItem("tenglish-text-size","L");});
  await page.emulateMedia({reducedMotion:"reduce"});
  for (const viewport of [{width:375,height:667},{width:667,height:375}]) {
    await page.setViewportSize(viewport);
    await page.goto("/ai-engineering?module=00&topic=2#ai-steps");
    await expect(page.locator("html")).toHaveAttribute("data-text-size","L");
    await expect(page.locator("html")).toHaveClass(/dark/);
    const comp=page.getByRole("region",{name:"Ví dụ trực quan: trước và sau compact"});
    await expect(comp).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await comp.getByText("Trước compact",{exact:true}).scrollIntoViewIfNeeded();
    await page.screenshot({path:info.outputPath("compact-dark-viewport-"+viewport.width+".png")});
    await comp.screenshot({path:info.outputPath("compact-dark-"+viewport.width+".png")});
  }
});

test("MCP lessons teach the published 2026-07-28 revision and label legacy concepts", async ({ page }, info) => {
  await page.goto("/ai-engineering?module=G3&topic=3#ai-steps");
  await expect(page.locator("#ai-steps")).toContainText("server/discover");
  await expect(page.locator('figure[aria-labelledby="topic-diagram-title"]')).toContainText("Không còn initialize");
  await page.getByRole("link",{name:"Bài tiếp theo"}).click();
  await expect(page).toHaveURL(/module=G3&topic=4/);
  await openPart(page,"Lý thuyết & vận hành");
  await expect(page.locator("#ai-theory")).toContainText("Roots");
  await expect(page.locator("#ai-theory")).toContainText("Sampling");
  await expect(page.locator("#ai-theory")).toContainText("deprecated");
  await openPart(page,"Cập nhật MCP");
  await expect(page.locator("#ai-mcp-version")).toBeVisible();
  await expect(page.locator("#ai-mcp-version")).toContainText("Elicitation · client · Active");
  await expect(page.locator("#ai-mcp-version")).toContainText("Roots · client · Deprecated");
  await expect(page.locator("#ai-mcp-version")).toContainText("Sampling · client · Deprecated");
  await openPart(page,"Lý thuyết & vận hành");
  const graph=page.locator('figure[aria-labelledby="topic-diagram-title"]');
  await expect(graph.locator("[data-mcp-compatibility-note]").getByText("Deprecated · không áp dụng mới",{exact:true})).toBeVisible();
  await graph.getByText("Đọc luồng vận hành bằng văn bản",{exact:true}).click();
  const reading=graph.getByRole("list",{name:"Luồng vận hành của chủ đề"});
  await expect(reading).toContainText("input_required");
  await expect(reading).toContainText("inputResponses");
  await openPart(page,"Ví dụ thực tế");
  await expect(page.locator("#ai-example pre").first()).toContainText("elicitation/create");
  await openPart(page,"Nguồn & checkpoint");
  await page.locator("#ai-module-sources summary").click();
  await expect(page.getByRole("link",{name:/MCP · Deprecated features/})).toHaveAttribute("href","https://modelcontextprotocol.io/specification/2026-07-28/deprecated");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await openPart(page,"Lý thuyết & vận hành");
  await graph.locator("[data-mcp-compatibility-note]").getByText("Deprecated · không áp dụng mới",{exact:true}).scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath("mcp-deprecations.png")});
  for (const [m,t] of [["G7",4],["G8",3],["G9",5]]) {
    await page.goto(`/ai-engineering?module=${m}&topic=${t}#ai-source-freshness`);
    await expect(page.locator("#ai-source-freshness")).toContainText("Case thực tế: tài liệu MCP bị lỗi thời");
    await expect(page.getByRole("link",{name:/Xem case MCP đã sửa/})).toBeVisible();
  }
});

test("Prompting explains capitalization, exact data case and controlled A/B", async ({page},info)=>{
  await page.goto("/ai-engineering?module=G1&topic=1#ai-capitalization");
  const cap=page.locator("#ai-capitalization");
  await expect(cap.getByRole("heading",{name:/Capitalization/})).toBeVisible();
  await expect(cap).toContainText("overtrigger");
  await expect(cap).toContainText("US và us");
  await expect(cap.locator("pre")).toHaveCount(3);
  await expect(cap.getByText("Xem hướng giải về capitalization",{exact:true}).locator("..")).not.toHaveAttribute("open","");
  await cap.getByText("Xem hướng giải về capitalization",{exact:true}).click();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await cap.getByRole("heading",{name:/Instruction: ALL CAPS/}).scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath("capitalization.png")});
});

test("Anthropic audit lists individually reviewed sources and linked lessons", async ({page}, info) => {
  await page.goto("/ai-engineering");
  const audit = page.locator("#ai-anthropic-audit");
  await expect(audit.getByRole("heading", {name:/Knowledge Coverage Audit/})).toBeVisible();
  await audit.getByText("Danh sách từng nguồn & kết luận",{exact:true}).click();
  await expect(audit.locator(":scope > details > ul > li")).toHaveCount(73);
  await expect(audit.getByText("Đã đối chiếu hai cách",{exact:true})).toHaveCount(2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await audit.getByRole("heading").scrollIntoViewIfNeeded();
  await page.screenshot({ path:info.outputPath("anthropic-audit.png") });
  await audit.getByRole("link",{name:"G9 · Bài 1",exact:true}).first().click();
  await expect(page.locator("#ai-anthropic")).toBeVisible();
  await expect(page.locator("#ai-anthropic")).toContainText("Contextual Retrieval");
});

test("every mapped Anthropic lesson has sources, flow, practice and a concealed answer", async ({page}, info)=>{
  for(const card of anthropic.cards) {
    await page.goto("/ai-engineering?module="+card.module+"&topic="+card.topic+"#ai-anthropic");
    const panel=page.locator("#ai-anthropic");
    await expect(panel.getByRole("heading",{name:card.title,exact:true})).toBeVisible();
    await expect(panel.getByText("Bài lab Python đề xuất",{exact:true})).toBeVisible();
    await expect(panel.locator("ol > li")).toHaveCount(card.flow.length);
    await expect(panel.locator("ul a")).toHaveCount(card.refs.length);
    await expect(panel.locator("details")).not.toHaveAttribute("open","");
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    if (card.module==="G9" && card.topic===1) {
      await panel.getByRole("heading",{name:/Contextual Retrieval/}).scrollIntoViewIfNeeded();
      await page.screenshot({path:info.outputPath("anthropic-contextual-retrieval.png")});
      await panel.getByText("Tự suy nghĩ trước · Xem hướng giải",{exact:true}).click();
      await expect(panel.locator("details")).toHaveAttribute("open","");
    }
  }
});

test("approved comparison switches content for both prompt order and citation modes",async ({page},info)=>{
  for(const item of [
    {module:"G1",topic:1,a:"Cache-first",b:"Long-document-first",first:"Ưu tiên phần cố định để cache",second:"Ưu tiên tài liệu trước câu hỏi"},
    {module:"G9",topic:5,a:"JSON + citation ID",b:"Native Claude Citations",first:"Structured output với citation ID tự thiết kế",second:"Citations native có vị trí nguồn"}
  ]) {
    await page.goto("/ai-engineering?module="+item.module+"&topic="+item.topic+"#ai-compare");
    const comparison=page.locator("#ai-compare");
    const a=comparison.getByRole("button",{name:item.a,exact:true});
    const b=comparison.getByRole("button",{name:item.b,exact:true});
    await expect(a).toHaveAttribute("aria-pressed","true");
    await expect(comparison.getByRole("heading",{name:item.first})).toBeVisible();
    await b.focus();
    await page.keyboard.press("Enter");
    await expect(b).toHaveAttribute("aria-pressed","true");
    await expect(a).toHaveAttribute("aria-pressed","false");
    await expect(comparison.getByRole("heading",{name:item.first})).toHaveCount(0);
    await expect(comparison.getByRole("heading",{name:item.second})).toBeVisible();
    expect(await b.evaluate(el=>el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await comparison.getByRole("heading",{name:item.second}).scrollIntoViewIfNeeded();
    await page.screenshot({path:info.outputPath("comparison-"+item.module+".png")});
    await a.click();
    await expect(comparison.getByRole("heading",{name:item.first})).toBeVisible();
    await page.locator("html").evaluate(el=>el.classList.add("dark"));
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await page.screenshot({path:info.outputPath("comparison-"+item.module+"-dark.png")});
  }
});

test("lesson menu shows one focused part, preserves deep links, keyboard, history and in-part progress", async ({page}, info) => {
  await page.goto("/ai-engineering?module=G1&topic=1");
  const menu=page.getByRole("navigation",{name:"Trong bài học"});
  const visibleParts=page.locator("[data-lesson-part]:visible");
  const active=menu.locator('a[aria-current="location"]');
  await expect(active).toHaveText("Bài toán");
  await expect(visibleParts).toHaveCount(1);
  await expect(page.locator("#ai-scenario")).toBeVisible();
  await expect(page.locator("#ai-theory")).toBeHidden();
  await expect(page.locator("#ai-anthropic")).toBeHidden();
  const theory=menu.getByRole("link",{name:"Lý thuyết & vận hành",exact:true});
  await theory.focus();
  await page.keyboard.press("Enter");
  await expect(active).toHaveText("Lý thuyết & vận hành");
  await expect(page).toHaveURL(/#ai-theory$/);
  await expect(page.locator("#ai-theory")).toBeVisible();
  await expect(page.locator("#ai-scenario")).toBeHidden();
  await expect(visibleParts).toHaveCount(1);
  const book=page.getByRole("navigation",{name:"Lật trang trong mục"});
  await book.getByRole("link",{name:"Trang tiếp theo"}).click();
  await expect(page).toHaveURL(/#ai-theory-example$/);
  await expect(active).toHaveText("Lý thuyết & vận hành");
  await expect(page.locator('[data-reading-page="ai-theory-example"]')).toBeVisible();
  await book.getByRole("link",{name:"Trang tiếp theo"}).click();
  await expect(page).toHaveURL(/#ai-theory-review$/);
  await expect(active).toHaveText("Lý thuyết & vận hành");
  await expect(book.getByRole("button",{name:"Trang tiếp theo"})).toBeDisabled();
  await expect(page.locator("#ai-example")).toBeHidden();
  await page.getByRole("button",{name:"Mục lục bài học"}).click();
  await openPart(page,"Ví dụ thực tế");
  await expect(active).toHaveText("Ví dụ thực tế");
  await expect(page.locator("#ai-example")).toBeVisible();
  await expect(page.locator("#ai-theory")).toBeHidden();
  await expect(page.locator('[data-lesson-sections] [tabindex="-1"]').first()).toBeFocused();
  await page.goBack();
  await expect(active).toHaveText("Lý thuyết & vận hành");
  await expect(page.locator('[data-reading-page="ai-theory-review"]')).toBeVisible();
  await page.goForward();
  await expect(active).toHaveText("Ví dụ thực tế");
  await page.reload();
  await expect(active).toHaveText("Ví dụ thực tế");
  await openPart(page,"So sánh 2 cách");
  await expect(page.locator("#ai-compare")).toBeVisible();
  await expect(visibleParts).toHaveCount(1);
  await openPart(page,"Hỏi sâu");
  await page.getByRole("link",{name:/Đọc thêm các nguồn chính thức/}).click();
  await expect(active).toHaveText("Nguồn & checkpoint");
  await expect(page.locator("#ai-module-sources")).toBeVisible();
  await expect(visibleParts).toHaveCount(1);
  await openPart(page,"Lý thuyết & vận hành");
  await menu.scrollIntoViewIfNeeded();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const touch=await menu.locator("a").evaluateAll(els=>els.every(el=>el.getBoundingClientRect().height>=44));
  expect(touch).toBe(true);
  await page.screenshot({path:info.outputPath("lesson-menu.png")});
  await page.locator("html").evaluate(el=>el.classList.add("dark"));
  await page.screenshot({path:info.outputPath("lesson-menu-dark.png")});
  await page.getByRole("navigation",{name:"Chọn chủ đề"}).getByRole("link",{name:/Chủ đề 2:/}).click();
  await expect(active).toHaveText("Bài toán");
  await expect(menu.getByRole("link",{name:"So sánh 2 cách"})).toHaveCount(0);
  await expect(visibleParts).toHaveCount(1);
});

test("lesson and comparison motion is subtle, interruptible and optional",async ({page})=>{
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/ai-engineering?module=G1&topic=1");
  const menu=page.getByRole("navigation",{name:"Trong bài học"});
  const activePart=page.locator("[data-lesson-part]:visible");
  await openPart(page,"Lý thuyết & vận hành");
  const motion=await activePart.evaluate(el=>({
    name:getComputedStyle(el).animationName,
    duration:parseFloat(getComputedStyle(el).animationDuration)
  }));
  expect(motion.name).not.toBe("none");
  expect(motion.duration).toBeGreaterThan(0);
  expect(motion.duration).toBeLessThanOrEqual(.3);
  await expect(menu.getByRole("link",{name:"Vận hành",exact:true})).toHaveCount(0);
  await menu.getByRole("link",{name:"So sánh 2 cách",exact:true}).click();
  await expect(activePart).toHaveCount(1);
  await expect(page.locator("#ai-compare")).toBeVisible();
  const compare=page.locator("#ai-compare");
  await compare.getByRole("button",{name:"Long-document-first",exact:true}).click();
  await compare.getByRole("button",{name:"Cache-first",exact:true}).click();
  await expect(compare.getByRole("heading",{name:"Ưu tiên phần cố định để cache"})).toBeVisible();
  const panel=compare.locator('[id^="ai-compare-panel-"]');
  expect(await panel.evaluate(el=>getComputedStyle(el).animationName)).not.toBe("none");
  await page.emulateMedia({reducedMotion:"reduce"});
  await openPart(page,"Lý thuyết & vận hành");
  expect(await activePart.evaluate(el=>getComputedStyle(el).animationName)).toBe("none");
  await openPart(page,"So sánh 2 cách");
  await compare.getByRole("button",{name:"Long-document-first",exact:true}).click();
  expect(await panel.evaluate(el=>getComputedStyle(el).animationName)).toBe("none");
  await expect(compare.getByRole("heading",{name:"Ưu tiên tài liệu trước câu hỏi"})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test("Attention note previews on hover and opens on tap or keyboard without covering the viewport", async ({ page }, info) => {
  await page.goto("/ai-engineering?module=00&topic=1#ai-theory-review");
  await page.locator('#ai-theory [data-theory-part="terms"] > summary').click();
  const trigger = page.getByRole("button", { name: "Attention (cơ chế chú ý)" });
  const dialog = page.getByRole("dialog", { name: "Attention ≠ kiểm chứng sự thật" });
  await expect(trigger).toBeVisible();
  await trigger.scrollIntoViewIfNeeded();
  const touch = await page.evaluate(() => matchMedia("(pointer: coarse)").matches);
  if (!touch) {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await trigger.hover();
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("P(tokenₜ | token₀…ₜ₋₁)");
    await expect(dialog).toContainText("Canberra");
    await dialog.hover();
    await page.waitForTimeout(350);
    await expect(dialog).toBeVisible();
    await page.mouse.move(0, 0);
    await expect(dialog).not.toBeVisible();
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(trigger).toBeFocused();
    await trigger.hover();
    await expect(dialog).toBeVisible();
    await trigger.click();
    await page.mouse.move(0, 0);
    await page.waitForTimeout(350);
    await expect(dialog).toBeVisible();
    await dialog.getByRole("button", { name: "Đóng giải thích Attention" }).click();
    await expect(dialog).not.toBeVisible();
  } else {
    await trigger.tap();
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText("Canberra");
    await dialog.getByRole("button", { name: "Đóng giải thích Attention" }).tap();
    await expect(dialog).not.toBeVisible();
  }
  await page.getByText("Đọc thêm: Lý thuyết chuyên sâu", { exact: true }).click();
  const deepTrigger = page.getByRole("button", { name: "Attention giúp một token sử dụng ngữ cảnh" });
  await deepTrigger.click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("link", { name: /Hugging Face/ })).toBeAttached();
  const reader = dialog.getByRole("region", { name: "Nội dung giải thích Attention" });
  await reader.evaluate(el => { el.scrollTop = el.scrollHeight; });
  await expect(dialog.getByRole("button", { name: "Đóng giải thích Attention" })).toBeInViewport();
  await reader.evaluate(el => { el.scrollTop = 0; });
  const bounds = await dialog.boundingBox();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(page.viewportSize()!.width + 1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await dialog.evaluate(el => getComputedStyle(el).animationName)).toBe("none");
  await page.screenshot({ path: info.outputPath("attention-note.png") });
  await page.locator("html").evaluate(el => el.classList.add("dark"));
  await page.screenshot({ path: info.outputPath("attention-note-dark.png") });
  await dialog.getByRole("button", { name: "Đóng giải thích Attention" }).click();
  await expect(dialog).not.toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("bank examples explain ambiguity and causal attention without claiming measured weights", async ({ page }, info) => {
  await page.goto("/ai-engineering?module=00&topic=1#ai-theory-example");
  const examples = page.getByRole("region", { name: "Cùng từ bank, khác vị trí và ý nghĩa" });
  await expect(examples.getByText("I parked my car near the bank across from the bank.", { exact: true })).toBeVisible();
  await expect(examples.getByText("The bank was busy, so I waited on the bank.", { exact: true })).toBeVisible();
  await expect(examples).toContainText("Hai bank hoàn toàn có thể đều là ngân hàng.");
  await expect(examples).toContainText("không phải nghĩa duy nhất chắc chắn");
  await expect(examples).toContainText("bank thứ nhất không trực tiếp nhìn được");
  await expect(examples).toContainText("không phải attention weights đã đo");
  await examples.getByText("Thêm ngữ cảnh để phân biệt", { exact: true }).first().click();
  await expect(examples.getByText(/where I deposit money/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await examples.screenshot({ path: info.outputPath("bank-examples.png") });
});

test("AI is a separate course with canonical URLs, old bookmarks, and no language-learning tools", async ({ page }, info) => {
  await page.goto("/guest");
  const aiCourse = page.locator("main a[href='/ai-engineering']");
  await expect(aiCourse).toBeVisible();
  await expect(page.locator("main a[href='/guest/english']")).toBeVisible();
  await expect(page.locator("main a[href='/guest/japanese']")).toBeVisible();
  if (info.project.name === "mobile") {
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(aiCourse).toBeInViewport();
    const card = await aiCourse.boundingBox();
    expect(card!.y + card!.height).toBeLessThanOrEqual(667);
  }
  await page.screenshot({ path: info.outputPath("ai-course-chooser.png"), fullPage: true });
  await aiCourse.click();
  await expect(page).toHaveURL(/\/ai-engineering$/);
  await expect(page.locator("[data-ai-engineering-shell]")).toBeVisible();
  await expect(page.locator(".learning-header, .learning-sidebar, .header-dictionary, .guest-exit")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Cẩm nang AI Engineering" })).toBeVisible();
  await page.screenshot({ path: info.outputPath("ai-independent-catalog.png"), fullPage: true });
  await page.goto("/guest/ai-engineering?module=00&topic=1#ai-theory");
  await expect(page).toHaveURL(/\/ai-engineering\?module=00&topic=1#ai-theory$/);
  await page.getByRole("navigation",{name:"Lật trang trong mục"}).getByRole("link",{name:"Trang tiếp theo"}).click();
  await page.getByRole("navigation",{name:"Lật trang trong mục"}).getByRole("link",{name:"Trang tiếp theo"}).click();
  await page.locator('#ai-theory [data-theory-part="terms"] > summary').click();
  await expect(page.getByRole("button", { name: "Attention (cơ chế chú ý)" })).toBeVisible();
  const header = page.locator("[data-ai-engineering-shell] header");
  const size = header.getByRole("combobox", { name: "Cỡ chữ" });
  await size.click();
  await page.getByRole("option", { name: "L", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-text-size", "L");
  await page.locator("html").evaluate(el => el.classList.add("dark"));
  if (info.project.name === "mobile") await page.setViewportSize({ width: 320, height: 568 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const brand = header.getByRole("link", { name: "AI Engineering · Trang cẩm nang" });
  const course = header.getByRole("link", { name: "Đổi khóa học" });
  const textEnd = await brand.locator("strong").evaluate(el => { const range = document.createRange(); range.selectNodeContents(el); return range.getBoundingClientRect().right; });
  expect(textEnd).toBeLessThanOrEqual((await course.boundingBox())!.x - 2);
  for (const control of [course, size]) {
    const box = await control.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
    expect(box!.width).toBeGreaterThanOrEqual(44);
  }
  await page.screenshot({ path: info.outputPath("ai-independent-lesson-dark.png") });
  await header.getByRole("link", { name: "Đổi khóa học" }).click();
  await expect(page).toHaveURL(/\/guest$/);
  await page.locator("main a[href='/guest/english']").click();
  await expect(page.locator(".learning-sidebar a[href*='ai-engineering'], main a[href*='ai-engineering']")).toHaveCount(0);
  const switcher = page.getByRole("combobox", { name: "Đổi khóa học" });
  await switcher.click();
  await page.getByRole("option", { name: "AI Engineering" }).click();
  await expect(page).toHaveURL(/\/ai-engineering$/);
  await expect(page.locator("[data-ai-engineering-shell]")).toBeVisible();
});

test("separate Claude practice roadmap switches tracks and opens linked lab in the existing lesson", async ({ page }, info) => {
  await page.goto("/ai-engineering");
  await page.getByRole("link", { name: /Claude Certification · Thực chiến/ }).click();
  await expect(page).toHaveURL(/\/ai-engineering\/claude-practice$/);
  const tracks = page.getByRole("navigation", { name: "Hướng năng lực Claude" });
  await expect(tracks.getByRole("link")).toHaveCount(5);
  await expect(tracks.getByRole("link", { name: "Developer · Foundations" })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("link", { name: /Stream bị ngắt/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /SLO và trace/ })).toHaveCount(0);
  await tracks.getByRole("link", { name: "Developer · Professional" }).click();
  await expect(page).toHaveURL(/track=developer-professional$/);
  await expect(tracks.getByRole("link", { name: "Developer · Professional" })).toHaveAttribute("aria-current", "page");
  await page.screenshot({ path: info.outputPath("claude-practice-catalog.png"), fullPage: true });
  await page.getByRole("link", { name: /SLO và trace/ }).click();
  await expect(page).toHaveURL(/module=G7&topic=4#ai-practice$/);
  const panel = page.locator("#ai-practice");
  await expect(panel).toBeVisible();
  await expect(panel).toContainText("valid outcome=92%");
  await expect(panel.getByText(/Python lab · Tiêu chí nghiệm thu/)).toBeVisible();
  await expect(panel.getByText(/Không nếu quality floor/)).not.toBeVisible();
  await panel.getByText("Tự suy nghĩ trước · Xem hướng giải", { exact: true }).click();
  await expect(panel.getByText(/Không nếu quality floor/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: info.outputPath("claude-practice-lesson.png"), fullPage: true });
  await panel.getByRole("link", { name: "Về lộ trình luyện Claude" }).click();
  await expect(page).toHaveURL(/\/ai-engineering\/claude-practice$/);
});

test("each original lab is associated with a reachable topic and source", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "Visit all labs once; track navigation is covered across devices");
  for (const [module, topic, lab] of [["00",6,"L01"],["G6",2,"L02"],["G4",3,"L03"],["G7",4,"L04"],["G6",4,"L05"],["G5",3,"L06"],["G7",3,"L07"],["G3",5,"L08"],["G9",6,"L09"],["G2",7,"L10"]] as const) {
    await page.goto(`/ai-engineering?module=${module}&topic=${topic}#ai-practice`);
    const panel = page.locator("#ai-practice");
    await expect(panel).toBeVisible();
    await expect(panel.getByRole("heading", {name: new RegExp(lab)})).toBeVisible();
    await expect(panel.getByRole("link", {name:/Claude|Anthropic|AWS/}).first()).toBeVisible();
    await expect(panel.getByText("Tự suy nghĩ trước · Xem hướng giải")).toBeVisible();
    await expect(page.locator("[data-lesson-part]:not([hidden])")).toHaveCount(1);
  }
});

test("Agent topic diagrams favor Archify and preserve zoom, dark mode and text alternative", async ({ page }, info) => {
  await page.goto("/ai-engineering?module=G4&topic=1#ai-steps");
  const topic = page.locator('figure[aria-labelledby="topic-diagram-title"]');
  const region = topic.getByRole("region", { name: "Sơ đồ Archify chủ đề" });
  const light = region.getByRole("img");
  await expect(light).toHaveAttribute("src", "/ai-engineering/diagrams/A01-light.svg");
  await expect.poll(() => light.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1230);
  await expect(topic.getByRole("list",{name:"Luồng vận hành của chủ đề"})).not.toBeVisible();
  await expect(page.getByRole("region",{name:"Sơ đồ toàn module"})).not.toBeVisible();
  await topic.scrollIntoViewIfNeeded();
  await topic.screenshot({path:info.outputPath("agent-archify-light.png")});
  await region.getByRole("button",{name:/^Mở sơ đồ/}).getByText("Mở sơ đồ Archify",{exact:true}).click();
  const viewer = page.getByRole("dialog",{name:"Agent loop: quan sát, quyết định, hành động"});
  await expect(viewer).toBeVisible();
  await expect(viewer.getByLabel("Mức phóng to")).toHaveText("100%");
  await viewer.getByRole("button",{name:"Phóng to",exact:true}).click();
  await expect(viewer.getByLabel("Mức phóng to")).toHaveText("125%");
  await viewer.screenshot({path:info.outputPath("agent-archify-viewer.png")});
  await viewer.getByRole("button",{name:"Vừa màn hình"}).click();
  await expect(viewer.getByRole("region",{name:"Sơ đồ phóng to có thể cuộn"})).toBeVisible();
  await viewer.getByRole("button",{name:"Quay lại bài học"}).click();
  await expect(viewer).not.toBeVisible();
  await topic.getByText("Đọc luồng vận hành bằng văn bản",{exact:true}).click();
  await expect(topic.getByRole("list",{name:"Luồng vận hành của chủ đề"})).toBeVisible();
  await topic.getByText("Đọc luồng vận hành bằng văn bản",{exact:true}).click();
  await page.locator("html").evaluate(el => el.classList.add("dark"));
  await expect(region.getByRole("img")).toHaveAttribute("src","/ai-engineering/diagrams/A01-dark.svg");
  await expect.poll(() => region.getByRole("img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(1230);
  await topic.screenshot({path:info.outputPath("agent-archify-dark.png")});
  expect(await page.evaluate(() => document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test("theory glossary works across modules and Agent links to Harness stop policy", async ({page},info)=>{
  test.setTimeout(120_000);
  for(const params of ["00&topic=2","G1&topic=2","G2&topic=3","G3&topic=4","G4&topic=1","G5&topic=3","G6&topic=2","G7&topic=3","G8&topic=1","G9&topic=6","10&topic=2"]){
    await page.goto("/ai-engineering?module="+params+"#ai-theory-review");
    const glossary=page.getByRole("region",{name:"Thuật ngữ trọng tâm"});
    await expect(glossary).toBeVisible();
    const first=glossary.getByRole("button").first();
    await first.scrollIntoViewIfNeeded();
    const name=(await first.innerText()).trim();
    if(info.project.name.includes("mobile")) await first.tap(); else await first.hover();
    const dialog=page.getByRole("dialog",{name,exact:true});
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("Là gì?",{exact:true})).toBeVisible();
    await expect(dialog.getByText("Cách vận hành:",{exact:true})).toBeVisible();
    await expect(dialog.getByRole("link")).toHaveCount(1);
    await expect(dialog.getByRole("button",{name:"Đóng giải thích "+name})).toBeInViewport();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await dialog.getByRole("button",{name:"Đóng giải thích "+name}).click();
    await expect(dialog).not.toBeVisible();
  }
  await page.goto("/ai-engineering?module=G4&topic=1#ai-steps");
  const notes=page.getByRole("region",{name:"Giải thích điều kiện dừng trên sơ đồ"});
  await expect(notes.getByRole("button",{name:"Max iterations",exact:true})).toBeVisible();
  const no=notes.getByRole("button",{name:"No progress",exact:true});
  await no.scrollIntoViewIfNeeded();
  await no.click();
  await expect(page.getByRole("dialog",{name:"No progress",exact:true})).toBeVisible();
  await page.screenshot({path:info.outputPath("agent-stop-tooltip.png")});
  await page.keyboard.press("Escape");
  await notes.getByRole("link",{name:"Đi tới bài Harness (H01)"}).click();
  await expect(page).toHaveURL(/module=G8&topic=1#ai-stop-policy$/);
  await expect(page.getByRole("heading",{name:"Agent dừng vì điều gì?"})).toBeVisible();
  await expect(page.getByRole("status").filter({hasText:"incomplete · no_progress"})).toContainText("4/10");
  const lesson=page.locator("#ai-stop-policy");
  await expect(lesson.getByRole("img")).toHaveAttribute("src","/ai-engineering/diagrams/H01-stop-light.svg");
  await lesson.getByRole("button",{name:"2 lượt kẹt"}).click();
  await expect(lesson.getByRole("status")).toContainText("3/10");
  await lesson.getByRole("button",{name:"Có tiến triển nhưng chưa đủ"}).click();
  await lesson.getByRole("button",{name:"5 lượt",exact:true}).click();
  await expect(lesson.getByRole("status")).toContainText("incomplete · max_iterations");
  await expect(lesson.getByRole("status")).toContainText("5/5");
  await lesson.getByRole("button",{name:"Đạt gate ở lượt cuối"}).click();
  await expect(lesson.getByRole("status")).toContainText("completed · completed");
  await lesson.getByRole("button",{name:"Polling có tiến triển"}).click();
  await expect(lesson.getByRole("status")).toContainText("completed · completed");
  await lesson.getByRole("button",{name:"Bị từ chối quyền"}).click();
  await expect(lesson.getByRole("status")).toContainText("blocked · permission_denied");
  await lesson.getByRole("button",{name:"Lặp lại log"}).click();
  await lesson.getByRole("button",{name:"3 lượt kẹt"}).click();
  await lesson.getByRole("status").scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath("harness-stop-demo.png")});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test("Archify node tooltips align with SVG in both normal and zoomed views; mobile tap and keyboard work",async({page},info)=>{
  await page.goto("/ai-engineering?module=00&topic=1#ai-steps");
  const region=page.locator('figure[aria-labelledby="topic-diagram-title"]').getByRole("region",{name:"Sơ đồ Archify chủ đề"});
  const preview=region.getByRole("button",{name:/^Mở sơ đồ/});
  const node=region.getByRole("button",{name:"Giải thích node Masked self-attention",exact:true});
  if(info.project.name==="desktop"){
    await node.scrollIntoViewIfNeeded();await node.hover();
    const note=page.getByRole("dialog",{name:"Masked self-attention",exact:true});
    await expect(note).toBeVisible();await expect(note).toContainText("Query, key, value");
    await expect(note).toContainText("MLP / FFN");
    await page.screenshot({path:info.outputPath("archify-node-preview.png")});
    await note.getByRole("button",{name:"Đóng giải thích node"}).click();
  }
  await preview.getByText("Mở sơ đồ Archify",{exact:true}).click();
  const viewer=page.getByRole("dialog",{name:"Bên trong LLM sinh văn bản",exact:true});
  await expect(viewer).toBeVisible();
  const viewport=viewer.getByRole("region",{name:"Sơ đồ phóng to có thể cuộn"});
  const hit=viewport.getByRole("button",{name:"Giải thích node Masked self-attention",exact:true});
  await hit.scrollIntoViewIfNeeded();
  if(info.project.name==="mobile")await hit.tap();else{await hit.focus();await page.keyboard.press("Enter");}
  const note=viewer.getByRole("dialog",{name:"Masked self-attention",exact:true});
  await expect(note).toBeVisible();await expect(note).toContainText("residual");
  await expect(note.getByRole("button",{name:"Đóng giải thích node"})).toBeInViewport();
  await page.screenshot({path:info.outputPath("archify-node-zoom.png")});
  await note.getByRole("button",{name:"Đóng giải thích node"}).click();
  await expect(note).not.toBeVisible();await expect(viewer).toBeVisible();
  await viewer.getByRole("button",{name:"Vừa màn hình"}).click();
  const notes=viewer.getByRole("group",{name:"Danh sách node có giải thích"});
  if(!await notes.isVisible())await viewer.getByText(/Giải thích từng node/).click();
  await notes.getByRole("button",{name:"Giải thích node LM head",exact:true}).click();
  await expect(viewer.getByRole("dialog",{name:"LM head",exact:true})).toContainText("logits");
  await viewer.getByRole("dialog",{name:"LM head",exact:true}).getByRole("button",{name:"Đóng giải thích node"}).click();
  await viewer.getByRole("button",{name:"Quay lại bài học"}).click();
  await expect(viewer).not.toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test("technical prose follows shared Japanese reading rows and inline source-grounded error tooltips",async({page},info)=>{
  await page.goto("/ai-engineering?module=G4&topic=2#ai-theory-review");
  await page.locator('#ai-theory [data-theory-part="terms"] > summary').click();
  const passage=page.locator('#ai-theory [data-theory-part="terms"] [data-technical-passage]').first();
  await expect(passage.locator("[data-reading-row]")).toHaveCount(2);
  await expect(passage.locator("[data-reading-row]").nth(0).locator('[data-inline-term="Plan"]')).toBeVisible();
  await expect(passage.locator("[data-reading-row]").nth(1).locator('[data-inline-term="Durable state"]')).toBeVisible();
  await passage.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath("plan-durable-separate.png")});
  await page.goto("/ai-engineering?module=G4&topic=1#ai-anthropic");
  const model=page.locator('#ai-anthropic [data-inline-term="model_context_window_exceeded"]').first();
  await expect(model).toBeVisible();
  await model.scrollIntoViewIfNeeded();
  if(info.project.name==="mobile")await model.tap();else await model.hover();
  const dialog=page.getByRole("dialog",{name:"model_context_window_exceeded",exact:true});
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("link").first()).toBeVisible();
  await page.screenshot({path:info.outputPath("inline-context-window-error.png")});
  await dialog.getByRole("button",{name:/Đóng giải thích/}).click();
  await expect(dialog).not.toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test("best practice has practical gates and primary links across every topic",async({page},info)=>{
  test.setTimeout(120_000);
  const modules:[string,number][]=[["00",6],["G1",4],["G2",7],["G3",6],["G4",8],["G5",4],["G6",4],["G7",4],["G8",4],["G9",6],["10",4]];
  for(const [module,count] of modules){
    const topics=info.project.name==="desktop"?Array.from({length:count},(_,i)=>i+1):[1];
    for(const topic of topics){
      await page.goto(`/ai-engineering?module=${module}&topic=${topic}#ai-best-practice`);
      const panel=page.locator(`[data-best-practice="${module}/${topic}"]`);
      await expect(panel).toBeVisible();
      for(const part of ["action","mechanism","failure","check"])await expect(panel.locator(`[data-practice-kind="${part}"] [data-reading-row]`).first()).toBeVisible();
      expect(await panel.getByRole("link").count()).toBeGreaterThanOrEqual(1);
      await expect(panel.getByRole("link").first()).toHaveAttribute("href",/^https:\/\//);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
      if(module==="G8"&&topic===1){await panel.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath("harness-best-practice.png")});}
    }
  }
});

test("authored knowledge bullets remain separate on desktop and mobile in both themes", async ({page}, info) => {
  await page.goto("/ai-engineering?module=10&topic=1#ai-theory-review");
  await page.locator('#ai-theory [data-theory-part="terms"] > summary').click();
  const passage=page.locator('#ai-theory [data-theory-part="terms"] [data-technical-passage]').first();
  await expect(passage).toBeVisible();
  const rows=passage.locator(":scope > [data-reading-row]");
  await expect(rows).toHaveCount(4);
  await expect(rows.nth(0)).toContainText("Vision-language");
  await expect(rows.nth(1)).toContainText("Image generation");
  await expect(rows.nth(1)).not.toContainText("Vision-language");
  expect(await passage.evaluate(el => getComputedStyle(el).listStyleType)).toBe("disc");
  expect(await rows.first().evaluate(el => getComputedStyle(el).display)).toBe("list-item");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({path:info.outputPath("authored-bullets-light.png"),fullPage:true});
  await page.evaluate(()=>document.documentElement.classList.add("dark"));
  await page.screenshot({path:info.outputPath("authored-bullets-dark.png"),fullPage:true});
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("recovery explanation has complete capitalized reading bullets", async ({page}, info) => {
  await page.goto("/ai-engineering?module=G4&topic=2#ai-deep-dive");
  await page.getByText("Tự luận mở rộng (tùy chọn)",{exact:true}).click();
  const answer=page.locator("#ai-deep-dive details").nth(2);
  await expect(answer).not.toHaveAttribute("open","");
  await answer.locator("summary").click();
  const rows=answer.locator("[data-reading-row]");
  await expect(rows.nth(0)).toHaveText("Lookup theo idempotency key, verify payload phù hợp.");
  await expect(rows.nth(1)).toHaveText("Nếu đã tạo đúng thì cập nhật checkpoint, không tạo mới.");
  await expect(rows.nth(0).locator('[data-inline-term="Idempotency key"]')).toBeVisible();
  await expect(rows.nth(1).locator('[data-inline-term="Checkpoint"]')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await answer.screenshot({path:info.outputPath("recovery-bullets-corrected.png")});
});

test("worked challenges have separate scenario, request, ordered solution and validation across modules",async({page}, info)=>{
  test.setTimeout(180_000);
  const modules:[string,number][]=[["00",6],["G1",4],["G2",7],["G3",6],["G4",8],["G5",4],["G6",4],["G7",4],["G8",4],["G9",6],["10",4]];
  for(const [module,count] of modules){
    const topics=info.project.name==="desktop"?Array.from({length:count},(_,i)=>i+1):module==="G4"?[1,2]:[1];
    for(const topic of topics){
      await page.goto(`/ai-engineering?module=${module}&topic=${topic}#ai-challenge`);
      const panel=page.locator(`[data-worked-challenge="${module}/${topic}"]`);
      await expect(panel).toBeVisible();
      await expect(panel.locator('[data-case-part="scenario"]')).toBeVisible();
      await expect(panel.locator('[data-case-part="question"]')).toBeVisible();
      await expect(panel.locator('[data-case-part="question"] button')).toHaveCount(0);
      const answer=panel.locator('[data-case-part="answer"]');
      const verify=panel.locator('[data-case-part="verification"]');
      const production=panel.locator('[data-case-part="production"]');
      const transfer=panel.locator('[data-case-part="transfer"]');
      const transferAnswer=transfer.locator('[data-case-part="transfer-answer"]');
      await expect(panel.locator("details[open]")).toHaveCount(0);
      await expect(answer.locator('[data-case-part="risk"]')).toBeHidden();
      await expect(verify.locator('[data-case-part="check"]')).toBeHidden();
      await expect(production.locator('[data-case-part="advanced"]')).toBeHidden();
      await panel.getByText("Xem gợi ý",{exact:true}).click();
      await expect(answer.locator('[data-case-part="risk"]')).toBeHidden();
      await answer.locator(":scope > summary").click();
      for(const part of ["risk","steps"])await expect(answer.locator(`[data-case-part="${part}"]`)).toBeVisible();
      expect(await answer.locator("ol > li").count()).toBeGreaterThanOrEqual(3);
      await expect(verify.locator('[data-case-part="check"]')).toBeHidden();
      await expect(production.locator('[data-case-part="advanced"]')).toBeHidden();
      await expect(transfer.locator('[data-case-part="transfer-question"]')).toBeHidden();
      await verify.locator(":scope > summary").click();
      await expect(verify.locator('[data-case-part="check"]')).toBeVisible();
      await expect(production.locator('[data-case-part="advanced"]')).toBeHidden();
      await expect(answer).toHaveAttribute("open","");
      await production.locator(":scope > summary").click();
      await expect(production.locator('[data-case-part="advanced"]')).toBeVisible();
      await expect(verify).toHaveAttribute("open","");
      await transfer.locator(":scope > summary").click();
      await expect(transfer.locator('[data-case-part="transfer-question"]')).toBeVisible();
      await expect(transferAnswer.locator("[data-reading-row]").first()).toBeHidden();
      await transferAnswer.locator("summary").click();
      await expect(transferAnswer.locator("[data-reading-row]").first()).toBeVisible();
      await transferAnswer.locator("summary").click();
      await expect(transferAnswer.locator("[data-reading-row]").first()).toBeHidden();
      await transfer.locator(":scope > summary").click();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
      if(module==="G4"&&topic===2){
        await expect(answer).toContainText("ngày 13");
        await expect(production.getByRole("link",{name:/Transactional outbox/})).toBeVisible();
        await expect(verify).toContainText("Hai worker");
        const glossary=production.getByRole("region",{name:"Thuật ngữ trọng tâm"});
        const chip=glossary.getByRole("button",{name:"Checkpoint",exact:true});
        await chip.scrollIntoViewIfNeeded();
        if(info.project.name==="mobile") await chip.tap(); else await chip.hover();
        const definition=page.getByRole("dialog",{name:"Checkpoint",exact:true});
        await expect(definition).toBeVisible();
        await definition.getByRole("button",{name:/Đóng giải thích/}).click();
        await expect(definition).not.toBeVisible();
        await answer.locator(":scope > summary").click();
        await verify.locator(":scope > summary").click();
        await production.locator(":scope > summary").click();
        await transfer.scrollIntoViewIfNeeded();
        await page.screenshot({path:info.outputPath("worked-collapsed-light.png")});
        await answer.locator(":scope > summary").click();
        await answer.locator('[data-case-part="steps"] h4').scrollIntoViewIfNeeded();
        await page.screenshot({path:info.outputPath("worked-recovery-light.png")});
        await page.evaluate(()=>document.documentElement.classList.add("dark"));
        await page.screenshot({path:info.outputPath("worked-recovery-dark.png")});
        expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
        await page.evaluate(()=>document.documentElement.classList.remove("dark"));
      }
    }
  }
});

test("all theory lessons connect concepts, reasons, mechanisms, examples and limits in four navigation groups",async({page},info)=>{
  test.setTimeout(180_000);
  const modules:[string,number][]=[["00",6],["G1",4],["G2",7],["G3",6],["G4",8],["G5",4],["G6",4],["G7",4],["G8",4],["G9",6],["10",4]];
  for(const [module,count] of modules){
    const topics=info.project.name==="desktop"?Array.from({length:count},(_,i)=>i+1):module==="G4"?[1,3]:[1];
    for(const topic of topics){
      await page.goto(`/ai-engineering?module=${module}&topic=${topic}#ai-theory`);
      const panel=page.locator(`[data-theory-lesson="${module}/${topic}"]`);
      await expect(panel).toBeVisible();
      const blocks=panel.locator("[data-theory-part]");
      expect(await blocks.evaluateAll(els=>els.map(el=>el.getAttribute("data-theory-part")))).toEqual(["nature","why","mechanism","example","application","when-use","when-avoid","limits","misconceptions","check","terms"]);
      const theoryDiagram=panel.locator(`[data-theory-diagram="${module}/${topic}"]`);
      await expect(theoryDiagram).toBeVisible();
      const image=theoryDiagram.getByRole("region",{name:"Sơ đồ Archify chủ đề"}).getByRole("img");
      await expect(image).toBeVisible();
      const asset=module==="G4"?"A0"+topic:"topic-"+module+"-"+String(topic).padStart(2,"0");
      await expect(image).toHaveAttribute("src","/ai-engineering/diagrams/"+asset+"-light.svg");
      await expect(panel.locator("[data-theory-case-preview]")).not.toHaveAttribute("open","");
      const practical=page.locator(`[data-practical-case="${module}/${topic}"]`);
      await expect(practical).toHaveCount(1);
      await expect(practical.locator("[data-case-part=processing] li")).toHaveCount(3);
      for(const part of ["nature","why","mechanism"])await expect(panel.locator(`[data-theory-part="${part}"]`)).toBeVisible();
      for(const part of ["example","application","limits","misconceptions","check","terms"])await expect(panel.locator(`[data-theory-part="${part}"]`)).toBeHidden();
      const book=page.getByRole("navigation",{name:"Lật trang trong mục"});
      await expect(panel.locator("[data-reading-page]:visible")).toHaveCount(1);
      await expect(book.getByRole("button",{name:"Trang trước"})).toBeDisabled();
      await book.getByRole("link",{name:"Trang tiếp theo"}).click();
      await expect(panel.locator('[data-reading-page="ai-theory-example"]')).toBeVisible();
      for(const part of ["example","application","when-use","when-avoid","limits","misconceptions","check"])await expect(panel.locator(`[data-theory-part="${part}"]`)).toBeVisible();
      await expect(panel.locator('[data-theory-part="mechanism"]')).toBeHidden();
      await book.getByRole("link",{name:"Trang tiếp theo"}).click();
      await expect(panel.locator('[data-reading-page="ai-theory-review"]')).toBeVisible();
      await expect(book.getByRole("button",{name:"Trang tiếp theo"})).toBeDisabled();
      await expect(panel.locator('[data-theory-part="example"]')).toBeHidden();
      const terms=panel.locator('[data-theory-part="terms"]');
      await expect(terms).not.toHaveAttribute("open","");
      await expect(terms.locator("[data-reading-row]").first()).toBeHidden();
      await expect(panel.getByRole("region",{name:"Thuật ngữ trọng tâm"})).toBeVisible();
      await expect(panel.locator('[data-theory-part="misconceptions"]')).toContainText("Ngộ nhận:");
      await expect(panel.locator('[data-theory-part="misconceptions"]')).toContainText("Hiểu đúng:");
      expect(await panel.locator('[data-theory-part="mechanism"] ol > li').count()).toBeGreaterThanOrEqual(3);
      const menu=page.getByRole("navigation",{name:"Trong bài học"});
      await expect(menu.locator("[data-lesson-group]")).toHaveCount(4);
      await expect(menu.getByRole("group",{name:"Hiểu kiến thức"}).getByRole("link",{name:"Lý thuyết & vận hành",exact:true})).toHaveAttribute("aria-current","location");
      expect(await menu.locator("a").count()).toBe(await page.locator("[data-lesson-part]").count());
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
      if(module==="G4"&&topic===3){
        const example=panel.locator('[data-theory-part="example"]');
        for(const term of ["Trial","outcome","Grader","8 câu","fail"])await expect(example).toContainText(term);
        await expect(menu.getByRole("group",{name:"Áp dụng"}).getByRole("link")).toHaveText(["Thực chiến","Best practice"]);
        await expect(menu.locator("[data-lesson-purpose]")).toContainText("điều dễ hiểu sai");
        await menu.scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath("theory-menu.png")});
        await menu.getByRole("link",{name:"Lý thuyết & vận hành",exact:true}).click();
        await panel.locator('[data-theory-part="mechanism"] > h4').scrollIntoViewIfNeeded();
        await page.screenshot({path:info.outputPath("eval-theory-light.png")});
        await page.evaluate(()=>document.documentElement.classList.add("dark"));
        await book.getByRole("link",{name:"Trang tiếp theo"}).click();
        await panel.locator('[data-theory-part="misconceptions"] h4').scrollIntoViewIfNeeded();await page.screenshot({path:info.outputPath("eval-theory-dark.png")});
        await page.evaluate(()=>document.documentElement.classList.remove("dark"));
      }
    }
  }
});

test("practical examples teach the full case and preserve real lab navigation", async ({page}, info) => {
  await page.goto("/ai-engineering?module=G4&topic=5#ai-example");
  const example=page.locator("[data-practical-case]");
  await expect(example).toBeVisible();
  expect(await example.locator("[data-case-part]").evaluateAll(els=>els.map(e=>e.getAttribute("data-case-part")))).toEqual(["scenario","input","processing","output","why","wrong"]);
  await expect(example.locator("[data-case-part=processing] li")).toHaveCount(3);
  await expect(example.locator("[data-case-part=processing]")).toContainText("session đã xác thực");
  await expect(example.locator("[data-case-part=wrong]")).toContainText("Context A chứa A2");
  await expect(example.getByRole("link",{name:"Mở Thử thách"})).toBeVisible();
  await expect(page.getByRole("navigation",{name:"Trong bài học"}).getByRole("link",{name:"Thực chiến",exact:true})).toHaveCount(0);
  await example.scrollIntoViewIfNeeded();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await example.screenshot({path:info.outputPath("practical-memory-light.png")});
  await page.locator("html").evaluate(el=>el.classList.add("dark"));
  await example.screenshot({path:info.outputPath("practical-memory-dark.png")});
  await page.goto("/ai-engineering?module=G4&topic=3#ai-example");
  await expect(example.locator("[data-case-part=output]")).toContainText("10 câu");
  await expect(example.locator("[data-case-part=observation]")).toContainText("DB chỉ có 8 câu");
  await expect(example.locator("[data-case-part=observation]")).toContainText("trial FAIL");
  const note=example.getByText("Đọc thêm: ghi chú kỹ thuật liên quan",{exact:true});
  await expect(note).toBeVisible();
  await expect(note.locator("..")).not.toHaveAttribute("open","");
  await note.click();
  await expect(note.locator("..")).toContainText("pass@3");
  await example.getByRole("link",{name:"Mở Thực chiến"}).click();
  await expect(page.locator("#ai-practice")).toBeVisible();
  await expect(page.getByRole("heading",{name:"Thực hành & kiểm chứng"})).toBeVisible();
});

test("theory integrates the same interactive Archify diagram and practical workflow without leaving the lesson",async({page},info)=>{
  await page.goto("/ai-engineering?module=G4&topic=1#ai-theory");
  const theory=page.locator("#ai-theory");
  const diagram=theory.getByRole("region",{name:"Sơ đồ Archify chủ đề"});
  await expect(diagram).toBeVisible();
  await expect(theory.getByRole("list",{name:"Các ý chính của cơ chế"})).toBeVisible();
  const preview=diagram.getByRole("button",{name:/Mở sơ đồ Agent loop/});
  await preview.scrollIntoViewIfNeeded();
  await expect.poll(()=>preview.locator("img").evaluate((el:HTMLImageElement)=>el.naturalWidth)).toBeGreaterThan(0);
  await preview.getByText("Mở sơ đồ Archify",{exact:true}).click();
  const viewer=page.getByRole("dialog",{name:"Agent loop: quan sát, quyết định, hành động"});
  await expect(viewer).toBeVisible();
  await viewer.getByRole("button",{name:"Phóng to"}).click();
  await expect(viewer.getByLabel("Mức phóng to")).toHaveText("125%");
  await viewer.getByRole("button",{name:"Quay lại bài học"}).click();
  await expect(viewer).toBeHidden();
  await expect(preview).toBeFocused();
  await expect(page).toHaveURL(/#ai-theory$/);
  const mechanism=theory.locator('[data-theory-part="mechanism"]');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const layout=await mechanism.locator("[data-theory-visual]").boundingBox();
  const explanation=await theory.getByRole("list",{name:"Các ý chính của cơ chế"}).boundingBox();
  expect(layout).not.toBeNull();
  expect(explanation).not.toBeNull();
  expect(layout!.y).toBeGreaterThan(explanation!.y);
  await mechanism.scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath("theory-visual-light.png")});
  await page.locator("html").evaluate(el=>el.classList.add("dark"));
  await expect(diagram.getByRole("img")).toHaveAttribute("src","/ai-engineering/diagrams/A01-dark.svg");
  await page.screenshot({path:info.outputPath("theory-visual-dark.png")});
  await page.locator("html").evaluate(el=>el.classList.remove("dark"));
  await page.getByRole("navigation",{name:"Lật trang trong mục"}).getByRole("link",{name:"Trang tiếp theo"}).click();
  const casePreview=theory.locator("[data-theory-case-preview]");
  await expect(casePreview).not.toHaveAttribute("open","");
  await casePreview.getByText("Theo dõi cách xử lý qua ví dụ thực tế",{exact:true}).click();
  await expect(casePreview.getByRole("list",{name:"Các bước xử lý trong ví dụ thực tế"}).getByRole("listitem")).toHaveCount(3);
  const previewSteps=await casePreview.getByRole("list",{name:"Các bước xử lý trong ví dụ thực tế"}).getByRole("listitem").allTextContents();
  await casePreview.getByRole("link",{name:/Xem đầu vào, kết quả/}).click();
  await expect(page.locator("#ai-example")).toBeVisible();
  const fullSteps=await page.locator("[data-case-part=processing] li").allTextContents();
  expect(previewSteps).toEqual(fullSteps);
  await page.goBack();
  await expect(theory).toBeVisible();
  await page.getByRole("navigation",{name:"Lật trang trong mục"}).getByRole("link",{name:"Trang trước"}).click();
  await theory.getByText("Đọc thêm: Luồng kỹ thuật từng bước",{exact:true}).click();
  await expect(theory.locator("#ai-steps > ol")).toBeVisible();
  await expect(page).toHaveURL(/#ai-theory$/);
  await expect(page.locator('figure[aria-labelledby="topic-diagram-title"]')).toHaveCount(1);
  await expect(page.locator('figure[aria-labelledby="topic-diagram-title"]')).toBeVisible();
  await expect(page.locator('figure[aria-labelledby="topic-diagram-title"]').getByRole("img")).toHaveAttribute("src","/ai-engineering/diagrams/A01-light.svg");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test("book controls stay reachable, change pages independently of lesson, and reveal node contracts", async ({ page }, info) => {
  await page.goto("/ai-engineering?module=G4&topic=1#ai-steps");
  const menu = page.getByRole("navigation", {name:"Trong bài học"});
  const book = page.getByRole("navigation",{name:"Lật trang trong mục"});
  await expect(menu.getByRole("link",{name:"Lý thuyết & vận hành",exact:true})).toHaveAttribute("aria-current","location");
  await expect(menu.getByRole("link",{name:"Vận hành",exact:true})).toHaveCount(0);
  await expect(page.locator('[data-theory-diagram="G4/1"]')).toBeVisible();
  await expect(page.locator('figure[aria-labelledby="topic-diagram-title"]')).toHaveCount(1);
  const preview = page.getByRole("region",{name:"Sơ đồ Archify chủ đề"}).getByRole("button",{name:/^Mở sơ đồ/});
  await preview.getByText("Mở sơ đồ Archify",{exact:true}).click();
  const viewer = page.getByRole("dialog",{name:"Agent loop: quan sát, quyết định, hành động"});
  const trigger = viewer.getByRole("region",{name:"Sơ đồ phóng to có thể cuộn"}).getByRole("button",{name:"Giải thích node Controller",exact:true});
  await trigger.scrollIntoViewIfNeeded(); if(info.project.name==="mobile") await trigger.tap(); else await trigger.click();
  const note = viewer.getByRole("dialog",{name:"Controller",exact:true});
  for(const field of ["Chức năng","Đầu vào (Input)","Đầu ra (Output)","Điều kiện kích hoạt / xử lý"]) await expect(note.getByRole("heading",{name:field,exact:true})).toBeVisible();
  await expect(note).toContainText("còn budget");
  await page.screenshot({path:info.outputPath("book-node-contract.png")});
  const condition=note.getByRole("heading",{name:"Điều kiện kích hoạt / xử lý",exact:true});
  await condition.scrollIntoViewIfNeeded(); await expect(condition).toBeInViewport();
  await page.screenshot({path:info.outputPath("book-node-condition.png")});
  await note.getByRole("button",{name:"Đóng giải thích node"}).click();
  await viewer.getByRole("button",{name:"Quay lại bài học"}).click();
  await page.locator('[data-theory-part="mechanism"]').scrollIntoViewIfNeeded();
  await expect(book).toBeInViewport();
  await book.getByRole("link",{name:"Trang tiếp theo"}).click();
  await expect(page).toHaveURL(/module=G4&topic=1#ai-theory-example$/);
  await expect(page.locator('[data-theory-part="example"]')).toBeVisible();
  await expect(page.locator('[data-theory-part="nature"]')).toBeHidden();
  await expect(book).toBeInViewport();
  await book.getByRole("link",{name:"Trang trước"}).click();
  await expect(page).toHaveURL(/module=G4&topic=1#ai-theory$/);
  await expect(book).toBeInViewport();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({path:info.outputPath("book-reader.png")});
  await expect(book.getByRole("link",{name:"Bài tiếp theo"})).toHaveCount(0);
  const lessonNav=page.getByRole("navigation",{name:"Bài trước và bài tiếp theo"});
  await expect(lessonNav.getByRole("link",{name:"Bài tiếp theo"})).toBeInViewport();
  await expect(lessonNav.getByRole("link",{name:"Bài trước"})).toBeInViewport();
  await lessonNav.getByRole("link",{name:"Bài tiếp theo"}).click();
  await expect(page).toHaveURL(/module=G4&topic=2#lesson-top$/);
});

test("Planning and durable state reads as three small pages inside one section", async ({page},info)=>{
  await page.goto("/ai-engineering?module=G4&topic=2#ai-theory");
  const book=page.getByRole("navigation",{name:"Lật trang trong mục"});
  const menu=page.getByRole("navigation",{name:"Trong bài học"});
  const panel=page.locator('[data-theory-lesson="G4/2"]');
  await expect(book).toContainText("Trang 1/3");
  await expect(panel.locator('[data-theory-part="nature"]')).toBeVisible();
  await expect(panel.locator('[data-theory-part="mechanism"]')).toBeVisible();
  await expect(panel.locator('[data-theory-part="example"]')).toBeHidden();
  await expect(panel.locator('[data-theory-part="terms"]')).toBeHidden();
  await expect(book.getByRole("link")).toHaveCount(1);
  await expect(book.getByRole("button",{name:"Trang trước"})).toBeDisabled();
  await page.screenshot({path:info.outputPath("planning-page-1.png")});
  await book.getByRole("link",{name:"Trang tiếp theo"}).click();
  await expect(page).toHaveURL(/module=G4&topic=2#ai-theory-example$/);
  await expect(book).toContainText("Trang 2/3");
  await expect(panel.locator('[data-theory-part="example"]')).toBeVisible();
  await expect(panel.locator('[data-theory-part="misconceptions"]')).toBeVisible();
  await expect(panel.locator('[data-theory-part="nature"]')).toBeHidden();
  await expect(panel.locator('[data-theory-part="mechanism"]')).toBeHidden();
  await expect(menu.getByRole("link",{name:"Lý thuyết & vận hành",exact:true})).toHaveAttribute("aria-current","location");
  await page.screenshot({path:info.outputPath("planning-page-2.png")});
  await book.getByRole("link",{name:"Trang tiếp theo"}).click();
  await expect(page).toHaveURL(/module=G4&topic=2#ai-theory-review$/);
  await expect(book).toContainText("Trang 3/3");
  await expect(book.getByRole("button",{name:"Trang tiếp theo"})).toBeDisabled();
  await expect(page.locator("#ai-example")).toBeHidden();
  await expect(panel.locator('[data-theory-part="terms"]')).toBeVisible();
  await expect(panel.locator('[data-theory-part="example"]')).toBeHidden();
  await panel.getByText("Tra cứu thuật ngữ chi tiết",{exact:true}).click();
  await expect(panel.locator('[data-theory-part="terms"] [data-reading-row]').nth(1)).toBeVisible();
  await page.screenshot({path:info.outputPath("planning-page-3.png")});
  await page.reload();
  await expect(book).toContainText("Trang 3/3");
  await book.getByRole("link",{name:"Trang trước"}).click();
  await expect(book).toContainText("Trang 2/3");
  await expect(panel.locator("[data-reading-page]:visible")).toHaveCount(1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});


test("page bounds never cross menu sections and lesson navigation is always visible",async({page},info)=>{
  await page.goto("/ai-engineering?module=G4&topic=2#ai-theory");
  const book=page.getByRole("navigation",{name:"Lật trang trong mục"});
  const topics=page.getByRole("navigation",{name:"Bài trước và bài tiếp theo"});
  const menu=page.getByRole("navigation",{name:"Trong bài học"});
  await expect(book.getByRole("button",{name:"Trang trước"})).toBeDisabled();
  await page.locator('[data-theory-diagram="G4/2"]').scrollIntoViewIfNeeded();
  await expect(topics).toBeInViewport();
  await expect(book).toBeInViewport();
  await book.getByRole("link",{name:"Trang tiếp theo"}).click();
  await book.getByRole("link",{name:"Trang tiếp theo"}).click();
  await expect(book.getByRole("button",{name:"Trang tiếp theo"})).toBeDisabled();
  await expect(page).toHaveURL(/module=G4&topic=2#ai-theory-review$/);
  await expect(menu.getByRole("link",{name:"Lý thuyết & vận hành",exact:true})).toHaveAttribute("aria-current","location");
  await page.screenshot({path:info.outputPath("last-page-bounded.png")});
  await topics.getByRole("button",{name:"Mục lục bài học"}).click();
  await openPart(page,"Ví dụ thực tế");
  await expect(book).toHaveCount(0);
  await expect(page.locator("#ai-example")).toBeVisible();
  await expect(topics.getByRole("link",{name:"Bài tiếp theo"})).toBeInViewport();
  await topics.getByRole("link",{name:"Bài tiếp theo"}).click();
  await expect(page).toHaveURL(/module=G4&topic=3#lesson-top$/);
  await expect(page.locator("#ai-scenario")).toBeVisible();
});


test("A08 switches between original run trace and complete regression loop with node evidence", async({page},info)=>{
  await page.goto("/ai-engineering?module=G4&topic=8#ai-theory");
  const panel=page.getByRole("region",{name:"Trace và kiểm chứng bản sửa"});
  const tabs=panel.getByRole("group",{name:"Chọn sơ đồ trace"});
  await expect(tabs.getByRole("button",{name:"01 · Ghi trace của run"})).toHaveAttribute("aria-pressed","true");
  await expect(panel.getByRole("region",{name:"Sơ đồ Archify chủ đề"}).getByRole("img")).toHaveAttribute("src","/ai-engineering/diagrams/A08-light.svg");
  await tabs.getByRole("button",{name:"02 · Kiểm chứng bản sửa"}).click();
  await expect(panel).toContainText("Original trace ID");
  const preview=panel.getByRole("region",{name:"Sơ đồ Archify chủ đề"});
  await expect(preview.getByRole("img")).toHaveAttribute("src","/ai-engineering/diagrams/A08-regression-light.svg");
  await preview.getByRole("button",{name:/Mở sơ đồ/}).getByText("Mở sơ đồ Archify",{exact:true}).click();
  const viewer=page.getByRole("dialog",{name:"Kiểm chứng bản sửa bằng regression",exact:true});
  await expect(viewer).toBeVisible();
  const hit=viewer.getByRole("region",{name:"Sơ đồ phóng to có thể cuộn"}).getByRole("button",{name:"Giải thích node Evaluation gate",exact:true});
  await hit.scrollIntoViewIfNeeded();
  const note=viewer.getByRole("dialog",{name:"Evaluation gate",exact:true});
  if(info.project.name==="mobile")await hit.tap();
  else {await hit.hover();await expect(note).toBeVisible();await hit.click();}
  await expect(note).toBeVisible();
  await expect(note).toContainText("Pass, Fail hoặc Incomplete");
  await expect(note).toContainText("grader độc lập");
  await note.getByRole("heading",{name:"Điều kiện kích hoạt / xử lý",exact:true}).scrollIntoViewIfNeeded();
  await page.screenshot({path:info.outputPath("a08-eval-gate.png")});
  await note.getByRole("button",{name:"Đóng giải thích node"}).click();
  await viewer.getByRole("button",{name:"Quay lại bài học"}).click();
  await page.locator("html").evaluate(el=>el.classList.add("dark"));
  await expect(preview.getByRole("img")).toHaveAttribute("src","/ai-engineering/diagrams/A08-regression-dark.svg");
  await tabs.getByRole("button",{name:"01 · Ghi trace của run"}).click();
  await expect(panel.getByRole("region",{name:"Sơ đồ Archify chủ đề"}).getByRole("img")).toHaveAttribute("src","/ai-engineering/diagrams/A08-dark.svg");
  await expect(page).toHaveURL(/module=G4&topic=8#ai-theory$/);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test("module menu replaces the card grid and stays available while reading", async({page},info)=>{
  const desktop=page.viewportSize()!.width>=1100;
  await page.goto("/ai-engineering");
  const menu=page.getByRole("navigation",{name:"Mục lục module"});
  const links=menu.locator("[data-module-link]");
  await expect(links).toHaveCount(11);
  expect(await links.evaluateAll(elements=>elements.map(e=>e.getAttribute("data-module-link")))).toEqual(["00","G1","G2","G3","G4","G5","G6","G7","G8","G9","10"]);
  await expect(menu.getByRole("link",{name:"G4 Agent",exact:true})).toBeVisible();
  await page.screenshot({path:info.outputPath("module-menu-overview.png")});
  await menu.getByRole("link",{name:"G4 Agent",exact:true}).click();
  await expect(page).toHaveURL(/module=G4&topic=1$/);
  await expect(page.getByRole("heading",{name:"Agent",exact:true})).toBeVisible();
  const active=menu.locator('[data-module-link="G4"]');
  await expect(active).toHaveAttribute("aria-current","page");
  await page.goto("/ai-engineering?module=G4&topic=2#ai-theory");
  await page.locator('[data-theory-diagram="G4/2"]').scrollIntoViewIfNeeded();
  if(desktop){
    await expect(menu).toBeInViewport();
    await expect(active).toBeVisible();
  }else{
    const quick=page.getByRole("navigation",{name:"Bài trước và bài tiếp theo"}).getByRole("button",{name:"Mở menu module"});
    await expect(quick).toBeInViewport();
    await expect(active).not.toBeVisible();
    await quick.click();
    await expect(menu.getByRole("button",{name:"Chọn module"})).toHaveAttribute("aria-expanded","true");
    await expect(active).toBeVisible();
  }
  await page.screenshot({path:info.outputPath("module-menu-reading.png")});
  await menu.getByRole("link",{name:"G9 RAG",exact:true}).click();
  await expect(page).toHaveURL(/module=G9&topic=1$/);
  await expect(page.getByRole("heading",{name:"RAG",exact:true})).toBeVisible();
  await expect(menu.locator('[data-module-link="G9"]')).toHaveAttribute("aria-current","page");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.locator("html").evaluate(el=>el.classList.add("dark"));
  if(!desktop) await menu.getByRole("button",{name:"Chọn module"}).click();
  await page.screenshot({path:info.outputPath("module-menu-dark.png")});
});

test("Subagent theory explains roles, tradeoffs and scoped permission with real tooltips",async({page},info)=>{
 await page.goto("/ai-engineering?module=G4&topic=7#ai-theory");
 const panel=page.locator('[data-theory-lesson="G4/7"]');
 const nature=panel.locator('[data-theory-part="nature"]');
 await expect(nature).toContainText("Agent con");
 const why=panel.locator('[data-theory-part="why"]');
 await expect(why).toBeVisible();
 await expect(why.locator("[data-reading-row]")).toHaveCount(3);
 const parent=nature.locator('[data-inline-term="Parent Agent"]').first();
 await expect(parent).toBeVisible();
 await expect(panel.locator('[data-theory-part="nature"] [data-inline-term="Parent Agent"], [data-theory-part="why"] [data-inline-term="Parent Agent"], [aria-label="Các ý chính của cơ chế"] [data-inline-term="Parent Agent"]')).toHaveCount(1);
 if(info.project.name==="mobile")await parent.tap();else await parent.click();
 const note=page.getByRole("dialog",{name:"Parent Agent",exact:true});
 await expect(note).toBeVisible();
 await expect(note).toContainText("phân chia và tổng hợp");
 await note.getByRole("button",{name:"Đóng giải thích Parent Agent"}).click();
 await nature.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath("subagent-concept-light.png")});
 const book=page.getByRole("navigation",{name:"Lật trang trong mục"});
 await book.getByRole("link",{name:"Trang tiếp theo"}).click();
 const app=panel.locator('[data-theory-part="application"]');
 await expect(app).toBeVisible();
 await expect(app.locator('[data-theory-part="when-avoid"]')).toContainText("phụ thuộc");
 const limits=panel.locator('[data-theory-part="limits"]');
 await expect(limits).toContainText("không tự mở rộng quyền");
 await limits.scrollIntoViewIfNeeded();
 await page.screenshot({path:info.outputPath("subagent-applied-light.png")});
 await page.evaluate(()=>document.documentElement.classList.add("dark"));
 await page.screenshot({path:info.outputPath("subagent-applied-dark.png")});
 const delegation=limits.locator('[data-inline-term="Delegation"]').first();
 await delegation.click();
 await expect(page.getByRole("dialog",{name:"Delegation",exact:true})).toContainText("không tự mở rộng quyền");
 await page.getByRole("button",{name:"Đóng giải thích Delegation"}).click();
 await panel.getByRole("link",{name:"Mở Hỏi sâu"}).click();
 const quiz=page.locator('[data-deep-quiz="G4/7"]');
 await expect(quiz).toBeVisible();
 await quiz.getByRole("radio").nth(quizBank["G4/7"][0].answer).check();
 await quiz.getByRole("button",{name:"Kiểm tra đáp án"}).click();
 await quiz.getByRole("button",{name:"Câu tiếp theo"}).click();
 const answer=quiz.getByRole("radio",{name:/Từ chối bản sửa, kiểm bằng chứng/});
 await expect(answer).toBeVisible();
 await answer.check();
 await quiz.getByRole("button",{name:"Kiểm tra đáp án"}).click();
 await expect(quiz.locator("[data-quiz-feedback]")).toHaveAttribute("data-correct","true");
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test("deep-dive trace question has a complete Vietnamese question rather than clipped shorthand",async({page})=>{
  await page.goto("/ai-engineering?module=G4&topic=8#ai-deep-dive");
  const quiz=page.locator('[data-deep-quiz="G4/8"]');
  await quiz.getByRole("radio").first().check();
  await quiz.getByRole("button",{name:"Kiểm tra đáp án"}).click();
  await quiz.getByRole("button",{name:"Câu tiếp theo"}).click();
  await expect(quiz.getByRole("heading").first()).toContainText("Theo tiêu chí hoàn thành tác vụ, nên đánh giá bản sửa như thế nào?");
  await expect(quiz.getByRole("heading").first()).not.toContainText("Chấm?");
  await expect(quiz.getByRole("radio")).toHaveCount(4);
  await expect(quiz.locator("[data-quiz-feedback]")).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
