// 그림 미리보기: node tools/figs/render.mjs Fig2-G01-Source.dc.html → tools/figs/out/<이름>.png
// 캔버스 런타임 없이 HTML만 연다. 글꼴은 로컬 대체 글꼴이라 줄바꿈이 조금 다를 수 있다.
import { chromium } from 'playwright';
import path from 'node:path';
const dir = path.join(path.dirname(new URL(import.meta.url).pathname), 'out');
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
for (const f of process.argv.slice(2)) {
  await p.goto('file://' + path.join(dir, f));
  await p.waitForTimeout(200);
  const h = await p.evaluate(() => document.querySelector('.fg-foot').getBoundingClientRect().bottom + 56);
  await p.screenshot({ path: path.join(dir, f.replace('.dc.html', '.png')), fullPage: true });
  console.log(f, 'content height', Math.round(h));
}
await b.close();
