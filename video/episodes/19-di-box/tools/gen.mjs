// 19편 스토리보드 생성기: node video/episodes/19-di-box/tools/gen.mjs
// 틀(.claude/skills/video-storyboard/storyboard-template.html)의 <style>을 그대로 쓴다. 바탕은 기초 음향 #0b5e40(틀 기본값).
// 좌표는 영상과 같은 1080×1920. 그림 이름: S 실물 DI(입력 끝 S1 · 출력 끝 S2), A 무대 길, B 선 속(바뀌는 곳), C 받는 쪽, D 크기.
import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, join} from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '../../../..');
const tpl = readFileSync(join(root, '.claude/skills/video-storyboard/storyboard-template.html'), 'utf8');
const head = tpl.slice(0, tpl.indexOf('</head>')).replace('<title>스토리보드 · NN 주제</title>', '<title>스토리보드 · 19 DI 박스</title>');

const E = (cls, x, y, w, h, t = '', s = '') => `<div class="${cls}" style="left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px;${s}">${t}</div>`;
const RING = ' outline: 8px dashed #ffbe1a; outline-offset: 6px;';
const DIM = ' opacity: 0.35;';
const S28 = ' font-size: 28px;';
const S32 = ' font-size: 32px;';
// 흰 판 안의 딱지(먹색 글자). tone: red 문제, green 됨, yellow 이름
const pchip = (x, y, w, t, tone = 'ink') => E('note', x, y, w, 84, t, ' background: #fff; font-size: 32px;' + ({
  ink: ' color: #15171a; border-color: #15171a;',
  red: ' color: #c62f28; border-color: #f0443c;',
  green: ' color: #0d7a4a; border-color: #14c476;',
  yellow: ' color: #15171a; border-color: #ffbe1a; background: #fff6d9;',
})[tone]);
const NUM = (x, y, n) => E('dot yellow', x, y, 64, 64, `<b style="color:#15171a; font-size: 40px;">${n}</b>`, ' display: flex; align-items: center; justify-content: center;');
const CHECK = (x, y) => E('dot', x, y, 64, 64, '<b style="color:#fff; font-size: 40px;">✓</b>', ' display: flex; align-items: center; justify-content: center;');
const RED = (x, y, w, h = 28) => E('dot red', x, y, w, h, '', ' border-radius: 6px; opacity: 0.85;'); // 빨간 잔물결(잡음) 자리
const GRN = (x, y, w, h = 28) => E('dot', x, y, w, h, '', ' border-radius: 6px;'); // 초록 물결(소리) 자리
const BEAD = (x, y, c = '') => E('dot' + c, x, y, 44, 44);

const TITLE = (problem = false, check = false) => `<div class="t-label${problem ? ' problem' : ''}">기타·건반 선 · DI 박스</div><div class="t-q">55라인을 <mark>길게</mark> 끌고 있었다면${check ? ' <span style="display:inline-block; width: 54px; height: 54px; border-radius: 50%; background: #fff; color: #0b5e40; font-size: 40px; text-align: center; line-height: 54px; vertical-align: 4px;">✓</span>' : ''}</div>`;
const SUB = (a, b) => `<div class="sub"><span>${a}</span><span>${b}</span></div>`;
const PANEL = (name, x = 96) => E('panel', 60, 420, 960, 850, '') + E('note', x, 440, 520, 60, name, ' color: #666c75; border: 0; font-size: 30px; justify-content: flex-start; padding: 0;');

// S1 실물 DI 입력 끝(비스듬히, 설명서 2쪽 사진 1~4의 배치)
const S1 = ({plug = true, gone = false, cable = true, ring = '', tags = []} = {}) => [
  PANEL('무대 위 DI 박스'),
  gone ? E('obj', 300, 700, 600, 360, '(빠진 자리: 점선 윤곽)', DIM) :
    E('obj', 380, 720, 540, 330, '몸통: 강철 I자 상자<br>윗면 밝게 · 옆면 어둡게<br>바닥 폼 패드 · 로고 자리 비움', S28),
  gone ? '' : E('dark', 150, 680, 330, 420, '입력 끝 덮개<br>(BOOKEND)', ' font-size: 26px; align-items: flex-end;'),
  gone ? '' : E('obj', 175, 740, 130, 130, 'INPUT<br>잭', S28 + (ring === 'in' ? RING : '')),
  gone ? '' : E('obj', 325, 740, 130, 130, 'THRU<br>잭', S28),
  gone ? '' : E('obj', 270, 900, 80, 80, 'PAD', ' font-size: 24px; border-radius: 50%; padding: 0;'),
  plug && !gone ? E('obj', 64, 770, 110, 70, '55 플러그', ' font-size: 22px; padding: 0;') : '',
  plug && !gone ? E('note', 64, 850, 110, 200, '55라인<br>↙ 건반', ' color: #15171a; border-color: #15171a; font-size: 24px;') : '',
  cable && !gone ? E('obj', 760, 1070, 200, 110, 'XLR 플러그(F6-1 옆 모양)<br>= 마이크 선', ' font-size: 22px; padding: 4px;') : '',
  ...tags,
].join('');

