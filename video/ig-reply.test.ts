import { expect, test } from 'vitest';
// @ts-expect-error 타입 없는 도구 스크립트
import { checkBase, fixReply, mediaId } from './tools/ig-reply.mjs';

const PK = '18111767111526155';
const TEXT = '@someone 첫 줄 "따옴표" & 더하기+\n둘째 줄 🙌';
const body = (id: string, text = TEXT) =>
  'a=1&variables=' + encodeURIComponent(`{"data":{"comment_text":${JSON.stringify(text)},"media_id":"1","replied_to_comment_id":${id}}}`) + '&b=2';
const sentId = (b: string) => /"replied_to_comment_id":"?(\d+)/.exec(decodeURIComponent(b))![1];

test('주소 코드에서 게시물 번호를 구한다', () => {
  expect(mediaId('Dg9qhBfBoHg')).toBe('4052582226993775072');
});

test('반올림된 댓글 번호를 진짜 번호로 바로잡는다(숫자·글자 둘 다)', () => {
  for (const id of ['18111767111526156', '"18111767111526156"', PK]) {
    const r = fixReply(body(id), PK, TEXT);
    expect(r.ok).toBe(true);
    expect(sentId(r.body)).toBe(PK);
  }
});

test('다른 댓글, 번호 없음, 다른 글은 막는다', () => {
  expect(fixReply(body('18153217078602960'), PK, TEXT).ok).toBe(false);
  expect(fixReply(body('null'), PK, TEXT).ok).toBe(false);
  expect(fixReply(body(PK, '@someone 딴 글'), PK, TEXT).ok).toBe(false);
});

test('댓글이 아닌 요청은 건드리지 않는다', () => {
  expect(fixReply('', PK, TEXT)).toBeNull();
  expect(fixReply('doc_id=1&variables=%7B%7D', PK, TEXT)).toBeNull();
});

test('기본 댓글: 맨 바깥에 같은 글일 때만 내보낸다', () => {
  expect(checkBase(body('null'), TEXT)).toEqual({ ok: true });
  expect(checkBase('comment_text=' + encodeURIComponent(TEXT), TEXT)).toEqual({ ok: true });
  expect(checkBase(body('null', '딴 글'), TEXT).ok).toBe(false);
  expect(checkBase(body(PK), TEXT).ok).toBe(false);
  expect(checkBase('doc_id=1', TEXT)).toBeNull();
});
