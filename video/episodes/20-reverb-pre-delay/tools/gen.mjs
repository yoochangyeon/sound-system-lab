// 20편 스토리보드 생성기: node video/episodes/20-reverb-pre-delay/tools/gen.mjs
// 틀(.claude/skills/video-storyboard/storyboard-template.html)의 <style>을 그대로 쓴다. 바탕은 틀의 기본값 = 기초 음향 #0b5e40.
// 좌표는 영상과 같은 1080×1920. 그림 이름: T 가사 시간축(주 그림), R 소리 길(전체), Z 한 음절 확대.
import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, join} from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '../../../..');
const tpl = readFileSync(join(root, '.claude/skills/video-storyboard/storyboard-template.html'), 'utf8');
const head = tpl.slice(0, tpl.indexOf('</head>')).replace('<title>스토리보드 · NN 주제</title>', '<title>스토리보드 · 20 리버브 프리딜레이</title>');

const E = (cls, x, y, w, h, t = '', s = '') => `<div class="${cls}" style="left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px;${s}">${t}</div>`;
const RING = ' outline: 8px dashed #ffbe1a; outline-offset: 6px;';
const RED = ' outline: 8px solid #f0443c; outline-offset: 4px;';
const DIM = ' opacity: 0.45;';
const chip = (x, y, w, t, tone = '') => E('note', x, y, w, 90, t, tone === 'red' ? ' color: #ff8a84; border-color: #ff8a84;' : tone === 'green' ? ' color: #7be0b0; border-color: #7be0b0;' : '');
const pchip = (x, y, w, t, tone = 'ink') => E('note', x, y, w, 86, t, tone === 'red' ? ' color: #c8261f; border-color: #f0443c; background: #fff;' : tone === 'green' ? ' color: #0b7a4a; border-color: #14c476; background: #fff;' : ' color: #15171a; border-color: #15171a; background: #fff;');
const VLINE = (x, y, h, color) => E('dot', x, y, 8, h, '', ` border-radius: 0; background: ${color};`);
const HLINE = (x, y, w, color) => E('dot', x, y, w, 8, '', ` border-radius: 0; background: ${color};`);
// 잔향 꼬리: 왼쪽(시작)이 짙고 오른쪽으로 옅어지는 노란 띠. 영상에서는 판 안 그림이고, 여기서는 자리만 보인다
const TAIL = (x, y, w, h) => E('dot', x, y, w, h, '', ' border-radius: 0 40px 40px 0; background: linear-gradient(90deg, rgba(255, 190, 26, 0.85), rgba(255, 190, 26, 0));');

const TITLE = (problem = false) => `<div class="t-label${problem ? ' problem' : ''}">보컬 리버브 · PRE-DELAY</div><div class="t-q">프리딜레이, <mark>무엇을</mark> 늦출까</div>`;
const SUB = (a, b) => `<div class="sub"><span>${a}</span><span>${b}</span></div>`;

// T 가사 시간축. gap = 꼬리가 음절 시작에서 떨어진 거리(px, 그림에서는 크게 늘려 그린다). knob = 위 손잡이 줄을 낼지
const SYL = ['하', '늘', '높', '이'];
const SX = [110, 330, 550, 770];
const T = ({gap = 0, knob = false, ms = '0 ms', knobRing = false, finger = false, arc = false, blocks = 4, tails = 4, crisp = false, lines = false, ruler = false, tags = []} = {}) => {
  const top = knob ? 0 : -90; // 손잡이 줄이 없을 때는 시간축을 판 가운데로 올린다
  return [
    E('panel', 60, 410, 960, 860, '메인 스피커 소리 · 시간 순서'),
    knob ? E('obj', 110, 490, 300, 230, (finger ? '손가락 + ' : '') + 'PRE-DELAY<br>손잡이' + (arc ? '<br>(20~30 눈금 초록)' : ''), ' border-radius: 50%; font-size: 30px;' + (knobRing ? RING : '')) : '',
    knob ? E('dark', 450, 560, 270, 110, ms, ' align-items: center; font-size: 46px; border-radius: 20px;') : '',
    ...SX.slice(0, blocks).map((x, i) => E('obj', x, 820 + top, 130, 200, SYL[i], ' font-size: 80px; border-color: #0b7a4a; border-style: solid;' + (crisp ? '' : ' color: rgba(21, 23, 26, 0.45);'))),
    ...SX.slice(0, tails).map((x) => TAIL(x + gap, 860 + top, 200, 130)),
    lines ? VLINE(SX[0], 790 + top, 260, '#14c476') + VLINE(SX[0] + gap, 790 + top, 260, '#e0a000') : '',
    ruler ? HLINE(SX[0] + gap, 1010 + top, 200, '#15171a') : '',
    HLINE(100, 1100 + top, 860, '#c9ccd1'),
    E('note', 800, 1030 + top, 160, 60, '시간 →', ' color: #555b64; border: none; font-size: 30px;'),
    ...tags,
  ].join('');
};

