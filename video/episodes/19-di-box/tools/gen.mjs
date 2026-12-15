// 19편 스토리보드 생성기(2단계 다시 기획, 2026-12-16): node video/episodes/19-di-box/tools/gen.mjs. 22편 생성기의 틀·두 줄 견주기 칸(C)·퀴즈 카드(Q)를 그대로 옮겼다(두 편이 같은 그림으로 읽혀야 한다)
// 틀(.claude/skills/video-storyboard/storyboard-template.html)의 <style>을 그대로 쓴다. 바탕은 기초 음향 #0b5e40(틀 기본값).
// 좌표는 영상과 같은 1080×1920. 그림 이름: D 3D DI 박스(입력 끝), DO 출력 끝, C 두 줄 견주기 칸(22편과 같음), K 건반 크기, G 기타 임피던스, GL 땅 고리, Q 퀴즈 카드, RT 무대에서 무대 박스까지
import {readFileSync, writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, join} from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '../../../..');
const tpl = readFileSync(join(root, '.claude/skills/video-storyboard/storyboard-template.html'), 'utf8');
const head = tpl.slice(0, tpl.indexOf('</head>')).replace('<title>스토리보드 · NN 주제</title>', '<title>스토리보드 · 19 DI 박스가 뭔가요?</title>');

const E = (cls, x, y, w, h, t = '', s = '') => `<div class="${cls}" style="left: ${x}px; top: ${y}px; width: ${w}px; height: ${h}px;${s}">${t}</div>`;
const RING = ' outline: 8px dashed #ffbe1a; outline-offset: 6px;';
const DIM = ' opacity: 0.35;';
const F = (n) => ` font-size: ${n}px;`;
const chip = (x, y, w, t, tone = 'ink') => E('note', x, y, w, 80, t, ' background: #fff; font-size: 32px;' + ({
  ink: ' color: #15171a; border-color: #15171a;',
  red: ' color: #c62f28; border-color: #f0443c;',
  green: ' color: #0d7a4a; border-color: #14c476;',
  yellow: ' color: #15171a; border-color: #ffbe1a; background: #fff6d9;',
  grey: ' color: #666c75; border-color: #b8bcc2;',
})[tone]);
const GRN = (x, y, w, h = 30, s = '') => E('dot', x, y, w, h, '', ' border-radius: 6px;' + s); // 초록 물결(소리) 자리
const RED = (x, y, w, h = 22, s = '') => E('dot red', x, y, w, h, '', ' border-radius: 4px; opacity: 0.9;' + s); // 빨간 톱니(잡음) 자리
const TITLE = (label = 'DI 박스 · 하는 일 셋', problem = false) => `<div class="t-label${problem ? ' problem' : ''}">${label}</div><div class="t-q"><mark>DI 박스</mark>가 뭔가요?</div>`;
const SUB = (a, b) => `<div class="sub"><span>${a}</span><span>${b}</span></div>`;
const PANEL = (name) => E('panel', 60, 420, 960, 850, '') + (name ? E('note', 96, 440, 700, 60, name, ' color: #666c75; border: 0; font-size: 30px; justify-content: flex-start; padding: 0;') : '');

// C 두 줄 견주기 칸: 보내는 쪽 | 위 줄·아래 줄 | 받는 쪽
const C = ({inv = true, noise = 0, rx = 'hide', sum = '', pre = false, tags = '', tx = '보내는 쪽<br>(마이크)', name = '캐논라인 두 줄'} = {}) => PANEL(name) +
  E('obj', 80, 600, 200, 400, tx + (pre ? '<br><b style="color:#c62f28">이미 섞인 잡음</b>' : ''), F(26)) +
  E('note', 300, 640, 410, 120, '', ' border: 0; background: #f3f4f2;') + E('note', 300, 840, 410, 120, '', ' border: 0; background: #f3f4f2;') +
  chip(300, 560, 180, '위 줄', 'grey') + chip(300, 965, 180, '아래 줄', 'grey') +
  GRN(330, 680, 160, 40) + (inv ? GRN(330, 880, 160, 40, ' transform: scaleY(-1); opacity: 0.85;') + chip(500, 965, 220, '위아래 뒤집힘', 'ink') : GRN(330, 880, 160, 40)) +
  (pre ? RED(400, 676, 40, 26) + RED(400, 896, 40, 26) : '') +
  (noise ? RED(560, 660, 100, 26) + RED(560, 860, 100, 26) : '') +
  (rx === 'out' ? E('obj', 730, 600, 220, 400, '캐논라인으로<br>(XLR OUT)', F(26)) : rx === 'none' ? '' : rx === 'hide' ? E('obj', 730, 600, 220, 400, '받는 쪽<br>마이크 입력<br>(회색, 「?」)', F(26) + DIM) :
    E('obj', 730, 600, 220, 400, '받는 쪽<br>마이크 입력', F(26) + (rx === 'ring' ? RING : ''))) +
  (sum ? E('note', 280, 1080, 670, 140, sum, ' background: #fff; color: #15171a; border-color: #15171a; font-size: 30px; display: block; text-align: center; padding-top: 28px;') : '') + tags;

