import React from 'react';

// 08 위아래 파형 그림(흰 판 x 30~1050, y 390~1290). 좌표는 화면(1080×1920) 그대로이고 스토리보드의 값을 옮겼다.
// 왼쪽: 위 마이크, 잘라 본 스네어(벽 둘 + 가죽 하나), 아래 마이크. 가운데: 홈과 알갱이(신호), 필요한 컷에만 조작부 칸.
// 오른쪽: 파형 칸 셋(위 마이크 → 섞은 소리 → 아래 마이크)과 크기 막대. 영상(Episode.tsx)과 커버(Cover.tsx)가 같이 쓴다.
// 모든 값은 Episode가 시각 t의 식으로 계산해 넘긴다(그림은 받은 값만 그린다).

export const INK = '#15171a';
export const GREEN = '#14c476';
export const RED = '#f0443c';
export const YELLOW = '#ffbe1a';
const GROOVE = '#dde1e6';
const GRAY = '#b9bdc4';
const FONT = 'Pretendard Variable,sans-serif';

/** 파형 칸 셋의 가운데 선(y)과 덩어리 자리(x) */
export const CY = {top: 550, mix: 810, bot: 1050};
export const BUMP_X = [701, 780, 859];
export const BH = 44; // 마이크 하나의 덩어리 높이
/** 홈: 마이크(x 264)에서 파형 칸(x 660)까지 */
const G0 = 264;
const G1 = 660;
/** 알갱이 묶음이 홈을 지나는 빠르기(px/초). 홈 396px을 0.4초에 */
export const GV = 1000;
const PITCH = 44;

/** 섞은 소리의 크기(위 + 아래, 부호 있음)를 칸에 그릴 높이로. 두 배(88)는 칸 이름에 닿지 않게 64로 줄여 그린다 */
export const disp = (m: number) => Math.sign(m) * (Math.abs(m) <= BH ? Math.abs(m) : BH + ((Math.abs(m) - BH) * 20) / BH);

/** 가운데 선 cy에서 위(h > 0)나 아래(h < 0)로 볼록한 덩어리 하나 */
export const bumpPath = (x: number, cy: number, h: number) =>
  Math.abs(h) < 0.8 ? '' : `M${x} ${cy}A35 ${Math.abs(h).toFixed(1)} 0 0 ${h > 0 ? 1 : 0} ${x + 70} ${cy}Z`;

export type Copy = {cy: number; h: number; color?: string; dashed?: boolean};

export type BoardState = {
  t: number;
  /** 페이더 양(0~1)과 아래 마이크의 방향(-1 = 위 마이크와 거꾸로, 1 = 같은 쪽. 그 사이는 뒤집히는 중) */
  topF: number;
  botF: number;
  pol: number;
  /** 덩어리마다 그려진 정도(0~1): 위 칸, 아래 칸, 섞은 소리 칸 */
  visT: number[];
  visB: number[];
  visM: number[];
  /** 섞은 소리의 크기(위 + 아래, 부호 있음. 위만 44, 지워지면 0, 더해지면 88)와 지워져 얇은지 */
  m: number;
  red: boolean;
  mixLabel: string;
  /** 크기 막대: 켜진 칸 수(0~8), 보이는 정도 */
  lit: number;
  barOn: number;
  okDot: boolean;
  /** 「퉁」이 얇아진 정도(0~1), 가죽이 휜 거리(px), 스틱이 내려온 거리(px), 가죽·덩어리를 노랗게 */
  thin: number;
  bend: number;
  stickDy: number;
  headYellow?: boolean;
  bumpYellow?: boolean;
  /** 알갱이 묶음이 마이크를 떠난 시각들: [위 홈, 아래 홈] */
  bundles: [number[], number[]];
  /** 마이크 불의 반짝임·까딱임(0~1) */
  lampFlash?: [number, number];
  wiggle?: [number, number];
  /** 섞는 화살표 ▼▲ */
  arrows?: number;
  /** 동심원: [퍼진 정도 0~1, 크기] */
  rings?: [number, number][];
  /** 칸 사이를 미끄러지는 덩어리, 섞은 소리 칸의 점선 덩어리(s3) 등 */
  copies?: Copy[];
  /** 조작부 칸: 위 페이더, 아래 페이더, 극성 반전(0~1 = 솟아오른 정도), 아래 칸이 한 칸으로 붙은 정도 */
  tileTop?: number;
  tileBot?: number;
  tilePol?: number;
  join?: number;
  capDownTop?: boolean;
  capDownBot?: boolean;
  btnOn?: boolean;
  btnDown?: boolean;
  btnBounce?: number;
  /** 「끔/켬」 글자가 뒤집히는 정도(1 = 똑바로), 이름표(「극성 반전」/「위상 반전」)와 그 뒤집힘, 이름표를 노랗게, 단추 둘레 점선 */
  stateFlip?: number;
  name?: string;
  nameFlip?: number;
  nameYellow?: boolean;
  btnRing?: number;
};

