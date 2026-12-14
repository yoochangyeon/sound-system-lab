// 18편 스토리보드 생성기: node video/episodes/18-noise-gate/tools/gen.mjs
// 틀(.claude/skills/video-storyboard/storyboard-template.html)의 <style>을 그대로 쓰고, 바탕 변수만 시리즈 색(실전 음향 #262b31)으로 바꾼다.
// 좌표는 영상과 같은 1080×1920. 그림 이름: S 실물 패널, B 탐 채널과 문, A 드럼 세트, C 목소리 마이크.
import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, join} from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '../../../..');
const tpl = readFileSync(join(root, '.claude/skills/video-storyboard/storyboard-template.html'), 'utf8');
const head = tpl.slice(0, tpl.indexOf('</head>')).replace('--green: #0b5e40;', '--green: #262b31;').replace('<title>스토리보드 · NN 주제</title>', '<title>스토리보드 · 18 게이트</title>');

const E = (cls, x, y, w, h, t = '', s = '') => `<div class="${cls}" style="left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px;${s}">${t}</div>`;
const LINE = (y, x = 100, w = 840) => E('dot red', x, y, w, 8, '', ' border-radius: 0;');
const PLAY = (x, y = 760, h = 290) => E('dot yellow', x, y, 8, h, '', ' border-radius: 0;');
const LIT = ' background: #ffbe1a; border-color: #15171a;';
const DIM = ' opacity: 0.4;';
const RING = ' outline: 8px dashed #ffbe1a; outline-offset: 6px;';
const chip = (x, y, w, t, tone = '') => E('note', x, y, w, 90, t, tone === 'red' ? ' color: #ff8a84; border-color: #ff8a84;' : tone === 'green' ? ' color: #7be0b0; border-color: #7be0b0;' : tone === 'ink' ? ' color: #15171a; border-color: #15171a; background: #fff;' : '');
const pchip = (x, y, w, t, tone = 'ink') => chip(x, y, w, t, tone); // 흰 판 안의 딱지(먹색 글자)

const TITLE = (problem = false) => `<div class="t-label${problem ? ' problem' : ''}">믹서 채널 · GATE</div><div class="t-q">작은 소리를 닫는 문, <mark>게이트</mark></div>`;
const SUB = (a, b) => `<div class="sub"><span>${a}</span><span>${b}</span></div>`;

// S 전체: 채널 줄(설명서 그림의 배치)
const S_full = ({gate = false} = {}) => [
  E('dark', 60, 430, 960, 820, '콘솔 윗면 · 채널 줄'),
  E('note', 100, 520, 420, 300, 'CONFIG / PREAMP<br>GAIN · LEVEL 미터 · FREQUENCY<br>48V · Ø · LOW CUT · VIEW', ' font-size: 28px;'),
  E('note', 100, 850, 420, 360, 'GATE · DYNAMICS<br>THRESHOLD · GR/dB · THRESHOLD<br>GATE · VIEW · COMPRESSOR · VIEW', ' font-size: 28px;' + (gate ? RING : '')),
  E('note', 560, 520, 380, 690, 'EQUALIZER<br>Q · FREQ · GAIN<br>HIGH · HIGH MID<br>LOW MID · LOW<br>EQ · MODE · VIEW', ' font-size: 28px;'),
].join('');

// S 확대: GATE · DYNAMICS 칸
const S_zoom = ({on = false, collar = false, ring = false, finger = false, tags = []} = {}) => [
  E('dark', 60, 430, 960, 820, 'GATE · DYNAMICS 칸(확대)'),
  E('obj', 110, 560, 330, 330, 'GATE<br>THRESHOLD 손잡이<br>' + (collar ? '(LED 고리 켜짐)' : '(LED 고리)'), collar ? ' border-color: #ffbe1a;' : ''),
  E('obj', 470, 560, 140, 330, 'GR/dB<br>미터<br>8칸', ' font-size: 30px;'),
  E('obj', 640, 560, 300, 330, 'DYNAMICS<br>THRESHOLD', DIM),
  E('obj', 110, 960, 250, 200, on ? 'GATE 단추<br>(불 켜짐)' : 'GATE 단추', (on ? LIT : '') + (ring ? RING : '')),
  E('obj', 390, 1000, 120, 120, 'VIEW', ' font-size: 30px;'),
  E('obj', 640, 960, 250, 200, 'COMP<br>단추', DIM),
  finger ? E('obj', 250, 1100, 170, 130, '손가락', ' font-size: 30px;') : '',
  ...tags,
].join('');

