import React from 'react';
import {CoverFrame} from '../../shared/cover';
import {Grid, Shade, EyeRing, Tag, Arrow, Person, placePerson, VX, VY, VW, VH, Y1, INK, YEL} from './Pics';
import './cover.css';

/*
 * 17편 커버(카메라): 아래에 옆에서 본 핸드헬드 방송 캠코더(LCD를 옆으로 열어 둠), 위에 그 LCD 화면을 키운 것.
 * 화면 속 싱어는 눈이 위쪽 1/3 선, 오른쪽 1/3 선에 있고 왼쪽을 본다 → 머리 위 「헤드룸」과 바라보는 쪽 「루킹룸」을 노랗게 칠했다.
 * 화면은 영상 s5 끝(그림 C)과 같은 부품(Person sC t5, Grid, Shade, EyeRing)에 멈춘 값을 넘겨 그린다. 근거는 기획서 「근거」 4·5·12.
 * 본 자료(2026-12-14 확인): Sony PXW-Z190 제품 페이지(pro.sony/ue_US/products/handheld-camcorders/pxw-z190)의
 * 「Side view」(왼쪽 옆모습) 사진을 재서 옮겼고, 「3/4 view」·「Rear view」 사진으로 LCD가 앞쪽 손잡이 끝 마디에서 옆으로 열리는 것을 봤다.
 * 사각 렌즈 후드와 걸쇠, 빨간 테·초점 링(톱니)·줌 눈금 칸·조리개 링(톱니), 몸통 왼쪽의 ND 스위치·작은 휠·버튼 판(동그란 단추 여섯)·음성 입력 판(손잡이 둘),
 * 아래 단추 줄과 통풍 홈, 뒤 배터리, 위 손잡이(가운데 구멍), 앞쪽 마이크 홀더·LCD 마디·XLR 단자 덩이, 뒤 뷰파인더 통과 큰 아이컵.
 * 로고·모델명·렌즈 숫자·버튼 글자는 그리지 않는다. 화면 UI(메뉴·아이콘)도 그리지 않는다.
 */

const C1 = '#2b2f35'; // 몸통
const C2 = '#3a3f46'; // 판·링
const C3 = '#1c1f23'; // 깊은 곳
const C4 = '#555b63'; // 밝은 테
const RED = '#d2452f';
const HALO = 'rgba(255,255,255,0.85)';
const ns = {vectorEffect: 'non-scaling-stroke' as const};

// 카메라는 제품 사진(800×552) 좌표로 그리고 1.2배로 키운다
const K = 1.2;
const camT = `translate(-18,498) scale(${K})`;
const toArt = (x: number, y: number) => [-18 + K * x, 498 + K * y];

/** 화면 속(영상 그림 C의 고친 모습). 1080 좌표계 그대로 그리고 VW×VH 칸으로 자른다 */
const View: React.FC<{scale: number}> = ({scale}) => {
  const ex = 697;
  const p = placePerson('sC', 120, ex, Y1);
  const LR = 520; // 루킹룸 폭
  return (
    <div className="vf" style={{width: VW, height: VH, transform: `scale(${scale})`}}>
      <div className="vin" style={{left: -VX, top: -VY}}>
        <Person set="sC" frame="t5" H={120} ex={ex} ey={Y1} />
        <svg className="vsvg" viewBox="0 0 1080 1920">
          <Shade x={VX} y={VY} w={LR} h={VH} />
          <Shade x={VX + LR} y={VY} w={VW - LR} h={p.crownY - VY - 4} />
          <Grid h={1} v={1} line1={1} />
          <EyeRing x={ex} y={Y1} />
          {scale > 0.5 ? <Arrow x1={590} y1={680} x2={320} y2={680} w={12} /> : null}
        </svg>
        {scale > 0.5 ? (
          <>
            <Tag x={790} y={442} text="헤드룸" kind="yellow" size={44} />
            <Tag x={176} y={760} text="루킹룸" kind="yellow" size={44} />
          </>
        ) : null}
      </div>
    </div>
  );
};

/** 테두리 두 겹(흰 테 + 먹색 선)으로 칠하는 덩이 */
const P: React.FC<{d: string; fill: string; w?: number}> = ({d, fill, w = 3}) => <path d={d} fill={fill} stroke={INK} strokeWidth={w} {...ns} />;
const R: React.FC<{x: number; y: number; w: number; h: number; r?: number; fill: string; sw?: number}> = ({x, y, w, h, r = 3, fill, sw = 2.5}) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={INK} strokeWidth={sw} {...ns} />
);
const knurl = (x0: number, x1: number, y0: number, y1: number, step: number) =>
  Array.from({length: Math.floor((x1 - x0) / step)}, (_, i) => `M${x0 + step * (i + 0.5)} ${y0}V${y1}`).join('');

