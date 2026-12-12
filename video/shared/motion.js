// 릴스 공용 모션. 모든 함수는 GSAP 타임라인에 트윈을 더하기만 한다.
// 화면은 시각 t로만 정해진다(Date.now·requestAnimationFrame·타이머 금지). video/CLAUDE.md 「애니메이션 규칙」
(function (g) {
  // 사인파 경로. 화면 표시용이라 실제 주파수 비율이 아니라 "빽빽함"만 보여 준다
  function wavePath(cycles, phase, amp, w = 880, h = 300, upto = 1) {
    const n = Math.max(200, Math.round(cycles * 24));
    let d = '';
    for (let i = 0; i <= n * upto; i++) {
      const x = (i / n) * w;
      const y = h / 2 - amp * Math.sin((2 * Math.PI * cycles * i) / n + phase);
      d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    return d;
  }

  // 배경: keys = [{ t, color, cycles }]. 장면마다 덩어리·파형 줄 색과 파형 빽빽함이 바뀐다
  function background(tl, total, keys) {
    const paths = [...document.querySelectorAll('#bg .bg-waves path')];
    const blobs = [...document.querySelectorAll('#bg .blob')];
    const rows = [190, 1320, 1480, 1650];
    const st = { ph: 0, cyc: keys[0].cycles };
    const draw = () => paths.forEach((p, i) => {
      const d = wavePath(st.cyc * (1 + i * 0.18), st.ph * (1 + i * 0.35) + i * 1.3, 34 + i * 8, 1080, 0);
      p.setAttribute('d', d);
      p.setAttribute('transform', `translate(0 ${rows[i]})`);
    });
    tl.to(st, { ph: -total * 1.6, duration: total, ease: 'none', onUpdate: draw }, 0);
    gsap.set(blobs, { backgroundColor: keys[0].color });
    gsap.set(paths, { stroke: keys[0].color });
    for (let i = 1; i < keys.length; i++) {
      const a = keys[i - 1], b = keys[i];
      tl.fromTo(st, { cyc: a.cycles }, { cyc: b.cycles, duration: 0.8, ease: 'power2.inOut', onUpdate: draw, immediateRender: false }, b.t);
      tl.fromTo(blobs, { backgroundColor: a.color }, { backgroundColor: b.color, duration: 0.8, immediateRender: false }, b.t);
      tl.fromTo(paths, { stroke: a.color }, { stroke: b.color, duration: 0.8, immediateRender: false }, b.t);
    }
    // 덩어리는 영상 내내 천천히 떠다닌다
    const drift = [[160, 120], [-180, -140], [140, -100]];
    blobs.forEach((b, i) => tl.to(b, { x: drift[i][0], y: drift[i][1], duration: total, ease: 'sine.inOut' }, 0));
    draw();
  }

  // 전환: 띠가 T에 화면을 다 덮고, T부터 오른쪽으로 빠지며 새 장면을 드러낸다
  function wipe(tl, el, T, color) {
    tl.set(el, { backgroundColor: color, skewX: -12 }, T - 0.36);
    tl.fromTo(el, { x: 0 }, { x: 1640, duration: 0.35, ease: 'power2.in', immediateRender: false }, T - 0.35);
    tl.fromTo(el, { x: 1640 }, { x: 3300, duration: 0.42, ease: 'power2.out', immediateRender: false }, T);
  }

  // 동심원이 퍼진다(시험음 강조)
  function rings(tl, sel, t) {
    tl.fromTo(sel, { scale: 0.3, opacity: 0.6 }, { scale: 2.6, opacity: 0, duration: 1.1, stagger: 0.28, ease: 'power1.out', immediateRender: false }, t);
  }

  // 숫자가 0부터 올라간다
  function countUp(tl, el, to, t, dur, fmt) {
    const o = { v: 0 };
    tl.fromTo(o, { v: 0 }, { v: to, duration: dur, ease: 'power2.out', immediateRender: false, onUpdate: () => { el.textContent = fmt(Math.round(o.v)); } }, t);
  }

  g.UP = { wavePath, background, wipe, rings, countUp };
})(window);
