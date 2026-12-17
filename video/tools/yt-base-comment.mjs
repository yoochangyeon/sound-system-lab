#!/usr/bin/env node
// 우리 유튜브 쇼츠에 기본 댓글(video/shared/base-comment.txt)을 단다(Aside 브라우저). 쓰는 법은 스킬 youtube-upload.
//
//   node video/tools/yt-base-comment.mjs <편 id>          시험: 글을 넣어 보고 「댓글」을 누르지 않는다
//   node video/tools/yt-base-comment.mjs <편 id> --send   실제로 달고 확인한다. 이미 있으면 건너뛴다
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

const CODE = `
const t = await openTab('https://www.youtube.com/watch?v=' + A.id);
try {
  const flat = (s) => (s || '').replace(/\\s+/g, '');
  await t.waitForSelector('ytd-watch-metadata', { timeout: 30000 });
  // 유튜브는 이모지 일부를 그림으로 바꾸므로 글과 그림의 alt를 이어 읽는다
  const look = () => t.evaluate(() => {
    const read = (e) => [...(e?.childNodes || [])].map((n) => n.nodeType === 3 ? n.data : n.alt || read(n)).join('');
    document.querySelector('ytd-comments')?.scrollIntoView();
    return {
      owner: document.querySelector('ytd-watch-metadata ytd-video-owner-renderer a')?.getAttribute('href') || '',
      me: document.querySelector('ytd-comment-simplebox-renderer img')?.alt || '',
      typed: read(document.querySelector('ytd-comment-simplebox-renderer #contenteditable-root')),
      ready: !!document.querySelector('ytd-comments-header-renderer #count'),
      comments: [...document.querySelectorAll('ytd-comment-thread-renderer')].map((x) => (read(x.querySelector('#content-text')))),
    };
  });
  let s = await look();
  for (let i = 0; i < 15 && !(s.ready && s.me); i++) { await t.waitForTimeout(1000); s = await look(); }
  // 댓글 목록은 칸보다 조금 늦게 뜬다
  await t.evaluate(() => new Promise((r) => setTimeout(r, 4000)));
  s = await look();
  if (s.owner !== '/@unmute_please') throw new Error('우리 채널의 영상이 아니다: ' + s.owner);
  if (s.me !== A.channel) throw new Error('선택된 채널이 ' + A.channel + '이 아니다: ' + (s.me || '댓글 칸을 찾지 못했다'));
  const there = (o) => o.comments.some((c) => flat(c) === flat(A.text));
  if (there(s)) console.log('RESULT ' + JSON.stringify({ already: true }));
  else {
    await t.locator('#simplebox-placeholder').first().click();
    const box = t.locator('ytd-comment-simplebox-renderer #contenteditable-root').first();
    await box.click();
    const cdp = await t.newCDPSession();
    await cdp.send('Input.insertText', { text: A.text });
    await t.waitForTimeout(1000);
    const { typed } = await look();
    if (flat(typed) !== flat(A.text)) throw new Error('입력된 글이 다르다: ' + JSON.stringify(typed));
    let placed = false;
    if (A.send) {
      await t.locator('ytd-comment-simplebox-renderer #submit-button button').first().click();
      for (let i = 0; i < 15 && !placed; i++) { await t.evaluate(() => new Promise((r) => setTimeout(r, 1000))); placed = there(await look()); }
    }
    console.log('RESULT ' + JSON.stringify({ typed, placed }));
  }
} finally { await t.close(); }
`;

function main(argv) {
  const send = argv.includes('--send');
  const [ep, ...rest] = argv.filter((a) => a !== '--send');
  if (!ep || rest.length) throw new Error('쓰는 법: yt-base-comment.mjs <편 id> [--send]');
  const url = JSON.parse(readFileSync(join(ROOT, 'video/episodes.json'), 'utf8')).episodes.find((e) => e.id === ep)?.youtubeUrl;
  const id = /\/shorts\/([\w-]{11})$/.exec(url || '')?.[1];
  if (!id) throw new Error(`${ep}: 상황판에 유튜브 주소가 없다`);
  const text = readFileSync(join(ROOT, 'video/shared/base-comment.txt'), 'utf8').trim();
  const title = send ? '유튜브 기본 댓글 달기' : '유튜브 기본 댓글 시험(전송 안 함)';
  let out;
  try {
    out = execFileSync('aside', ['repl', '--agent', 'claude-code', '--title', title, '--file', '-'], { input: `const A = ${JSON.stringify({ id, text, send, channel: '뮤트 좀 풀어주세요' })};\n${CODE}`, encoding: 'utf8', timeout: 180_000, stdio: ['pipe', 'pipe', 'pipe'] });
  } catch (e) {
    throw new Error(`Aside 실행이 실패했다${send ? '. 올라갔을 수도 있으니 다시 보내지 말고 화면을 먼저 확인한다' : ''}\n${e.stdout || ''}${e.stderr || e.message}`);
  }
  const r = JSON.parse(out.split('\n').find((l) => l.startsWith('RESULT '))?.slice(7) || 'null');
  if (!r) throw new Error(`Aside 결과를 읽지 못했다\n${out}`);
  if (r.already) return console.log(`${ep}: 기본 댓글이 이미 있다`);
  if (!send) return console.log(`${ep}: 시험 통과(올리지 않음)\n${r.typed}`);
  if (!r.placed) throw new Error('「댓글」을 눌렀지만 찾지 못했다. 다시 보내지 말고 화면을 먼저 확인한다');
  console.log(`${ep}: 기본 댓글을 달았다`);
}

try { main(process.argv.slice(2)); } catch (e) { console.error(`! ${e.message}`); process.exit(1); }
