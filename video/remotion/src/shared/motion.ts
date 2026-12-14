// 공용 모션. 함수는 GSAP 타임라인에 트윈을 더하기만 한다.
// @remotion/gsap은 콜백(onUpdate 등)·객체 트윈·timeline.call()·타임라인 밖 트윈을 막는다.
// 매 프레임 새로 그리는 것(파형·곡선·숫자)은 컴포넌트에서 시각 t의 식으로 계산한다(스킬 video-remotion 「애니메이션 규칙」)
import gsap from 'gsap';

/** 사인파 경로. 화면 표시용이라 실제 주파수 비율이 아니라 "빽빽함"만 보여 준다 */
export function wavePath(cycles: number, phase: number, amp: number, w = 880, h = 300) {
  const n = Math.max(200, Math.round(cycles * 24));
  let d = '';
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * w;
    const y = h / 2 - amp * Math.sin((2 * Math.PI * cycles * i) / n + phase);
    d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
  }
  return d;
}

/** onUpdate 트윈 대신 쓴다: 시각 t에서 from → to로 가는 값(start초에 시작해 dur초 동안, GSAP ease 이름) */
export function tween(t: number, start: number, dur: number, from: number, to: number, ease = 'none') {
  const p = Math.min(1, Math.max(0, (t - start) / dur));
  return from + (to - from) * gsap.parseEase(ease)(p);
}

/** 전환: 띠가 T에 화면을 다 덮고, T부터 오른쪽으로 빠지며 새 장면을 드러낸다 */
export function wipe(tl: gsap.core.Timeline, el: gsap.TweenTarget, T: number, color: string) {
  tl.set(el, {backgroundColor: color, skewX: -12}, T - 0.36);
  tl.fromTo(el, {x: 0}, {x: 1640, duration: 0.35, ease: 'power2.in', immediateRender: false}, T - 0.35);
  tl.fromTo(el, {x: 1640}, {x: 3300, duration: 0.42, ease: 'power2.out', immediateRender: false}, T);
}

/** 동심원이 퍼진다(시험음 강조) */
export function rings(tl: gsap.core.Timeline, sel: gsap.TweenTarget, t: number) {
  tl.fromTo(sel, {scale: 0.3, opacity: 0.6}, {scale: 2.6, opacity: 0, duration: 1.1, stagger: 0.28, ease: 'power1.out', immediateRender: false}, t);
}