// B 탐 채널과 문
const oy = (wave) => (wave ? 0 : 230);
const B = ({door = 'shut', dot = 'red', blob = '', wave = false, wavetxt = '', line = null, play = null, thr = false, thrtxt = 'THRESHOLD 손잡이', range = false, rangetxt = '레인지 손잡이', tags = []} = {}) => [
  E('panel', 60, 420, 960, 850, '탐 채널 · 게이트'),
  // 파형 칸이 없는 s2에서는 길 줄을 판 가운데로 내린다(그림이 위에 몰리지 않게)
  E('obj', 100, 510 + oy(wave), 240, 190, '탐 채널로<br>들어오는 소리', ' font-size: 32px;'),
  E('obj', 400, 500 + oy(wave), 260, 220, door === 'open' ? '문(게이트)<br>열림' : '문(게이트)<br>닫힘'),
  E('dot' + (dot === 'red' ? ' red' : ''), 690, 520 + oy(wave), 44, 44),
  E('obj', 760, 510 + oy(wave), 200, 190, '메인<br>스피커', ' font-size: 32px;'),
  blob,
  wave ? E('obj', 100, 750, 840, thr || range ? 300 : 440, wavetxt || '파형 칸(시간 →)<br>탐 봉우리 셋: 큰 · 큰 · 작은<br>사이마다 회색 블리드', ' font-size: 30px; align-items: flex-start;') : '',
  line != null ? LINE(line) : '',
  play != null ? PLAY(play) : '',
  thr ? E('obj', 140, 1080, 320, 160, thrtxt, ' font-size: 30px;') : '',
  range ? E('obj', 600, 1080, 320, 160, rangetxt, ' font-size: 30px;') : '',
  ...tags,
].join('');

// A 위에서 본 드럼 세트
const A = ({hit = '', bleed = '', meter = false, tags = []} = {}) => [
  E('panel', 60, 420, 960, 850, '위에서 본 드럼 세트'),
  E('note', 540, 480, 420, 330, '탐 마이크가<br>받는 범위', ' color: #8a6d00; border-color: #ffbe1a; font-size: 28px; align-items: flex-end;'),
  E('obj', 110, 510, 250, 200, hit === 'cym' ? '심벌<br>(침)' : '심벌', hit === 'cym' ? LIT : ''),
  E('obj', 600, 520, 300, 190, hit === 'tom' ? '탐(작은 북)<br>+ 탐 마이크 (침)' : '탐(작은 북)<br>+ 탐 마이크', hit === 'tom' ? LIT : ''),
  E('obj', 110, 790, 260, 220, hit === 'snare' ? '스네어<br>(침)' : '스네어', hit === 'snare' ? LIT : ''),
  E('obj', 410, 830, 300, 300, '킥'),
  meter ? E('obj', 750, 900, 190, 300, '탐 채널<br>미터<br>(회색으로<br>깜빡)', ' font-size: 28px;') : '',
  bleed,
  ...tags,
].join('');

// C 목소리 마이크
const C = ({play = null, cut = false, dot = 'green', tags = []} = {}) => [
  E('panel', 60, 420, 960, 850, '목소리 마이크 · 게이트'),
  E('obj', 100, 520, 200, 600, '마이크<br>스탠드'),
  E('obj', 330, 620, 610, 320, cut ? '말소리 파형<br>음절 다섯 · 마지막 음절<br>(잘림, 빨강)' : '말소리 파형<br>음절 다섯<br>마지막 음절이 작다', ' font-size: 30px;' + (cut ? ' border-color: #f0443c;' : '')),
  LINE(800, 330, 610),
  play != null ? PLAY(play, 620, 320) : '',
  E('dot' + (dot === 'red' ? ' red' : ''), 880, 540, 44, 44),
  ...tags,
].join('');

const cuts = [];
const cut = (scene, t0, t1, canvas, dl) => cuts.push({scene, t0, t1, canvas, dl});

// s1 0.0~5.2
cut('s1', 0.0, 1.8, TITLE() + S_full({gate: true}) + chip(560, 1215, 200, '여기') + SUB('믹서 채널마다 있는', '이 <mark>게이트</mark> 버튼'), {
  n: '믹서 채널마다 있는 이 게이트 버튼, 켜면 무엇이 달라질까요?',
  m: '0.0 제목과 채널 줄(CONFIG / PREAMP · GATE · DYNAMICS · EQUALIZER)이 이미 있다(첫 프레임 = 썸네일). 0.3 GATE · DYNAMICS 칸에 노란 점선 테두리, 0.6 바탕 위 딱지 「여기」. 움직이는 것은 테두리 하나',
  s: '톡(0.0, 제목)', r: '패널 배치: X32 Compact 설명서 12쪽 2.1 그림(②), X32 Quick Start Guide PDF 5쪽 Channel Strip 그림(15편 확인). 기획서 「확인할 것」 2'});
cut('s1', 1.8, 3.4, TITLE() + S_zoom({ring: true, finger: true}) + SUB('믹서 채널마다 있는', '이 <mark>게이트</mark> 버튼'), {
  n: '앞 컷에서 이어짐',
  m: '1.8 그 칸이 제자리에서 커진다(테두리 그대로). 2.4 손가락이 GATE 단추 위로 내려온다(그림자 3단)',
  s: '없음', r: '같음'});
