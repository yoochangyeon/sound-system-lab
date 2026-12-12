// 상황판 웹앱(video/studio/web/)의 약속: CSP(인라인 금지), 서비스 워커가 손대는 범위, 배포 목록과 캐시 목록이 맞는지
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';

const web = (f) => readFileSync('video/studio/web/' + f, 'utf8');

describe('index.html', () => {
  const html = web('index.html');
  it('인라인 스크립트·스타일·이벤트 속성이 없다(reels 호스트의 CSP 는 자기 파일만 허용한다)', () => {
    expect(html).not.toMatch(/<style/i);
    expect(html).not.toMatch(/\sstyle=/i);
    expect(html).not.toMatch(/\son[a-z]+=/i);
    for (const m of html.matchAll(/<script\b([^>]*)>/gi)) expect(m[1]).toMatch(/\bsrc=/);
  });
  it('모든 버튼에 접근성 이름(글자나 aria-label)이 있다', () => {
    for (const m of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)) {
      const text = m[2].replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '').trim();
      expect(/aria-label="[^"]+"/.test(m[1]) || text.length > 0, m[0].slice(0, 80)).toBe(true);
    }
  });
});

describe('sw.js', () => {
  // 가짜 self 로 돌려 등록한 처리기를 꺼낸다
  const on = {};
  const added = [];
  const cache = { addAll: async (list) => void added.push(...list), put: async () => {} };
  const caches = { open: async () => cache, keys: async () => [], match: async () => undefined, delete: async () => true };
  const self = { addEventListener: (k, f) => { on[k] = f; }, location: { origin: 'https://reels.changyeon.dev' }, skipWaiting: async () => {}, clients: { claim: async () => {} } };
  new Function('self', 'caches', 'fetch', web('sw.js'))(self, caches, async () => new Response('x'));
  const handled = (url, method = 'GET') => {
    let got = false;
    on.fetch({ request: { url, method, mode: 'cors' }, respondWith: () => { got = true; } });
    return got;
  };

  it('/studio-api/ 와 다른 출처, GET 이 아닌 요청은 건드리지 않는다', () => {
    expect(handled('https://reels.changyeon.dev/studio-api/board')).toBe(false);
    expect(handled('https://reels.changyeon.dev/studio-api/file?key=out/01-x.mp4')).toBe(false);
    expect(handled('https://changyeon-sites-179686849380.s3.ap-northeast-2.amazonaws.com/studio/reels/out/01-x.mp4')).toBe(false);
    expect(handled('https://reels.changyeon.dev/app.js', 'POST')).toBe(false);
    expect(handled('https://reels.changyeon.dev/app.js')).toBe(true);
    expect(handled('https://reels.changyeon.dev/')).toBe(true);
  });
  it('미리 담는 파일이 모두 배포 목록(deploy.sh)에 있다', async () => {
    let done;
    on.install({ waitUntil: (p) => { done = p; } });
    await done;
    const deploy = readFileSync('video/studio/deploy.sh', 'utf8');
    expect(added.length).toBeGreaterThan(5);
    // deploy.sh 는 파일 이름을 적거나(app.js, icon.svg) 폴더째 복사한다(icons)
    for (const f of added.filter((x) => x !== './')) expect(deploy.includes(f.split('/').pop()) || deploy.includes(`cp -R ${f.split('/')[0]} `), f).toBe(true);
  });
});

describe('manifest.webmanifest', () => {
  it('홈 화면 앱으로 뜨고, 아이콘 파일이 있다(192·512·maskable)', () => {
    const m = JSON.parse(web('manifest.webmanifest'));
    expect(m.display).toBe('standalone');
    expect(m.icons.map((i) => i.sizes + (i.purpose ? ' ' + i.purpose : ''))).toEqual(['192x192', '512x512', '512x512 maskable']);
    for (const i of m.icons) expect(existsSync('video/studio/web/' + i.src), i.src).toBe(true);
  });
});