// R 소리 길(전체 그림): 보컬 마이크 → 보컬 채널 → 메인 스피커, 채널에서 복사본이 리버브 칸으로 갔다가 울림이 돌아온다
const R = ({copy = false, wet = false, box = false, burst = false, tags = []} = {}) => [
  E('panel', 60, 410, 960, 860, '소리가 가는 길'),
  E('obj', 100, 520, 180, 360, '보컬<br>마이크<br>(스탠드)', ' font-size: 32px;'),
  E('obj', 320, 600, 200, 200, '보컬<br>채널', ' font-size: 34px;'),
  E('obj', 780, 520, 190, 360, '메인<br>스피커', ' font-size: 34px;'),
  HLINE(280, 696, 40, '#14c476'), HLINE(520, 696, 260, '#14c476'),
  E('note', 560, 620, 200, 64, '원래 목소리', ' color: #0b7a4a; border: none; font-size: 28px;'),
  copy ? VLINE(416, 800, 160, '#14c476') : '',
  E('obj', 300, 960, 400, 230, '리버브 칸<br>PRE-DELAY 손잡이', ' font-size: 32px;' + (box ? RING : '') + (copy ? '' : DIM)),
  wet ? HLINE(700, 1072, 170, '#e0a000') + VLINE(866, 880, 200, '#e0a000') : '',
  wet ? E('note', 720, 1090, 230, 64, '울림', ' color: #8a6d00; border: none; font-size: 30px;') : '',
  burst ? E('note', 790, 455, 180, 60, '터지는 표시', ' color: #15171a; border-color: #15171a; font-size: 26px; padding: 0;') : '',
  ...tags,
].join('');

// Z 한 음절 확대: 「하」 하나와 그 꼬리
const Z = ({gap = 0, covered = true, red = false, knob = false, ms = '0 ms', lines = false, tags = []} = {}) => [
  E('panel', 60, 410, 960, 860, '한 음절 확대 · 「하」'),
  knob ? E('obj', 110, 470, 240, 190, 'PRE-DELAY<br>손잡이', ' border-radius: 50%; font-size: 28px;') : '',
  knob ? E('dark', 380, 520, 200, 96, ms, ' align-items: center; font-size: 40px; border-radius: 20px;') : '',
  E('obj', 180, 700, 330, 420, '하', ' font-size: 200px; border-color: #0b7a4a; border-style: solid;' + (covered ? ' color: rgba(21, 23, 26, 0.4);' : '') + (red ? RED : '')),
  TAIL(180 + gap, 780, 660, 260),
  covered ? E('dot', 180, 700, 110, 420, '', ' border-radius: 0; background: rgba(255, 190, 26, 0.55);') : '',
  lines ? VLINE(180, 680, 460, '#14c476') + VLINE(180 + gap, 680, 460, '#e0a000') : '',
  ...tags,
].join('');

const cuts = [];
const D = 1.6; // 고침 2: s1이 6.4 → 8.0초로 늘었다
// 고침 2: s2부터 옛 시각(소수 한 자리, 6.4초 이상)에 D를 더한다. 배율(1.2배) · 쪽 · ms는 건드리지 않는다
const SHIFT = (str) => str.replace(/(?<![\d.])(\d{1,2}\.\d)(?![\d배초])/g, (m) => (parseFloat(m) >= 6.4 ? (parseFloat(m) + D).toFixed(1) : m));
const cut = (scene, t0, t1, canvas, dl) => cuts.push(scene === 's1' ? {scene, t0, t1, canvas, dl} : {scene, t0: t0 + D, t1: t1 + D, canvas, dl: {...dl, m: SHIFT(dl.m), c: SHIFT(dl.c), s: SHIFT(dl.s)}});
const L1 = '`advanced/03-reverb-delay.mdx`';

// s1 0.0~8.0 질문 (고침 2, 2026-12-16: 첫 3초 후킹. 손잡이를 먼저 돌려 결과를 보이고 되감은 뒤 묻는다)
// s2부터의 시각은 옛 값(s1 = 6.4초)으로 적혀 있고, 아래 cut()이 D(1.6초)를 더해 새 시각으로 옮긴다
const N1 = '이 손잡이를 돌리면, 가사를 덮던 리버브 울림이 뒤로 물러나요. 프리딜레이는 무엇을 늦추는 걸까요?';
const HAND = (x, y) => E('obj', x, y, 120, 150, '손가락', ' border-radius: 60px 60px 30px 30px; font-size: 26px; background: #ffe2c2;');
cut('s1', 0.0, 1.4, TITLE(true) + T({knob: true, knobRing: true, tags: [pchip(110, 1110, 420, '울림이 가사를 덮어요', 'red'), HAND(300, 650)]}) + SUB('이 손잡이를', '<mark>돌리면</mark>'), {
  n: N1,
  m: '<b>0.0(첫 프레임)</b>: 제목(빨간 점), 손잡이(노란 점선), 눈금창 「0 ms」, 음절 넷. 꼬리 넷이 <b>이미</b> 음절 앞쪽을 짙게 덮고 있다(꼬리 시작 투명도 0.9, 음절 글자 투명도 0.3). 판 안 빨간 딱지 「울림이 가사를 덮어요」. 같은 0.0에 시험음 「딱 + 울림」(0.45초)이 나고, 꼬리 넷이 그 소리에 맞춰 한 번 부풀었다 가라앉는다(0.0~0.45). <b>0.5</b>: 나레이션 시작. 손가락이 왼쪽 아래에서 들어와 손잡이를 쥔다(0.5~0.8, 쥐는 동안 짧은 그림자). <b>0.95</b>: 딸깍, 손잡이가 시계 방향으로 돈다(0.95~1.3). 눈금창은 1.3에 「25 ms」로 바로 바뀐다(세어 올리지 않는다). 같은 값에 묶여 꼬리 넷이 함께 오른쪽으로 50px 밀린다. 움직이는 것은 손잡이 하나의 값(손잡이 · 숫자 · 꼬리)',
  c: '1배(첫 프레임과 조작을 다 보이게)', s: '시험음 「딱 + 울림」(0.0~0.45, `assets/tone/s1-tail.wav`, 기획서 「고침 2」), 딸깍(0.95, 손잡이)', r: `${L1} 63~67행, 이론 검토 3 · 5 · 6`});
