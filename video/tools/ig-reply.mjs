#!/usr/bin/env node
// 인스타그램 댓글에 답글을 제자리에 단다(Aside 브라우저). 쓰는 법과 규칙은 스킬 instagram-reply.
//
//   node video/tools/ig-reply.mjs list <편 id|게시물 주소>...            댓글과 답글 여부를 읽는다(읽기만)
//   node video/tools/ig-reply.mjs reply <편 id|게시물 주소> <댓글 번호> <글 파일>          시험: 전송 직전에 막는다
//   node video/tools/ig-reply.mjs reply <편 id|게시물 주소> <댓글 번호> <글 파일> --send   실제로 달고 자리를 확인한다
//   node video/tools/ig-reply.mjs base <편 id|게시물 주소> [--send]      기본 댓글(video/shared/base-comment.txt)을 맨 바깥에 단다. 이미 있으면 건너뛴다
//
// 왜 필요한가: 인스타그램 웹은 답글을 보낼 때 댓글 번호(17~18자리)를 숫자로 바꿔 반올림한다(…155 → …156).
// 없는 댓글을 가리키게 되어 답글이 맨 바깥 댓글로 저장된다. 나가는 요청의 번호를 진짜 번호로 바로잡는다.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const ACCOUNT = 'unmute_please_';

/** 게시물 주소의 코드 → 게시물 번호 */
export function mediaId(code) {
  const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  return String([...code].reduce((n, c) => n * 64n + BigInt(abc.indexOf(c)), 0n));
}

/**
 * 나가는 댓글 요청을 살펴 번호를 바로잡는다. 브라우저 쪽에도 글자로 넣으므로 바깥 것을 쓰지 않는다.
 * 댓글 요청이 아니면 null, 보내도 되면 { ok: true, body }, 아니면 { ok: false, why }.
 */
export function fixReply(body, pk, text) {
  let dec;
  try { dec = decodeURIComponent(body.replace(/\+/g, ' ')); } catch { dec = body; }
  if (!dec.includes('comment_text') && !dec.includes(text)) return null;
  const id = (s) => (/"replied_to_comment_id":"?(\d+)"?/.exec(s) || [])[1];
  const before = id(dec);
  const rounded = String(Number(pk));
  if (before !== pk && before !== rounded) return { ok: false, before, why: '다른 댓글을 가리키거나 댓글 번호가 없다' };
  if (!dec.includes('"comment_text":' + JSON.stringify(text))) return { ok: false, before, why: '나가는 글이 다르다' };
  const fixed = body.split(rounded).join(pk);
  if (id(decodeURIComponent(fixed.replace(/\+/g, ' '))) !== pk) return { ok: false, before, why: '번호를 바로잡지 못했다' };
  return { ok: true, before, body: fixed };
}

/** 나가는 요청이 이 글을 맨 바깥에 다는 댓글인지 본다. 댓글 요청이 아니면 null. 브라우저 쪽에도 글자로 넣는다 */
export function checkBase(body, text) {
  let dec;
  try { dec = decodeURIComponent(body.replace(/\+/g, ' ')); } catch { dec = body; }
  if (!dec.includes('comment_text')) return null;
  if (/"?replied_to_comment_id"?[:=]"?\d/.test(dec)) return { ok: false, why: '다른 댓글에 다는 답글이다' };
  const json = /"comment_text":("(?:[^"\\]|\\.)*")/.exec(dec);
  const out = json ? JSON.parse(json[1]) : new URLSearchParams(body).get('comment_text');
  return out === text ? { ok: true } : { ok: false, why: '나가는 글이 다르다' };
}

/** 편 id 나 주소 → 게시물 코드 */
function codeOf(ref) {
  let url = ref;
  if (!ref.includes('/')) {
    const ep = JSON.parse(readFileSync(join(ROOT, 'video/episodes.json'), 'utf8')).episodes.find((e) => e.id === ref);
    if (!ep?.instagramUrl) throw new Error(`${ref}: 상황판에 인스타그램 주소가 없다`);
    url = ep.instagramUrl;
  }
  const m = /instagram\.com\/(?:p|reel|reels)\/([\w-]+)/.exec(url);
  if (!m) throw new Error(`인스타그램 게시물 주소가 아니다: ${ref}`);
  return m[1];
}

