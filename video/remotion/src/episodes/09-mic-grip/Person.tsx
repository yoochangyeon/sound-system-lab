import React from 'react';

// 09 노래하는 사람: 옆모습(오른쪽을 본다), 입 = (300, 700). 머리 높이 262px(정수리 506 ~ 턱 768)를 기준으로 몸·팔·손의 비례를 잡았다.
// 살갗은 밝은 면·기본·그늘 세 톤과 짙은 갈색 윤곽선(먹색보다 부드럽다)으로 칠한다. 빛은 왼쪽 위에서 온다.
// 팔은 어깨(S)에서 손까지 두 마디 역운동학(IK)으로 접히고, 손은 마이크 몸통(또는 머리)을 감아 쥔 주먹을 마이크 좌표계에서 그린다.

type P = [number, number];
const f1 = (n: number) => n.toFixed(1);
const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export const SK = {light: '#fde4d3', base: '#f5c9ad', shade: '#dc9f82', deep: '#c4826a', line: '#7a4636', lip: '#d27c70'};
const HAIR = '#2b2420';
const HAIR_HI = '#4b3f38';
const SHIRT = '#e4e8ec';
const SHIRT_SH = '#c3cad1';
const SHIRT_LINE = '#15171a';

// 어깨와 팔 길이. 위팔 185, 아래팔+손목~주먹 가운데 295. 팔꿈치가 바닥 선(y 1064) 위에 머물게 맞춘 값이다
const S: P = [205, 862];
const L1 = 185;
const L2 = 295;

/** 머리·목·몸통(셔츠). 움직이지 않는다 */
export const Singer: React.FC = () => (
  <g className="s2">
    {/* 몸통: 셔츠. 등 쪽에 그늘, 깃 */}
    <path
      d="M146 806 C126 818 106 850 102 902 L100 1064 L312 1064 C314 990 314 920 300 880 C290 852 274 838 258 830 C238 840 196 834 176 820 C166 812 156 806 146 806Z"
      fill={SHIRT}
      stroke={SHIRT_LINE}
      strokeWidth={3}
      strokeLinejoin="round"
    />
    <path d="M146 806 C126 818 106 850 102 902 L100 1064 L132 1064 L134 920 C136 870 150 836 170 818Z" fill={SHIRT_SH} />
    <path d="M300 880 C312 930 314 1000 312 1064 L296 1064 C298 1000 298 930 288 890Z" fill={SHIRT_SH} opacity={0.6} />

    {/* 머리와 목: 윤곽 한 장. 이마·눈썹뼈·코·입술·턱이 있는 옆얼굴 */}
    <path
      d="M205 506 C262 504 288 540 288 590 C289 604 296 612 293 622 C291 628 289 632 292 640 C302 652 322 664 328 674 C331 681 322 687 304 686 C307 689 311 692 309 696 C306 699 301 700 299 702 C300 705 307 707 307 711 C306 716 300 718 297 721 C303 730 308 742 302 754 C296 764 282 768 268 769 C258 770 252 772 250 778 L254 840 L146 840 L140 762 C132 738 106 714 96 682 C84 642 86 590 108 552 C130 518 165 506 205 506Z"
      fill={SK.base}
      stroke={SK.line}
      strokeWidth={3}
      strokeLinejoin="round"
    />
    {/* 그늘: 턱 아래와 목, 뒤통수 쪽 볼 */}
    <path d="M198 690 C206 732 230 758 264 768 C256 771 251 773 250 778 L253 836 L148 836 L142 762 C160 742 180 716 198 690Z" fill={SK.shade} />
    <path d="M198 690 C206 732 230 758 264 768" fill="none" stroke={SK.line} strokeWidth={2} opacity={0.55} />
    {/* 밝은 면: 이마·콧등·광대 */}
    <path d="M268 548 C282 566 286 590 284 606 C276 600 270 584 268 548Z" fill={SK.light} />
    <path d="M296 646 C306 654 316 662 322 670 C312 668 302 660 296 646Z" fill={SK.light} />
    <ellipse cx={262} cy={676} rx={18} ry={11} fill={SK.lip} opacity={0.35} />
    {/* 콧방울, 입(노래하느라 조금 벌림), 입술 */}
    <path d="M306 677 Q312 670 319 679" fill="none" stroke={SK.line} strokeWidth={2.2} strokeLinecap="round" />
    <path d="M300 700 L288 703 L299 708Z" fill="#5a2422" />
    <path d="M304 689 C308 691 311 693 309 696 C306 699 302 700 299 701 C300 697 302 692 304 689Z" fill={SK.lip} />
    <path d="M299 703 C302 704 307 707 307 711 C306 714 302 716 299 716 C300 712 300 707 299 703Z" fill={SK.lip} />
    {/* 눈과 눈썹 */}
    <path d="M255 627 Q266 620 280 627 Q270 636 258 633Z" fill="#fff" />
    <circle cx={272} cy={628.5} r={4.6} fill={SHIRT_LINE} />
    <path d="M253 627 Q266 618 281 626" fill="none" stroke={SHIRT_LINE} strokeWidth={3} strokeLinecap="round" />
    <path d="M259 634 Q269 637 278 630" fill="none" stroke={SK.line} strokeWidth={1.6} strokeLinecap="round" />
    <path d="M247 609 Q266 599 289 606" fill="none" stroke={HAIR} strokeWidth={6} strokeLinecap="round" />
    {/* 머리카락: 정수리·뒤통수·구레나룻 */}
    <path
      d="M285 578 C286 540 258 503 205 500 C150 498 102 526 89 580 C81 620 87 664 106 700 C116 714 128 718 138 712 C140 690 150 668 166 656 C172 640 180 622 198 614 C206 628 210 640 212 652 L220 652 C220 632 222 612 232 600 C248 588 266 586 285 578Z"
      fill={HAIR}
      stroke={SHIRT_LINE}
      strokeWidth={2}
      strokeLinejoin="round"
    />
    <path d="M150 520 C190 506 236 512 262 536 C230 526 192 522 150 536Z" fill={HAIR_HI} />
    {/* 귀 */}
    <g transform="rotate(-8 188 652)">
      <ellipse cx={188} cy={652} rx={19} ry={31} fill={SK.base} stroke={SK.line} strokeWidth={2.5} />
      <path d="M193 630 C178 634 176 664 190 674" fill="none" stroke={SK.line} strokeWidth={2} strokeLinecap="round" />
      <path d="M190 642 C184 648 185 660 191 664" fill="none" stroke={SK.deep} strokeWidth={4} strokeLinecap="round" />
    </g>
    {/* 셔츠 깃: 목을 두른 띠 */}
    <path d="M150 806 C176 830 230 846 260 828 L264 840 C232 862 172 848 142 818Z" fill={SHIRT_SH} stroke={SHIRT_LINE} strokeWidth={2.5} strokeLinejoin="round" />
  </g>
);

