// 상황판 형식 검사: 편(video/episodes.json), 주제 후보(video/topics.json), 화면(video/board/index.html)의 상태 목록. 규칙은 video/CLAUDE.md 「상황판」.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

type Row = Record<string, unknown>;
const root = new URL('../', import.meta.url);
const at = (p: string) => existsSync(new URL(p, root));
const text = (name: string) => readFileSync(new URL(name, import.meta.url), 'utf8');
const episodes = JSON.parse(text('episodes.json')).episodes as Row[];
const topics = JSON.parse(text('topics.json')).topics as Row[];

const STATUS = ['planning', 'drafted', 'scripted', 'editing', 'rendered', 'ready', 'posted'];
const TOPIC_STATUS = ['candidate', 'picked', 'dropped'];
const PLATFORM = ['instagram', 'youtube', 'web'];
const PLAN_DONE = ['drafted', 'scripted', 'editing', 'rendered', 'ready']; // 기획이 끝났고 아직 올리지 않은 편
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const LESSON = /^src\/content\/lessons\/.+\.mdx$/;
const REEL = /^https:\/\/www\.instagram\.com\/reel\/[\w-]+\/$/;
const SHORT = /^https:\/\/www\.youtube\.com\/shorts\/[\w-]+$/;
const episodeIds = episodes.map((e) => e.id);

describe('video/episodes.json', () => {
  it('id는 겹치지 않고 <두 자리 번호>-<kebab-case>다', () => {
    expect(new Set(episodeIds).size).toBe(episodeIds.length);
    for (const id of episodeIds) expect(id).toMatch(/^\d{2}-[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('릴스 주소는 겹치지 않는다', () => {
    // 같은 주소가 두 편에 적히면 한쪽은 올라가지 않은 편이다
    for (const key of ['instagramUrl', 'youtubeUrl']) {
      const urls = episodes.map((e) => e[key]).filter(Boolean);
      expect(new Set(urls).size, key).toBe(urls.length);
    }
  });

  for (const e of episodes) {
    it(`${e.id}: 칸이 상태에 맞다`, () => {
      expect(STATUS).toContain(e.status);
      expect(e.updatedAt).toMatch(DATE);
      expect(e.title).toBeTruthy();
      expect(e.explains).toBeTruthy();
      const lessons = e.lessons as string[];
      // 특별 편(special: true)은 사이트에 근거 레슨이 없는 주제다(17편 카메라). 출처는 기획서에 적는다
      if (!e.special) expect(lessons.length).toBeGreaterThan(0);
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
      if (e.status === 'posted') expect(e.postedAt).toMatch(DATE);
      else {
        expect(e.postedAt).toBeNull();
        expect(e.instagramUrl).toBeNull();
        expect(e.youtubeUrl).toBeNull(); // 유튜브는 인스타그램에 올린 뒤에 올린다
      }
      expect(e.youtubeUrl === null || SHORT.test(e.youtubeUrl as string), 'youtubeUrl').toBe(true);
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
      // 근거 레슨이 아직 없는 주제는 빈 배열로 둔다(기획 전에 레슨이 먼저 있어야 한다)
      for (const l of t.lessons as string[]) {
        expect(l).toMatch(LESSON);
        expect(at(l), l).toBe(true);
      }
      for (const r of t.references as Row[]) {
        expect(r.url).toMatch(/^https:\/\//);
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