// Q 퀴즈 카드(정답 전에는 두 카드가 똑같은 모양·색)
// Q 퀴즈 카드: 22편과 같은 틀. 두 카드는 끝까지 똑같은 모양·색이다. 정답 표시는 없다(2026-12-16 사용자, 22편: 정답은 댓글에만)
const Q = ({q, a, b, timer = false} = {}) => PANEL('') +
  E('note', 96, 450, 850, 130, q, ' background: transparent; border: 0; color: #15171a; font-size: 44px; font-weight: 800; justify-content: flex-start; text-align: left;') +
  E('obj', 90, 620, 410, 480, `<b style="font-size:64px; background:#ffbe1a; border-radius:50%; padding: 0 26px">A</b><br>${a}`, F(40)) +
  E('obj', 540, 620, 410, 480, `<b style="font-size:64px; background:#ffbe1a; border-radius:50%; padding: 0 26px">B</b><br>${b}`, F(40)) +
  (timer ? E('note', 90, 1150, 880, 40, '', ' border: 0; background: #15171a; border-radius: 20px;') + E('note', 90, 1150, 560, 40, '', ' border: 0; background: #ffbe1a; border-radius: 20px;') : '');


// D 3D DI 박스 입력 끝 3/4(Di3D.tsx VIEW_IN 그대로). 0초 썸네일. 판 위에 DI 박스 하나만(무대·믹서 자리를 보이지 않는다: 어디에 두는지는 할 일 장면 몫)
const DI_IN = '3D DI 박스 입력 끝 3/4 (Di3D VIEW_IN)<br>진한 초록 몸통 한 색 · U자 바닥 날개 · 로고 없음<br>끝판 인쇄: INPUT · THRU · PAD';
const D = ({plug = true, ring = '', tags = '', name = 'DI 박스(디아이 박스)'} = {}) => PANEL(name) +
  E('obj', 200, 540, 720, 540, DI_IN, F(28) + (ring === 'box' ? RING : '')) +
  (plug ? E('obj', 70, 880, 300, 150, '55 플러그가 INPUT 구멍에 수직으로 들어가 있음(금속 축은 안 보임) + 55라인', F(22) + (ring === 'in' ? RING : '')) : '') + tags;
// DO 출력 끝(Di3D VIEW_OUT 그대로)
const DO = ({ring = '', tags = ''} = {}) => PANEL('DI 박스 출력 끝') +
  E('obj', 140, 540, 800, 540, '3D DI 박스 출력 끝(Di3D VIEW_OUT)<br>XLR OUT에 캐논 암 플러그가 겉테 속으로 들어가 있음 · 걸쇠 위<br>GROUND LIFT 누름단추', F(28)) +
  (ring === 'xlr' ? E('note', 560, 700, 300, 300, '', ' border: 0; background: transparent;' + RING) : '') +
  (ring === 'lift' ? E('note', 220, 720, 240, 240, '', ' border: 0; background: transparent;' + RING) : '') + tags;
// K 건반 → 마이크 입력(크기)
const K = ({di = false, tags = ''} = {}) => PANEL('건반 신호 → 마이크 입력') +
  E('obj', 80, 580, 230, 300, '건반', F(30)) +
  (di ? E('obj', 360, 620, 220, 220, 'DI 박스<br>(작은 3D)', F(24)) : '') +
  E('note', 310, 720, di ? 50 : 410, 30, '', ' border: 0; background: #15171a; border-radius: 15px;') +
  (di ? E('note', 580, 720, 140, 30, '', ' border: 0; background: #8a6d00; border-radius: 15px;') : '') +
  GRN(330, 650, di ? 40 : 360, di ? 60 : 120) +
  E('obj', 730, 580, 220, 300, '받는 쪽<br>마이크 입력', F(26)) +
  E('dark', 760, 920, 160, 300, di ? '미터<br>알맞음<br>(초록)' : '미터<br>넘침<br>(빨강)', F(26)) + tags;
// G 기타 임피던스(높음 → 낮음)
const G = ({di = false, tags = ''} = {}) => PANEL('기타 신호의 임피던스') +
  E('obj', 80, 580, 230, 340, '전기 기타 · 베이스(픽업)', F(28)) +
  chip(80, 950, 300, '임피던스 높음', 'red') +
  (di ? E('obj', 400, 620, 260, 240, 'DI 박스<br>(작은 3D)', F(24)) + chip(640, 950, 310, '임피던스 낮음', 'green') + E('obj', 730, 580, 220, 300, '받는 쪽<br>마이크 입력', F(26)) : E('obj', 420, 620, 500, 260, '「전기가 흐르기 어려운 정도」 눈금: 바늘이 높음 쪽', F(26))) + tags;