// 여기부터 브라우저(aside repl)에서 도는 코드. 두 명령이 같이 쓰는 읽기 함수
const READ = `
const readComments = (t, media) => t.evaluate(async (media) => {
  const get = async (p) => {
    const r = await fetch(p, { headers: { 'X-IG-App-ID': '936619743392459' }, credentials: 'include' });
    if (!r.ok) throw new Error('댓글을 읽지 못했다: HTTP ' + r.status);
    // 큰 번호를 숫자로 읽으면 반올림되므로 글자로 바꿔 읽는다
    return JSON.parse((await r.text()).replace(/:(\\d{16,})(?=[,}\\]])/g, ':"$1"'));
  };
  const pick = (c) => ({ pk: String(c.pk), user: c.user.username, text: c.text, at: c.created_at, parent: c.parent_comment_id ? String(c.parent_comment_id) : null });
  const base = '/api/v1/media/' + media + '/comments/';
  const out = { comments: [], partial: false };
  let min = '';
  for (let n = 0; n < 20; n++) {
    const j = await get(base + '?can_support_threading=true&permalink_enabled=false' + (min ? '&min_id=' + encodeURIComponent(min) : ''));
    if (n === 0) { out.owner = j.caption?.user?.username; out.ownerId = String(j.caption?.user?.pk); out.total = j.comment_count; }
    for (const c of j.comments) {
      if (out.comments.some((x) => x.pk === String(c.pk))) continue;
      const row = { ...pick(c), replies: [] };
      if (c.child_comment_count > 0) {
        const k = await get(base + row.pk + '/child_comments/');
        row.replies = k.child_comments.map(pick);
        if (k.has_more_head_child_comments || k.has_more_tail_child_comments) out.partial = true;
      }
      out.comments.push(row);
    }
    if (!j.has_more_comments && !j.has_more_headload_comments) break;
    if (!j.next_min_id || j.next_min_id === min) { out.partial = true; break; }
    min = j.next_min_id;
    if (n === 19) out.partial = true;
  }
  out.me = (/ds_user_id=(\\d+)/.exec(document.cookie) || [])[1] || null;
  return out;
}, media);
const openPost = async (code) => { const t = await openTab('https://www.instagram.com/p/' + code + '/'); await sleep(3000); return t; };
const done = (o) => console.log('RESULT ' + JSON.stringify(o));
`;

const LIST = `
const t = await openPost(A.code);
try { done(await readComments(t, A.media)); } finally { await closeTab(t); }
`;