cut('s1', 1.4, 3.6, TITLE() + T({knob: true, ms: '25 ms', gap: 50, crisp: true, tags: [pchip(110, 1110, 460, '울림이 뒤로 물러났어요', 'green'), HAND(300, 650)]}) + SUB('가사를 덮던 리버브 울림이', '<mark>뒤로</mark> 물러나요'), {
  n: '앞 컷에서 이어짐(「가사를 덮던 리버브 울림이 뒤로 물러나요」)',
  m: '<b>1.4</b>: 딩, 음절 넷의 글자가 또렷해진다(투명도 0.3 → 1, 0.2초). 빨간 딱지가 빠지고 제목 라벨 점이 노랑으로. 자막이 바뀐다(1.3~1.6 나타남). <b>1.6</b>: 판 안 초록 딱지 「울림이 뒤로 물러났어요」. <b>1.6~2.2</b>: 카메라가 음절 줄 앞쪽(하 · 늘)으로 다가간다. 음절 시작과 꼬리 시작 사이 빈자리가 보인다. <b>2.3</b>: 판 오른쪽 아래 작은 글 「틈은 크게 늘려 그렸어요」(5.0까지). <b>2.98</b>: 「리버브 울림이」에 꼬리 넷이 한 번 부푼다',
  c: '음절 줄 앞쪽(하 · 늘) 1.15배(1.6~2.2)', s: '딩(1.4)', r: `${L1} 67행(틈이 있으면 첫머리가 먼저 들린다). 이론 검토 5`});
cut('s1', 3.6, 5.0, TITLE() + T({knob: true, ms: '25 ms', gap: 50, crisp: true, tags: [pchip(110, 1110, 460, '울림이 뒤로 물러났어요', 'green')]}) + SUB('가사를 덮던 리버브 울림이', '<mark>뒤로</mark> 물러나요'), {
  n: '앞 컷에서 이어짐',
  m: '<b>3.6~4.1</b>: 카메라 1배. <b>4.1~4.9</b>: 「뒤로 물러나요」에 음절 넷마다 시작과 꼬리 사이 빈자리가 한 번 노랗게 켜진다(s8의 빈자리 켜짐과 같다). <b>4.2</b>: 손가락이 손잡이에서 떨어져 아래로 빠진다(0.3초)',
  c: '1배(3.6~4.1)', s: '없음', r: '같음'});
cut('s1', 5.0, 6.2, TITLE(true) + T({knob: true, knobRing: true, tags: [pchip(110, 1110, 420, '울림이 가사를 덮어요', 'red')]}) + SUB('이 손잡이, <mark>프리딜레이</mark>는', '무엇을 늦추는 걸까요?'), {
  n: '앞 컷에서 이어짐(「프리딜레이는 무엇을 늦추는 걸까요?」)',
  m: '<b>5.0</b>: 되감기. 손잡이가 혼자 0으로 돌아간다(0.4초, 0.95의 조작을 거꾸로). 눈금창 「0 ms」, 꼬리 넷이 음절 시작 자리로 돌아와 앞쪽을 덮고 글자가 다시 흐려진다. 빨간 딱지 「울림이 가사를 덮어요」가 다시 붙고 라벨 점이 빨강. 소리는 넣지 않는다(시험음 · 효과음 수를 지킨다)',
  c: '1배', s: '없음', r: '같음'});