// 겉모양(흰 테를 두르는 덩이들)
const HOOD = 'M86 232 H160 V432 H86 Q77 432 77 422 V242 Q77 232 86 232Z';
const BARREL = 'M160 246 H300 L300 252 H340 V404 H300 V410 H160Z';
const BODY = 'M337 252 L346 246 L572 244 L622 244 L634 254 L640 272 V412 Q640 430 620 430 H346 Q337 430 337 420Z';
const BATT = 'M640 290 H672 Q676 290 676 294 V398 Q676 402 672 402 H640Z';
const HANDLE = 'M276 136 L528 140 Q540 141 540 152 V246 H330 C326 222 306 196 298 164 L276 162Z M352 172 H500 V236 H392 C372 236 352 205 352 172Z';
const EVF = 'M524 150 H662 Q668 150 668 158 V200 Q668 207 662 207 H578 V214 H524Z';
const CUP = 'M660 154 C672 132 690 119 703 120 C736 124 757 160 755 190 C753 216 730 239 705 240 C689 238 674 222 660 204Z';
const FRONT = 'M119 128 H200 V108 H278 V186 H278 V232 H262 V240 H240 V232 H187 V190 H119Z';

const Camcorder: React.FC = () => (
  <g transform={camT} strokeLinejoin="round" strokeLinecap="round">
    {/* 흰 테(짙은 바탕에서 몸이 보이게) */}
    {[HOOD, BARREL, BODY, BATT, HANDLE, EVF, CUP, FRONT].map((d) => (
      <path key={d} d={d} fill={HALO} fillRule="evenodd" stroke={HALO} strokeWidth={12} {...ns} />
    ))}
    {/* 위 손잡이(가운데 구멍) */}
    <path d={HANDLE} fill={C1} stroke={INK} strokeWidth={3} fillRule="evenodd" {...ns} />
    <path d="M286 146 L524 150" stroke={C4} strokeWidth={2} {...ns} />
    {/* 뷰파인더 통과 아이컵 */}
    <P d={EVF} fill={C1} />
    <R x={540} y={158} w={30} h={12} r={4} fill={C2} sw={2} />
    <P d={CUP} fill={C3} />
    <path d="M676 150 C690 136 712 138 726 156" fill="none" stroke={C4} strokeWidth={2} {...ns} />
    {/* 몸통 */}
    <P d={BODY} fill={C1} />
    <path d="M346 256 H570" stroke={C4} strokeWidth={2} {...ns} />
    <R x={572} y={244} w={46} h={16} r={4} fill={C2} sw={2} />
    {/* 앞쪽 판: ND 스위치, 작은 휠, 스위치 둘 */}
    <R x={346} y={322} w={14} h={44} r={3} fill={C3} sw={2} />
    <R x={348} y={334} w={10} h={12} r={2} fill={C4} sw={1.5} />
    <R x={366} y={312} w={22} h={40} r={4} fill={C3} sw={2} />
    <path d={knurl(368, 386, 316, 348, 3)} stroke={C4} strokeWidth={1.2} {...ns} />
    <R x={400} y={300} w={16} h={22} r={3} fill={C3} sw={2} />
    <R x={400} y={338} w={16} h={26} r={3} fill={C3} sw={2} />
    {/* 버튼 판: 동그란 단추 여섯 + 음성 입력 판(손잡이 둘) */}
    <R x={428} y={262} w={138} h={108} r={6} fill={C2} sw={2.5} />
    {[[444, 274, 6], [470, 274, 6], [444, 302, 8], [470, 302, 8], [444, 330, 8], [470, 330, 8], [470, 356, 8]].map(([x, y, r]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={C1} stroke={INK} strokeWidth={2} {...ns} />
    ))}
    <R x={490} y={290} w={72} h={72} r={4} fill={C3} sw={2} />
    {[311, 341].map((y) => (
      <g key={y}>
        <circle cx={541} cy={y} r={11} fill={C1} stroke={C4} strokeWidth={2} {...ns} />
        <path d={`M541 ${y - 9} V${y - 2}`} stroke={C4} strokeWidth={2} {...ns} />
        <R x={497} y={y - 6} w={7} h={12} r={2} fill={C4} sw={1} />
        <R x={510} y={y - 6} w={7} h={12} r={2} fill={C4} sw={1} />
      </g>
    ))}
    {/* 아래 단추 줄과 통풍 홈 */}
    <R x={346} y={374} w={222} h={26} r={5} fill={C2} sw={2} />
    {[[356, 30], [400, 22], [440, 26], [474, 26], [508, 20], [536, 24]].map(([x, w]) => (
      <R key={x} x={x} y={381} w={w} h={12} r={4} fill={C1} sw={1.5} />
    ))}
    <path d={[408, 414, 420].map((y) => `M352 ${y}H560`).join('')} stroke={C3} strokeWidth={2.5} {...ns} />
    {/* 뒤 배터리 */}
    <P d={BATT} fill={C2} />
    <path d="M646 300 V392" stroke={C4} strokeWidth={2} {...ns} />
    {/* 렌즈: 몸통 쪽 통(가는 톱니) → 조리개 링 → 줌 눈금 칸 → 초점 링 → 빨간 테 → 후드 */}
    <P d={BARREL} fill={C2} />
    <R x={300} y={256} w={40} h={144} r={2} fill={C1} sw={2} />
    <path d={knurl(318, 338, 258, 398, 2.5)} stroke={C4} strokeWidth={1} {...ns} />
    <R x={282} y={252} w={20} h={156} r={3} fill={C1} sw={2} />
    <path d={knurl(283, 301, 256, 404, 3)} stroke={C4} strokeWidth={1.5} {...ns} />
    <R x={240} y={250} w={42} h={160} r={2} fill={C3} sw={2} />
    <path d={[268, 296, 318, 340, 362, 384].map((y) => `M254 ${y}H262`).join('')} stroke={C4} strokeWidth={2} {...ns} />
    <R x={208} y={245} w={32} h={170} r={3} fill={C1} sw={2} />
    <path d={knurl(209, 239, 250, 410, 3.2)} stroke={C4} strokeWidth={1.5} {...ns} />
    <rect x={200} y={246} width={7} height={168} fill={RED} stroke={INK} strokeWidth={1.5} {...ns} />
    <R x={160} y={248} w={40} h={164} r={2} fill={C2} sw={2} />
    <P d={HOOD} fill={C1} />
    <R x={108} y={240} w={52} h={186} r={4} fill={C2} sw={2} />
    <R x={168} y={298} w={18} h={44} r={4} fill={C1} sw={2} />
    {/* 앞쪽 손잡이 끝: 마이크 홀더, LCD 마디, XLR 단자 덩이 */}
    <P d={FRONT} fill={C1} />
    <R x={119} y={128} w={60} h={62} r={8} fill={C2} sw={2.5} />
    <path d="M132 128 V190 M166 128 V190" stroke={C3} strokeWidth={2} {...ns} />
    <R x={187} y={190} w={74} h={42} r={4} fill={C2} sw={2} />
    {[208, 240].map((x) => (
      <g key={x}>
        <circle cx={x} cy={211} r={12} fill={C3} stroke={INK} strokeWidth={2} {...ns} />
        <circle cx={x} cy={211} r={5} fill={C4} {...ns} />
      </g>
    ))}
    <R x={244} y={118} w={26} h={14} r={4} fill={C2} sw={1.5} />
    <R x={244} y={140} w={26} h={14} r={4} fill={C2} sw={1.5} />
    {/* LCD(앞쪽 마디에서 옆으로 열어 화면이 보이게) */}
    <rect x={62} y={84} width={174} height={102} rx={8} fill={HALO} stroke={HALO} strokeWidth={12} {...ns} />
    <R x={62} y={84} w={174} h={102} r={8} fill={C1} sw={3} />
    <R x={228} y={100} w={14} h={70} r={4} fill={C2} sw={2} />
    <rect x={70} y={92} width={158} height={86} rx={2} fill={C3} stroke={INK} strokeWidth={2} {...ns} />
  </g>
);

