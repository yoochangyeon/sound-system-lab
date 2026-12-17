#!/usr/bin/env node
// 기획 승인에 낼 실물 셋(실제 썸네일·영상의 첫 화면·첫 문장)을 스토리보드 맨 위에 넣는다: node video/tools/first-look.mjs <편>
// 쓰는 때는 .claude/agents/video-editor.md 「첫 화면 시안」. 승인받은 시안은 검수가 견주는 기록이라 planning·drafted 에서만 돈다
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '../..');
const OPEN = '<!-- 먼저 볼 것: tools/first-look.mjs 가 쓴다 -->';
const CLOSE = '<!-- /먼저 볼 것 -->';

export function firstLook(html, cover, frame) {
  const line = html.match(/<dt>나레이션<\/dt>\s*<dd>([\s\S]*?)<\/dd>/)?.[1].replace(/<[^>]+>/g, '').trim();
  if (!line) throw new Error('스토리보드 첫 컷에 나레이션이 없다');
  const pic = (src, name) => `<figure style="flex: 1; min-width: 0; margin: 0"><img src="${src}" alt="${name}" style="width: 100%; border-radius: 8px"><figcaption>${name}</figcaption></figure>`;
  const block = `${OPEN}\n<section style="max-width: 560px; margin: 0 0 24px">\n  <h2 style="margin: 0 0 8px; font-size: 18px">먼저 볼 것</h2>\n  <div style="display: flex; gap: 12px">${pic(cover, '썸네일')}${pic(frame, '첫 화면')}</div>\n  <p style="margin: 8px 0 0; font-size: 16px"><b>첫 문장</b> ${line}</p>\n</section>\n${CLOSE}`;
  const [a, b] = [html.indexOf(OPEN), html.indexOf(CLOSE)];
  if (a >= 0 && b > a) return html.slice(0, a) + block + html.slice(b + CLOSE.length);
  if (!html.includes('<body>')) throw new Error('스토리보드에 <body> 가 없다');
  return html.replace('<body>', () => `<body>\n${block}`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    const id = process.argv[2];
    const ep = JSON.parse(readFileSync(join(ROOT, 'video/episodes.json'), 'utf8')).episodes.find((e) => e.id === id);
    if (!ep) throw new Error(`video/episodes.json 에 없는 편이다: ${id || '(빈 값)'}`);
    if (!['planning', 'drafted'].includes(ep.status)) throw new Error(`${id}: 이미 승인받은 편이다(${ep.status}). 시안을 바꾸지 않는다`);
    const board = join(ROOT, 'video/episodes', id, 'storyboard.html');
    const out = join(ROOT, 'video/out', id);
    const [cover, frame] = [join(out, `${id}.cover.png`), join(out, `${id}.first.png`)];
    mkdirSync(out, { recursive: true });
    execFileSync('bash', [join(ROOT, 'video/tools/cover.sh'), id], { stdio: 'inherit' });
    execFileSync('npx', ['remotion', 'still', id, frame, '--frame=0'], { cwd: join(ROOT, 'video/remotion'), stdio: ['ignore', 'ignore', 'inherit'] });
    const jpg = (f) => `data:image/jpeg;base64,${execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', f, '-vf', 'scale=540:-2:flags=lanczos', '-q:v', '5', '-f', 'mjpeg', '-'], { maxBuffer: 16 << 20 }).toString('base64')}`;
    writeFileSync(board, firstLook(readFileSync(board, 'utf8'), jpg(cover), jpg(frame)));
    console.log(`${frame}\n${board}`);
  } catch (e) { console.error(`! ${e.message}`); process.exit(1); }
}