// GL 땅 고리: 악기 쪽 기기와 믹서 쪽 기기가 두 길(캐논라인 겉줄, 전원 접지)로 이어진 고리
const GL = ({lift = false, hum = true, tags = ''} = {}) => PANEL('땅 고리') +
  E('obj', 80, 560, 240, 240, '악기 쪽 기기<br>(건반)', F(26)) + E('obj', 380, 600, 200, 160, 'DI 박스', F(24)) + E('obj', 730, 560, 220, 240, '믹서 쪽 기기<br>(무대 박스·믹서)', F(24)) +
  E('note', 580, 660, 150, 24, '', ' border: 0; border-radius: 12px; background: ' + (lift ? '#b8bcc2; opacity: 0.5;' : '#15171a;')) + chip(560, 560, 200, lift ? '겉줄 뗌' : '겉줄', lift ? 'yellow' : 'ink') +
  E('note', 200, 1040, 650, 24, '', ' border: 0; border-radius: 12px; background: #15171a;') + chip(300, 1080, 440, '전원 콘센트 접지(그대로)', lift ? 'green' : 'ink') +
  E('note', 190, 800, 24, 240, '', ' border: 0; background: #15171a;') + E('note', 830, 800, 24, 240, '', ' border: 0; background: #15171a;') +
  (lift ? '' : E('note', 180, 640, 700, 440, '', ' border: 0; background: transparent; outline: 6px solid #f0443c; border-radius: 40px;') + chip(380, 880, 300, '땅 고리', 'red')) +
  (hum && !lift ? E('obj', 840, 430, 110, 110, '스피커<br>웅', F(20)) : '') + tags;
// RT 무대에서 무대 박스까지(할 일)
const RT = ({lift = false, tags = ''} = {}) => PANEL('주일 아침: 무대 위') +
  E('obj', 80, 560, 220, 260, '기타 · 건반', F(28)) + E('obj', 360, 600, 200, 180, 'DI 박스<br>(무대 위)', F(26) + RING) +
  E('note', 300, 680, 60, 30, '', ' border: 0; background: #15171a; border-radius: 15px;') + chip(250, 820, 200, '짧은 55라인', 'ink') +
  E('note', 560, 680, 170, 30, '', ' border: 0; background: #8a6d00; border-radius: 15px;') + chip(520, 820, 220, '캐논라인', 'yellow') +
  E('obj', 730, 560, 220, 260, '무대 박스<br>마이크 입력', F(26)) +
  (lift ? E('obj', 300, 920, 480, 260, 'DI 박스 출력 끝 확대: GROUND LIFT 단추를 손가락이 누름', F(26) + RING) : '') + tags;

const QT = (n) => `<div class="t-label">퀴즈 ${n}</div><div class="t-q"><mark>DI 박스</mark>가 뭔가요?</div>`;
const Q1 = {q: '기타 55라인에서 이미 탄 잡음, DI 박스를 지나 캐논라인으로 가면?', a: '받는 쪽에서<br>지워진다<br>(그림: 깨끗한 줄)', b: '소리와 같이<br>남는다<br>(그림: 톱니 붙은 줄)'};
const Q2 = {q: '건반의 왼쪽·오른쪽 소리를 55라인 두 개로 따로 받으려면 DI 박스는?', a: '한 채널<br>(그림: 1채널 DI 박스 하나)', b: '두 채널<br>(그림: 2채널 DI 박스)'};

const cuts = [];
const cut = (s, a, b, html, sub, nar, mv, snd, cam, basis) => cuts.push({s, a, b, html, sub, nar, mv, snd, cam, basis});
const W3 = '`w2/03` 「DI 박스: 악기 소리를 마이크 선에 싣는다」';
const NAR = JSON.parse(readFileSync(join(here, 'nar.json'), 'utf8'));
const n = (k) => NAR[k];