cut('s1', 3.4, 5.2, TITLE() + S_zoom({on: true, collar: true, finger: true, tags: [chip(560, 1215, 330, '켜면 무엇이?')]}) + SUB('켜면 무엇이', '<mark>달라질까요?</mark>'), {
  n: '앞 컷에서 이어짐(「켜면 무엇이 달라질까요?」)',
  m: '3.4 손가락이 단추를 누른다(그림자 짧아짐) → 단추에 불이 들어오고 THRESHOLD 손잡이의 LED 고리가 켜진다(한 값). 4.2 바탕 위 딱지 「켜면 무엇이?」. GR/dB 미터는 켜지 않는다(맨 아래 「GATE」 칸의 뜻을 설명서에서 확인하지 못함)',
  s: '딸깍(3.5, 단추)', r: '단추는 켜면 불이 들어온다, 손잡이는 호박색 LED 고리로 값을 보인다: X32 Compact 설명서 6쪽'});

// s2 5.2~13.7
cut('s2', 5.2, 7.4, TITLE() + B({door: 'shut', dot: 'red', blob: E('obj', 290, 790, 110, 110, '작은<br>소리', ' font-size: 28px; opacity: 0.7;')}) + SUB('<mark>작은 소리</mark>가 들어오면', '문을 닫아요'), {
  n: '게이트는 작은 소리가 들어오면 문을 닫아서 그 소리를 줄이고, 큰 소리가 들어오면 문을 열어 그대로 보내요.',
  m: '5.2 휙: 켜진 GATE 단추 자리에서 문 그림이 커져 나와 B가 된다(노란 테두리가 문으로 옮겨 감). 6.0 회색 작은 덩어리 하나가 왼쪽 입구에서 문 앞으로 온다. 문은 닫혀 있고 문 옆 불이 빨강',
  s: '휙(5.2)', r: '게이트 = 작을 때 문을 닫는다: `advanced/02-gate.mdx` Key·「작은 소리일 때 문을 닫는다」. 이론 검토 1·2'});
cut('s2', 7.4, 9.6, TITLE() + B({door: 'shut', dot: 'red', blob: E('obj', 680, 830, 70, 70, '', ' opacity: 0.3;')}) + SUB('문을 닫아서', '그 소리를 <mark>줄여요</mark>'), {
  n: '앞 컷에서 이어짐',
  m: '7.4 덩어리가 닫힌 문을 지나며 작고 흐려진다(없어지지 않고 줄어든다: 레인지). 8.6 스피커 쪽 물결이 거의 없다',
  s: '없음', r: '닫힘 = 줄임(완전히 끊는 것이 아니다): `advanced/02-gate.mdx` 「레인지」. 이론 검토 1'});
cut('s2', 9.6, 11.6, TITLE() + B({door: 'open', dot: 'green', blob: E('obj', 250, 770, 150, 150, '큰<br>소리', ' border-color: #14c476;')}) + SUB('<mark>큰 소리</mark>가 들어오면', '문을 열어요'), {
  n: '앞 컷에서 이어짐(「큰 소리가 들어오면 문을 열어」)',
  m: '9.6 초록 큰 덩어리가 문 앞에 닿는 순간 문 두 짝이 열리고 불이 초록',
  s: '없음', r: '같음'});
cut('s2', 11.6, 13.7, TITLE() + B({door: 'open', dot: 'green'}) + pchip(280, 1020, 520, '작으면 닫고 · 크면 열고') + SUB('큰 소리는', '<mark>그대로</mark> 보내요'), {
  n: '앞 컷에서 이어짐(「그대로 보내요」)',
  m: '11.6 덩어리가 크기 그대로 문을 지나 스피커에 닿고 물결이 한 번 퍼진다. 12.6 판 안 딱지 「작으면 닫고 · 크면 열고」. 그다음 멈춘다',
  s: '없음', r: '같음'});

// s3 13.7~23.9
cut('s3', 13.7, 16.2, TITLE() + A({hit: 'tom'}) + SUB('<mark>탐 마이크</mark>에는', '탐 소리가 들어오고'), {
  n: '탐 마이크에는 옆에서 치는 스네어와 심벌 소리도 새어 들어와요. 이렇게 다른 악기 소리가 마이크에 섞여 드는 것을 블리드라고 해요.',
  m: '13.7 휙: B의 「탐 채널로 들어오는 소리」 칸이 거슬러 올라가 A(위에서 본 드럼 세트)가 된다. 14.4 탐 마이크가 받는 범위(옅은 노란 부채꼴)가 펴진다. 15.2 탐이 한 번 울리고 초록 물결이 마이크로 들어간다',
  s: '휙(13.7)', r: '소스는 탐 마이크, 스네어와 심벌이 새어 든다: `advanced/02-gate.mdx` 「이제 모두 함께」. 마이크가 받는 범위: 09편 그림과 같은 뜻(`w2/02`). 이론 검토 3'});
