// 상황판 형식 검사: 편(video/episodes.json), 주제 후보(video/topics.json), 화면(video/board/index.html)의 상태 목록. 규칙은 video/CLAUDE.md 「상황판」.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

type Row = Record<string, unknown>;
const root = new URL('../', import.meta.url);
const at = (p: string) => existsSync(new URL(p, root));
const text = (name: string) => readFileSync(new URL(name, import.meta.url), 'utf8');
const episodes = JSON.parse(text('episodes.json')).episodes as Row[];
const topics = JSON.parse(text('topics.json')).topics as Row[];

const STATUS = ['planning', 'drafted', 'scripted', 'editing', 'rendered', 'ready', 'pilot', 'posted'];
const TOPIC_STATUS = ['candidate', 'picked', 'dropped'];
const PLATFORM = ['instagram', 'youtube', 'web'];
const PLAN_DONE = ['drafted', 'scripted', 'editing', 'rendered', 'ready', 'pilot']; // 기획이 끝났고 아직 올리지 않은 편
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const LESSON = /^src\/content\/lessons\/.+\.mdx$/;
const REEL = /^https:\/\/www\.instagram\.com\/reel\/[\w-]+\/$/;
const SHORT = /^https:\/\/www\.youtube\.com\/shorts\/[\w-]+$/;
const CLIP = /^https:\/\/clip\.naver\.com\/\S+$/;
const episodeIds = episodes.map((e) => e.id);

