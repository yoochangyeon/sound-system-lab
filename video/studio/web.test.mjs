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

describe('app.js 대화 글', () => {
  // 「대화 글」 묶음만 꺼내 돌린다(DOM 을 쓰지 않는 순수 함수)
  const src = web('app.js').match(/\/\/ ---- 대화 글: [\s\S]*?\/\/ ---- 대화 글 끝 ----/)[0];
  const { sentences, URL_RE, splitUrl, shortUrl } = new Function(`${src}\nreturn { sentences, URL_RE, splitUrl, shortUrl };`)();
  const gone = (a) => a.replace(/\s/g, '');

  it('줄바꿈 없는 긴 글을 문장마다 나누고, 빈칸 말고는 한 글자도 바꾸지 않는다', () => {
    const t = '19편 영상이 다 됐습니다(2분 25초). 퀴즈는 하나만 남겼습니다(채널을 지우면 A 지워진다. B 같이 남는다). 첫 문장을 「기타를 바로 꽂으면 안 될까요? 소리가 작아요.」로 바꿨습니다. 음량은 1.06배로 맞췄고 script.md에 적었습니다. 정말요? 네! 끝';
    const s = sentences(t);
    expect(s).toEqual([
      '19편 영상이 다 됐습니다(2분 25초).',
      '퀴즈는 하나만 남겼습니다(채널을 지우면 A 지워진다. B 같이 남는다).',
      '첫 문장을 「기타를 바로 꽂으면 안 될까요? 소리가 작아요.」로 바꿨습니다.',
      '음량은 1.06배로 맞췄고 script.md에 적었습니다.',
      '정말요?', '네!', '끝',
    ]);
    expect(gone(s.join(''))).toBe(gone(t));
  });
  it('주소와 숫자 목록에서는 끊지 않는다', () => {
    expect(sentences('인스타그램 https://www.instagram.com/reel/Dg_fNTzhuDO/ · 유튜브 https://youtu.be/a.b?x=1 올렸습니다. 후보: 1. 모니터 2. 무선')).toEqual([
      '인스타그램 https://www.instagram.com/reel/Dg_fNTzhuDO/ · 유튜브 https://youtu.be/a.b?x=1 올렸습니다.', '후보: 1. 모니터 2. 무선',
    ]);
  });
  it('주소에 한글 조사·괄호·끝 문장부호가 딸려 가지 않는다', () => {
    const url = (t) => splitUrl(t.match(URL_RE)[0]);
    expect(url('주소는 https://sound.changyeon.dev/lessons/w1/에서 봅니다')).toEqual(['https://sound.changyeon.dev/lessons/w1/', '']);
    expect(url('(https://x.com/a?b=1)')).toEqual(['https://x.com/a?b=1', '']);
    expect(url('여기 https://x.com/a.')).toEqual(['https://x.com/a', '.']);
    expect(url('「https://x.com/a」')).toEqual(['https://x.com/a', '']);
  });
  it('보이는 주소는 짧게 줄인다', () => {
    expect(shortUrl('https://www.instagram.com/reel/Dg_fNTzhuDO/')).toBe('instagram.com/reel/Dg_fNTzhuDO');
    expect(shortUrl('https://example.com/' + 'a'.repeat(60))).toHaveLength(36);
  });
});