cut('s3', 16.2, 18.6, TITLE() + A({hit: 'snare', bleed: E('note', 380, 700, 220, 110, '회색 물결 →', ' color: #555b64; border-color: #8a8a8a; font-size: 30px;')}) + SUB('옆에서 치는 <mark>스네어</mark> 소리도', '새어 들어와요'), {
  n: '앞 컷에서 이어짐',
  m: '16.2 스네어가 울리고 회색 물결 하나가 퍼져 부채꼴 안으로 들어간다(탐의 물결은 멈춤)',
  s: '없음', r: '같음'});
cut('s3', 18.6, 21.0, TITLE() + A({hit: 'cym', bleed: E('note', 360, 560, 200, 110, '회색 물결 →', ' color: #555b64; border-color: #8a8a8a; font-size: 30px;')}) + SUB('<mark>심벌</mark> 소리도', '같이 들어와요'), {
  n: '앞 컷에서 이어짐',
  m: '18.6 심벌이 울리고 회색 물결 하나가 부채꼴 안으로(스네어 물결은 멈춤). 한 번에 물결 하나',
  s: '없음', r: '같음'});
cut('s3', 21.0, 23.9, TITLE() + A({meter: true, tags: [pchip(560, 1140, 380, '블리드 = 섞여 든 소리')]}) + SUB('다른 악기 소리가 섞여 드는 것', '= <mark>블리드</mark>'), {
  n: '앞 컷에서 이어짐(「블리드라고 해요」)',
  m: '21.0 탐은 가만히 있는데 탐 채널 미터가 회색으로 낮게 깜빡인다(레슨 첫 카드의 장면). 22.0 딱지 「블리드 = 섞여 든 소리」가 마이크 아래에 붙는다',
  s: '톡(22.0, 딱지)', r: '블리드의 뜻, 드럼은 쉬는데 미터가 움직인다: `advanced/02-gate.mdx` 첫 카드 Situation·Key'});

// s4 23.9~37.1
cut('s4', 23.9, 26.6, TITLE() + B({wave: true}) + SUB('게이트는 <mark>문턱</mark> 하나로', '문을 열지 닫을지 정해요'), {
  n: '게이트는 문턱 하나로 문을 열지 닫을지 정하는데, 이 문턱이 스레시홀드예요. 탐 소리는 문턱을 넘어서 문을 열고, 쉬는 사이의 블리드는 문턱보다 작아서 문을 열지 못해요.',
  m: '23.9 휙: A의 탐 마이크 선이 B의 입구로 이어지며 B로 넘어간다. 24.6 길 아래에 파형 칸이 차오른다: 탐 봉우리 셋(큰 · 큰 · 작은)과 그 사이 회색 블리드',
  s: '휙(23.9)', r: '`advanced/02-gate.mdx` 「작은 소리일 때 문을 닫는다」·GateWidget(탐 마이크 블리드)'});
cut('s4', 26.6, 29.4, TITLE() + B({wave: true, line: 880, tags: [pchip(560, 1100, 400, '스레시홀드 = 문턱')]}) + SUB('이 문턱이', '<mark>스레시홀드</mark>예요'), {
  n: '앞 컷에서 이어짐',
  m: '26.6 빨간 점선 하나가 파형 칸을 왼쪽에서 오른쪽으로 그어진다(블리드 위, 탐 봉우리 셋 아래). 27.6 딱지 「스레시홀드 = 문턱」',
  s: '톡(27.6, 딱지)', r: '스레시홀드 = 문이 열리는 기준: 이론 검토 4. 표기와 「문턱」: 기획서 「확인할 것」 4'});
cut('s4', 29.4, 32.0, TITLE() + B({wave: true, line: 880, play: 260, door: 'open', dot: 'green'}) + SUB('탐 소리는 문턱을 넘어서', '문을 <mark>열고</mark>'), {
  n: '앞 컷에서 이어짐(「탐 소리는 문턱을 넘어서 문을 열고」)',
  m: '29.4 노란 재생 선이 파형을 훑기 시작한다. 첫 봉우리가 점선을 넘는 동안 그 봉우리가 초록, 위의 문이 열리고 불이 초록(재생 선과 문이 한 값)',
  s: '없음', r: '이론 검토 1·5'});
cut('s4', 32.0, 34.6, TITLE() + B({wave: true, wavetxt: '파형 칸(시간 →)<br>사이의 블리드: 점선 아래<br>→ 회색으로 줄어든다', line: 880, play: 430, door: 'shut', dot: 'red'}) + SUB('쉬는 사이의 블리드는', '문턱보다 <mark>작아서</mark>'), {
  n: '앞 컷에서 이어짐',
  m: '32.0 재생 선이 봉우리 사이로 들어가면 문이 닫히고 불이 빨강. 지나간 블리드 덩어리가 회색으로 작아진다(원래 윤곽은 연한 점선으로 남김)',
  s: '없음', r: '이론 검토 5'});