const REPLY = `
const t = await openPost(A.code);
try {
  const before = await readComments(t, A.media);
  if (before.owner !== A.account || before.me !== before.ownerId) throw new Error('우리 게시물이 아니거나 ' + A.account + ' 계정으로 로그인돼 있지 않다');
  // 묶음: 맨 바깥 댓글과 그 답글들. 답할 글은 바깥 댓글일 수도, 그 아래 답글일 수도 있다
  const thread = before.comments.find((c) => c.pk === A.pk || c.replies.some((r) => r.pk === A.pk));
  if (!thread) throw new Error('이 게시물에 그 번호의 댓글이 없다');
  const target = thread.pk === A.pk ? thread : thread.replies.find((r) => r.pk === A.pk);
  if (target.user === A.account) throw new Error('우리가 쓴 댓글이다');
  if (thread.replies.some((r) => r.user === A.account && r.at > target.at)) throw new Error('그 댓글 뒤에 이미 우리가 답글을 달았다');
  const full = '@' + target.user + ' ' + A.text;

  // 번호와 글이 정확할 때만, 한 번만 내보낸다. 시험이면 모두 막는다
  const cdp = await t.newCDPSession();
  const log = [];
  let sent = false;
  cdp.on('Fetch.requestPaused', async (p) => {
    const r = fixReply(p.request.postData || '', A.pk, full);
    if (!r) return cdp.send('Fetch.continueRequest', { requestId: p.requestId }).catch(() => {});
    const go = r.ok && A.send && !sent;
    log.push({ before: r.before, ok: r.ok, why: r.why, sent: go });
    if (!go) return cdp.send('Fetch.failRequest', { requestId: p.requestId, errorReason: 'Aborted' });
    sent = true;
    await cdp.send('Fetch.continueRequest', { requestId: p.requestId, postData: Buffer.from(r.body, 'utf8').toString('base64') });
  });
  await cdp.send('Fetch.enable', { patterns: [{ urlPattern: '*instagram.com/*', requestStage: 'Request' }] });

  // 그 댓글의 「답글 달기」를 찾는다. 잘못 골라도 위에서 번호가 달라 막힌다
  const mark = () => t.evaluate(({ user, text }) => {
    const flat = (s) => s.replace(/\\s+/g, '');
    for (const b of document.querySelectorAll('button, [role=button]')) {
      if (b.innerText.trim() !== '답글 달기') continue;
      for (let e = b.parentElement, i = 0; e && i < 12; e = e.parentElement, i++) {
        if ([...e.querySelectorAll('[role=button], button')].filter((x) => x.innerText.trim() === '답글 달기').length > 1) break;
        if (e.querySelector('a[href="/' + user + '/"]') && flat(e.innerText).includes(flat(text).slice(0, 40))) { b.setAttribute('data-ig-reply', '1'); return true; }
      }
    }
    return false;
  }, { user: target.user, text: target.text });
  // 답글 묶음은 하나가 펼쳐진 것을 보고 다음을 누른다. 좌표로 누르면 둘째부터 닿지 않아 요소를 직접 누른다
  const find = async () => {
    const folded = t.getByRole('button', { name: /답글 \\d+개 (모두 )?보기/ });
    const open = t.getByRole('button', { name: '답글 모두 숨기기' });
    for (let n = target === thread ? 0 : await folded.count(); n > 0 && !(await mark()); n--) {
      const was = await open.count();
      await folded.first().evaluate((b) => b.click());
      for (let i = 0; i < 10 && (await open.count()) <= was; i++) await t.evaluate(() => new Promise((r) => setTimeout(r, 500)));
    }
    return mark();
  };
  let found = await find();
  for (let i = 0; !found && i < 10; i++) {
    const more = t.getByRole('button', { name: /댓글 더 (읽어들이기|보기)/ }).first();
    if (!(await more.count())) break;
    await more.click();
    found = await find();
  }
  if (!found) throw new Error('화면에서 그 댓글의 「답글 달기」를 찾지 못했다');
  await t.locator('[data-ig-reply]').first().click();

  // 자동으로 생긴 「@이름 」은 건드리지 않고 그 뒤에 글만 넣는다
  const box = t.locator('form textarea').first();
  const tag = await box.inputValue();
  if (tag !== '@' + target.user + ' ') throw new Error('입력창에 자동 태그가 없다: ' + JSON.stringify(tag));
  await cdp.send('Input.insertText', { text: A.text });
  await t.waitForTimeout(800);
  if ((await box.inputValue()) !== full) throw new Error('입력된 글이 다르다');
  await t.locator('form').getByRole('button', { name: '게시', exact: true }).click();
  for (let i = 0; i < 10 && !log.length; i++) await t.waitForTimeout(500);

  // 자리 확인: 그 댓글 아래에 우리 글이 있어야 한다
  let placed = false, outside = null;
  for (let i = 0; sent && !placed && i < 5; i++) {
    await t.waitForTimeout(2000);
    const after = await readComments(t, A.media);
    placed = !!after.comments.find((c) => c.pk === thread.pk)?.replies.some((r) => r.user === A.account && r.text === full);
    outside = after.comments.find((c) => c.user === A.account && c.text === full)?.pk || null;
  }
  done({ to: target.user, text: full, log, sent, placed, outside });
} finally { await closeTab(t); }
`;

const BASE = `
const t = await openPost(A.code);
try {
  const mine = (o) => o.comments.filter((c) => c.user === A.account && c.text.trim() === A.text);
  const before = await readComments(t, A.media);
  if (before.owner !== A.account || before.me !== before.ownerId) throw new Error('우리 게시물이 아니거나 ' + A.account + ' 계정으로 로그인돼 있지 않다');
  if (mine(before).length) done({ already: true });
  else if (before.partial) throw new Error('댓글을 일부만 읽어 이미 달렸는지 알 수 없다');
  else {
    // 글이 정확할 때만, 한 번만 내보낸다. 시험이면 모두 막는다
    const cdp = await t.newCDPSession();
    const log = [];
    let sent = false;
    cdp.on('Fetch.requestPaused', async (p) => {
      const r = checkBase(p.request.postData || '', A.text);
      if (!r) return cdp.send('Fetch.continueRequest', { requestId: p.requestId }).catch(() => {});
      const go = r.ok && A.send && !sent;
      log.push({ ok: r.ok, why: r.why, sent: go });
      if (!go) return cdp.send('Fetch.failRequest', { requestId: p.requestId, errorReason: 'Aborted' });
      sent = true;
      await cdp.send('Fetch.continueRequest', { requestId: p.requestId });
    });
    await cdp.send('Fetch.enable', { patterns: [{ urlPattern: '*instagram.com/*', requestStage: 'Request' }] });
    const box = t.locator('form textarea').first();
    await box.click();
    if ((await box.inputValue()) !== '') throw new Error('댓글 칸이 비어 있지 않다');
    await cdp.send('Input.insertText', { text: A.text });
    await t.waitForTimeout(800);
    if ((await box.inputValue()) !== A.text) throw new Error('입력된 글이 다르다');
    await t.locator('form').getByRole('button', { name: '게시', exact: true }).click();
    for (let i = 0; i < 10 && !log.length; i++) await t.waitForTimeout(500);
    let placed = false;
    for (let i = 0; sent && !placed && i < 15; i++) {
      await t.waitForTimeout(2000);
      placed = mine(await readComments(t, A.media)).length === 1;
    }
    done({ log, sent, placed });
  }
} finally { await closeTab(t); }
`;