cut('s1', 6.2, 8.0, TITLE(true) + T({knob: true, knobRing: true, tags: [pchip(110, 1110, 420, '울림이 가사를 덮어요', 'red'), E('dot yellow', 740, 560, 70, 70, '?', ' font-size: 50px; display: flex; align-items: center; justify-content: center; color: #15171a;')]}) + SUB('이 손잡이, <mark>프리딜레이</mark>는', '무엇을 늦추는 걸까요?'), {
  n: '앞 컷에서 이어짐',
  m: '<b>6.2~6.8</b>: 카메라가 손잡이와 눈금창으로 다가간다. <b>6.9</b>: 손잡이 점선 테두리가 한 번 깜빡이고 눈금창 오른쪽에 노란 「?」가 톡 뜬다(답은 s5 · s6). <b>7.5</b>: 카메라 1배로 돌아온다(다음 장면에서 그림이 R로 바뀐다)',
  c: 'PRE-DELAY 손잡이와 눈금창 1.2배(6.2~6.8) → 7.5 1배', s: '없음', r: `손잡이 이름: ${L1} 65행 Term, X32 COMPACT 설명서 18~19쪽 「FX Descriptions」의 PRE DELAY(기획서 「확인할 것」 4)`});

// s2 6.4~12.4 리버브 한 줄 (R)
const N2 = '리버브는 목소리를 복사해 받아서 방 울림만 만들어 돌려주는 이펙트예요.';
cut('s2', 6.4, 8.4, TITLE() + R({copy: true}) + SUB('리버브는 목소리를', '<mark>복사해</mark> 받아서'), {
  n: N2,
  m: '6.4 휙: T의 손잡이가 R의 리버브 칸 손잡이 자리로 줄어들며 R이 열린다(같은 손잡이). 마이크 → 채널 → 메인 스피커의 초록 선(원래 목소리)은 서 있다. 7.0 채널에서 초록 구슬 하나가 아래로 갈라져 리버브 칸으로 내려간다(복사본)',
  c: '1배(전체 길)', s: '휙(6.4)', r: `복사해 보내고 울림만 돌려받는다: ${L1} 40~44행, \`w6/01-groups-reverb.mdx\` 「보내고, 돌려받는다」. 이론 검토 2`});
cut('s2', 8.4, 10.4, TITLE() + R({copy: true, box: true, tags: [pchip(300, 1200, 400, '방 울림을 만든다')]}) + SUB('<mark>방 울림</mark>만', '만들어서'), {
  n: '앞 컷에서 이어짐',
  m: '8.4~9.0 카메라가 리버브 칸으로 다가간다. 9.1 리버브 칸 테두리가 노랗게 켜지고 판 안 딱지 「방 울림을 만든다」. 리버브 칸은 소리 내는 물건이 아니라 터지는 표시를 두지 않는다',
  c: '리버브 칸 1.2배', s: '없음', r: `리버브는 방 울림: ${L1} 31~34행, \`w6/01\` 「울림은 벽에 튄 소리다」 Term`});
cut('s2', 10.4, 12.4, TITLE() + R({copy: true, wet: true, burst: true}) + SUB('울림을 <mark>돌려주는</mark>', '이펙트예요'), {
  n: '앞 컷에서 이어짐(「돌려주는 이펙트예요」)',
  m: '10.4~10.9 카메라 1배. 11.0 노란 구슬 하나가 리버브 칸에서 오른쪽 위로 올라가 메인 스피커에 닿는다(울림). 11.6 메인 스피커에만 터지는 표시 한 번(소리가 나는 물건). 원래 목소리 길은 서 있다',
  c: '1배(돌아오는 길 전체)', s: '없음', r: '같음'});

// s3 12.4~20.5 꼬리 (T, 손잡이 줄 없음)
const N3 = '메인 스피커 소리를 시간 순서로 펼쳐 보면, 원래 목소리의 음절마다 울림이 꼬리처럼 붙어 길게 남아요.';
cut('s3', 12.4, 15.1, TITLE() + T({tails: 0, crisp: true}) + SUB('메인 스피커 소리를', '<mark>시간 순서</mark>로 펼치면'), {
  n: N3,
  m: '12.4 휙: R의 메인 스피커가 그 자리에서 커지고, 스피커 앞에서 시간축 한 줄이 왼쪽에서 오른쪽으로 풀려 나온다(R → T). 13.4 초록 음절 넷(하 · 늘 · 높 · 이)이 차례로 0.25초 간격으로 선다. 꼬리는 아직 없다',
  c: '1배', s: '휙(12.4)', r: `${L1} 31~34행(잔향 = 소리가 멈춘 뒤에도 남는 소리)`});
cut('s3', 15.1, 17.8, TITLE() + T({tails: 0, crisp: true, tags: [pchip(110, 640, 360, '원래 목소리', 'green')]}) + SUB('원래 목소리의', '<mark>음절</mark>마다'), {
  n: '앞 컷에서 이어짐',
  m: '15.1~15.7 카메라가 첫 음절 「하」로 다가간다. 15.8 판 안 초록 딱지 「원래 목소리」가 「하」 위에 붙는다',
  c: '첫 음절 「하」 1.15배', s: '없음', r: '같음'});