// S2 실물 DI 출력 끝(정면, 설명서 2쪽 사진 5~7)과 메인 스피커
const S2 = ({ring = false, speaker = false, hum = false, press = false, ok = false, tags = []} = {}) => [
  PANEL('출력 쪽 끝'),
  E('dark', 100, 560, 560, 480, '출력 끝 덮개(BOOKEND)', ' font-size: 26px; align-items: flex-end;'),
  E('obj', 140, 610, 250, 250, 'XLR OUT<br>(수 단자, 핀 셋)<br>+ 꽂힌 암 플러그', S28),
  E('obj', 460, 660, 130, 130, press ? '눌림' : '단추', ' font-size: 28px; border-radius: 50%; padding: 0;' + (ring ? RING : '') + (press ? ' background: #e8e8e8;' : '')),
  E('note', 420, 810, 220, 70, 'GROUND LIFT', ' color: #fff; border: 0; font-size: 26px;'),
  E('note', 150, 1060, 300, 160, 'XLR 선 ↓<br>(무대 박스로)', ' color: #15171a; border-color: #15171a; font-size: 26px;'),
  press ? E('obj', 520, 760, 150, 130, '손가락', ' font-size: 28px;') : '',
  speaker ? E('obj', 720, 560, 220, 330, '메인<br>스피커', S32) : '',
  hum ? RED(720, 920, 220, 30) + RED(740, 970, 180, 30) : '',
  ok ? CHECK(800, 930) : '',
  ...tags,
].join('');

// P 55라인 생김새: 사이트 그림 F6-3(TS, 「55 모노」·「악기 선」, 검은 줄 1개)을 따라 그린다. 끝 확대 원은 F6-3의 돋보기 원과 같은 꼴
const P = ({tip = false, name = false, tags = []} = {}) => [
  PANEL('55라인은 이렇게 생겼어요'),
  E('obj', 90, 700, 600, 200, '55 플러그 옆 모양(F6-3)<br>검은 선 · 검은 손잡이 · 금속 몸통 · 가는 끝', S28),
  tip ? E('obj', 690, 590, 270, 270, '끝 확대 원<br><b>검은 줄 1개</b><br>슬리브 · 팁', ' font-size: 26px; border-radius: 50%;' + RING) : '',
  tip ? E('note', 640, 870, 320, 60, '- - 확대 - -', ' color: #8a8a8a; border: 0; font-size: 24px;') : '',
  name ? pchip(110, 980, 420, '55라인(TS) = 악기 선', 'yellow') + pchip(110, 1090, 470, '55 = 지름 6.35mm 잭') : '',
  ...tags,
].join('');

// A 무대 길: 건반(왼쪽) → 바닥을 따라 긴 선 → 무대 박스(오른쪽)
const A = ({di = 'none', line = 'long55', noise = false, xlr = 0, bead = null, nums = [], tags = []} = {}) => [
  PANEL('무대에서 무대 박스까지'),
  E('obj', 90, 540, 300, 200, '건반<br>(스탠드 위)', S32),
  di === 'ghost' ? E('obj', 170, 1010, 180, 110, 'DI 자리<br>(점선)', ' font-size: 26px;' + DIM) : '',
  di === 'on' ? E('obj', 170, 1010, 180, 110, 'DI 박스<br>(작게, 같은 색)', ' font-size: 26px;') : '',
  line === 'long55' ? E('dot', 230, 740, 12, 420, '', ' background: #3a3f45; border-radius: 0;') + E('dot', 230, 1150, 500, 12, '', ' background: #3a3f45; border-radius: 0;') + E('note', 300, 1180, 300, 60, '55라인(길게)', ' color: #555b64; border: 0; font-size: 28px;') : '',
  line === 'di' ? E('dot', 230, 740, 12, 270, '', ' background: #3a3f45; border-radius: 0;') + E('note', 250, 820, 170, 60, '55 짧게', ' color: #555b64; border: 0; font-size: 26px;') : '',
  line === 'di' && xlr > 0 ? E('dot', 350, 1060, Math.round(380 * xlr), 14, '', ' background: #15171a; border-radius: 0;') + E('note', 400, 1090, 260, 60, 'XLR 선(길게)', ' color: #555b64; border: 0; font-size: 28px;') : '',
  E('obj', 730, 960, 220, 250, '무대 박스<br>(XLR 구멍 줄)', S28),
  E('note', 760, 880, 180, 64, '믹서로 →', ' color: #555b64; border-color: #8a8a8a; font-size: 26px;'),
  noise ? RED(330, 1120, 380, 26) : '',
  bead ? BEAD(bead[0], bead[1], bead[2] || '') : '',
  ...nums, ...tags,
].join('');

// B 선 속: 왼쪽 55라인 속(줄 하나), 가운데 DI 상자, 오른쪽 XLR 선 속(줄 둘)
const B = ({long = false, noise = false, box = false, xlr = 0, flip = false, tags = []} = {}) => [
  PANEL('선 속을 열어 보면'),
  E('obj', 90, 760, long ? 840 : (box ? 340 : 520), 230, '55라인 속: 소리 줄 하나<br>' + (noise ? '초록 물결에 빨간 잔물결이 붙었다' : '초록 물결(소리)'), S28),
  GRN(130, 940, long ? 760 : (box ? 260 : 440)),
  noise ? RED(260, 900, 520, 26) : '',
  box ? E('obj', 450, 740, 150, 270, 'DI<br>박스', S32) : '',
  xlr >= 1 ? E('obj', 620, 700, 320, 400, 'XLR(마이크 선) 속: 줄 둘', S28 + ' align-items: flex-start;') : '',
  xlr >= 1 ? GRN(650, 800, 260) + E('note', 650, 840, 260, 60, '위: 그대로', ' color: #0d7a4a; border: 0; font-size: 26px;') : '',
  xlr >= 2 ? E('dot', 650, 960, 260, 28, '', ' background: #14c476; border-radius: 6px; transform: scaleY(-1); outline: 3px dashed #15171a;') + E('note', 650, 1000, 260, 60, '아래: 뒤집힘', ' color: #15171a; border: 0; font-size: 26px;') : '',
  flip ? E('note', 560, 1130, 360, 84, '↻ 위아래 뒤집기', ' color: #8a6d00; border-color: #ffbe1a; font-size: 30px;') : '',
  ...tags,
].join('');