cut('s4', 34.6, 37.1, TITLE() + B({wave: true, wavetxt: '파형 칸(시간 →)<br>탐 봉우리만 남고<br>사이는 조용해졌다', line: 880, door: 'shut', dot: 'red'}) + SUB('블리드는', '문을 <mark>열지 못해요</mark>'), {
  n: '앞 컷에서 이어짐(「문을 열지 못해요」)',
  m: '34.6 재생 선이 끝까지 가며 봉우리마다 문이 열리고 사이마다 닫힌다(불도 같이). 36.6 재생 선이 사라지고 멈춘다',
  s: '없음', r: '이론 검토 1·5'});

// s5 37.1~47.9
cut('s5', 37.1, 39.8, TITLE() + B({wave: true, line: 880, range: true, rangetxt: '레인지 손잡이<br>(노란 테두리)', tags: [pchip(140, 1100, 420, '레인지 = 얼마나 줄일지')]}) + SUB('문이 닫혔을 때 얼마나 줄일지', '= <mark>레인지</mark>'), {
  n: '문이 닫혔을 때 소리를 얼마나 줄일지는 레인지로 정해요. 끝까지 줄이면 소리가 뚝 끊기고, 조금만 줄이면 울림이 살짝 남아 자연스러워요.',
  m: '37.1 판 아래에 레인지 손잡이가 올라온다(노란 테두리). 38.2 딱지 「레인지 = 얼마나 줄일지」. 닫힌 구간의 회색 덩어리는 앞 컷 크기',
  s: '톡(37.2)', r: '레인지의 뜻: `advanced/02-gate.mdx` 「더 자세히」 Term 레인지. 이론 검토 6'});
cut('s5', 39.8, 42.6, TITLE() + B({wave: true, wavetxt: '파형 칸(시간 →)<br>사이가 평평 · 탐 꼬리도<br>문 닫힐 때 뚝', line: 880, range: true, rangetxt: '레인지 손잡이<br>끝까지', tags: [pchip(140, 1100, 300, '뚝 끊김', 'red')]}) + SUB('끝까지 줄이면', '소리가 <mark>뚝</mark> 끊기고'), {
  n: '앞 컷에서 이어짐',
  m: '39.8 손잡이가 끝까지 돌아간다 → 닫힌 구간의 덩어리가 납작하게 사라지고, 탐 봉우리 꼬리가 문이 닫히는 자리에서 뚝 잘린다(손잡이와 파형이 한 값). 41.0 빨간 딱지 「뚝 끊김」',
  s: '딸깍(39.9, 손잡이)', r: '크면 뚝 끊긴다: `advanced/02-gate.mdx` Term 레인지'});
cut('s5', 42.6, 45.3, TITLE() + B({wave: true, wavetxt: '파형 칸(시간 →)<br>사이에 울림이 조금 남고<br>꼬리가 이어진다', line: 880, range: true, rangetxt: '레인지 손잡이<br>조금만', tags: [pchip(140, 1100, 360, '자연스러움', 'green')]}) + SUB('조금만 줄이면', '울림이 <mark>살짝 남아요</mark>'), {
  n: '앞 컷에서 이어짐',
  m: '42.6 손잡이가 조금만 돌린 자리로 돌아온다 → 덩어리가 작게 남고 탐 꼬리가 이어진다. 44.0 초록 딱지 「자연스러움」(빨간 딱지는 걷힘)',
  s: '딸깍(42.7)', r: '작으면 울림이 살짝 남아 자연스럽다: `advanced/02-gate.mdx` Term 레인지. 숫자(10 dB 안팎)는 쓰지 않는다: 「확인할 것」 3'});
cut('s5', 45.3, 47.9, TITLE() + B({wave: true, line: 880, range: true, rangetxt: '레인지 손잡이<br>조금만'}) + SUB('레인지는 조금만 줄여도', '<mark>자연스러워요</mark>'), {
  n: '앞 컷에서 이어짐(「자연스러워요」)',
  m: '45.3 재생 선 하나가 한 번 훑어 줄어든 사이를 보여 준다(문과 불이 따라 바뀜). 47.0 멈춘다',
  s: '없음', r: '같음'});

