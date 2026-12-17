// 25 탐 한 번 친 소리와 게이트 계산. 모든 그림(K·D·B·A·H·R·3D 띠·커버)이 이 한 소리와 이 한 계산을 쓴다(기획서 「화면 메모」).
// 시간 u는 0~1(그림 한 칸의 폭). 값은 모양을 보이려고 정한 것이고 ms가 아니다(기획서 「이론 검토」 #9·#10).
// 게이트: 소리가 문턱(THR)을 넘으면 문이 어택 동안 열리고(0 → 1), 문턱 아래로 내려가도 홀드 동안 열어 두고,
// 그 뒤 릴리즈 동안 닫힌다(1 → 0). 열린 정도 p로 소리 크기를 곱한다(닫히면 레인지 RANGE만큼 작아진다).

export const N = 720;
export const THR = -26; // 문턱(dB)
export const RANGE = 40; // 닫혔을 때 줄이는 양(dB)
const FLOOR = -56;
export const U_HIT = 0.06; // 탐을 친 자리
export const U_SNARE = 0.9; // 새어 든 스네어
const SNARE_DB = -31; // 문턱보다 작다: 스네어 혼자서는 문을 열지 못한다

/** 탐 한 번(탁 첫소리 + 출렁이며 줄어드는 울림) + 끝의 스네어 블리드, dB */
export function inDb(u: number) {
  let db = FLOOR + 1.5 * Math.sin(u * 211);
  if (u >= U_HIT) {
    const d = u - U_HIT;
    const rise = Math.min(1, d / 0.003);
    const tr = -380 * d; // 탁: 아주 짧게 솟았다 빠르게 준다
    const body = -8 - 40 * d + 4.5 * Math.sin((2 * Math.PI * d) / 0.048); // 울림: 문턱 언저리에서 오르내린다
    db = Math.max(db, FLOOR + (Math.max(tr, body) - FLOOR) * rise);
  }
  const s = u - U_SNARE;
  if (s > -0.004) db = Math.max(db, s < 0 ? FLOOR + (SNARE_DB - FLOOR) * ((s + 0.004) / 0.004) : SNARE_DB - 260 * s);
  return db;
}
export const U = Array.from({length: N + 1}, (_, i) => i / N);
export const IN = U.map(inDb);

export type GP = {att: number; hold: number; rel: number};
export type GateOut = {open: number[]; out: number[]; marks: {on: number; full: number; cross: number; holdEnd: number; shut: number}};
const cache = new Map<string, GateOut>();
/** 게이트를 지난 소리. p(열린 정도)와 나간 dB, 구간 자리(괄호용: 열기 시작·다 열림·마지막으로 문턱 아래·홀드 끝·다 닫힘) */
export function gate(g: GP): GateOut {
  const key = `${g.att.toFixed(4)}|${g.hold.toFixed(4)}|${g.rel.toFixed(4)}`;
  const hit = cache.get(key);
  if (hit) return hit;
  if (cache.size > 400) cache.clear(); // 손잡이를 돌리는 동안 프레임마다 새 값이 생긴다
  const du = 1 / N;
  const open: number[] = [];
  const out: number[] = [];
  let p = 0;
  let holdLeft = 0;
  const m = {on: -1, full: -1, cross: -1, holdEnd: -1, shut: -1};
  for (let i = 0; i <= N; i++) {
    const above = IN[i] > THR;
    let up = above;
    if (above) holdLeft = g.hold;
    else if (holdLeft > 0) {
      holdLeft -= du;
      up = true;
    }
    if (up) p = g.att <= du ? 1 : Math.min(1, p + du / g.att);
    else p = g.rel <= du ? 0 : Math.max(0, p - du / g.rel);
    const u = i / N;
    if (m.on < 0 && p > 0) m.on = u;
    if (m.full < 0 && p >= 1) m.full = u;
    if (above) m.cross = -1;
    else if (m.cross < 0 && m.on >= 0) m.cross = u;
    open.push(p);
    out.push(IN[i] + 20 * Math.log10(0.01 + 0.99 * p)); // 0.01 = −40 dB(레인지)
  }
  // 홀드 끝 = 마지막으로 문턱 아래로 내려간 자리 + 홀드, 다 닫힘 = 그 뒤 p가 처음 0이 된 자리
  m.holdEnd = m.cross + g.hold;
  m.shut = 1;
  for (let i = Math.ceil(m.holdEnd * N); i <= N; i++) if (open[i] <= 0) {
    m.shut = i / N;
    break;
  }
  const r = {open, out, marks: m};
  cache.set(key, r);
  return r;
}

// 대표 설정(손잡이 이름표와 같이 쓴다)
export const ATT = {min: 0.0015, short: 0.004, long: 0.07};
export const HOLD = {short: 0, normal: 0.06};
export const REL = {short: 0.004, good: 0.09, long: 0.36};
export const DEF: GP = {att: ATT.short, hold: HOLD.normal, rel: REL.good};
/** 문 시간표(D)용: 세 구간이 눈에 보이게 조금씩 길게 */
export const DIAG: GP = {att: 0.05, hold: 0.1, rel: 0.12};

/** 손잡이 LED 칸(1~15)으로: 값의 로그 자리 */
const litOf = (v: number, lo: number, hi: number) => Math.round(1 + 13 * Math.min(1, Math.max(0, Math.log(v / lo) / Math.log(hi / lo))));
export const attLit = (v: number) => litOf(v, ATT.min, ATT.long + 0.02);
export const holdLit = (v: number) => (v <= 0.002 ? 1 : litOf(v, 0.004, 0.12));
export const relLit = (v: number) => litOf(v, REL.short, REL.long);