// C 받는 쪽: XLR 두 줄이 길게 와서 받는 쪽에서 합쳐진다
const C = ({noise = false, zoom = false, upright = false, merged = false, tags = []} = {}) => [
  PANEL('받는 쪽에서 합치면'),
  merged ? '' : E('note', 90, 700, 600, 60, '위 줄: 소리 그대로', ' color: #555b64; border: 0; font-size: 26px; justify-content: flex-start;'),
  merged ? '' : GRN(100, 760, 600),
  merged ? '' : E('note', 90, 900, 600, 60, upright ? '아래 줄: 바로 세움' : '아래 줄: 소리 뒤집힘', ' color: #555b64; border: 0; font-size: 26px; justify-content: flex-start;'),
  merged ? '' : E('dot', 100, 960, 600, 28, '', ' background: #14c476; border-radius: 6px;' + (upright ? '' : ' outline: 3px dashed #15171a;')),
  noise && !merged ? RED(160, 730, 420, 22) + RED(160, 930, 420, 22) + E('note', 200, 1010, 380, 60, '같은 잡음이 두 줄에', ' color: #c62f28; border: 0; font-size: 26px;') : '',
  E('obj', 720, 660, 220, 420, '받는 쪽<br>(무대 박스<br>마이크 입력)', S28 + (zoom ? RING : '')),
  upright && !merged ? E('note', 560, 1100, 380, 84, '↻ 바로 세워 합치기', ' color: #8a6d00; border-color: #ffbe1a; font-size: 30px;') : '',
  merged ? GRN(100, 840, 600, 48) + E('note', 100, 910, 600, 70, '합친 소리: 굵어지고 잡음은 없다', ' color: #0d7a4a; border: 0; font-size: 28px;') : '',
  ...tags,
].join('');

// D 크기: 건반 신호와 마이크 신호, 마이크 입력 칸
const D = ({cmp = true, into = false, clip = false, box = false, fit = false, tags = []} = {}) => [
  PANEL('소리의 크기'),
  cmp ? E('obj', 90, 580, 380, 260, '건반 신호<br>큰 물결(키 큼)', S28) : '',
  cmp ? E('obj', 90, 890, 380, 170, '마이크 신호<br>작은 물결', S28) : '',
  E('obj', 600, 640, 340, 360, '마이크 입력 칸<br>(높이 띠 하나)', S28 + (into ? RING : '')),
  clip ? E('dot red', 620, 640, 300, 36, '', ' border-radius: 6px;') + E('dot red', 620, 880, 300, 36, '', ' border-radius: 6px;') + E('note', 620, 730, 300, 160, '물결 위아래가<br>평평하게 잘림', ' color: #c62f28; border: 0; font-size: 28px;') : '',
  box ? E('obj', 480, 1100, 160, 160, 'DI<br>박스', S32) : '',
  fit ? GRN(640, 880, 260, 40) + E('note', 620, 930, 300, 80, '칸 안에 쏙', ' color: #0d7a4a; border: 0; font-size: 28px;') : '',
  ...tags,
].join('');

const cuts = [];
const cut = (scene, t0, t1, canvas, dl) => cuts.push({scene, t0, t1, canvas, dl});
const L1 = '`w2/03` 「DI 박스: 악기 소리를 마이크 선에 싣는다」';
const L_CAB = '`w2/01` 「언밸런스 선은 짧게 쓴다」';
const L_BAL = '`w2/01` 「밸런스 선은 잡음을 지운다」, Term 「밸런스」';
const L_LV = '`w2/03` 「마이크 레벨과 라인 레벨」';
const L_WHERE = '`w2/03` 「무엇을 어디에 꽂나」';
const L_HUM = '`w2/03` 「DI 박스…」(\'웅\' 험 → 땅 끊기), `w6/03` 「\'웅\' 잡음」';
const PROD = 'Radial 「ProDI and ProD2 User Guide」 02-2026';

// s1 0.0~6.2
const N1 = '건반 오오 라인을 디아이 박스 없이 믹서까지 그냥 길게 끌어서 꽂으면 소리가 어떻게 될까요?';
cut('s1', 0.0, 1.1, TITLE() + S1({tags: [pchip(64, 1110, 220, '55라인', 'yellow')]}) + SUB('건반 55라인을 DI 박스 없이', '믹서까지 <mark>길게</mark> 끌어서 꽂으면?'), {
  n: N1,
  m: '0.0 제목과 실물 DI(입력 끝을 비스듬히: INPUT·THRU 잭, 사이 아래 PAD 단추, 끝 덮개, 길쭉한 몸통)가 이미 있다. 55 플러그가 INPUT에 꽂혀 있고 먼 끝에서 XLR 선(옆 모양 플러그, 이름표 「= 마이크 선」)이 나간다(첫 프레임 = 썸네일). 0.3 플러그 아래 이름표 「55라인」(고침 1). 카메라: 1배',
  s: '톡(0.0, 제목)', r: `배치: ${PROD} 2쪽 사진 1~4·8(입력 끝, 덮개, 몸통). 로고·모델명 없음`});