/** 두 마디 팔: 어깨 S에서 목표점까지. 팔꿈치는 아래로 접힌다 */
function ik(target: P, l1: number, l2: number): P {
  const dx = target[0] - S[0];
  const dy = target[1] - S[1];
  const d = clamp(Math.hypot(dx, dy), Math.abs(l1 - l2) + 1, l1 + l2 - 1);
  const a = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
  const th = Math.atan2(dy, dx);
  return [S[0] + l1 * Math.cos(th + a), S[1] + l1 * Math.sin(th + a)];
}

/** 굵기가 바뀌는 팔 마디: a에서 b로, 굵기 wa → 가운데 wm → wb. 몸통(옆선이 살짝 부푼 사각형)과 두 끝의 원을 한 path에 담는다 */
function limb(a: P, b: P, wa: number, wm: number, wb: number, at = 0.5) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const n = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
  const m: P = [a[0] + (b[0] - a[0]) * at, a[1] + (b[1] - a[1]) * at];
  const p = (c: P, w: number, k: number) => `${f1(c[0] + (n[0] * w * k) / 2)} ${f1(c[1] + (n[1] * w * k) / 2)}`;
  const circ = (c: P, r: number) => `M${f1(c[0] - r)} ${f1(c[1])} a${f1(r)} ${f1(r)} 0 1 0 ${f1(2 * r)} 0 a${f1(r)} ${f1(r)} 0 1 0 ${f1(-2 * r)} 0Z`;
  return `M${p(a, wa, 1)} Q${p(m, wm * 1.08, 1)} ${p(b, wb, 1)} L${p(b, wb, -1)} Q${p(m, wm * 1.08, -1)} ${p(a, wa, -1)}Z ${circ(a, wa / 2)} ${circ(b, wb / 2)}`;
}

/** 손가락 하나(마이크 좌표계): 가운데 x, 폭 w, 위 끝 y0(말려 들어간 끝), 아래 끝 y1(손가락 뿌리 마디) */
function finger(key: string, x: number, w: number, y0: number, y1: number, shadeDx: number, crease: number, line: string) {
  const r = w / 2;
  return (
    <g key={key}>
      <rect x={x - r} y={y0} width={w} height={y1 - y0} rx={r} fill={SK.shade} />
      <rect x={x - r + Math.max(0, -shadeDx)} y={y0 + 1} width={w - Math.abs(shadeDx)} height={y1 - y0 - 2} rx={r - Math.abs(shadeDx) / 2} fill={SK.base} />
      <path d={`M${f1(x - r * 0.55)} ${f1(y0 + 7)} Q${f1(x)} ${f1(y0 + 3)} ${f1(x + r * 0.55)} ${f1(y0 + 7)}`} fill="none" stroke={SK.light} strokeWidth={2.4} strokeLinecap="round" />
      <path d={`M${f1(x - r * 0.6)} ${f1(crease)} Q${f1(x)} ${f1(crease + 4)} ${f1(x + r * 0.6)} ${f1(crease)}`} fill="none" stroke={line} strokeWidth={1.8} strokeLinecap="round" opacity={0.7} />
      <rect x={x - r} y={y0} width={w} height={y1 - y0} rx={r} fill="none" stroke={line} strokeWidth={2.5} />
    </g>
  );
}