// s1 0~5.5
cut('s1', 0, 3.4, TITLE() + D({ring: 'in', tags: chip(70, 1060, 300, '?', 'yellow')}), SUB('이 DI 박스, 빼고', '바로 꽂으면 <mark>안 될까요?</mark>'), '이 디아이 박스, 빼고 바로 꽂으면 안 될까요?', '0.0 제목 · 3D DI 박스(입력 끝 3/4, INPUT에 55라인이 꽂혀 있고 먼 끝으로 캐논라인이 나감)가 이미 있다(썸네일) → 0.5 55 플러그가 INPUT에서 축을 따라 수직으로 빠져나와 플러그 한 개 길이만큼 떨어져 멈춤(움직이는 것은 이것 하나) → 1.4 빈 INPUT 구멍 아래 노란 딱지 「?」', '딸깍(0.5)', 'INPUT 1.2배(0.3) → 그대로', 'ProDI 설명서 1~2쪽(배치) · `w2/03` 「무엇을 어디에 꽂나」');
cut('s1', 3.4, 7.5, TITLE() + D({ring: 'in', tags: chip(560, 470, 360, '하는 일 셋', 'yellow')}), SUB('DI 박스가 하는 일', '<mark>세 가지</mark>로 답해 볼게요'), '디아이 박스가 하는 일 세 가지로 답해 볼게요.', '0.2 「?」가 사라지고 55 플러그가 다시 INPUT에 끝까지 수직으로 들어감 → 1.2 판 위쪽에 딱지 「하는 일 셋」', '딸깍(0.6)', 'INPUT 1.2배 → 1배(0.4~1.4)', '`w2/03` 「DI 박스」 카드');
// s2 5.5~15.2
cut('s2', 0, 3.4, TITLE() + D({tags: chip(520, 470, 420, 'DI 박스 = 다이렉트 박스', 'yellow')}), SUB('DI 박스는', '<mark>다이렉트 박스</mark>라고도 불러요'), '디아이 박스는 다이렉트 박스라고도 불러요.', '0.3 이름표 「DI 박스 = 다이렉트 박스(direct box)」가 판 위쪽에 튀어나옴', '없음', '1배', 'L13(ProDI 설명서 1쪽)');
cut('s2', 3.4, 6.4, TITLE() + D({ring: 'in', tags: chip(70, 1060, 300, '55라인 → INPUT', 'ink')}), SUB('한쪽 끝에', '<mark>55라인</mark>을 꽂으면'), '한쪽 끝에 오오 라인을 꽂으면,', '0.2 INPUT에 꽂힌 55라인에 이름표 「55라인 → INPUT」', '없음', 'INPUT 1.15배(0.2) → 1배(2.6)', W3);
cut('s2', 6.4, 9.7, TITLE() + DO({ring: 'xlr', tags: chip(560, 1060, 360, 'XLR OUT → 캐논라인', 'yellow')}), SUB('반대쪽 끝의', '<mark>캐논라인</mark>으로 소리가 나가요'), '반대쪽 끝의 캐논 라인으로 소리가 나가요.', '0.0 같은 3D가 돌아 출력 끝이 앞으로(0.8초) → 1.0 XLR OUT에 캐논 암 플러그가 끝까지 들어가 걸쇠 딸깍 → 이름표', '휙(0.0), 딸깍(1.4)', 'XLR OUT 1.2배(1.0) → 1배(3.0)', W3 + ', ProDI 설명서 2쪽(XLR OUT)');
// s3 15.2~26.0 되짚기(22편 C 그대로)
cut('s3', 0, 4.6, TITLE('되짚기 · 캐논라인') + C({inv: true, rx: 'hide'}), SUB('먼저', '<mark>되짚어</mark> 볼게요'), '먼저 되짚어 볼게요. 캐논 라인으로 오는 소리는,', '0.0 22편과 같은 두 줄 견주기 칸(보내는 쪽 · 위 줄 · 아래 줄 뒤집힘 · 받는 쪽 회색)', '휙(0.0)', '1배', '22편 L5 · `w2/01` 「밸런스 선은 잡음을 지운다」');
cut('s3', 4.6, 10.8, TITLE('되짚기 · 캐논라인') + C({inv: true, noise: 1, rx: 'ring', sum: '받는 쪽이 두 줄의 <b>차이</b>를 들으면: 두 줄에 똑같이 묻은 톱니는 <b>거의</b> 사라짐(작은 점 하나)'}), SUB('받는 쪽 마이크 입력이 두 줄의 차이를 들어', '똑같이 묻은 잡음을 <mark>거의</mark> 지워요'), '받는 쪽 마이크 입력이 두 줄의 차이를 들어서 두 줄에 똑같이 묻은 잡음을 거의 지워요.', '0.3 가운데 두 줄에 같은 방향 톱니가 동시에 내려앉음 → 2.0 받는 쪽이 흰색으로 켜지고 아래 줄을 통째로 뒤집어 더함 → 톱니가 맞붙어 가라앉고 작은 점 하나 남음', '딩(3.2)', '받는 쪽 1.2배(1.8) → 1배(5.6)', '22편 L5 · L6 (Whitlock 1995 455~456 · 462쪽)');
// s4 26.0~37.9 하는 일 ① (DI 속: 깨끗한 소리만. 잡음은 그리지 않는다: 퀴즈 ① 재료만 준다)
const DIX = '55라인 → <b>DI 박스</b><br>(몸통이 투명해짐)';
cut('s4', 0, 4.0, TITLE('하는 일 ① 밸런스로') + D({ring: 'box', tags: chip(560, 470, 360, '① 밸런스로', 'yellow')}), SUB('첫째, 55라인 <mark>한 줄</mark>로', '들어온 것을'), '첫째, 디아이 박스는 오오 라인 한 줄로 들어온 것을', '0.0 입력 끝 3D로 돌아옴, 딱지 「① 밸런스로」 → 1.0 초록 물결 하나가 55라인을 따라 INPUT으로 들어감', '휙(0.0)', 'INPUT 1.15배(1.0) → 1배(3.6)', W3);
cut('s4', 4.0, 7.6, TITLE('하는 일 ① 밸런스로') + C({tx: DIX, name: 'DI 박스 속', inv: false, rx: 'out'}), SUB('두 줄에 실어', '<mark>밸런스</mark> 신호로 바꿔요'), '두 줄에 실어 밸런스 신호로 바꿔요.', '0.0 DI 몸통이 투명해지며 두 줄 칸으로 커짐(같은 그림의 22편 칸) → 0.8 한 줄 물결이 두 줄로 갈라져 위 줄 · 아래 줄에 같은 모양으로 실림', '없음', 'DI 속 1.15배(0.6) → 1배(3.2)', W3 + ' · 22편 L5');
cut('s4', 7.6, 11.9, TITLE('하는 일 ① 밸런스로') + C({tx: DIX, name: 'DI 박스 속', inv: true, rx: 'out', tags: chip(280, 1080, 670, '두 줄에 같은 것 · 아래 줄은 위아래 뒤집힘', 'ink')}), SUB('두 줄에는 <mark>같은 것</mark>이 실리고,', '보통 한 줄은 뒤집혀요'), '두 줄에는 같은 것이 실리고, 보통 한 줄은 위아래가 뒤집혀요.', '0.3 아래 줄 물결만 위아래로 뒤집힘(0.5초) → 1.2 딱지 → 2.4 두 줄이 XLR OUT으로 나감(구슬 하나가 한 번 지나감)', '없음', '아래 줄 1.2배(0.2) → 1배(3.4)', '22편 L5 · L9 (Whitlock 1995 456쪽, 「보통」)');
// s5 37.9~48.3 하는 일 ② 건반
cut('s5', 0, 4.0, TITLE('하는 일 ② 마이크 크기로') + K(), SUB('둘째, 악기 신호를', '<mark>마이크 크기</mark>로 바꿔요'), '둘째, 디아이 박스는 악기 신호를 마이크 크기로 바꿔요.', '0.0 건반에서 마이크 입력으로 바로 가는 그림, 굵은 물결 → 1.2 딱지 「② 마이크 크기로」', '휙(0.0)', '1배', W3);
cut('s5', 4.0, 7.2, TITLE('하는 일 ② 마이크 크기로', true) + K({tags: chip(730, 470, 220, '너무 큼', 'red')}), SUB('건반 소리는 마이크 입력에', '그대로 꽂기에는 <mark>너무 커서</mark>'), '건반 소리는 마이크 입력에 그대로 꽂기에는 너무 커서', '0.2 굵은 물결이 마이크 입력에 닿자 미터가 꼭대기에서 빨간 불', '없음', '미터 1.2배(0.2) → 1배(2.8)', '`w2/03` 「마이크 레벨과 라인 레벨」');
cut('s5', 7.2, 10.4, TITLE('하는 일 ② 마이크 크기로') + K({di: true}), SUB('찢어지기 쉬워요.', 'DI 박스가 <mark>마이크 크기</mark>로'), '찢어지기 쉬워요.', '0.2 물결 끝이 톱니처럼 깎임(찢어짐) → 1.4 가운데에 DI 박스가 끼어들어 물결이 가늘어지고 미터가 초록으로 내려옴', '딸깍(1.4)', 'DI 1.15배(1.4) → 1배(3.0)', '`w2/03` 「마이크 레벨과 라인 레벨」 · ProDI 설명서 1쪽(guitar, bass, keyboard를 마이크 레벨 밸런스 신호로)');
// s6 48.3~60.0 기타 임피던스
cut('s6', 0, 4.2, TITLE('하는 일 ② 마이크 크기로') + G(), SUB('기타·베이스 신호는 <mark>임피던스</mark>,', '곧 전기가 흐르기 어려운 정도가'), '기타나 베이스 신호는 임피던스, 곧 전기가 흐르기 어려운 정도가', '0.0 전기 기타 → 1.0 눈금 바늘이 「높음」 쪽으로 올라감 → 2.4 빨간 딱지 「임피던스 높음」', '없음', '눈금 1.15배(1.0) → 1배(3.8)', 'L10(Radial 「What is a DI?」)');
cut('s6', 4.2, 7.6, TITLE('하는 일 ② 마이크 크기로', true) + G({tags: E('obj', 420, 960, 500, 220, '긴 선 그림: 물결에 빨간 톱니가 붙음', F(24))}), SUB('높아서 긴 선에서', '<mark>잡음</mark>을 잘 타요'), '높아서 긴 선에서 잡음을 잘 타요.', '0.2 눈금 아래 작은 그림: 긴 선 위 물결에 톱니가 하나 붙음(움직이는 것: 톱니 하나)', '없음', '1배', 'L10(Radial 블로그 2018-02-15)');
cut('s6', 7.6, 12.4, TITLE('하는 일 ② 마이크 크기로') + G({di: true}), SUB('DI 박스는 이 신호를', '임피던스가 <mark>낮은</mark> 신호로'), '디아이 박스는 이 신호를 임피던스가 낮은 신호로 바꿔요.', '0.2 기타와 마이크 입력 사이에 DI 박스 → 1.2 DI 오른쪽에 초록 딱지 「임피던스 낮음」', '없음', 'DI 1.15배(0.4) → 1배(3.6)', 'L10(ProDI 설명서 1 · 5쪽: 입력 140K ohms, 출력 150 ohms)');
// s7 60.0~72.6 땅 고리
cut('s7', 0, 5.4, TITLE('하는 일 ③ 땅 끊기') + GL({hum: false, tags: chip(380, 470, 560, '땅(그라운드) = 전기의 기준이 되는 줄', 'yellow')}), SUB('셋째는 땅 끊기. <mark>땅</mark>, 곧 그라운드는', '전기의 기준이 되는 줄이에요'), '셋째는 땅 끊기예요. 땅, 곧 그라운드는 전기의 기준이 되는 줄이에요.', '0.0 땅 고리 그림: 악기 쪽 기기 · DI 박스 · 믹서 쪽 기기 → 1.0 딱지 「③ 땅 끊기」 → 2.4 세 기기 아래 땅 표시(⏚)가 켜지고 이름표 「땅(그라운드)」', '휙(0.0)', '1배', 'L11 · RaneNote 110(ground)');
cut('s7', 5.4, 11.6, TITLE('하는 일 ③ 땅 끊기') + GL({hum: false, tags: ''}), SUB('두 기기의 땅이 캐논라인 <mark>겉줄</mark>로 한 번,', '<mark>전원 콘센트</mark>로 또 한 번'), '악기 쪽 기기와 믹서 쪽 기기의 땅이 캐논 라인의 겉줄로 한 번, 전원 콘센트로 또 한 번 이어지면,', '0.2 위 길(캐논라인 겉줄)이 켜짐 → 2.6 아래 길(전원 콘센트)이 켜짐. 차례로 하나씩', '없음', '위 길 1.15배(0.2) → 아래 길 1.15배(2.2) → 1배(4.2)', 'L11(RaneNote 110: 땅을 다른 곳에서 한 번 더 이으면 땅 고리)');
cut('s7', 11.6, 17.0, TITLE('하는 일 ③ 땅 끊기', true) + GL(), SUB('<mark>땅 고리</mark>가 생겨', '스피커에서 웅 소리가 날 수 있어요'), '땅 고리가 생겨 스피커에서 웅 소리가 날 수 있어요.', '0.2 두 길이 이어진 고리가 빨간 테두리로 → 1.0 딱지 「땅 고리」 → 1.8 오른쪽 위 작은 스피커에서 「웅」 물결(소리는 내지 않는다)', '없음', '1배', 'L11 · `w2/03`(웅 하는 험)');
// s8 72.6~82.3 땅 끊기 단추
cut('s8', 0, 4.8, TITLE('하는 일 ③ 땅 끊기') + DO({ring: 'lift'}), SUB('땅 끊기 단추는 캐논라인 출력에서', '<mark>겉줄 연결</mark>을 떼어'), '땅 끊기 단추는 디아이 박스의 캐논 라인 출력에서 겉줄 연결을 떼어', '0.0 출력 끝 3D → 1.2 손가락이 GROUND LIFT 단추를 누름(단추가 들어감)', '딸깍(1.2)', 'GROUND LIFT 1.22배(0.2) → 1배(4.4)', 'L11(ProDI 설명서 2쪽: pin-1 at the XLR output)');
cut('s8', 4.8, 11.0, TITLE('하는 일 ③ 땅 끊기') + GL({lift: true}), SUB('이 고리를 끊어요. 전원 플러그의 <mark>접지</mark>는', '감전을 막으므로 떼지 않아요'), '이 고리를 끊어요. 전원 플러그의 접지는 감전을 막으므로 떼지 않아요.', '0.0 땅 고리 그림으로 돌아옴 → 0.4 위 길(겉줄)이 흐려지며 끊기고 빨간 테두리 사라짐 → 2.4 아래 길(전원 콘센트)에 초록 딱지 「전원 콘센트 접지(그대로)」', '없음', '1배', 'L11(RaneNote 110: 안전 접지는 그대로 둔다)');
// s9 82.3~96.5 할 일 (stereo는 말하지 않는다: 퀴즈 ② 답)
cut('s9', 0, 5.2, TITLE('주일 아침 할 일') + RT(), SUB('기타 · 건반의 55라인을', '무대 위 DI 박스에 <mark>짧게</mark>'), '그래서 주일에는 기타와 건반의 오오 라인을 무대 위 디아이 박스에 짧게 꽂고,', '0.0 무대 위 그림 → 1.0 짧은 55라인이 DI 박스 INPUT에 꽂힘(3D 작게)', '휙(0.0)', 'DI 1.15배(1.0) → 1배(4.6)', '`w2/03` 「무엇을 어디에 꽂나」 · L10');
cut('s9', 5.2, 9.6, TITLE('주일 아침 할 일') + RT(), SUB('DI 박스에서 무대 박스까지는', '<mark>캐논라인</mark>으로'), '디아이 박스에서 무대 박스까지는 캐논 라인으로 보내세요.', '0.2 캐논라인이 무대 박스까지 뻗어 마이크 입력에 끝까지 꽂힘, 걸쇠 딸깍(소리 없음)', '없음', '무대 박스 1.15배(0.8) → 1배(4.0)', '`w2/03` 「무엇을 어디에 꽂나」');
cut('s9', 9.6, 14.2, TITLE('주일 아침 할 일') + RT({lift: true}), SUB('웅 소리가 나면', '<mark>땅 끊기</mark> 단추를 눌러 보세요'), '웅 소리가 나면 땅 끊기 단추를 눌러 보세요.', '0.2 DI 출력 끝 확대 원이 열리고 손가락이 GROUND LIFT를 누름', '없음', '확대 원 1.15배(0.2) → 1배(4.0)', '`w2/03` 「DI 박스」 카드');
// s10 96.5~104.4 정리 (못 하는 일은 말하지 않는다)
cut('s10', 0, 7.9, TITLE('정리') + D({tags: chip(110, 1110, 260, '① 밸런스로', 'yellow') + chip(400, 1110, 280, '② 마이크 크기로', 'yellow') + chip(710, 1110, 240, '③ 땅 끊기', 'yellow')}), SUB('DI 박스는 <mark>밸런스</mark>로, 마이크 크기로', '바꾸고 땅 고리를 끊어요'), n('s10'), '0.0 0초의 3D DI로 돌아옴 → 0.8 ①(INPUT 쪽), 2.6 ②(몸통), 4.6 ③(출력 끝 쪽)이 차례로 켜짐 → 6.4 제목 끝 체크', '딩(6.4)', '1배(정리는 전체)', W3 + ' · L10 · L11');
// s11 퀴즈 ① (20.5): 정답은 영상에서 말하지 않는다(댓글로). 답할 거리: s3(받는 쪽은 두 줄에 똑같이 묻은 잡음만 지운다) · s4(DI는 들어온 것을 두 줄에 같이 싣는다) · s6(기타 신호는 긴 선에서 잡음을 탄다)
cut('s11', 0, 12.8, QT('①') + Q(Q1), SUB('이미 탄 잡음은', '받는 쪽에서 <mark>어떻게</mark> 될까요?'), '이제 퀴즈 두 문제예요. 첫 번째, 기타 오오 라인에서 이미 잡음이 탔어요. 이 소리가 디아이 박스를 지나 캐논 라인으로 가면, 그 잡음은 받는 쪽에서 어떻게 될까요?', '0.0 먹색 띠가 쓸고 지나가며 카드 판 → 0.3 문제 줄 → 1.5 카드 A·B가 같은 모양·같은 색으로 나란히(어느 쪽도 먼저 커지지 않는다)', '톡(0.0)', '1배', '사용자 질문(2026-12-16). 답할 거리는 s3 · s4 · s6');
cut('s11', 12.8, 16.9, QT('①') + Q(Q1), SUB('A 지워진다', 'B 소리와 같이 남는다'), '에이, 지워진다. 비, 소리와 같이 남는다. 골라 보세요.', '0.2 「에이」에 A 카드 글자만 굵게 한 번, 1.6 「비」에 B 카드 글자만 굵게 한 번(같은 크기·같은 시간)', '없음', '1배', '없음');
cut('s11', 16.9, 20.5, QT('①') + Q({...Q1, timer: true}), SUB('A일까요, B일까요?', '<mark>3초</mark> 동안 골라 보세요'), '(나레이션 없음, 3초 쉼)', '0.3~3.3 판 아래 노란 막대가 왼쪽으로 줄어듦(움직이는 것은 이것 하나). 다 줄어도 두 카드는 그대로(정답 표시 없음)', '없음(배경음악만)', '1배', '없음');
// s12 퀴즈 ② (17.2). 답할 거리: s4(DI 박스 한 채널은 들어온 한 줄을 두 줄에 같은 것으로 싣는다)
cut('s12', 0, 11.0, QT('②') + Q(Q2), SUB('두 소리를 따로 받으려면', 'DI 박스는 <mark>몇 채널</mark>?'), '두 번째, 건반이 왼쪽과 오른쪽 소리를 오오 라인 두 개로 따로 내보내요. 두 소리를 따로 받으려면 디아이 박스는 몇 채널이 필요할까요?', '0.0 카드 판이 옆으로 밀려 두 번째 판(같은 틀) → 0.3 문제 줄 → 1.5 카드 A·B(같은 모양·같은 색)', '톡(0.0)', '1배', 'L14. 답할 거리는 s4');
cut('s12', 11.0, 13.6, QT('②') + Q(Q2), SUB('A 한 채널', 'B 두 채널'), '에이, 한 채널. 비, 두 채널. 골라 보세요.', '0.2 A 글자 굵게 한 번, 1.4 B 글자 굵게 한 번', '없음', '1배', '없음');
cut('s12', 13.6, 17.2, QT('②') + Q({...Q2, timer: true}), SUB('A일까요, B일까요?', '<mark>3초</mark> 동안 골라 보세요'), '(나레이션 없음, 3초 쉼)', '0.3~3.3 노란 막대가 줄어듦. 배경음악만. 정답 표시 없음', '없음(배경음악만)', '1배', '없음');
// s13 끝 화면 (8.8): 22편 끝 화면과 같은 꼴
cut('s13', 0, 8.8, E('note', 140, 700, 800, 200, 'unmute_please_', ' background: transparent; border: 0; font-size: 72px; font-weight: 800;') +
  chip(190, 930, 320, '① A / B ?', 'ink') + chip(570, 930, 320, '② A / B ?', 'ink') +
  E('note', 140, 1060, 800, 90, '정답은 댓글에서', ' background: transparent; border: 0; font-size: 44px; color: #ffbe1a;'),
  SUB('두 문제의 답을', '<mark>댓글</mark>로 남겨 주세요'), '두 문제의 답을 에이, 비로 댓글에 남겨 주세요. 정답은 댓글에서 알려 드릴게요.', '0.0 먹색 띠가 쓸고 지나가며 끝 화면 → 계정 이름, 답 칸 둘 「① A / B ?」「② A / B ?」(같은 모양·같은 색, 어느 글자도 켜지지 않는다) → 2.4 노란 줄 「정답은 댓글에서」(뮤 없음)', '휙(0.0), 배경음악 끝', '없음', '2026-12-16 사용자(22편, 19편에도 적용: 오케스트레이터 판단) · 2026-12-12 사용자 결정(댓글 줄·끝 화면)');