cut('s3', 17.8, 20.5, TITLE() + T({crisp: true, tags: [pchip(560, 640, 400, '울림 = 꼬리')]}) + SUB('울림이 <mark>꼬리</mark>처럼', '붙어 길게 남아요'), {
  n: '앞 컷에서 이어짐(「울림이 꼬리처럼 붙어 길게 남아요」)',
  m: '17.8~18.3 카메라 1배. 18.4 「하」의 노란 꼬리가 음절 시작 자리에서 오른쪽으로 길게 자라며 옅어진다. 19.0~19.6 나머지 셋의 꼬리가 하나씩 자란다(한 번에 하나). 꼬리 앞쪽이 음절 위에 겹쳐 글자가 조금 흐려진다(s1의 모습으로 돌아온다). 19.7 딱지 「울림 = 꼬리」',
  c: '1배(꼬리 넷이 다 보이게)', s: '없음', r: `\`w6/01\` 「드라이와 웨트」(말 뒤 꼬리). 이론 검토 1`});

// s4 20.5~28.1 덮임 (Z)
const N4 = '이 꼬리가 음절이 시작되는 순간부터 바로 붙으면, 그 첫머리가 울림에 덮여서 가사가 흐려져요.';
cut('s4', 20.5, 23.0, TITLE() + Z({covered: false, lines: true, tags: [pchip(560, 1150, 400, '같은 순간 시작')]}) + SUB('꼬리가 음절이 시작되는', '<mark>순간부터</mark> 붙으면'), {
  n: N4,
  m: '20.5 첫 음절 「하」가 그 자리에서 커져 Z가 된다(같은 초록 테두리, 같은 노란 꼬리). 21.2 음절 시작에 초록 세로선, 꼬리 시작에 노란 세로선이 그어진다. 두 선이 한 자리에 겹친다. 21.8 딱지 「같은 순간 시작」',
  c: '1배(확대 그림 자체가 다가간 것)', s: '휙(20.5, 넣어도 됨)', r: `${L1} 65·67행. 이론 검토 3`});
cut('s4', 23.0, 25.6, TITLE() + Z({covered: true, tags: [pchip(110, 1150, 300, '첫머리')]}) + SUB('그 <mark>첫머리</mark>가', '울림에 덮여서'), {
  n: '앞 컷에서 이어짐',
  m: '23.0~23.6 카메라가 「하」 앞쪽(첫머리)으로 다가간다. 23.7 첫머리 칸 위에 노란 울림이 짙게 덮이고 글자 앞쪽이 흐려진다. 24.3 딱지 「첫머리」(음절이 막 시작되는 앞쪽)',
  c: '「하」 첫머리 1.22배', s: '없음', r: `「단어의 첫머리가 잔향에 덮이기」: ${L1} 67행`});
cut('s4', 25.6, 28.1, TITLE(true) + Z({covered: true, red: true, tags: [pchip(560, 1150, 400, '가사가 흐려요', 'red')]}) + SUB('그래서', '<mark>가사가 흐려져요</mark>'), {
  n: '앞 컷에서 이어짐(「가사가 흐려져요」)',
  m: '25.6~26.1 카메라 1배. 25.8 「하」에 빨간 테두리, 판 안 빨간 딱지 「가사가 흐려요」, 제목 라벨 점이 빨강으로 바뀐다',
  c: '1배', s: '톡(25.8, 빨간 딱지)', r: '같음'});

// s5 28.1~34.7 프리딜레이 = 틈 (T + 손잡이 줄)
const N5 = '프리딜레이는 원래 목소리가 나오고 나서 울림이 시작되기까지의 짧은 틈이에요.';
cut('s5', 28.1, 30.3, TITLE() + T({knob: true}) + SUB('<mark>프리딜레이</mark>는', '원래 목소리가 나오고 나서'), {
  n: N5,
  m: '28.1 휙: Z가 「하」 자리로 줄어들며 T로 돌아온다(꼬리는 덮인 그대로). 28.9 손잡이와 눈금창 「0 ms」가 s1의 자리로 위에서 내려온다',
  c: '1배', s: '휙(28.1), 톡(28.9, 손잡이, 넣어도 됨)', r: `${L1} 65행 Term`});
cut('s5', 30.3, 32.5, TITLE() + T({knob: true, lines: true}) + SUB('울림이 <mark>시작되기까지</mark>', '걸리는 시간'), {
  n: '앞 컷에서 이어짐(「울림이 시작되기까지의」)',
  m: '30.3~30.9 카메라가 첫 음절 「하」의 시작 자리로 다가간다. 31.0 초록 선(목소리 시작)과 노란 선(울림 시작)이 겹쳐 그어진다. 31.6 눈금창 「0 ms」가 한 번 깜빡(지금은 틈이 0)',
  c: '첫 음절 시작 자리 1.15배', s: '없음', r: '같음'});
cut('s5', 32.5, 34.7, TITLE() + T({knob: true, lines: true, tags: [pchip(450, 695, 440, 'PRE-DELAY = 틈')]}) + SUB('목소리와 울림 사이', '<mark>짧은 틈</mark>이에요'), {
  n: '앞 컷에서 이어짐(「짧은 틈이에요」)',
  m: '32.5~33.0 카메라 1배. 33.1 판 안 딱지 「PRE-DELAY = 틈」이 손잡이 옆에 붙는다. 손잡이는 아직 돌지 않는다',
  c: '1배', s: '없음', r: '같음. 이론 검토 4'});