function aside(title, args, code) {
  const src = `const A = ${JSON.stringify(args)};\n${fixReply.toString()}\n${checkBase.toString()}\n${READ}\n${code}`;
  let out;
  try {
    out = execFileSync('aside', ['repl', '--agent', 'claude-code', '--title', title, '--file', '-'], { input: src, encoding: 'utf8', timeout: 180_000, stdio: ['pipe', 'pipe', 'pipe'] });
  } catch (e) {
    throw new Error(`Aside 실행이 실패했다\n${e.stdout || ''}${e.stderr || e.message}`);
  }
  const line = out.split('\n').find((l) => l.startsWith('RESULT '));
  if (!line) throw new Error(`Aside 결과를 읽지 못했다\n${out}`);
  return JSON.parse(line.slice(7));
}

function main([cmd, ...rest]) {
  const send = rest.includes('--send');
  const args = rest.filter((a) => a !== '--send');
  if (cmd === 'list' && args.length) {
    for (const ref of args) {
      const code = codeOf(ref);
      const r = aside('인스타그램 댓글 읽기(읽기만)', { code, media: mediaId(code) }, LIST);
      console.log(`\n## ${ref} (댓글 수 ${r.total}${r.partial ? ', 일부만 읽음' : ''})`);
      for (const c of r.comments) {
        const ours = c.replies.filter((x) => x.user === ACCOUNT).map((x) => x.at);
        for (const x of [c, ...c.replies]) {
          const state = x.user === ACCOUNT ? '우리  ' : ours.some((at) => at > x.at) ? '답함  ' : '답 없음';
          console.log(`${state} ${x.pk} ${x === c ? '' : '└ '}${x.user}: ${x.text.replace(/\s+/g, ' ')}`);
        }
      }
    }
    return;
  }
  if (cmd === 'reply' && args.length === 3 && /^\d{15,}$/.test(args[1])) {
    const code = codeOf(args[0]);
    const text = readFileSync(args[2], 'utf8').trim();
    if (!text || text.startsWith('@')) throw new Error('글이 비었거나 @로 시작한다. 태그는 인스타그램이 자동으로 붙이니 본문만 쓴다');
    const r = aside(send ? '승인된 답글 달기' : '답글 시험(전송 막음)', { code, media: mediaId(code), pk: args[1], text, send, account: ACCOUNT }, REPLY);
    console.log(JSON.stringify(r.log));
    if (!r.log.length) throw new Error('댓글 요청이 나가지 않았다');
    if (!r.log[0].ok) throw new Error(`보내지 않고 막았다: ${r.log[0].why}`);
    if (!send) return console.log(`시험 통과(올리지 않음). 나갈 번호 ${r.log[0].before} → ${args[1]}\n${r.text}`);
    if (!r.placed) throw new Error(r.outside ? `맨 바깥 댓글로 달렸다(번호 ${r.outside}). 지우기 전에 사용자에게 묻는다` : '보냈지만 답글 자리에서 찾지 못했다. 다시 보내지 말고 list 로 확인한다');
    return console.log(`답글이 ${r.to} 댓글 아래에 달렸다\n${r.text}`);
  }
  if (cmd === 'base' && args.length === 1) {
    const code = codeOf(args[0]);
    const text = readFileSync(join(ROOT, 'video/shared/base-comment.txt'), 'utf8').trim();
    const r = aside(send ? '기본 댓글 달기' : '기본 댓글 시험(전송 막음)', { code, media: mediaId(code), text, send, account: ACCOUNT }, BASE);
    if (r.already) return console.log(`${args[0]}: 기본 댓글이 이미 있다`);
    if (!r.log.length) throw new Error('댓글 요청이 나가지 않았다');
    if (!r.log[0].ok) throw new Error(`보내지 않고 막았다: ${r.log[0].why}`);
    if (!send) return console.log(`${args[0]}: 시험 통과(올리지 않음)`);
    if (!r.placed) throw new Error('보냈지만 찾지 못했다. 다시 보내지 말고 list 로 확인한다');
    return console.log(`${args[0]}: 기본 댓글을 달았다`);
  }
  throw new Error('쓰는 법: ig-reply.mjs list <편|주소>... | reply <편|주소> <댓글 번호> <글 파일> [--send] | base <편|주소> [--send]');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try { main(process.argv.slice(2)); } catch (e) { console.error(`! ${e.message}`); process.exit(1); }
}