// s6 47.9~55.4
cut('s6', 47.9, 50.4, TITLE(true) + B({wave: true, wavetxt: '파형 칸(시간 →)<br>점선이 블리드 아래<br>→ 블리드에도 문이 열림', line: 990, thr: true, thrtxt: 'THRESHOLD 손잡이<br>(내려감)', door: 'open', dot: 'green', tags: [pchip(560, 1100, 400, '블리드에도 열림', 'red')]}) + SUB('스레시홀드가 <mark>너무 낮으면</mark>', '블리드에도 문이 열리고'), {
  n: '스레시홀드가 너무 낮으면 블리드에도 문이 열리고, 너무 높으면 작게 친 탐 소리까지 잘려요.',
  m: '47.9 레인지 손잡이가 내려가 사라지고 THRESHOLD 손잡이(S의 손잡이와 같은 모양, LED 고리)가 올라온다. 48.4 손잡이가 아래로 돌면 점선이 블리드 아래로 내려가고, 블리드가 지날 때도 문이 열린 채다(불 초록). 49.4 빨간 딱지 「블리드에도 열림」. 위 줄 점은 빨강',
  s: '딸깍(48.4)', r: '많이 내리면 문이 계속 열려 하는 일이 없다: `advanced/02-gate.mdx` 「이제 모두 함께」 StepList. 이론 검토 7'});
cut('s6', 50.4, 53.0, TITLE(true) + B({wave: true, wavetxt: '파형 칸(시간 →)<br>점선이 작은 탐 봉우리 위<br>→ 작은 탐이 빨강(잘림)', line: 800, thr: true, thrtxt: 'THRESHOLD 손잡이<br>(많이 올라감)', door: 'shut', dot: 'red', tags: [pchip(560, 1100, 400, '작은 탐까지 잘림', 'red')]}) + SUB('<mark>너무 높으면</mark>', '작게 친 탐까지 잘려요'), {
  n: '앞 컷에서 이어짐',
  m: '50.4 손잡이가 위로 많이 돌면 점선이 셋째(작은) 봉우리 위로 올라간다. 그 봉우리가 빨강이 되고 그동안 문이 열리지 않는다. 51.6 딱지가 「작은 탐까지 잘림」으로 바뀐다',
  s: '딸깍(50.5)', r: '0 쪽으로 올리면 작은 타격까지 잘린다: `advanced/02-gate.mdx` StepList. 이론 검토 7'});
cut('s6', 53.0, 55.4, TITLE(true) + B({wave: true, line: 800, thr: true, thrtxt: 'THRESHOLD 손잡이', tags: [pchip(560, 1100, 400, '낮음 ↔ 높음 사이', 'ink')]}) + SUB('너무 낮아도, 너무 높아도', '<mark>안 돼요</mark>'), {
  n: '앞 컷에서 이어짐(문장 끝)',
  m: '53.0 점선 자리 둘(낮은 자리 · 높은 자리)이 옅게 겹쳐 보이고 그 사이가 노랗게 칠해진다. 54.6 멈춘다',
  s: '없음', r: '이론 검토 7'});

// s7 55.4~68.4
cut('s7', 55.4, 58.6, TITLE() + B({wave: true, line: 1040, thr: true, thrtxt: 'THRESHOLD 손잡이<br>맨 아래 · 손가락', door: 'open', dot: 'green', tags: [pchip(560, 1100, 400, '주일 리허설', 'ink')]}) + SUB('리허설 때 탐 채널 <mark>게이트</mark>를 켜고', '스레시홀드를 맨 아래에서'), {
  n: '리허설 때 탐 채널의 게이트를 켜고, 스레시홀드를 맨 아래에서 천천히 올려 보세요. 탐을 쉬는 동안은 문이 닫히고, 가장 작게 친 탐에도 문이 열리는 자리에서 멈추면 돼요.',
  m: '55.4 손잡이가 맨 아래로 돌아가고(LED 고리 한 칸) 점선이 파형 칸 바닥으로 내려간다. 문은 열린 채. 56.2 손가락이 손잡이에 닿는다. 판 안 딱지 「주일 리허설」',
  s: '휙(55.4, 할 일로)', r: '맨 아래(−80 dB)에서 시작해 천천히 올린다: `advanced/02-gate.mdx` 「하나씩 들어 보기 ①」. 이론 검토 8'});
cut('s7', 58.6, 61.6, TITLE() + B({wave: true, wavetxt: '파형 칸(시간 →)<br>점선이 오르며 블리드 구간이<br>하나씩 회색으로 닫힌다', line: 930, thr: true, thrtxt: 'THRESHOLD 손잡이<br>천천히 오른쪽으로', door: 'shut', dot: 'red'}) + SUB('스레시홀드를', '<mark>천천히</mark> 올려요'), {
  n: '앞 컷에서 이어짐',
  m: '58.6 손가락이 손잡이를 천천히 돌리면 LED 고리가 한 칸씩 켜지고 점선이 따라 오른다(한 값). 점선이 블리드 위로 올라서는 순간 사이 구간이 왼쪽부터 하나씩 회색으로 닫힌다',
  s: '딸깍(58.7)', r: '같음'});