// s6 34.7~42.5 손잡이를 돌리면 꼬리가 밀린다 (T)
const N6 = '프리딜레이 손잡이를 돌리면 꼬리가 통째로 뒤로 밀려서, 음절의 첫머리가 울림보다 먼저 들려요.';
cut('s6', 34.7, 37.3, TITLE() + T({knob: true, ms: '25 ms', gap: 50, lines: true}) + SUB('프리딜레이 손잡이를', '<mark>돌리면</mark>'), {
  n: N6,
  m: '35.2 손잡이가 시계 방향으로 돈다 → 눈금창 0 → 25 ms, 같은 값에 묶여 꼬리 넷이 함께 오른쪽으로 밀린다. 노란 선이 초록 선에서 떨어진다. 움직이는 것은 손잡이 하나의 값(손잡이 · 숫자 · 꼬리)',
  c: '1배(꼬리 넷이 같이 밀리는 것을 다 보이게)', s: '딸깍(35.2)', r: `${L1} 63~67행, 위젯 \`src/components/sim/FxSendWidget.tsx\` 83행(늘리면 가사가 또렷하다). 이론 검토 5`});
cut('s6', 37.3, 39.9, TITLE() + T({knob: true, ms: '25 ms', gap: 50, lines: true, ruler: true, tags: [pchip(560, 1150, 400, '꼬리 길이 그대로')]}) + SUB('꼬리가 <mark>통째로</mark>', '뒤로 밀려서'), {
  n: '앞 컷에서 이어짐',
  m: '37.3 「하」 꼬리 아래 먹색 자가 꼬리 길이에 맞춰 그어진다(앞 컷의 꼬리 길이와 같다). 37.9 딱지 「꼬리 길이 그대로」. 그림 구석에 작은 글 「틈은 크게 늘려 그렸어요」(편집자가 판 오른쪽 아래, 먹색 28px)',
  c: '1배', s: '없음', r: '프리딜레이는 시작만 늦춘다(길이 · 양은 그대로): X32 COMPACT 설명서 18~19쪽 PRE DELAY · DECAY 풀이. 이론 검토 6'});
cut('s6', 39.9, 42.5, TITLE() + T({knob: true, ms: '25 ms', gap: 50, crisp: true, tags: [pchip(110, 1150, 420, '첫머리가 먼저', 'green')]}) + SUB('음절의 <mark>첫머리</mark>가', '울림보다 먼저 들려요'), {
  n: '앞 컷에서 이어짐(「음절의 첫머리가 울림보다 먼저 들려요」)',
  m: '39.9~40.5 카메라가 음절 줄 앞쪽(하 · 늘)으로 다가간다. 40.2 딩과 함께 음절 넷의 글자가 또렷해지고(흐림이 걷힌다) 첫머리 칸이 옅은 초록으로 한 번 켜진다. 40.8 초록 딱지 「첫머리가 먼저」. 41.9 카메라 1배',
  c: '음절 줄 앞쪽 1.15배 → 41.9 1배', s: '딩(40.2)', r: `${L1} 67행. 이론 검토 3`});

// s7 42.5~51.9 할 일 (T)
const N7 = '이번 주일에는 보컬 리버브의 프리딜레이를 이십에서 삼십 밀리초로 맞춰 놓고 들어 보세요. 밀리초는 천분의 일 초예요.';
cut('s7', 42.5, 45.0, TITLE() + T({knob: true, ms: '25 ms', gap: 50, crisp: true, finger: true, knobRing: true, tags: [pchip(450, 695, 440, '이번 주일 할 일')]}) + SUB('이번 주일에는', '보컬 리버브의 <mark>프리딜레이</mark>를'), {
  n: N7,
  m: '42.5 판 안 딱지 「이번 주일 할 일」. 손잡이는 s6에서 맞춘 25 ms 그대로다. 43.0~43.6 카메라가 손잡이로 다가간다. 43.7 손가락이 손잡이를 잡는다(그림자 3단, 쥐는 동안 짧은 그림자)',
  c: 'PRE-DELAY 손잡이 1.2배', s: '휙(42.5, 넣어도 됨)', r: `${L1} 67행`});
cut('s7', 45.0, 47.2, TITLE() + T({knob: true, ms: '20 ms', gap: 40, crisp: true, finger: true, arc: true}) + SUB('<mark>20~30 ms</mark>로', '맞춰 놓고'), {
  n: '앞 컷에서 이어짐(「이십에서 삼십 밀리초로 맞춰 놓고」)',
  m: '45.0 손잡이 둘레에 20~30 눈금이 초록으로 켜진다. 45.6 손가락이 손잡이를 천천히 돌려 20 ms(눈금 왼쪽 끝)에 둔다. 눈금창 숫자와 꼬리 넷이 같은 값으로 조금 당겨진다. 카메라는 손잡이에 머문다',
  c: 'PRE-DELAY 손잡이 1.2배(머문다)', s: '딸깍(45.6)', r: `보컬은 20~30 ms에서 시작: ${L1} 67행(레슨 주석 출처는 블로그 둘, 이론 검토 7)`});