cut('s1', 1.1, 3.0, TITLE(true) + A({di: 'ghost', noise: false}) + SUB('건반 55라인을 DI 박스 없이', '믹서까지 <mark>길게</mark> 끌어서 꽂으면?'), {
  n: '앞 컷에서 이어짐(「디아이 박스 없이」 1.15)',
  m: '1.1 DI 박스가 위로 들려 사라지고 그 자리에 점선 윤곽만 남는다(0.4초). 판이 1배로 물러나며 그림 A(왼쪽 건반, 오른쪽 무대 박스)가 보인다. 1.7~2.4 55라인이 건반에서 바닥을 따라 무대 박스까지 그려지며 뻗는다(「길게 끌어서」). 2.4 라벨 점이 빨강으로. 움직이는 것은 선 하나',
  s: '휙(1.1, DI가 빠짐)', r: L_CAB});
cut('s1', 3.0, 6.2, TITLE(true) + A({di: 'ghost', noise: true, tags: [pchip(740, 790, 200, '?', 'red')]}) + SUB('소리가', '<mark>어떻게</mark> 될까요?'), {
  n: '앞 컷에서 이어짐(「소리가 어떻게 될까요?」 3.6)',
  m: '2.6 긴 55라인 위에 빨간 잔물결(잡음)이 한 번 내려앉는다(위험이 3초 안에 보인다). 카메라: 3.1 긴 선 가운데로 1.15배 → 5.0 1배. 4.6 무대 박스 위에 빨간 「?」',
  s: '없음', r: L_CAB + '(길게 끌수록 잡음이 탄다)'});

// s2 6.2~13.2
const N2 = '무대 위에 놓인 이 디아이 박스는 기타나 건반 소리를 마이크 선에 실어 보내요.';
cut('s2', 6.2, 8.4, TITLE() + S1({plug: false}) + SUB('무대 위에 놓인', '이 <mark>DI 박스</mark>는'), {
  n: N2,
  m: '0.0 A의 점선 자리에서 DI 박스가 다시 내려앉으며 커져 S1이 된다(0.6초, 같은 색·같은 몸통). 55 플러그는 아직 빠진 채. 라벨 점 노랑으로. 카메라: 1배',
  s: '없음', r: L1});
cut('s2', 8.4, 11.0, TITLE() + S1({ring: 'in', cable: false}) + SUB('기타나 건반 소리를', '<mark>마이크 선</mark>에 실어 보내요'), {
  n: '앞 컷에서 이어짐(「기타나 건반 소리를」 3.4)',
  m: '2.2 카메라 INPUT 잭으로 1.18배. 2.7 55 플러그가 INPUT에 꽂힌다(딸깍, 플러그 그림자 3단). 3.6 초록 구슬 하나가 55라인을 타고 INPUT으로 들어간다',
  s: '딸깍(2.85, 플러그)', r: L1 + ', ' + L_WHERE});
cut('s2', 11.0, 13.2, TITLE() + S1({tags: [pchip(560, 1110, 320, 'DI 박스', 'yellow')]}) + SUB('기타나 건반 소리를', '<mark>마이크 선</mark>에 실어 보내요'), {
  n: '앞 컷에서 이어짐(「실어 보내요」 4.9)',
  m: '4.8 카메라 1배. 5.0 초록 구슬이 먼 끝 XLR 선으로 나간다(한 번 가고 사라진다). 이름 딱지 「DI 박스」는 1.5(「디아이 박스」)부터 떠 있다(고침 3)',
  s: '없음', r: L1 + ', Term 「DI 박스」'});

// s3 13.2~25.1(고침 1: 55라인 생김새를 앞에 더함)
cut('s3', 13.2, 15.8, TITLE() + P() + SUB('55라인은 플러그 끝이', '<mark>이렇게</mark> 생긴'), {
  n: '오오 라인은 플러그 끝이 이렇게 생긴 악기 선이에요. 이 선 안에는 소리 줄이 하나뿐이에요. 그래서 길게 끌수록 오는 길에 탄 잡음이 소리에 그대로 붙어요.',
  m: '0.0~0.6 S1의 55 플러그가 INPUT에서 빠져나와 판 가운데로 커지며 옆으로 눕는다(같은 플러그, 그림 P). 사이트 그림 F6-3의 옆 모양 그대로: 검은 선 → 주름진 검은 손잡이 → 가로 홈이 난 금속 몸통 → 가는 끝. 카메라: 1배',
  s: '휙(0.1, 플러그가 커진다)', r: '`w2/01` 「55 잭은 검은 줄을 센다」, 그림 F6-3(`src/figures/figures.json`)'});
cut('s3', 15.8, 18.1, TITLE() + P({tip: true, name: true}) + SUB('55라인은 플러그 끝이 이렇게 생긴', '<mark>악기 선</mark>이에요'), {
  n: '앞 컷에서 이어짐(「이렇게 생긴」 2.6, 「악기 선이에요」 3.7)',
  m: '2.4 카메라 플러그 끝으로 1.2배. 2.6 끝 위에 확대 원이 톡 열리고(점선 두 줄이 끝과 원을 잇는다) 원 안에 검은 줄 하나가 노란 테두리로 켜진다(F6-3의 「검은 줄 1개」). 3.7 이름표 「55라인(TS) = 악기 선」, 4.0 「55 = 지름 6.35mm 잭」. 4.4 카메라 1배',
  s: '없음(효과음 10개를 넘기지 않으려고 확대 원에는 소리를 달지 않는다)', r: '`w2/01` 「55 잭은 검은 줄을 센다」(줄이 1개면 TS, 기타·건반 같은 악기에), Term 「55」(지름 6.35mm 잭)'});