cut('s7', 61.6, 64.8, TITLE() + B({wave: true, wavetxt: '파형 칸(시간 →)<br>사이 ✓ 닫힘<br>작은 탐 ✓ 열림', line: 900, thr: true, thrtxt: 'THRESHOLD 손잡이<br>여기서 멈춤', door: 'open', dot: 'green', tags: [pchip(560, 1100, 400, '① 사이는 닫힘', 'ink')]}) + SUB('탐을 쉬는 동안은', '문이 <mark>닫히고</mark>'), {
  n: '앞 컷에서 이어짐(「탐을 쉬는 동안은 문이 닫히고」)',
  m: '61.6 손가락이 멈춘다. 재생 선이 한 번 훑으며 사이마다 문이 닫힌다(불 빨강). 사이 구간 위에 번호 ①과 체크',
  s: '없음', r: '치는 소리는 다 통과하고 사이에서만 닫히는 자리: `advanced/02-gate.mdx` StepList'});
cut('s7', 64.8, 68.4, TITLE() + B({wave: true, wavetxt: '파형 칸(시간 →)<br>① 사이 닫힘 · ② 작은 탐 열림', line: 900, thr: true, thrtxt: 'THRESHOLD 손잡이<br>여기서 멈춤', door: 'open', dot: 'green', tags: [pchip(560, 1100, 400, '② 작은 탐도 열림', 'green')]}) + SUB('가장 작게 친 탐에도', '문이 열리는 <mark>자리에서 멈춰요</mark>'), {
  n: '앞 컷에서 이어짐(「가장 작게 친 탐에도 문이 열리는 자리에서 멈추면 돼요」)',
  m: '64.8 재생 선이 셋째(작은) 봉우리에 닿자 문이 열리고 불이 초록, 그 봉우리 위에 번호 ②와 체크. 66.6 딩. 손잡이 위에 노란 테두리(이 자리)',
  s: '딩(66.6, 맞는 자리)', r: '가장 작게 치는 소리에도 열리는지 리허설 때 확인한다: `advanced/02-gate.mdx` 「현장에서는」. 이론 검토 9'});

// s8 68.4~75.5
cut('s8', 68.4, 70.8, TITLE(true) + C({}) + SUB('<mark>목소리 마이크</mark>에', '게이트를 걸면'), {
  n: '목소리 마이크에 게이트를 걸면 작게 말한 말끝이 문턱을 넘지 못해서 잘리니 조심하세요.',
  m: '68.4 휙: B의 입구 칸이 마이크 스탠드로 바뀌며 C가 된다(같은 점선 · 같은 불). 69.0 말소리 파형이 왼쪽부터 음절 다섯으로 차오른다. 마지막 음절은 작다',
  s: '휙(68.4)', r: '말소리 마이크: `advanced/02-gate.mdx` 「어디에 걸고, 어디서 조심할까」'});
cut('s8', 70.8, 73.2, TITLE(true) + C({play: 860, cut: true, dot: 'red', tags: [pchip(560, 1100, 360, '말끝 잘림', 'red')]}) + SUB('작게 말한 말끝이', '문턱을 못 넘어 <mark>잘려요</mark>'), {
  n: '앞 컷에서 이어짐',
  m: '70.8 노란 재생 선이 음절을 훑는다. 넷째까지는 문이 열려 있다가 마지막 작은 음절에서 문이 닫히고(불 빨강) 그 음절이 빨갛게 잘린다. 72.0 빨간 딱지 「말끝 잘림」',
  s: '없음', r: '스레숄드가 높으면 작게 말한 끝음절이 잘린다: `advanced/02-gate.mdx`. 이론 검토 10'});
cut('s8', 73.2, 75.5, TITLE(true) + C({cut: true, dot: 'red', tags: [pchip(560, 1100, 360, '목소리는 조심', 'red')]}) + SUB('목소리 마이크는', '<mark>조심하세요</mark>'), {
  n: '앞 컷에서 이어짐(「조심하세요」)',
  m: '73.2 딱지가 「목소리는 조심」으로 바뀌고 멈춘다',
  s: '없음', r: '같음'});

// s9 75.5~81.0
cut('s9', 75.5, 78.2, TITLE() + S_zoom({on: true, collar: true, tags: [chip(110, 1180, 330, 'GATE = 문')]}) + SUB('게이트는 드럼을 쉬는 사이에', '<mark>문을 닫아서</mark>'), {
  n: '게이트는 드럼을 쉬는 사이에 문을 닫아서 새어 든 소리를 줄여 줘요.',
  m: '75.5 휙: C가 걷히고 처음의 S(GATE · DYNAMICS 칸 확대)로 돌아온다. GATE 단추는 켜진 채. 76.2 단추 아래 딱지 「GATE = 문」',
  s: '휙(75.5)', r: '`advanced/02-gate.mdx` Key'});
cut('s9', 78.2, 81.0, TITLE() + S_zoom({on: true, collar: true, tags: [chip(110, 1180, 330, 'GATE = 문'), chip(560, 1180, 400, 'THRESHOLD = 문턱')]}) + SUB('새어 든 소리를', '<mark>줄여 줘요</mark>'), {
  n: '앞 컷에서 이어짐',
  m: '78.2 THRESHOLD 손잡이 LED 고리가 맞춘 자리까지 켜지고 딱지 「THRESHOLD = 문턱」. 80.0 딩',
  s: '딩(80.0, 정리)', r: '같음'});