// 큰 화면: 화면 칸 VW×VH를 0.92배, 먹색 테 22px
const SS = 0.92;
const BZ = 22;
const SW = VW * SS + BZ * 2;
const SH = VH * SS + BZ * 2;
const SX = (960 - SW) / 2;
// LCD 안 화면 칸(아트 좌표)
const [lx0, ly0] = toArt(70, 92);
const [lx1, ly1] = toArt(228, 178);
const LS = (lx1 - lx0) / VW;

export const Cover: React.FC = () => (
  <CoverFrame series="camera" keyword="카메라 구도" question="미디어팀 가이드" className="e17-cv">
    {/* LCD에서 큰 화면으로 넓어지는 노란 점선 */}
    <svg className="abs" width={960} height={1020} viewBox="0 0 960 1020">
      <path d={`M${lx0} ${ly0} L${SX + BZ} ${SH - BZ} M${lx1} ${ly0} L${SX + SW - BZ} ${SH - BZ}`} stroke={YEL} strokeWidth={5} strokeDasharray="10 12" strokeLinecap="round" />
    </svg>
    <div className="abs screen" style={{left: SX, top: 0, width: SW, height: SH}}>
      <div className="abs" style={{left: BZ, top: BZ}}>
        <View scale={SS} />
      </div>
    </div>
    <svg className="abs" width={960} height={1020} viewBox="0 0 960 1020">
      <Camcorder />
    </svg>
    <div className="abs" style={{left: lx0, top: ly0, width: lx1 - lx0, height: ly1 - ly0, overflow: 'hidden'}}>
      <View scale={LS} />
    </div>
  </CoverFrame>
);