cut('s3', 18.1, 20.4, TITLE() + B() + SUB('이 선 안의 소리 줄은', '<mark>하나뿐</mark>이에요'), {
  n: '앞 컷에서 이어짐(「이 선 안에는 소리 줄이 하나뿐이에요」 4.8~6.4)',
  m: '4.9~5.5 창 넘어가기: 플러그 뒤의 검은 선 자리가 커지며 선 속이 열린다(같은 먹색 선). 5.6 속에 소리 줄 하나와 초록 물결. 6.4 줄 옆에 「줄 1」 딱지. 끝 확대 원의 「검은 줄」과 헷갈리지 않게 원은 넘어가기 전에 닫는다. 카메라: 5.6 줄로 1.15배 → 7.0 1배',
  s: '없음', r: L_CAB + '(TS는 소리 줄이 하나라 잡음을 지우지 못한다)'});
cut('s3', 20.4, 22.6, TITLE() + B({long: true}) + SUB('55라인을', '<mark>길게</mark> 끌수록'), {
  n: '앞 컷에서 이어짐(「그래서 길게 끌수록」 7.9)',
  m: '7.6~8.8 열린 선이 오른쪽으로 길게 늘어난다(줄과 물결이 같이 늘어남). 초록 물결의 반복 흐름은 8.8에 멈춘다',
  s: '없음', r: L_CAB});
cut('s3', 22.6, 25.1, TITLE(true) + B({long: true, noise: true, tags: [pchip(620, 1120, 320, '잡음이 붙어요', 'red')]}) + SUB('오는 길에 탄 <mark>잡음</mark>이', '소리에 그대로 붙어요'), {
  n: '앞 컷에서 이어짐(「오는 길에 탄 잡음이」 9.3)',
  m: '9.4 카메라 물결 가운데로 1.15배. 9.5 빨간 잔물결이 위에서 내려와 초록 물결에 붙는다(물결이 지글지글한 모양으로). 11.0 빨간 딱지 「잡음이 붙어요」, 라벨 점 빨강. 11.4 1배',
  s: '없음', r: L_CAB + '. 이론 검토 1'});

// s4 25.1~34.8
cut('s4', 25.1, 28.3, TITLE() + B({box: true, tags: [pchip(560, 1110, 360, '밸런스 신호로', 'yellow')]}) + SUB('DI 박스는 이 소리를', '<mark>밸런스</mark> 신호로 바꿔요'), {
  n: '디아이 박스는 이 소리를 밸런스 신호로 바꿔요. 마이크 선 안의 두 줄 가운데 한 줄은 그대로, 다른 한 줄은 뒤집어 보내요.',
  m: '0.0 잡음이 걷힌 짧은 55라인으로 돌아온다(0.4초). 0.5 가운데에 DI 박스가 내려앉는다(실물과 같은 색, 속은 그리지 않는다). 3.0 딱지 「밸런스 신호로」. 카메라: 1배',
  s: '없음', r: L1 + '(55라인 소리를 마이크 크기의 밸런스 신호로 바꾼다). 이론 검토 2'});
cut('s4', 28.3, 31.5, TITLE() + B({box: true, xlr: 1}) + SUB('마이크 선 안의 <mark>두 줄</mark> 가운데', '한 줄은 그대로'), {
  n: '앞 컷에서 이어짐(「마이크 선 안의 두 줄 가운데」 5.4)',
  m: '3.3 카메라 XLR 쪽으로 1.15배. 3.5 DI 오른쪽에 XLR 선 속이 열리며 줄 둘이 보인다. 5.4~6.3 위 줄에 초록 물결이 그대로 흐른다(「위: 그대로」)',
  s: '없음', r: L_BAL});
cut('s4', 31.5, 34.8, TITLE() + B({box: true, xlr: 2, flip: true}) + SUB('다른 한 줄은', '<mark>뒤집어</mark> 보내요'), {
  n: '앞 컷에서 이어짐(「다른 한 줄은 뒤집어 보내요」 7.4)',
  m: '7.4 아래 줄에 같은 물결이 위아래가 뒤집혀 흐른다. 노란 「↻ 위아래 뒤집기」 화살표가 한 번 돈다(0.5초). 위 줄의 흐름은 멈춘다(한 번에 하나). 9.0 카메라 1배',
  s: '없음', r: L_BAL + '. 이론 검토 3'});

// s5 34.8~44.5
cut('s5', 34.8, 38.2, TITLE() + C({noise: true}) + SUB('오는 길에 탄 잡음은', '두 줄에 <mark>똑같이</mark> 묻어요'), {
  n: '오는 길에 탄 잡음은 두 줄에 똑같이 묻어요. 받는 쪽에서 뒤집힌 줄을 바로 세워 합치면 잡음은 지워지고 소리는 남아요.',
  m: '0.0~0.6 B의 XLR 두 줄이 그대로 오른쪽으로 길게 늘어나 그림 C가 된다(옆으로 밀려 넘어가기). 오른쪽 끝에 「받는 쪽」 칸. 1.7 같은 모양의 빨간 잔물결이 두 줄에 동시에 내려앉는다(둘이 같은 모양인 것이 요점이라 한 번에 둘)',
  s: '휙(0.1)', r: L_BAL + '(오는 길에 탄 잡음은 두 줄에 똑같이 탄다). 이론 검토 4'});
