// 「듣고 고르기」 소리: 곡의 한 소스를 정해 둔 처리 하나로 바꿔 몇 초 들려준다. 판정은 퀴즈가 한다.
import { getAudioContext, loadSample } from '../../audio/context';
import { DEFAULT_SONG, stemsFor } from '../../audio/library';
import type { StemRole } from '../../audio/library/types';
import { reverbImpulse } from '../../audio/dsp/reverb';
import type { SoundFx } from '../../quiz/types';

let playing: { src: AudioBufferSourceNode; out: GainNode } | null = null;
const startAt = new WeakMap<AudioBuffer, number>();

/** 소리가 처음 또렷해지는 곳(0.5초 칸 RMS가 −30 dBFS를 넘는 곳) */
function firstLoud(buf: AudioBuffer): number {
  const cached = startAt.get(buf);
  if (cached !== undefined) return cached;
  const d = buf.getChannelData(0);
  const step = Math.floor(buf.sampleRate / 2);
  let at = 0;
  for (let i = 0; i + step < d.length; i += step) {
    let s = 0;
    for (let j = i; j < i + step; j += 4) s += d[j] * d[j];
    if (Math.sqrt(s / (step / 4)) > 0.03) { at = i / buf.sampleRate; break; }
  }
  startAt.set(buf, at);
  return at;
}

function chain(ctx: AudioContext, fx: SoundFx): { input: AudioNode; output: AudioNode } {
  const out = ctx.createGain();
  const filter = (type: BiquadFilterType, f: number, gain = 0, q = 0.7) => {
    const b = ctx.createBiquadFilter();
    Object.assign(b, { type });
    b.frequency.value = f;
    b.gain.value = gain;
    b.Q.value = q;
    b.connect(out);
    return { input: b, output: out };
  };
  switch (fx) {
    case 'hpf': return filter('highpass', 150);
    case 'boom': return filter('lowshelf', 250, 12);
    case 'muffle': return filter('lowpass', 1200);
    case 'harsh': return filter('peaking', 3000, 12, 1);
    case 'quiet': { out.gain.value = 0.2; return { input: out, output: out }; }
    case 'clip': {
      const pre = ctx.createGain();
      pre.gain.value = 10;
      const shaper = ctx.createWaveShaper();
      const curve = new Float32Array(1024);
      for (let i = 0; i < curve.length; i++) curve[i] = Math.max(-0.3, Math.min(0.3, (i / 511.5 - 1) * 1.2));
      shaper.curve = curve;
      out.gain.value = 0.9;
      pre.connect(shaper).connect(out);
      return { input: pre, output: out };
    }
    case 'reverb': {
      const input = ctx.createGain();
      const conv = ctx.createConvolver();
      const [l, r] = reverbImpulse(ctx.sampleRate, { decayS: 2.6, hiCutHz: 6000 });
      const ir = ctx.createBuffer(2, l.length, ctx.sampleRate);
      ir.copyToChannel(l, 0);
      ir.copyToChannel(r, 1);
      conv.buffer = ir;
      const wet = ctx.createGain();
      wet.gain.value = 0.9;
      input.connect(out);
      input.connect(conv).connect(wet).connect(out);
      return { input, output: out };
    }
    default: return { input: out, output: out };
  }
}

export function stopSound() {
  if (!playing) return;
  const { src, out } = playing;
  const t = out.context.currentTime;
  out.gain.setTargetAtTime(0, t, 0.03);
  src.stop(t + 0.15);
  playing = null;
}

/** 소리를 seconds초 들려준다. 끝나면 onEnd */
export async function playSound(role: StemRole, fx: SoundFx, onEnd?: () => void, seconds = 6) {
  stopSound();
  const ctx = getAudioContext();
  const stem = stemsFor(DEFAULT_SONG, [role])[0];
  if (!stem) throw new Error(`소스 없음: ${role}`);
  const buf = await loadSample(ctx, stem.file);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const { input, output } = chain(ctx, fx);
  const out = ctx.createGain();
  out.gain.value = 0;
  src.connect(input);
  output.connect(out).connect(ctx.destination);
  const t = ctx.currentTime;
  out.gain.setTargetAtTime(0.8, t, 0.03);
  out.gain.setTargetAtTime(0, t + seconds - 0.3, 0.08);
  src.start(t, firstLoud(buf), seconds);
  src.onended = () => {
    if (playing?.src === src) playing = null;
    onEnd?.();
  };
  playing = { src, out };
}
