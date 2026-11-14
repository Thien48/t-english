// Isolated local browser fixture; never included in the product routes or catalog.
import { createServer } from 'vite';
import { chromium } from '@playwright/test';
import { resolve } from 'node:path';
import { cpus, platform, release } from 'node:os';
import { mkdirSync, writeFileSync, unlinkSync } from 'node:fs';

const root = process.cwd();
const entryPath = resolve(root, 'tests/performance/.japanese-study-benchmark.tsx');
const entry = `
import React, { useLayoutEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { LocaleProvider } from '/src/i18n/locale-provider';
import { JapaneseStudyTable } from '/src/features/japanese/japanese-study-table';
import { catalog } from '/src/features/japanese/catalog';
import '/src/app/design-tokens.css';
const fixture = Array.from({length:300}, (_,i) => ({...catalog[i % catalog.length], id:'fixture-'+i}));
const speech = {playingId:null, loading:false, error:null, speak:()=>{}, stop:()=>{}};
function Benchmark() {
  const [page,setPage] = useState(0);
  useLayoutEffect(() => { requestAnimationFrame(() => requestAnimationFrame(() => {
    window.benchmark = {page, total:fixture.length, rows:document.querySelectorAll('[data-study-row]').length, elapsed:performance.now()-window.renderStart};
  })); }, [page]);
  return <><button id="next" onClick={()=>{window.renderStart=performance.now();setPage(p=>p+1)}}>Next fixture page</button><JapaneseStudyTable items={fixture.slice(page*10,page*10+10)} selected={[]} onToggle={()=>{}} speech={speech}/></>;
}
window.renderStart = performance.now();
createRoot(document.getElementById('root')).render(<LocaleProvider><Benchmark/></LocaleProvider>);
`;
writeFileSync(entryPath, entry);
const server = await createServer({
  configFile: false, root, publicDir: false, logLevel: 'error',
  resolve: { alias: { '@': resolve(root, 'src') }, dedupe: ['react', 'react-dom'] },
  optimizeDeps: { include: ['react', 'react-dom/client', 'react/jsx-runtime', 'lucide-react'] },
  oxc: { jsx: { runtime: 'automatic' } },
  server: { host: '127.0.0.1', port: 3192, strictPort: true },
  plugins: [{ name: 'study-benchmark-fixture',
    configureServer(server) { server.middlewares.use((req, res, next) => {
      if (req.url !== '/') return next();
      res.setHeader('Content-Type', 'text/html');
      res.end('<!doctype html><html lang="vi"><head><title>Controlled study render benchmark</title></head><body><div id="root"></div><script type="module" src="/tests/performance/.japanese-study-benchmark.tsx"></script></body></html>');
    }); },
  }],
});
let browser;
try {
  await server.listen();
  browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => { errors.push(error.message); console.error(error.message); });
  page.on('console', message => { if (message.type() === 'error') console.error(message.text()); });
  page.on('response', response => { if (response.status() >= 400) console.error(response.status(), response.url()); });
  await page.goto('http://127.0.0.1:3192');
  const measurements = [];
  for (let index = 0; index < 30; index++) {
    await page.waitForFunction(index => window.benchmark?.page === index, index).catch(async error => {
      console.error('Benchmark page', index, await page.evaluate(() => ({ result: window.benchmark, text: document.body.innerText.slice(0, 300) })));
      throw error;
    });
    const measurement = await page.evaluate(() => window.benchmark);
    if (measurement.rows !== 10 || measurement.total !== 300) throw Error('Unbounded fixture rendering');
    measurements.push(measurement.elapsed);
    if (index < 29) await page.locator('#next').click();
  }
  if (errors.length) throw Error(errors.join('\n'));
  const sorted = measurements.slice(1).sort((a,b)=>a-b);
  const report = { runtime: process.version, os: platform()+' '+release(), cpu: cpus()[0]?.model, logicalCPUs: cpus().length, browser: browser.version(), fixture: '300 synthetic records cloned from the existing catalog; actual study component, 30 pages, 10 rows each', environment: 'Local Vite development transform, headless Chromium, no CPU throttling; initial module/network load excluded, timing includes commit and two animation frames. Not production or physical-device performance.', initialMs: measurements[0], updateMedianMs: sorted[Math.floor(sorted.length/2)], updateP95Ms: sorted[Math.ceil(sorted.length*.95)-1], maxMs: Math.max(...measurements), measurements };
  mkdirSync(resolve(root, 'test-results/study-performance'), { recursive: true });
  writeFileSync(resolve(root, 'test-results/study-performance/result.json'), JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
} finally { await browser?.close(); await server.close(); unlinkSync(entryPath); }