cut('s5', 38.2, 41.4, TITLE() + C({noise: true, zoom: true, upright: true}) + SUB('받는 쪽에서 뒤집힌 줄을', '<mark>바로 세워</mark> 합치면'), {
  n: '앞 컷에서 이어짐(「받는 쪽에서 뒤집힌 줄을」 5.1)',
  m: '3.5 카메라 받는 쪽 칸으로 1.2배(두 줄 끝이 칸 안에 다 들어온다). 5.4~6.0 아래 줄이 칸 안에서 위아래로 바로 세워진다(노란 「↻」 한 번): 소리 물결은 바로 서고, 붙어 있던 빨간 잔물결은 거꾸로 선다',
  s: '없음', r: L_BAL + '(받는 쪽이 다시 뒤집어 합치면 지워진다). 이론 검토 4'});
cut('s5', 41.4, 44.5, TITLE(false) + C({merged: true, tags: [CHECK(800, 1080), pchip(120, 1100, 420, '잡음은 지워지고', 'green')]}) + SUB('<mark>잡음</mark>은 지워지고', '소리는 남아요'), {
  n: '앞 컷에서 이어짐(「잡음은 지워지고 소리는 남아요」 8.6)',
  m: '6.6 두 줄이 받는 쪽에서 한 줄로 합쳐진다. 7.4 빨간 잔물결 둘이 맞부딪쳐 사라지고, 초록 물결은 굵어진다. 8.6 초록 체크, 딱지 「잡음은 지워지고」. 9.0 카메라 1배',
  s: '없음', r: L_BAL});

// s6 44.5~56.4
cut('s6', 44.5, 47.9, TITLE() + D() + SUB('건반 신호는', '마이크 신호보다 <mark>훨씬 커요</mark>'), {
  n: '건반 신호는 마이크 신호보다 훨씬 커서 마이크 입력에 바로 꽂으면 소리가 지글지글 찢어지기 쉬워요. 그래서 디아이 박스가 크기도 마이크만큼 줄여 줘요.',
  m: '0.0~0.6 창 넘어가기: 판이 그림 D로. 1.2 「건반 신호」 큰 물결이 키가 커지며 그려진다. 2.4 그 아래 「마이크 신호」 작은 물결(같은 너비, 키만 작다). 카메라: 1배',
  s: '휙(0.1)', r: L_LV});
cut('s6', 47.9, 50.5, TITLE() + D({into: true}) + SUB('마이크 입력에', '<mark>바로</mark> 꽂으면'), {
  n: '앞 컷에서 이어짐(「마이크 입력에 바로 꽂으면」 5.2)',
  m: '3.6 카메라 마이크 입력 칸으로 1.15배. 4.4~5.4 큰 물결이 오른쪽으로 옮겨 가 마이크 입력 칸(높이 띠)에 들어간다. 칸보다 키가 크다',
  s: '없음', r: L_LV});
cut('s6', 50.5, 53.1, TITLE(true) + D({into: true, clip: true, tags: [pchip(120, 1100, 360, '소리가 찢어져요', 'red')]}) + SUB('소리가 지글지글', '<mark>찢어지기</mark> 쉬워요'), {
  n: '앞 컷에서 이어짐(「소리가 지글지글 찢어지기 쉬워요」 7.7)',
  m: '6.2 칸을 넘친 물결의 위아래가 빨갛게 평평히 잘린다. 7.5 라벨 점 빨강, 딱지 「소리가 찢어져요」. 톱니 표시는 쓰지 않는다(소리 나는 물건이 아니라 물결이라서)',
  s: '없음', r: L_LV + '(라인 신호를 마이크 입력에 그대로 꽂으면 너무 커서 찢어지기 쉽다). 이론 검토 5'});
cut('s6', 53.1, 56.4, TITLE() + D({cmp: false, box: true, fit: true, tags: [CHECK(860, 1000), pchip(110, 560, 380, '마이크만큼', 'yellow')]}) + SUB('그래서 DI 박스가', '<mark>마이크 크기</mark>로 줄여 줘요'), {
  n: '앞 컷에서 이어짐(「그래서 디아이 박스가」 9.2)',
  m: '8.7 카메라 1배. 9.2 물결과 칸 사이에 DI 박스가 끼어든다. 10.2~10.8 DI를 지난 물결의 키가 마이크 신호만큼 줄어 칸 안에 들어간다(빨간 잘림이 사라짐). 11.3 초록 체크, 딱지 「마이크만큼」',
  s: '없음', r: L1 + '(마이크 크기의 밸런스 신호). 이론 검토 6'});

// s7 56.4~65.2
const N7 = '기타와 건반은 오오 라인을 가까이 둔 디아이 박스에 짧게 꽂고, 무대 박스까지는 엑스엘알 선으로 길게 보내요.';
cut('s7', 56.4, 59.4, TITLE() + A({di: 'on', line: 'di', nums: [NUM(260, 900, '①')], tags: [E('obj', 120, 930, 120, 90, '손가락', ' font-size: 26px;')]}) + SUB('55라인은 가까이 둔', 'DI 박스에 <mark>짧게</mark>'), {
  n: N7,
  m: '0.0~0.6 그림 A로 옆으로 밀려 넘어간다(같은 DI 박스가 작아져 건반 옆 바닥에 놓인다). 0.6 카메라 건반·DI 쪽으로 1.2배. 2.4 손가락이 짧은 55라인의 플러그를 DI 입력에 꽂는다(딸깍 2.6, 누르는 동안 그림자 짧아짐). 2.9 번호 ① 「짧게」',
  s: '딸깍(2.6)', r: L_WHERE + ', ' + L_CAB});