const Bumps: React.FC<{cy: number; h: number; vis: number[]; color: string}> = ({cy, h, vis, color}) => (
  <>
    {BUMP_X.map((x, k) => (
      <path key={k} d={bumpPath(x, cy, h * vis[k])} fill={color} />
    ))}
  </>
);

/** 홈 하나: 페이더가 올라가 있으면 옅은 알갱이가 서 있고, 타마다 진한 알갱이 넷이 마이크에서 파형 칸으로 흘러간다 */
const Groove: React.FC<{y: number; f: number; t: number; bundles: number[]}> = ({y, f, t, bundles}) => {
  const w = 24 * f;
  const out: React.ReactNode[] = [];
  if (w > 1.5) {
    for (let x = G0 + 18; x + 26 <= G1; x += PITCH) out.push(<line key={'s' + x} x1={x} y1={y} x2={x + 26 - w + 0.1} y2={y} stroke={GREEN} strokeOpacity={0.3} strokeWidth={w} strokeLinecap="round" />);
    for (const b of bundles) {
      const head = G0 + (t - b) * GV;
      for (let i = 0; i < 4; i++) {
        const x = head - PITCH * i;
        if (x < G0 + w / 2 || x > G1 - w / 2) continue;
        const x0 = Math.max(G0 + w / 2, x - 26 + w / 2);
        out.push(<line key={b + ':' + i} x1={x0} y1={y} x2={Math.max(x0 + 0.1, x - w / 2)} y2={y} stroke={GREEN} strokeWidth={w} strokeLinecap="round" />);
      }
    }
  }
  return (
    <>
      <line x1={G0 + 12} y1={y} x2={G1 - 12} y2={y} stroke={GROOVE} strokeWidth={24} strokeLinecap="round" />
      {out}
    </>
  );
};

/** 마이크(로고·모델명 없는 도식). down = 망이 아래(위 마이크), up = 망이 위(아래 마이크) */
const Mic: React.FC<{y: number; label: string; down: boolean; f: number; flash: number; wiggle: number}> = ({y, label, down, f, flash, wiggle}) => {
  const lit = f > 0.02;
  return (
    <div className="part mic" style={{left: 64, top: y, transform: `rotate(${4 * Math.sin(wiggle * Math.PI * 4)}deg)`}}>
      <svg width={194} height={104}>
        <g transform={down ? '' : 'translate(0 104) scale(1 -1)'}>
          <rect x={30} y={10} width={22} height={44} rx={7} fill={INK} />
          <rect x={27} y={50} width={28} height={10} rx={3} fill="#555b64" />
          <ellipse cx={41} cy={76} rx={22} ry={20} fill={GROOVE} stroke={INK} strokeWidth={4} />
          <line x1={23} y1={70} x2={59} y2={70} stroke={INK} strokeWidth={2.5} />
          <line x1={22} y1={80} x2={60} y2={80} stroke={INK} strokeWidth={2.5} />
        </g>
        <text x={128} y={64} textAnchor="middle" fontSize={28} fontWeight={800} fill={INK} fontFamily={FONT}>
          {label}
        </text>
      </svg>
      {/* 불: 페이더가 올라가는 만큼 초록이 차오른다. 빈 고리 = 내려가 있다 */}
      <div className="lamp" style={{transform: `scale(${1 + 0.45 * flash})`}}>
        <i style={{transform: `scale(${f})`, opacity: lit ? 1 : 0}} />
      </div>
    </div>
  );
};