export type ArmProps = {head: P; deg: number; handS: number; squeeze: number; bad: string};

/** 팔과 손. 손은 마이크 머리에서 handS만큼 떨어진 곳을 쥔다(135 = 몸통, 20 = 머리를 감쌈) */
export const Arm: React.FC<ArmProps> = ({head, deg, handS, squeeze, bad}) => {
  const h = clamp((135 - handS) / 115, 0, 1);
  const ax: P = [Math.cos(rad(deg)), Math.sin(rad(deg))];
  const grip: P = [head[0] + ax[0] * handS, head[1] + ax[1] * handS];
  const reach = 66 + 24 * h;
  const E = ik(grip, L1, L2 + 24 * h);
  // 손목: 주먹 가운데에서 팔꿈치 쪽으로 reach만큼
  const ge = Math.hypot(E[0] - grip[0], E[1] - grip[1]) || 1;
  const W: P = [grip[0] + ((E[0] - grip[0]) / ge) * reach, grip[1] + ((E[1] - grip[1]) / ge) * reach];
  // 손목이 마이크 좌표계에서 놓인 각(φ). 손목이 -y 쪽이면 주먹을 위아래로 뒤집는다(손목을 돌리는 것). 0 근처에서 납작해졌다가 뒤집혀 끊기지 않는다
  const lx = (E[0] - grip[0]) * ax[0] + (E[1] - grip[1]) * ax[1];
  const ly = -(E[0] - grip[0]) * ax[1] + (E[1] - grip[1]) * ax[0];
  const flip = clamp((ly / ge) * 4, -1, 1);
  const phi = Math.atan2(Math.abs(ly), lx);
  // 그늘 쪽: 화면에서 아래·오른쪽이 어둡다. 마이크 축이 오른쪽을 보면 +x 쪽이 그늘
  const shadeDx = clamp(ax[0] * 3, -1, 1) * 5;
  const line = h > 0.5 ? bad : SK.line;

  const R = 21 + 29 * h;
  const spread = 1 + 0.3 * h;
  const grow = 1 + 0.2 * h;
  const fx = [-27, -8, 11, 29].map((x) => x * spread);
  const fw = [20, 21, 20, 17].map((w) => w * grow);
  const y0 = -(R + 5);
  const y1 = R + 10;
  // 손등: 손가락 뿌리 줄에서 손목까지
  const wl: P = [reach * Math.cos(phi), reach * Math.sin(phi)];
  const wn: P = [-Math.sin(phi), Math.cos(phi)];
  const kl: P = [fx[0] - fw[0] / 2 - 3, y1 - 10];
  const kr: P = [fx[3] + fw[3] / 2 + 1, y1 - 12];
  const wa: P = [wl[0] + wn[0] * 24, wl[1] + wn[1] * 24];
  const wb: P = [wl[0] - wn[0] * 24, wl[1] - wn[1] * 24];
  const back = `M${f1(kl[0])} ${f1(kl[1])} L${f1(kr[0])} ${f1(kr[1])} Q${f1(kr[0] + 6)} ${f1((kr[1] + wb[1]) / 2 + 6)} ${f1(wb[0])} ${f1(wb[1])} L${f1(wa[0])} ${f1(wa[1])} Q${f1(kl[0] - 8)} ${f1((kl[1] + wa[1]) / 2 + 4)} ${f1(kl[0])} ${f1(kl[1])}Z`;
  // 엄지: 머리 쪽(-x)에서 검지 위를 비스듬히 덮는다
  const tb: P = [fx[0] - fw[0] / 2 - 4, y1 + 4];
  const tt: P = [fx[1] - 4, -R * 0.45];
  const tw = 22 * grow;

  // 팔 마디의 밝은 쪽(화면 위)과 그늘 쪽
  const sleeveEnd: P = [S[0] + (E[0] - S[0]) * 0.48, S[1] + (E[1] - S[1]) * 0.48];
  const forearm = limb(W, E, 46, 60, 54, 0.62);
  const upper = limb(sleeveEnd, E, 54, 54, 54);
  const sleeve = limb(S, sleeveEnd, 66, 64, 62);
  const fu = [(E[0] - W[0]) / (Math.hypot(E[0] - W[0], E[1] - W[1]) || 1), (E[1] - W[1]) / (Math.hypot(E[0] - W[0], E[1] - W[1]) || 1)];
  let fn = [-fu[1], fu[0]];
  if (fn[1] > 0) fn = [-fn[0], -fn[1]];
  const sq = 1 - 0.06 * squeeze;
  // 소매의 그늘 쪽(화면 아래 방향 법선)
  const ul = Math.hypot(sleeveEnd[0] - S[0], sleeveEnd[1] - S[1]) || 1;
  const fu2 = [(sleeveEnd[0] - S[0]) / ul, (sleeveEnd[1] - S[1]) / ul];
  let fs = [-fu2[1], fu2[0]];
  if (fs[0] < 0) fs = [-fs[0], -fs[1]];

  return (
    <g>
      <defs>
        <linearGradient id="e09-forearm" gradientUnits="userSpaceOnUse" x1={f1(W[0] + fn[0] * 30)} y1={f1(W[1] + fn[1] * 30)} x2={f1(W[0] - fn[0] * 30)} y2={f1(W[1] - fn[1] * 30)}>
          <stop offset="0" stopColor={SK.light} />
          <stop offset="0.4" stopColor={SK.base} />
          <stop offset="1" stopColor={SK.shade} />
        </linearGradient>
      </defs>
      {/* 위팔(살갗) → 소매 → 아래팔. 윤곽을 먼저 굵게 깔고 면을 덮어 마디 이음매에 선이 남지 않게 한다 */}
      <path d={upper} fill={SK.line} stroke={SK.line} strokeWidth={5} strokeLinejoin="round" />
      <path d={forearm} fill={SK.line} stroke={SK.line} strokeWidth={5} strokeLinejoin="round" />
      <path d={upper} fill={SK.shade} />
      <path d={forearm} fill="url(#e09-forearm)" />
      <path d={sleeve} fill={SHIRT_LINE} stroke={SHIRT_LINE} strokeWidth={5} strokeLinejoin="round" />
      <path d={sleeve} fill={SHIRT} />
      <path d={`M${f1(sleeveEnd[0] + fs[0] * 26)} ${f1(sleeveEnd[1] + fs[1] * 26)} L${f1(S[0] + fs[0] * 26)} ${f1(S[1] + fs[1] * 26)}`} stroke={SHIRT_SH} strokeWidth={9} strokeLinecap="round" />

      {/* 주먹: 마이크 좌표계(x = 머리 → 꼬리, y = 손목 쪽) */}
      <g transform={`translate(${f1(grip[0])} ${f1(grip[1])}) rotate(${f1(deg)}) scale(${f1(sq)} ${(flip * sq).toFixed(3)})`}>
        <path d={back} fill={SK.base} stroke={line} strokeWidth={2.5} strokeLinejoin="round" />
        <path d={`M${f1(kl[0] + 6)} ${f1(kl[1] + 4)} L${f1(kr[0] - 4)} ${f1(kr[1] + 4)} L${f1((kr[0] + wb[0]) / 2)} ${f1((kr[1] + wb[1]) / 2)}Z`} fill={SK.shade} opacity={0.45} />
        {[3, 2, 1, 0].map((i) => finger(`f${i}`, fx[i], fw[i], y0 + [3, 0, 1, 5][i] * (1 - h), y1 + [0, 2, 1, -2][i], shadeDx, -R * 0.15, line))}
        {/* 손가락 뿌리 마디(너클) */}
        {fx.map((x, i) => (
          <path key={`k${i}`} d={`M${f1(x - fw[i] * 0.3)} ${f1(y1 - 5)} Q${f1(x)} ${f1(y1 - 1)} ${f1(x + fw[i] * 0.3)} ${f1(y1 - 5)}`} fill="none" stroke={line} strokeWidth={1.6} opacity={0.6} strokeLinecap="round" />
        ))}
        {/* 엄지와 손톱 */}
        <path d={limb(tb, tt, tw, tw * 0.95, tw * 0.82, 0.4)} fill={SK.base} stroke={line} strokeWidth={2.5} strokeLinejoin="round" />
        <ellipse cx={f1(tt[0] + (tb[0] - tt[0]) * 0.12)} cy={f1(tt[1] + (tb[1] - tt[1]) * 0.12)} rx={tw * 0.3} ry={tw * 0.24} fill={SK.light} stroke={line} strokeWidth={1.4} transform={`rotate(${f1((Math.atan2(tb[1] - tt[1], tb[0] - tt[0]) * 180) / Math.PI - 90)} ${f1(tt[0] + (tb[0] - tt[0]) * 0.12)} ${f1(tt[1] + (tb[1] - tt[1]) * 0.12)})`} />
      </g>
    </g>
  );
};