cut('s7', 59.4, 62.4, TITLE() + A({di: 'on', line: 'di', xlr: 0.7, nums: [NUM(260, 900, '①')]}) + SUB('무대 박스까지는', '<mark>XLR</mark> 선으로 길게'), {
  n: '앞 컷에서 이어짐(「무대 박스까지는」 5.9)',
  m: '3.2 카메라 1배(긴 길 전체). 4.8~5.9 XLR 선이 DI 출력에서 바닥을 따라 무대 박스 쪽으로 그려지며 뻗는다',
  s: '없음', r: L_WHERE});
cut('s7', 62.4, 65.2, TITLE() + A({di: 'on', line: 'di', xlr: 1, bead: [690, 1045], nums: [NUM(260, 900, '①'), NUM(560, 980, '②')], tags: [CHECK(860, 1000)]}) + SUB('무대 박스까지는', '<mark>XLR</mark> 선으로 길게'), {
  n: '앞 컷에서 이어짐(「엑스엘알 선으로 길게 보내요」 8.1)',
  m: '6.0 XLR 플러그가 무대 박스 구멍에 꽂힌다(딸깍 6.2). 6.6 번호 ② 「길게」. 6.8~8.2 초록 구슬 하나가 건반 → DI → 무대 박스로 한 번 간다(잡음 없이). 8.3 무대 박스에 초록 체크. 카메라: 6.1 무대 박스로 1.12배 → 8.4 1배',
  s: '딸깍(6.2)', r: L_WHERE + '(기타·건반: 55라인 → DI 박스 → XLR 선 → 무대 박스)'});

// s8 65.2~75.3
cut('s8', 65.2, 68.0, TITLE() + S2({ring: true}) + SUB('GROUND LIFT는', '<mark>땅 끊기</mark> 단추예요'), {
  n: '그라운드 리프트는 땅 끊기 단추예요. 디아이 박스를 써도 스피커에서 웅 하는 잡음이 나면 이 단추를 눌러 보세요.',
  m: '0.0~0.7 A의 작은 DI가 제자리에서 커지며 돌아 출력 끝 정면(S2)이 된다(같은 색·같은 덮개). XLR OUT(왼쪽, 수 단자에 암 플러그가 꽂힘)과 GROUND LIFT 단추(오른쪽). 1.3 카메라 GROUND LIFT로 1.2배. 2.0 단추와 인쇄 글자에 노란 점선 테두리',
  s: '없음(넘어가기는 소리 없이)', r: `배치: ${PROD} 2쪽 사진 5·6(XLR OUT 왼쪽, GROUND LIFT 오른쪽). ` + L_HUM});
cut('s8', 68.0, 70.8, TITLE() + S2({ring: true, speaker: true, tags: [pchip(120, 1110, 300, '땅 끊기', 'yellow')]}) + SUB('GROUND LIFT는', '<mark>땅 끊기</mark> 단추예요'), {
  n: '앞 컷에서 이어짐(「땅 끊기 단추예요」 4.0)',
  m: '3.4 딱지 「땅 끊기」. 4.4 카메라 1배. 4.8 오른쪽에 메인 스피커가 들어온다(조작과 결과를 한 화면에)',
  s: '없음', r: L1 + '(땅 끊기, ground lift)'});
cut('s8', 70.8, 73.6, TITLE(true) + S2({speaker: true, hum: true, tags: [pchip(720, 1000, 220, '웅~', 'red')]}) + SUB('DI 박스를 써도 스피커에서', '<mark>웅</mark> 하는 잡음이 나면'), {
  n: '앞 컷에서 이어짐(「스피커에서 웅 하는 잡음이 나면」 7.8)',
  m: '6.2 스피커 진동판이 천천히 떨고 빨간 물결 둘이 나온다(웅). 6.4 빨간 딱지 「웅~」은 스피커 옆에만 단다(소리가 나는 물건. 단추에는 표시를 달지 않는다). 라벨 점 빨강',
  s: '없음(웅 소리는 기본값으로 들려주지 않는다, 「확인할 것」 2)', r: L_HUM});
cut('s8', 73.6, 75.3, TITLE() + S2({speaker: true, press: true, ok: true}) + SUB('이 단추를', '<mark>눌러</mark> 보세요'), {
  n: '앞 컷에서 이어짐(「이 단추를 눌러 보세요」 9.4)',
  m: '8.6 손가락이 들어와 9.0~9.5 GROUND LIFT를 누른다(단추가 4px 들어가고 그림자 짧아짐). 9.6 스피커의 빨간 물결이 멈추고 진동판이 선다. 9.8 스피커에 초록 체크, 라벨 점 노랑',
  s: '딸깍(9.1)', r: L_HUM + `, ${PROD} 3쪽 「Making connections」(buzz·hum이면 땅 끊기를 올려 본다)`});

// s9 75.3~80.6
cut('s9', 75.3, 77.9, TITLE() + A({di: 'on', line: 'di', xlr: 1, nums: [NUM(260, 900, '①'), NUM(370, 950, '②'), NUM(560, 980, '③')]}) + SUB('멀리 보낼 기타·건반 소리는', '<mark>DI 박스</mark>를 거쳐요'), {
  n: '정리하면, 멀리 보낼 기타와 건반 소리는 디아이 박스를 거쳐요.',
  m: '0.0~0.6 S2가 작아지며 그림 A의 DI 자리로 돌아간다. 0.9 ① 55라인 짧게, 1.3 ② DI 박스, 1.7 ③ XLR 선 길게(0.4초 간격으로 차례로 톡). 카메라 없음(정리는 전체)',
  s: '없음', r: L_WHERE + ', `w2/03` 정리(큰 라인 신호는 라인 입력이나 DI 박스로)'});
