#!/usr/bin/env node
// 로컬 video/out/ 정리. 완성본 원본은 S3(studio/reels/out/)에 두고 로컬에서는 지운다. 규칙은 스킬 video-render 「파일과 용량」.
//   node video/tools/clean-out.mjs [편…]                 지울 것만 보여 준다
//   node video/tools/clean-out.mjs [편…] --yes           지운다
//   node video/tools/clean-out.mjs [편…] --keep-final    완성본 mp4 는 남기고 나머지만
// 게시한 편: 세 곳(인스타그램·유튜브·네이버 클립) 주소가 다 있을 때만 영상·소리·검수 이미지를 지운다. 커버와 글은 남긴다
// 영상 승인을 받은 편(ready)과 파일럿 중인 편(pilot): raw.mp4·bed.wav 만 지운다
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const VIDEO = join(import.meta.dirname, '..');

// 앞 승인본(approved)은 S3 에 없으므로 남긴다
export function cleanList(ep, names) {
  if (['ready', 'pilot'].includes(ep.status)) return names.filter((n) => /\.(raw\.mp4|bed\.wav)$/.test(n));
  if (ep.status !== 'posted' || !ep.instagramUrl || !ep.youtubeUrl || !ep.naverClipUrl) return [];
  return names.filter((n) => /\.(mp4|wav|png)$/.test(n) && !/\.cover(\.grid)?\.png$|\.approved-/.test(n));
}

// 로컬을 지우면 S3 가 하나뿐인 원본이 된다. 크기와 올릴 때 적은 sha256 이 로컬과 같아야 한다
function sameInS3(name, path) {
  let head;
  try {
    head = JSON.parse(execFileSync('aws', ['s3api', 'head-object', '--bucket', 'changyeon-sites-179686849380', '--key', `studio/reels/out/${name}`,
      '--profile', 'claude-admin', '--region', 'ap-northeast-2', '--output', 'json'], { encoding: 'utf8' }));
  } catch { return false; }
  const buf = readFileSync(path);
  return head.ContentLength === buf.length && head.Metadata?.sha256 === createHash('sha256').update(buf).digest('hex');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const yes = args.includes('--yes');
  const ids = args.filter((a) => !a.startsWith('--'));
  let total = 0;
  for (const ep of JSON.parse(readFileSync(join(VIDEO, 'episodes.json'), 'utf8')).episodes) {
    const dir = join(VIDEO, 'out', ep.id);
    if ((ids.length && !ids.includes(ep.id)) || !existsSync(dir)) continue;
    const final = `${ep.id}.mp4`;
    const list = cleanList(ep, readdirSync(dir)).filter((n) => n !== final || !args.includes('--keep-final'));
    if (!list.length) continue;
    if (list.includes(final) && !sameInS3(final, join(dir, final))) {
      console.log(`! ${ep.id}: S3 원본이 없거나 로컬과 다르다. 이 편은 지우지 않았다(board.mjs push 먼저)`);
      process.exitCode = 1;
      continue;
    }
    const size = list.reduce((a, n) => a + statSync(join(dir, n)).size, 0);
    total += size;
    if (yes) for (const n of list) rmSync(join(dir, n));
    console.log(`${yes ? '×' : '·'} ${ep.id} (${ep.status}) ${list.length}개 ${(size / 1e6).toFixed(0)}MB`);
  }
  console.log(`${yes ? '지웠다' : '지울 것(--yes 를 붙이면 지운다)'}: ${(total / 1e6).toFixed(0)}MB`);
}
