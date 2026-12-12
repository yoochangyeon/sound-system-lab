// 편 목록(video/episodes.json) 형식 검사. 규칙은 video/CLAUDE.md 「편 목록」.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const root = new URL('../', import.meta.url);
const at = (p: string) => existsSync(new URL(p, root));
const { episodes } = JSON.parse(readFileSync(new URL('episodes.json', import.meta.url), 'utf8')) as {
  episodes: Record<string, string | string[] | null>[];
};
const STATUS = ['planned', 'scripted', 'rendered', 'posted'];

describe('video/episodes.json', () => {
  it('id는 겹치지 않고 <두 자리 번호>-<kebab-case>다', () => {
    const ids = episodes.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^\d{2}-[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  for (const e of episodes) {
    it(`${e.id}: 칸이 상태에 맞다`, () => {
      expect(STATUS).toContain(e.status);
      expect(e.title).toBeTruthy();
      expect(e.explains).toBeTruthy();
      const lessons = e.lessons as string[];
      expect(lessons.length).toBeGreaterThan(0);
      for (const l of lessons) expect(at(l), l).toBe(true);
      // 원고 승인 뒤로는 편 폴더가 있어야 한다
      if (e.status !== 'planned') expect(e.folder).toBe(`video/episodes/${e.id}`);
      if (e.folder) expect(at(e.folder as string), e.folder as string).toBe(true);
      if (e.status === 'posted') expect(e.postedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      else expect(e.postedAt).toBeNull();
      if (e.instagramUrl) expect(e.instagramUrl).toMatch(/^https:\/\/www\.instagram\.com\//);
      if (e.replaces) expect(episodes.map((x) => x.id)).toContain(e.replaces);
    });
  }
});