cut('s9', 77.9, 80.6, TITLE(false, true) + A({di: 'on', line: 'di', xlr: 1, nums: [NUM(260, 900, '①'), NUM(370, 950, '②'), NUM(560, 980, '③')], tags: [pchip(120, 1150, 330, '웅 → 땅 끊기', 'yellow')]}) + SUB('멀리 보낼 기타·건반 소리는', '<mark>DI 박스</mark>를 거쳐요'), {
  n: '앞 컷에서 이어짐(「디아이 박스를 거쳐요」 4.7)',
  m: '3.0 DI 박스 아래 작은 딱지 「웅 → 땅 끊기」(앞 장면을 한 장에 남긴다). 4.7 제목 끝에 흰 원 체크(제목 끝 x 약 865, 버튼 기둥 960 앞)',
  s: '딩(4.7)', r: L_HUM});

// s10 80.6~84.5
cut('s10', 80.6, 84.5, `<div class="t-q" style="top: 760px; left: 120px;">unmute_please_</div>` + E('note', 120, 860, 760, 90, '뮤트 좀 풀어주세요', ' border: 0; justify-content: flex-start; color: rgba(255,255,255,0.78);') + `<img class="mue" src="../../shared/character/mue-joy.svg" alt="뮤(웃음)" style="left: 600px; top: 980px; width: 280px; height: 264px">` + SUB('궁금한 주제가 있으면', '<mark>댓글</mark>로 남겨 주세요'), {
  n: '궁금한 주제가 있으면 댓글로 남겨 주세요.',
  m: '0.0 먹색 띠가 쓸고 지나가며 제목·판이 걷힌다. 0.3 계정 이름, 0.6 뮤가 톡(선택)',
  s: '배경음악 끝', r: '없음(2026-12-12 사용자 결정)'});

const plan = [
  ['1 질문', 's1', '0~6.2', '실물 DI → DI 박스를 빼고 55라인을 길게. 2.6초에 긴 선 위로 잡음'],
  ['2 정체', 's2', '6.2~13.2', 'DI 박스가 악기 소리를 마이크 선에 싣는다'],
  ['3 생김새 · 왜 ① 줄 하나', 's3', '13.2~25.1', '55라인의 생김새(끝의 검은 줄 1개, 악기 선) → 선 속은 소리 줄 하나, 길게 끌면 잡음이 붙는다'],
  ['4 원리: 밸런스', 's4', '25.1~34.8', 'DI가 소리를 두 줄(한 줄은 뒤집어)에 싣는다'],
  ['5 원리: 지워짐', 's5', '34.8~44.5', '같은 잡음이 두 줄에, 받는 쪽이 바로 세워 합치면 잡음만 지워진다'],
  ['6 왜 ② 크기', 's6', '44.5~56.4', '건반 신호는 마이크 입력에 너무 커서 찢어진다 → DI가 마이크 크기로'],
  ['7 할 일', 's7', '56.4~65.2', '55라인은 DI에 짧게, 무대 박스까지 XLR로 길게'],
  ['8 땅 끊기', 's8', '65.2~75.3', '출력 끝 GROUND LIFT, 웅 하면 눌러 본다'],
  ['9 정리', 's9', '75.3~80.6', '그림 A 위 번호 셋 + 웅 → 땅 끊기'],
  ['10 끝 화면', 's10', '80.6~84.5', '댓글을 청하고 계정 이름'],
];

const body = `
<body>

<header class="doc">
  <h1>19 55라인을 길게 끌고 있었다면 (DI 박스)</h1>
  <p>스토리보드 · 예상 길이 약 81~87초(이 판의 시각은 약 84.5초로 잡음) · 고침 1(2026-12-15): s3 앞에 55라인 생김새 · 컷 ${cuts.length}개 · 기획서 <code>script.md</code> · 작성 2026-12-15 · 생성기 <code>tools/gen.mjs</code> · 컷 머리의 시각은 영상 전체 기준, 「움직임」의 시각은 장면 시작부터</p>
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
    <li><i style="background: #15171a"></i>먹색: 실물 DI의 끝 덮개(BOOKEND)</li>
    <li><i style="background: #fff; border: 2px dashed #8a8a8a"></i>점선 상자: 부품·물건 그림 자리</li>
    <li><i style="background: #14c476"></i>초록 띠: 소리 물결 · <span style="color:#f0443c">빨간 띠</span>: 잡음 잔물결 · 노란 원: 번호</li>
    <li><i style="background: #ffbe1a"></i>노란 글자: 핵심 단어</li>
  </ul>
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
      <dt>소리</dt><dd>${c.dl.s}</dd>
      <dt>근거</dt><dd>${c.dl.r.replace(/`([^`]+)`/g, '<code>$1</code>')}</dd>
    </dl>
  </section>`).join('\n')}
</main>

</body>
</html>
`;

// 컷 길이 검사: 끝 화면 말고 3.5초를 넘는 컷이 없어야 하고, 컷이 이어져야 한다
cuts.forEach((c, i) => {
  if (c.scene !== 's10' && c.t1 - c.t0 > 3.51) throw new Error(`컷이 너무 길다: ${c.scene} ${c.t0}~${c.t1}`);
  if (i && Math.abs(cuts[i - 1].t1 - c.t0) > 0.01) throw new Error(`컷 사이가 빈다: ${cuts[i - 1].t1} → ${c.t0}`);
});
writeFileSync(join(here, '../storyboard.html'), head + '</head>' + body);
console.log('컷', cuts.length, '끝', cuts.at(-1).t1);