const SC = Object.fromEntries(JSON.parse(readFileSync(join(here, 'rows.json'), 'utf8')).map(([k, , a]) => [k, a]));
const plan = [
  ['1 질문', 's1', '3D DI 박스를 크게(썸네일), 55라인을 빼 보이며 「빼고 바로 꽂으면 안 될까요?」'], ['2 이름', 's2', '다이렉트 박스, 55라인 입력 · 캐논라인 출력'], ['3 되짚기', 's3', '받는 쪽이 두 줄의 차이로 똑같이 묻은 잡음을 거의 지운다(22편 그림)'],
  ['4 하는 일 ①', 's4', '한 줄을 두 줄에 실어 밸런스로'], ['5 하는 일 ②', 's5~s6', '건반은 마이크 크기로, 기타는 낮은 임피던스로'], ['6 하는 일 ③', 's7~s8', '땅(그라운드), 땅 고리(겉줄 · 전원 콘센트 두 길), 땅 끊기, 전원 접지는 그대로'],
  ['7 할 일', 's9', '무대 위 DI에 55라인 짧게, 무대 박스까지 캐논라인, 웅이면 땅 끊기'], ['8 정리', 's10', '번호 셋'], ['9 퀴즈 ①', 's11', '이미 탄 잡음(정답 공개 없음)'], ['10 퀴즈 ②', 's12', '스테레오 건반, DI 박스 몇 채널(정답 공개 없음)'], ['11 끝 화면', 's13', '두 문제의 답을 댓글로, 계정 이름(22편과 같은 꼴)'],
];
const ROWS = JSON.parse(readFileSync(join(here, 'rows.json'), 'utf8'));
const span = (ss) => { const [a, b] = ss.split('~'); const r0 = ROWS.find((r) => r[0] === a), r1 = ROWS.find((r) => r[0] === (b || a)); return `${r0[2]}~${r1[3]}`; };
const f1 = (n) => (Math.round(n * 10) / 10).toFixed(1);
let body = '';
cuts.forEach((c, i) => {
  const s0 = SC[c.s];
  body += `
  <section class="cut">
    <header><b>컷 ${i + 1}</b><span>${c.s} · ${f1(s0 + c.a)}~${f1(s0 + c.b)}초 (장면 안 ${f1(c.a)}~${f1(c.b)})</span></header>
    <div class="frame"><div class="canvas">
      ${c.html}
      ${c.sub}
    </div></div>
    <dl>
      <dt>나레이션</dt><dd>${c.nar}</dd>
      <dt>움직임</dt><dd>${c.mv}</dd>
      <dt>카메라</dt><dd>${c.cam}</dd>
      <dt>소리</dt><dd>${c.snd}</dd>
      <dt>근거</dt><dd>${c.basis.replace(/`([^`]+)`/g, '<code>$1</code>')}</dd>
    </dl>
  </section>`;
});
const html = `${head}</head>
<body>

<header class="doc">
  <h1>19 DI 박스가 뭔가요?</h1>
  <p>스토리보드 · 예상 길이 약 154~165초(그린 시각 ${ROWS[ROWS.length - 1][3]}초) · 컷 ${cuts.length}개 · 기획서 <code>script.md</code> · 작성 2026-12-16 · 생성기 <code>tools/gen.mjs</code>(나레이션 <code>tools/nar.json</code>, 시각 <code>tools/rows.json</code>) · 정답은 영상에 없고 댓글에만</p>
  <table class="plan">
    <thead><tr><th>막</th><th>장면</th><th>시간</th><th>이 막이 하는 일</th></tr></thead>
    <tbody>
${plan.map(([a, b, d]) => `      <tr><td>${a}</td><td>${b}</td><td>${span(b)}초</td><td>${d}</td></tr>`).join('\n')}
    </tbody>
  </table>
  <ul class="key">
    <li><i style="background: repeating-linear-gradient(135deg, #0a5a38 0 3px, #0a7548 3px 6px)"></i>빗금: 데드존. 비운다</li>
    <li><i style="background: #0a7548; border-right: 2px dashed #fff"></i>점선 오른쪽: 버튼 기둥. 글자와 뮤 얼굴을 두지 않는다</li>
    <li><i style="background: #fff; border: 1px solid #cecece"></i>흰 판: 그림을 그리는 판</li>
    <li><i style="background: #fff; border: 2px dashed #8a8a8a"></i>점선 상자: 물건 그림 자리</li>
    <li><i style="background: #ffbe1a"></i>노란 글자: 핵심 단어 · 노란 점선 테두리: 지금 말하는 곳</li>
    <li><i style="background: #14c476"></i>초록 막대: 소리(물결) · <i style="background: #f0443c"></i>빨간 막대: 잡음(톱니)</li>
  </ul>
</header>

<main>${body}
</main>

</body>
</html>
`;
writeFileSync(join(here, '../storyboard.html'), html);
console.log('cuts', cuts.length);
