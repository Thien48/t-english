import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { test, expect } from "./fixtures";

// PERF-001: JavaScript downloaded by each learning route on a fresh load. Large static course data must only ship
// with the routes that use it. PERF001_OUT=<file> writes the measured table (used for docs/perf/perf-001-route-js.md).
const routes = ["/guest/english", "/guest/reading", "/guest/listening", "/guest/word-sets", "/guest/japanese", "/guest/japanese-riki", "/guest/japanese-vocabulary", "/guest/japanese-grammar", "/guest/japanese-practice", "/guest/japanese-reading", "/guest/japanese-listening", "/guest/japanese-translate"];
// Strings that only occur in the Japanese course data files.
const japaneseMarkers = ["evanclan/OpenJLPT", "\"strokes\":[\"M", "KANJIDIC2"];

test("route JavaScript stays within its course", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "Bytes do not depend on the viewport.");
  test.setTimeout(180_000);
  const rows: { route: string; files: number; bytes: number; japaneseData: boolean }[] = [];
  for (const route of routes) {
    const context = await page.context().browser()!.newContext();
    const fresh = await context.newPage();
    const bodies: Promise<{ size: number; japanese: boolean }>[] = [];
    fresh.on("response", response => {
      if (response.request().resourceType() !== "script" || !response.ok()) return;
      bodies.push(response.body().then(body => { const text = body.toString("utf8"); return { size: body.length, japanese: japaneseMarkers.some(marker => text.includes(marker)) }; }, () => ({ size: 0, japanese: false })));
    });
    await fresh.goto(route, { waitUntil: "networkidle" });
    const scripts = await Promise.all(bodies);
    rows.push({ route, files: scripts.length, bytes: scripts.reduce((sum, item) => sum + item.size, 0), japaneseData: scripts.some(item => item.japanese) });
    await context.close();
  }
  if (process.env.PERF001_OUT) writeFileSync(resolve(process.env.PERF001_OUT), JSON.stringify(rows, null, 2));
  console.log(rows.map(row => `${row.route}\t${row.files}\t${(row.bytes / 1024).toFixed(0)} KiB\t${row.japaneseData}`).join("\n"));
  for (const row of rows) if (!row.route.includes("japanese")) expect(row.japaneseData, `${row.route} ships Japanese course data`).toBe(false);
});