const Fader: React.FC<{x: number; y: number; f: number; down?: boolean}> = ({x, y, f, down}) => (
  <>
    <div className="tlab" style={{left: x, top: y + 14, width: 110}}>
      페이더
    </div>
    <div className="slot" style={{left: x + 48, top: y + 60}} />
    <div className={'cap' + (down ? ' down' : '')} style={{left: x + 16, top: y + 146 - 82 * f + (down ? 3 : 0)}} />
    <div className="tstate" style={{left: x + 16, top: y + 180, width: 78, fontSize: 28}}>
      {f > 0.5 ? '올림' : '내림'}
    </div>
  </>
);

export const Board: React.FC<{s: BoardState; children?: React.ReactNode}> = ({s, children}) => {
  const {t} = s;
  const stick = s.stickDy;
  const headC = 685 + s.bend;
  const yel = s.bumpYellow ? YELLOW : INK;
  const hm = disp(s.m);
  const tilePol = s.tilePol ?? 0;
  const join = s.join ?? 0;
  const tileT = (sc: number): React.CSSProperties => ({transform: `scaleY(${sc})`, opacity: Math.min(1, sc * 3)});
  return (
    <div className="board">
      <div className="panel" style={{left: 30, top: 390, width: 1020, height: 900}} />

      <svg className="layer" width={1080} height={1920}>
        {/* 홈과 알갱이 */}
        <Groove y={CY.top} f={s.topF} t={t} bundles={s.bundles[0]} />
        <Groove y={CY.bot} f={s.botF} t={t} bundles={s.bundles[1]} />

        {/* 잘라 본 스네어: 벽 둘과 가죽 하나. 스틱이 치면 가죽이 아래로 휜다 */}
        <rect x={54} y={690} width={16} height={220} rx={6} fill={INK} />
        <rect x={338} y={690} width={16} height={220} rx={6} fill={INK} />
        <path d={`M54 685Q204 ${685 + 2 * s.bend} 354 685`} fill="none" stroke={s.headYellow ? YELLOW : INK} strokeWidth={10} strokeLinecap="round" />
        <g transform={`translate(0 ${stick})`}>
          <line x1={300} y1={664} x2={392} y2={640} stroke="#555b64" strokeWidth={14} strokeLinecap="round" />
        </g>
        {(s.rings ?? []).map(([u, size], i) => (
          <circle key={i} cx={204} cy={headC + 40} r={40 + 120 * size * u} fill="none" stroke={INK} strokeWidth={6} opacity={0.6 * (1 - u)} />
        ))}

        {/* 파형 칸 셋. 그림자 없음(바닥에 붙은 것) */}
        {[
          [460, 160],
          [710, 180],
          [980, 160],
        ].map(([y, h]) => (
          <rect key={y} x={660} y={y} width={374} height={h} rx={22} fill="#f1f2f4" stroke="#d5d8dd" strokeWidth={2} />
        ))}
        {[CY.top, CY.mix, CY.bot].map((y) => (
          <rect key={y} x={684} y={y - 2} width={250} height={4} fill={GRAY} />
        ))}
        <text x={678} y={492} fontSize={28} fontWeight={700} fill={INK} fontFamily={FONT}>
          위 마이크 파형
        </text>
        <text x={678} y={742} fontSize={28} fontWeight={700} fill={INK} fontFamily={FONT}>
          {s.mixLabel}
        </text>
        <text x={678} y={1130} fontSize={28} fontWeight={700} fill={INK} fontFamily={FONT}>
          아래 마이크 파형
        </text>
        <Bumps cy={CY.top} h={BH * s.topF} vis={s.visT} color={yel} />
        <Bumps cy={CY.bot} h={BH * s.botF * s.pol} vis={s.visB} color={yel} />
        <Bumps cy={CY.mix} h={hm} vis={s.visM} color={INK} />
        {s.red
          ? BUMP_X.map((x, k) => (s.visM[k] > 0.05 ? <rect key={k} x={x} y={CY.mix - 5} width={70} height={10} rx={5} fill={RED} opacity={Math.min(1, s.visM[k] * 1.5)} /> : null))
          : null}
        {(s.copies ?? []).map((c, i) =>
          BUMP_X.map((x, k) => (
            <path
              key={i + ':' + k}
              d={bumpPath(x, c.cy, c.h)}
              fill={c.dashed ? 'none' : c.color ?? INK}
              stroke={c.dashed ? c.color ?? '#8a8f97' : 'none'}
              strokeWidth={5}
              strokeDasharray={c.dashed ? '10 8' : undefined}
            />
          )),
        )}

        {/* 크기 막대 여덟 칸: 섞은 소리가 얼마나 두꺼운가 */}
        <g opacity={s.barOn}>
          {Array.from({length: 8}, (_, i) => (
            <rect key={i} x={962} y={860 - 18 * i} width={26} height={14} rx={4} fill={i < Math.round(s.lit) ? (s.red ? RED : INK) : '#d5d8dd'} />
          ))}
        </g>
      </svg>

      <div className="tung" style={{fontSize: 84 - 30 * s.thin, color: s.thin > 0.5 ? GRAY : INK, opacity: 1 - 0.2 * s.thin}}>
        퉁
      </div>
      <div className="dname">스네어 드럼</div>
      <Mic y={470} label="위 마이크" down f={s.topF} flash={s.lampFlash?.[0] ?? 0} wiggle={s.wiggle?.[0] ?? 0} />
      <Mic y={1020} label="아래 마이크" down={false} f={s.botF} flash={s.lampFlash?.[1] ?? 0} wiggle={s.wiggle?.[1] ?? 0} />
      <div className="okdot" style={{opacity: s.okDot ? 1 : 0}} />

      {/* 섞는 화살표: 두 파형이 가운데 칸으로 섞일 때만 노랗게 */}
      {s.arrows ? (
        <>
          <div className="mrg" style={{left: 723, top: 648, opacity: s.arrows}}>
            ▼
          </div>
          <div className="mrg" style={{left: 723, top: 918, opacity: s.arrows}}>
            ▲
          </div>
        </>
      ) : null}

      {/* 조작부 칸: 그 마이크의 홈 높이에서 솟아올랐다가 홈 속으로 접혀 들어간다 */}
      {s.tileTop ? (
        <div className="tile" style={{left: 384, top: 440, width: 110, ...tileT(s.tileTop)}}>
          <Fader x={0} y={0} f={s.topF} down={s.capDownTop} />
        </div>
      ) : null}
      {s.tileBot && !tilePol ? (
        <div className="tile" style={{left: 384, top: 940, width: 110, ...tileT(s.tileBot)}}>
          <Fader x={0} y={0} f={s.botF} down={s.capDownBot} />
        </div>
      ) : null}
      {tilePol ? (
        <div className="tile" style={{left: 494 - 110 * join, top: 940, width: 120 + 110 * join, ...tileT(tilePol)}}>
          {join > 0 ? (
            <div style={{opacity: join}}>
              <Fader x={0} y={0} f={s.botF} down={s.capDownBot} />
            </div>
          ) : null}
          <div style={{position: 'absolute', left: 110 * join, top: 0, width: 120, height: 220}}>
            <div className="tlab" style={{left: 0, top: 14, width: 120, color: s.nameYellow ? YELLOW : '#fff', transform: `scaleY(${s.nameFlip ?? 1})`}}>
              {s.name ?? '극성 반전'}
            </div>
            <div className={'btn' + (s.btnOn ? ' on' : '') + (s.btnDown ? ' down' : '')} style={{left: 8, top: 72 + (s.btnDown ? 4 : 0), transform: `scale(${1 + 0.12 * (s.btnBounce ?? 0)})`}}>
              <i />
            </div>
            {s.btnRing ? <div className="bring" style={{opacity: s.btnRing}} /> : null}
            <div className="tstate" style={{left: 0, top: 150, width: 120, color: s.btnOn ? YELLOW : '#fff', transform: `scaleY(${s.stateFlip ?? 1})`}}>
              {s.btnOn ? '켬' : '끔'}
            </div>
          </div>
        </div>
      ) : null}
      {children}
    </div>
  );
};
