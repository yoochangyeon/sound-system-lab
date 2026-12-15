import React from 'react';

/*
 * 퀴즈 판(22편에서 만들고 19편이 같이 쓴다, 2026-12-16 사용자: 정답은 댓글에만).
 * - QuizBoard: 흰 판(y 400~1280) 안의 문제 줄 + 카드 A · B + 3초 막대. 두 카드는 처음부터 끝까지 같은 크기 · 같은 색 · 같은 움직임이다.
 *   정답 공개 상태는 없다(막대가 다 줄어도 아무것도 켜지지 않는다). read = 나레이션이 그 보기를 읽는 동안의 들썩임(0~1), 두 카드에 같은 모양으로 준다
 * - AnswerSlots: 끝 화면(시리즈 바탕 위)의 답 칸 「A / B ?」(퀴즈 하나, 2026-12-16 사용자: 퀴즈는 한 편에 하나) 또는 「① A / B ?」 … 과 노란 줄 「정답은 댓글에서」. 칸도 모두 같은 모양 · 같은 색
 * 좌표는 1080×1920 화면 좌표. 판 안 svg에 QuizBoard를, 바탕 svg에 AnswerSlots를 둔다.
 */

const INK = '#15171a';
const YEL = '#ffbe1a';
const LBL = '#555b64';

export type QuizOpt = {key: string; text: string; art?: React.ReactNode};
/** 카드 자리: x 90~500 · 540~950(버튼 기둥 x 960 앞에서 멈춘다), y 610~1090. 그림 칸 가운데는 (카드 가운데, ART_Y) */
export const QUIZ = {cards: [90, 540], w: 410, y: 610, h: 480, artY: 930, qx: 110, qy: 486, qGap: 60, barY: 1150};

const Floor: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => (
  <g fill={INK}>
    <ellipse cx={x + w * 0.08} cy={y + 13} rx={w * 0.62} ry={22} opacity={0.17} filter="url(#sh-soft)" />
    <ellipse cx={x + w * 0.04} cy={y + 4} rx={w * 0.52} ry={10} opacity={0.36} filter="url(#sh-contact)" />
  </g>
);

const Card: React.FC<{x: number; o: QuizOpt; read: number}> = ({x, o, read}) => {
  const {w, y, h} = QUIZ;
  const lift = -10 * read;
  return (
    <g>
      <Floor x={x + w / 2} y={y + h} w={w} />
      <g transform={`translate(0 ${lift})`}>
        <rect x={x} y={y} width={w} height={h} rx={30} fill="#f7f8f9" />
        <rect x={x + 3} y={y + 3} width={w - 6} height={28} rx={27} fill="#fff" />
        <rect x={x + w - 15} y={y + 20} width={12} height={h - 40} fill="#000" opacity={0.05} />
        <rect x={x + 3} y={y + h - 24} width={w - 6} height={21} rx={18} fill="#000" opacity={0.07} />
        <rect x={x + 16} y={y + 8} width={w - 32} height={5} rx={2.5} fill="#fff" />
        <rect x={x} y={y} width={w} height={h} rx={30} fill="none" stroke={INK} strokeWidth={4 + 3 * read} />
        {/* 머리: 노란 원 A · B */}
        <g filter="url(#sh-lift)">
          <circle cx={x + 62} cy={y + 66} r={40} fill={YEL} stroke={INK} strokeWidth={4} />
        </g>
        <text x={x + 62} y={y + 84} fontSize={50} fontWeight={900} fill={INK} textAnchor="middle">
          {o.key}
        </text>
        {/* 줄바꿈(\n)이 있으면 두 줄로 위아래 가운데 맞춤. 없으면 옛 한 줄 그대로(19편) */}
        {o.text.split('\n').map((line, j, all) => (
          <text key={j} x={x + w / 2} y={y + 190 + (j - (all.length - 1) / 2) * 54} fontSize={46} fontWeight={800} fill={INK} textAnchor="middle">
            {line}
          </text>
        ))}
        {o.art}
      </g>
    </g>
  );
};

export const QuizBoard: React.FC<{question: string[]; opts: [QuizOpt, QuizOpt]; read?: [number, number]; timer?: number | null; qOp?: number; cardsIn?: number}> = ({
  question,
  opts,
  read = [0, 0],
  timer = null,
  qOp = 1,
  cardsIn = 1,
}) => {
  const {cards, qx, qy, qGap, barY} = QUIZ;
  return (
    <g>
      <g opacity={qOp}>
        {question.map((s, i) => (
          <text key={i} x={qx} y={qy + i * qGap} fontSize={46} fontWeight={800} fill={INK}>
            {s}
          </text>
        ))}
      </g>
      {/* 두 카드는 같은 시각에 같은 모양으로 들어온다 */}
      <g opacity={Math.min(1, cardsIn * 1.5)} transform={`translate(0 ${(1 - cardsIn) * 40})`}>
        <Card x={cards[0]} o={opts[0]} read={read[0]} />
        <Card x={cards[1]} o={opts[1]} read={read[1]} />
      </g>
      {timer !== null ? (
        <g>
          <rect x={110} y={barY} width={840} height={30} rx={15} fill="#dfe2e6" />
          <rect x={112} y={barY + 2} width={836} height={7} rx={3.5} fill="#000" opacity={0.08} />
          {timer > 0 ? <rect x={110} y={barY} width={Math.max(30, 840 * timer)} height={30} rx={15} fill={YEL} stroke={INK} strokeWidth={3} /> : null}
          <text x={110} y={barY + 74} fontSize={30} fontWeight={700} fill={LBL}>
            {timer > 0 ? `${Math.ceil(timer * 3)}초` : '0초'}
          </text>
        </g>
      ) : null}
    </g>
  );
};

/** 끝 화면 답 칸: 줄마다 「① A / B ?」(같은 모양), 그 아래 노란 줄. 퀴즈가 하나(n = 1)면 번호 없이 가운데 「A / B ?」 하나 */
export const AnswerSlots: React.FC<{n: number; y?: number; ins?: number[]; noteOp?: number; note?: string}> = ({n, y = 620, ins = [], noteOp = 1, note = '정답은 댓글에서'}) => {
  const num = ['①', '②', '③', '④'];
  return (
    <g>
      {[...Array(n)].map((_, i) => {
        const sc = ins[i] ?? 1;
        if (sc <= 0) return null;
        const cy = y + i * 140;
        return (
          <g key={i} transform={`translate(540 ${cy}) scale(${sc}) translate(-540 ${-cy})`}>
            <g filter="url(#sh-lift)">
              <rect x={250} y={cy - 56} width={580} height={112} rx={56} fill="#fff" />
            </g>
            <text x={540} y={cy + 19} fontSize={54} fontWeight={800} fill={INK} textAnchor="middle">
              {n === 1 ? 'A / B  ?' : `${num[i]}  A / B  ?`}
            </text>
          </g>
        );
      })}
      {noteOp > 0 ? (
        <text x={540} y={y + n * 140 + 30} fontSize={54} fontWeight={800} fill={YEL} textAnchor="middle" opacity={noteOp}>
          {note}
        </text>
      ) : null}
    </g>
  );
};