cut('s7', 47.2, 49.5, TITLE() + T({knob: true, ms: '25 ms', gap: 50, crisp: true, finger: true, arc: true}) + SUB('맞춰 놓고', '<mark>들어</mark> 보세요'), {
  n: '앞 컷에서 이어짐(「들어 보세요」)',
  m: '47.2 손가락이 30 ms까지 돌렸다가 25 ms로 돌아와 멈춘다(눈금 안에서만 오간다). 48.3 손가락이 빠진다. 48.6~49.2 카메라 1배',
  c: 'PRE-DELAY 손잡이 1.2배 → 48.6 1배', s: '없음', r: '같음'});
cut('s7', 49.5, 51.9, TITLE() + T({knob: true, ms: '25 ms', gap: 50, crisp: true, tags: [pchip(450, 695, 440, '1 ms = 1/1000초')]}) + SUB('ms(밀리초)는', '<mark>1000분의 1초</mark>예요'), {
  n: '앞 컷에서 이어짐(「밀리초는 천분의 일 초예요」)',
  m: '49.6 판 안 딱지 「1 ms = 1/1000초」가 눈금창 아래에 붙는다. 음절 넷은 또렷한 채 서 있다',
  c: '1배', s: '없음', r: `ms = 1000분의 1초: ${L1} 116행 Term. 이론 검토 8`});

// s8 51.9~59.3 정리 (T)
const N8 = '프리딜레이는 울림의 양과 길이를 그대로 두고, 그 시작만 늦춰서 가사의 첫머리를 지켜 줘요.';
cut('s8', 51.9, 54.4, TITLE() + T({knob: true, ms: '25 ms', gap: 50, crisp: true, ruler: true}) + SUB('울림의 <mark>양과 길이</mark>는', '그대로 두고'), {
  n: N8,
  m: '51.9~52.5 카메라가 첫 음절 꼬리로 다가간다. 52.6 꼬리 아래 먹색 자가 다시 그어진다(길이 그대로). 꼬리의 짙기도 그대로다',
  c: '첫 음절 꼬리 1.15배', s: '없음', r: '이론 검토 6'});
cut('s8', 54.4, 56.9, TITLE() + T({knob: true, ms: '25 ms', gap: 50, crisp: true, lines: true}) + SUB('울림의 <mark>시작</mark>만', '늦춰서'), {
  n: '앞 컷에서 이어짐',
  m: '54.4~54.9 카메라가 첫 음절 시작 자리로 옮긴다. 55.0 초록 선과 노란 선 사이가 노랗게 한 번 켜진다(틈)',
  c: '첫 음절 시작 자리 1.2배', s: '없음', r: '같음'});
cut('s8', 56.9, 59.3, TITLE() + T({knob: true, ms: '25 ms', gap: 50, crisp: true, tags: [pchip(450, 695, 440, 'PRE-DELAY = 시작 틈'), pchip(110, 1150, 420, '가사를 지킨다', 'green')]}) + SUB('가사의 <mark>첫머리</mark>를', '지켜 줘요'), {
  n: '앞 컷에서 이어짐(「가사의 첫머리를 지켜 줘요」)',
  m: '56.9~57.4 카메라 1배. 57.5 딩, 눈금창 아래 딱지 「PRE-DELAY = 시작 틈」, 아래 초록 딱지 「가사를 지킨다」. 그다음 멈춘다',
  c: '1배', s: '딩(57.5)', r: `${L1} 63행 제목 「가사를 지키는 틈」`});

// s9 59.3~64.1 댓글 + 끝 화면
cut('s9', 59.3, 61.7, TITLE() + chip(240, 760, 600, '댓글로 알려 주세요') + SUB('궁금한 주제가 있으면', '<mark>댓글</mark>로 남겨 주세요'), {
  n: '궁금한 주제가 있으면 댓글로 남겨 주세요.',
  m: '59.3 판이 걷히고 바탕 위 딱지 「댓글로 알려 주세요」가 나온다',
  c: '없음(판 없음)', s: '없음(고침 2: 효과음 10개를 지키려고 옛 톡 59.5를 뺐다)', r: '없음'});
cut('s9', 61.7, 64.1, `<img class="mue" src="../../shared/character/mue-base.svg" alt="뮤(기본)" style="left: 390px; top: 700px; width: 300px; height: 283px">` + E('note', 290, 1030, 500, 90, 'unmute_please_', ' border: none; font-size: 44px;'), {
  n: '앞 컷에서 이어짐(나레이션 끝, 뒤 여유)',
  m: '61.7 제목이 걷히고 뮤(기본)와 계정 이름 unmute_please_. 사이트 주소 없음',
  c: '없음', s: '없음', r: '없음'});