// s10 81.0~85.4
cut('s10', 81.0, 83.6, TITLE() + S_zoom({on: true, collar: true}) + chip(300, 1180, 480, '댓글로 알려 주세요') + SUB('궁금한 주제가 있으면', '<mark>댓글</mark>로 남겨 주세요'), {
  n: '궁금한 주제가 있으면 댓글로 남겨 주세요.',
  m: '81.0 바탕 위 말풍선 딱지 「댓글로 알려 주세요」',
  s: '톡(81.2, 댓글)', r: '없음'});
cut('s10', 83.6, 85.4, `<img class="mue" src="../../shared/character/mue-base.svg" alt="뮤(기본)" style="left: 390px; top: 700px; width: 300px; height: 283px">` + E('note', 240, 1040, 600, 110, 'unmute_please_', ' border: none; font-size: 56px; font-weight: 800;'), {
  n: '없음(앞 문장이 끝난 뒤)',
  m: '83.6 제목과 판이 걷히고 뮤(기본)와 계정 이름 `unmute_please_`. 사이트 주소 없음',
  s: '없음', r: '없음'});

const plan = [
  ['1 질문', 's1', '0~5.2', '실제 믹서의 GATE 단추를 짚고 「켜면 무엇이 달라질까」를 묻는다'],
  ['2 한 줄 답', 's2', '5.2~13.7', '문 그림: 작은 소리면 닫아 줄이고, 큰 소리면 열어 보낸다'],
  ['3 왜 필요한가', 's3', '13.7~23.9', '탐 마이크에 스네어·심벌이 새어 든다 = 블리드'],
  ['4 스레시홀드', 's4', '23.9~37.1', '문턱 선 하나로 탐은 열고 블리드는 못 연다'],
  ['5 레인지', 's5', '37.1~47.9', '닫혔을 때 얼마나 줄일지: 끝까지 = 뚝, 조금 = 자연스러움'],
  ['6 너무 낮게·높게', 's6', '47.9~55.4', '낮으면 블리드에도 열리고, 높으면 작은 탐까지 잘린다'],
  ['7 할 일', 's7', '55.4~68.4', '맨 아래에서 천천히 올려 ① 사이 닫힘 ② 작은 탐 열림에서 멈춘다'],
  ['8 조심', 's8', '68.4~75.5', '목소리 마이크는 말끝이 잘린다'],
  ['9 정리', 's9', '75.5~81.0', '실물 패널로 돌아와 GATE = 문, THRESHOLD = 문턱'],
  ['10 끝', 's10', '81.0~85.4', '댓글을 청하는 말 → 뮤와 계정 이름'],
];

const body = `
<body>

<header class="doc">
  <h1>18 작은 소리를 닫는 문, 게이트</h1>
  <p>스토리보드 · 예상 길이 약 85~91초 · 컷 ${cuts.length}개 · 시리즈 실전 음향(바탕 #262b31) · 기획서 <code>script.md</code> · 작성 2026-12-14 · 생성 <code>tools/gen.mjs</code></p>
  <table class="plan">
    <thead><tr><th>막</th><th>장면</th><th>시간(초)</th><th>이 막이 하는 일</th></tr></thead>
    <tbody>
${plan.map((r) => `      <tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('\n')}
    </tbody>
  </table>
  <ul class="key">
    <li><i style="background: repeating-linear-gradient(135deg, #1d2126 0 3px, #262b31 3px 6px)"></i>빗금: 데드존. 비운다</li>
    <li><i style="background: #262b31; border-right: 2px dashed #fff"></i>점선 오른쪽: 버튼 기둥. 글자와 뮤 얼굴을 두지 않는다</li>
    <li><i style="background: #fff; border: 1px solid #cecece"></i>흰 판: 그림을 그리는 판</li>
    <li><i style="background: #15171a"></i>먹색 판: 실물 패널(콘솔 윗면)</li>
    <li><i style="background: #fff; border: 2px dashed #8a8a8a"></i>점선 상자: 부품·물건 그림 자리</li>
    <li><i style="background: #f0443c"></i>빨간 줄: 문턱(스레시홀드) · 노란 줄: 재생 선</li>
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
      <dt>근거</dt><dd>${c.dl.r}</dd>
    </dl>
  </section>`).join('\n')}
</main>

</body>
</html>
`;

// 컷 길이 검사: 3.6초를 넘는 컷이 없어야 한다
for (const c of cuts) if (c.t1 - c.t0 > 3.61) throw new Error(`컷이 너무 길다: ${c.scene} ${c.t0}~${c.t1}`);
writeFileSync(join(here, '../storyboard.html'), head + '</head>' + body);
console.log('컷', cuts.length, '끝', cuts.at(-1).t1);
