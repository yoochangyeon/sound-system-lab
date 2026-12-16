// 로컬 out/ 정리 도구(video/tools/clean-out.mjs)가 무엇을 지우는지
import { it, expect } from 'vitest';
import { cleanList } from '../tools/clean-out.mjs';

it('세 곳에 다 올린 편만 영상을 지우고 커버·글·앞 승인본·축소본 폴더는 남긴다', () => {
  const names = ['a.mp4', 'a.raw.mp4', 'a.bed.wav', 'a.sheet.png', 'a.fix-1.png', 'a.cover.png', 'a.cover.grid.png', 'a.caption.txt', 'a.approved-1214.mp4', 'web'];
  const ep = { status: 'posted', instagramUrl: 'i', youtubeUrl: 'y', naverClipUrl: 'n' };
  expect(cleanList(ep, names)).toEqual(['a.mp4', 'a.raw.mp4', 'a.bed.wav', 'a.sheet.png', 'a.fix-1.png']);
  expect(cleanList({ ...ep, naverClipUrl: null }, names)).toEqual([]);
  expect(cleanList({ status: 'ready' }, names)).toEqual(['a.raw.mp4', 'a.bed.wav']);
  expect(cleanList({ status: 'rendered' }, names)).toEqual([]);
});
