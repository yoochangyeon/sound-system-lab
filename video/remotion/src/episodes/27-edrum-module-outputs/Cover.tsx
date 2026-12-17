import React from 'react';
import {CoverFrame} from '../../shared/cover';
import {Defs} from '../../shared/parts';
import {Bead, ICONS, INK, INSTS, YEL} from './Pics27';
import './cover.css';
import './episode.css';

/**
 * 27편 커버(실전 음향): 3/4로 본 전자드럼 모듈. 앞면이 투명해 속의 섞는 통과 악기 구슬 넷이 보이고, 뒤에서 55라인 두 줄이 나간다.
 * 킥 구슬에만 노란 고리. 모듈은 대표 기종을 참고한 일반 그림이다(기획서 「커버」, 로고 · 모델명 · 실제 화면 없음)
 */
// 상자: 앞면 사각형 F(왼쪽 아래 기준) + 깊이 방향 (DX, DY)
const FX = 120;
const FY = 300;
const FW = 640;
const FH = 470;
const DX = 150;
const DY = -110;
const pt = (x: number, y: number) => `${x},${y}`;
export const Cover: React.FC = () => (
  <CoverFrame series="live" keyword="전자드럼" question="킥만 키우려면 어디를?" className="e27-cv">
    <Defs icons={ICONS} />
    <svg width={960} height={1020} viewBox="0 0 960 1020">
      {/* 바닥 그늘 */}
      <ellipse cx={FX + FW / 2 + 60} cy={FY + FH + 40} rx={420} ry={26} fill="#000" opacity={0.3} />
      {/* 뒤에서 나가는 55라인 두 줄(오른쪽 면에서 아래로) */}
      {[0, 1].map((i) => {
        const x0 = FX + FW + DX * 0.55 + i * 34;
        const y0 = FY + FH + DY * 0.55 - 70 + i * 24;
        return (
          <g key={i}>
            <path d={`M${x0} ${y0} C${x0 + 70} ${y0 + 40}, ${x0 + 40 + i * 30} ${y0 + 200}, ${x0 - 40 + i * 50} ${1000}`} fill="none" stroke="#1d2024" strokeWidth={22} strokeLinecap="round" />
            <path d={`M${x0} ${y0} C${x0 + 70} ${y0 + 40}, ${x0 + 40 + i * 30} ${y0 + 200}, ${x0 - 40 + i * 50} ${1000}`} fill="none" stroke="#fff" strokeWidth={3} opacity={0.4} strokeLinecap="round" transform="translate(-5 -3)" />
            <rect x={x0 - 14} y={y0 - 16} width={44} height={32} rx={8} fill="#3a3f46" stroke={INK} strokeWidth={3} transform={`rotate(20 ${x0} ${y0})`} />
          </g>
        );
      })}
      {/* 윗면 · 오른쪽 면(빛은 왼쪽 위: 윗면 밝게, 오른쪽 면 어둡게) */}
      <polygon points={[pt(FX, FY), pt(FX + DX, FY + DY), pt(FX + FW + DX, FY + DY), pt(FX + FW, FY)].join(' ')} fill="#7a838e" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <polygon points={[pt(FX + FW, FY), pt(FX + FW + DX, FY + DY), pt(FX + FW + DX, FY + FH + DY), pt(FX + FW, FY + FH)].join(' ')} fill="#4a515a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* 뒷면 안쪽(투명한 앞면 너머로 보이는 속) */}
      <polygon points={[pt(FX + DX, FY + DY), pt(FX + FW + DX, FY + DY), pt(FX + FW + DX, FY + FH + DY), pt(FX + DX, FY + FH + DY)].join(' ')} fill="#3c424a" />
      <polygon points={[pt(FX, FY), pt(FX + DX, FY + DY), pt(FX + DX, FY + FH + DY), pt(FX, FY + FH)].join(' ')} fill="#4a5058" />
      <polygon points={[pt(FX, FY + FH), pt(FX + DX, FY + FH + DY), pt(FX + FW + DX, FY + FH + DY), pt(FX + FW, FY + FH)].join(' ')} fill="#555c65" />
      {/* 섞는 통 */}
      <ellipse cx={FX + FW / 2 + DX / 2} cy={FY + FH / 2 + DY / 2 + 20} rx={190} ry={170} fill="#f1f2f3" stroke={INK} strokeWidth={6} />
      <path d={`M${FX + FW / 2 + DX / 2 - 130} ${FY + FH / 2 + DY / 2 - 70} A170 150 0 0 1 ${FX + FW / 2 + DX / 2 + 20} ${FY + FH / 2 + DY / 2 - 135}`} fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" />
      {INSTS.map((it, i) => {
        const cx = FX + FW / 2 + DX / 2 + [-70, 70, -60, 75][i];
        const cy = FY + FH / 2 + DY / 2 + 20 + [-60, -55, 70, 62][i];
        return (
          <g key={it.id}>
            <Bead x={cx} y={cy} r={46} id={it.id} />
            {i === 0 ? <circle cx={cx} cy={cy} r={72} fill="none" stroke={YEL} strokeWidth={14} /> : null}
          </g>
        );
      })}
      {/* 투명한 앞면: 테두리만 굵게 + 유리 빛줄 */}
      <rect x={FX} y={FY} width={FW} height={FH} rx={18} fill="#ffffff" opacity={0.08} />
      <rect x={FX} y={FY} width={FW} height={FH} rx={18} fill="none" stroke="#8a929c" strokeWidth={22} />
      <rect x={FX} y={FY} width={FW} height={FH} rx={18} fill="none" stroke={INK} strokeWidth={5} />
      <path d={`M${FX + 40} ${FY + 40} L${FX + 140} ${FY + 40}`} stroke="#fff" strokeWidth={8} opacity={0.6} strokeLinecap="round" />
      {/* 윗면의 손잡이 · 단추(일반 그림) */}
      {[0.25, 0.5, 0.75].map((u, i) => {
        const x = FX + DX * 0.5 + FW * u;
        const y = FY + DY * 0.5;
        return (
          <g key={i}>
            <ellipse cx={x + 4} cy={y + 8} rx={38} ry={16} fill="#000" opacity={0.35} />
            <ellipse cx={x} cy={y} rx={36} ry={15} fill="#c9ced4" stroke={INK} strokeWidth={4} />
            <ellipse cx={x - 8} cy={y - 4} rx={14} ry={5} fill="#fff" opacity={0.8} />
          </g>
        );
      })}
    </svg>
  </CoverFrame>
);