describe('video/episodes.json', () => {
  it('id는 겹치지 않고 <두 자리 번호>-<kebab-case>다', () => {
    expect(new Set(episodeIds).size).toBe(episodeIds.length);
    for (const id of episodeIds) expect(id).toMatch(/^\d{2}-[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('릴스 주소는 겹치지 않는다', () => {
    // 같은 주소가 두 편에 적히면 한쪽은 올라가지 않은 편이다
    for (const key of ['instagramUrl', 'youtubeUrl', 'naverClipUrl']) {
      const urls = episodes.map((e) => e[key]).filter(Boolean);
      expect(new Set(urls).size, key).toBe(urls.length);
    }
  });

  for (const e of episodes) {
    it(`${e.id}: 칸이 상태에 맞다`, () => {
      expect(STATUS).toContain(e.status);
      expect(e.updatedAt).toMatch(DATE);
      expect(e.title).toBeTruthy();
      // 회고 표의 편 칸에 뜬다. 좁은 칸이라 짧게
      expect(typeof e.keyword === 'string' && e.keyword.length > 0 && e.keyword.length <= 8, 'keyword').toBe(true);
      expect(e.explains).toBeTruthy();
      const lessons = e.lessons as string[];
      // 레슨은 없어도 된다(2026-12-16). 있으면 지금 있는 파일이어야 한다
      for (const l of lessons) {
        expect(l).toMatch(LESSON);
        expect(at(l), l).toBe(true);
      }
      // 편은 기획을 시작할 때 생기므로 늘 편 폴더가 있다
      expect(e.folder).toBe(`video/episodes/${e.id}`);
      expect(at(e.folder as string), e.folder as string).toBe(true);
      // 기획이 끝난 편에는 기획서와 스토리보드가 있다(스토리보드를 쓰기 전에 게시한 01편들은 보지 않는다)
      if (PLAN_DONE.includes(e.status as string))
        for (const f of ['script.md', 'storyboard.html']) expect(at(`${e.folder}/${f}`), f).toBe(true);
      if (e.status === 'drafted') expect(readFileSync(`${e.folder}/storyboard.html`, 'utf8'), '첫 화면 시안이 없다(video/tools/first-look.mjs)').toContain('먼저 볼 것');
      // 파일럿으로 올린 날. posted 가 된 뒤에도 남겨 둘 수 있다
      if (e.status === 'pilot') expect(e.pilotAt).toMatch(DATE);
      if (e.pilotAt) expect(['pilot', 'posted']).toContain(e.status);
      if (e.status === 'posted') expect(e.postedAt).toMatch(DATE);
      else {
        expect(e.postedAt).toBeNull();
        expect(e.instagramUrl).toBeNull();
        expect(e.youtubeUrl).toBeNull(); // 유튜브는 인스타그램에 올린 뒤에 올린다
      }
      expect(e.youtubeUrl === null || SHORT.test(e.youtubeUrl as string), 'youtubeUrl').toBe(true);
      // 네이버 클립은 인스타그램에 올린 편만 올린다(2026-12-15). 칸이 없어도 된다
      if (e.naverClipUrl) {
        expect(e.status).toBe('posted');
        expect(e.naverClipUrl).toMatch(CLIP);
      }
      if (e.instagramUrl) expect(e.instagramUrl).toMatch(REEL);
      if (e.replaces) expect(episodeIds).toContain(e.replaces);
    });
  }
});

describe('video/topics.json', () => {
  it('id는 겹치지 않고 번호 없는 kebab-case다', () => {
    const ids = topics.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/);
  });

  for (const t of topics) {
    it(`${t.id}: 칸이 상태에 맞다`, () => {
      expect(TOPIC_STATUS).toContain(t.status);
      expect(t.addedAt).toMatch(DATE);
      expect(t.title).toBeTruthy();
      expect(t.why).toBeTruthy();
      // 근거 레슨이 없는 주제는 빈 배열로 둔다
      for (const l of t.lessons as string[]) {
        expect(l).toMatch(LESSON);
        expect(at(l), l).toBe(true);
      }
      for (const r of t.references as Row[]) {
        // 예배음악매거진은 https 인증서가 자체 서명이라 http로만 열린다
        expect(r.url).toMatch(/^(https:\/\/|http:\/\/www\.worshipmusic\.co\.kr\/)/);
        expect(PLATFORM).toContain(r.platform);
        expect(r.note).toBeTruthy();
        expect(r.checkedAt).toMatch(DATE);
      }
      // 편으로 올린 주제는 그 편을 가리키고, 버린 주제는 까닭을 남긴다
      if (t.status === 'picked') expect(episodeIds).toContain(t.episode);
      else expect(t.episode).toBeNull();
      if (t.status === 'dropped') expect(t.notes).toBeTruthy();
    });
  }
});

// 성과 회고: 수치 기록과 가설. 규칙은 스킬 video-performance-review
const snapshots = JSON.parse(text('metrics.json')).snapshots as Row[];
const hypotheses = JSON.parse(text('hypotheses.json')).hypotheses as Row[];
const hypothesisIds = hypotheses.map((h) => h.id);
const METRICS = ['views', 'reach', 'likes', 'comments', 'saves', 'shares', 'follows', 'avgWatchSec', 'retention3s', 'lengthSec'];
const H_STATUS = ['open', 'supported', 'rejected', 'dropped'];

describe('video/metrics.json', () => {
  for (const [i, s] of snapshots.entries()) {
    it(`${i}: ${s.episode} ${s.platform} D+${s.daysAfter}`, () => {
      const ep = episodes.find((e) => e.id === s.episode);
      expect(ep?.status, 'posted인 편만 잰다').toBe('posted');
      expect(['instagram', 'youtube']).toContain(s.platform);
      expect(['aside', 'user-screenshot']).toContain(s.source);
      expect(s.checkedAt).toMatch(DATE);
      // daysAfter는 게시일부터 센 날 수다
      const days = (Date.parse(s.checkedAt as string) - Date.parse(ep!.postedAt as string)) / 864e5;
      expect(s.daysAfter).toBe(days);
      // 못 본 수치는 null이다. 0으로 적지 않으므로 숫자면 0 이상이다
      for (const k of METRICS) expect(s[k] === null || (typeof s[k] === 'number' && (s[k] as number) >= 0), k).toBe(true);
      if (s.retention3s !== null) expect(s.retention3s as number).toBeLessThanOrEqual(100);
    });
  }

  it('같은 편·플랫폼·날짜의 스냅샷은 하나다', () => {
    const keys = snapshots.map((s) => `${s.episode}|${s.platform}|${s.checkedAt}`);
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe('video/hypotheses.json', () => {
  it('id는 겹치지 않고 kebab-case다', () => {
    expect(new Set(hypothesisIds).size).toBe(hypothesisIds.length);
    for (const id of hypothesisIds) expect(id).toMatch(/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/);
  });

  it('열린 가설은 세 개까지다', () => {
    expect(hypotheses.filter((h) => h.status === 'open').length).toBeLessThanOrEqual(3);
  });

  for (const h of hypotheses) {
    it(`${h.id}: 칸이 상태에 맞다`, () => {
      expect(H_STATUS).toContain(h.status);
      expect(['content', 'hook', 'external']).toContain(h.axis);
      expect(['weak', 'ok']).toContain(h.strength);
      expect(h.addedAt).toMatch(DATE);
      expect(h.claim).toBeTruthy();
      expect(h.predicts, '판정 기준은 미리 정한다').toBeTruthy();
      for (const ev of h.evidence as Row[]) expect(episodeIds).toContain(ev.episode);
      for (const r of h.rivals as string[]) expect(hypothesisIds).toContain(r);
      for (const t of h.tests as string[])
        expect([...episodeIds, ...topics.map((x) => x.id)]).toContain(t);
      if (h.status === 'open') expect(h.decidedAt).toBeNull();
      else {
        expect(h.decidedAt).toMatch(DATE);
        expect(h.verdict).toBeTruthy();
      }
      if (h.rule) expect(h.status).toBe('supported');
    });
  }

  it('주제·편에 단 가설은 있는 가설이다', () => {
    for (const x of [...topics, ...episodes]) if (x.hypothesis) expect(hypothesisIds, x.id as string).toContain(x.hypothesis);
  });
});

describe('video/board/index.html', () => {
  // 상태를 더하거나 이름을 바꿀 때 화면만 빠뜨리면 그 편이 줄에서 사라진다
  const html = text('board/index.html');
  const sorted = (list: string[]) => [...list].sort();

  it('화면이 아는 상태가 이 검사의 목록과 같다', () => {
    const block = html.slice(html.indexOf('const STATUS = {'), html.indexOf('const STAGES'));
    const keys = [...block.matchAll(/^ {2}(\w+): \{/gm)].map((m) => m[1]);
    expect(sorted(keys)).toEqual(sorted([...TOPIC_STATUS, ...STATUS]));
  });

  it('줄에 놓이는 상태에 빠진 것이 없다', () => {
    const placed = [...html.matchAll(/statuses: \[([^\]]*)\]/g)].flatMap((m) => m[1].match(/\w+/g) ?? []);
    expect(sorted(placed)).toEqual(sorted(['candidate', ...STATUS]));
  });
});