const plan = [
  ['1 질문', 's1', '0~8.0', 'T: 0초에 꼬리에 덮여 흐린 음절 넷 → 0.95초에 손잡이를 돌려 꼬리가 밀리고 글자가 또렷 → 되감아 0 ms로 → 손잡이를 짚고 묻는다(고침 2)'],
  ['2 리버브 한 줄', 's2', '8.0~14.0', 'R: 목소리 복사본이 리버브 칸으로 갔다가 방 울림만 메인 스피커로 돌아온다'],
  ['3 꼬리', 's3', '14.0~22.1', 'T: 스피커 소리를 시간축으로 펼친다. 음절마다 울림이 꼬리로 붙는다'],
  ['4 덮임', 's4', '22.1~29.7', 'Z: 꼬리가 음절 시작과 같은 순간에 붙어 첫머리를 덮는다 → 가사가 흐려진다'],
  ['5 프리딜레이 = 틈', 's5', '29.7~36.3', 'T: 손잡이가 돌아오고, 목소리 시작과 울림 시작 사이의 틈(지금은 0)'],
  ['6 돌리면', 's6', '36.3~44.1', 'T: 손잡이를 돌리면 꼬리 넷이 같이 밀린다(길이 그대로) → 첫머리가 먼저 들린다'],
  ['7 할 일', 's7', '44.1~53.5', 'T: 손가락이 손잡이를 20~30 ms 눈금 안에서 맞추고 25 ms에 둔다. ms = 1000분의 1초'],
  ['8 정리', 's8', '53.5~60.9', 'T: 양과 길이는 그대로, 시작만 늦춰 가사의 첫머리를 지킨다'],
  ['9 끝', 's9', '60.9~65.7', '댓글을 청하는 말 → 뮤와 계정 이름'],
];

const body = `
<body>

<header class="doc">
  <h1>20 프리딜레이, 무엇을 늦출까</h1>
  <p>스토리보드 · 예상 길이 약 66~70초(렌더본 62.2초 → 약 64초, 고침 2) · 컷 ${cuts.length}개 · 시리즈 기초 음향(바탕 #0b5e40) · 기획서 <code>script.md</code> · 작성 2026-12-15, 고침 2 2026-12-16(s1 첫 3초) · 생성 <code>tools/gen.mjs</code></p>
  <table class="plan">
    <thead><tr><th>막</th><th>장면</th><th>시간(초)</th><th>이 막이 하는 일</th></tr></thead>
    <tbody>
${plan.map((r) => `      <tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('\n')}
    </tbody>
  </table>
  <ul class="key">
    <li><i style="background: repeating-linear-gradient(135deg, #084a33 0 3px, #0b5e40 3px 6px)"></i>빗금: 데드존. 비운다</li>
    <li><i style="background: #0b5e40; border-right: 2px dashed #fff"></i>점선 오른쪽: 버튼 기둥. 글자와 뮤 얼굴을 두지 않는다</li>
    <li><i style="background: #fff; border: 1px solid #cecece"></i>흰 판: 그림을 그리는 판</li>
    <li><i style="background: #fff; border: 2px solid #0b7a4a"></i>초록 테두리 상자: 가사 음절(원래 목소리)</li>
    <li><i style="background: linear-gradient(90deg, #ffbe1a, #fff)"></i>노란 띠: 울림 꼬리(왼쪽이 시작)</li>
    <li><i style="background: #14c476"></i>초록 선: 목소리 시작 · <i style="background: #e0a000"></i>노란 선: 울림 시작</li>
    <li><i style="background: #ffbe1a"></i>노란 글자: 핵심 단어</li>
  </ul>
  <p>카메라: 판 전체를 감싼 층 하나를 밀고 당긴다(스킬 video-screen-rules 6절). 컷마다 「카메라」 줄에 다가갈 곳과 배율을 적었다. 한 번 옮기는 데 0.5~0.6초이고, 옮기는 동안에는 다른 부품을 새로 움직이지 않는다. 그림자 · 명암은 5절(빛은 왼쪽 위 하나)대로 편집자가 그린다.</p>
</header>

<main>
${cuts.map((c, i) => `  <section class="cut">
    <header><b>컷 ${i + 1}</b><span>${c.scene} · ${c.t0.toFixed(1)}~${c.t1.toFixed(1)}초</span></header>
    <div class="frame"><div class="canvas">
      ${c.canvas}
    </div></div>
    <dl>
      <dt>나레이션</dt><dd>${c.dl.n}</dd>
      <dt>움직임</dt><dd>${c.dl.m}</dd>
      <dt>카메라</dt><dd>${c.dl.c}</dd>
      <dt>소리</dt><dd>${c.dl.s}</dd>
      <dt>근거</dt><dd>${c.dl.r.replace(/`([^`]+)`/g, '<code>$1</code>')}</dd>
    </dl>
  </section>`).join('\n')}
</main>

</body>
</html>
`;

// 컷 길이 검사: 3초를 넘는 컷이 없어야 하고, 컷이 빈틈없이 이어져야 한다
cuts.forEach((c, i) => {
  if (c.t1 - c.t0 > 3.01) throw new Error(`컷이 너무 길다: ${c.scene} ${c.t0}~${c.t1}`);
  if (i && Math.abs(cuts[i - 1].t1 - c.t0) > 0.001) throw new Error(`컷 사이가 비었다: 컷 ${i}`);
});
writeFileSync(join(here, '../storyboard.html'), head + '</head>' + body);
console.log('컷', cuts.length, '끝', cuts.at(-1).t1);
