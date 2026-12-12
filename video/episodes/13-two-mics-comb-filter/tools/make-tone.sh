#!/bin/bash
# 13편 시험음(2026-12-13 고침: 140 Hz 톱니파가 윙윙거린다는 사용자 말에 말소리로 바꿨다).
#  소스: assets/tone/speech.mp3 — 일레븐랩스로 만든 말 한 토막 「오늘도 함께 예배할 수 있어 감사합니다.」
#        (OldTree, sXFHwGZYO8pv3VTENu8L, eleven_v4. 나레이션 Taehyung과 다른 목소리). 진짜 녹음이 아니라 합성한 목소리다.
#  처리는 두 마이크를 섞는 식 그대로다(48 kHz):
#   하나        = 원본
#   둘 같이     = 0.5·(x(t) + x(t − 1 ms))            (늦은 쪽 48샘플)
#   메인·서브   = 0.5·(x(t) + 0.5·x(t − 1 ms))        (늦은 쪽 −6 dB)
#   고개 돌릴 때 = 0.5·(x(t) + x(t − τ(t))), τ(t) = 0.3 + 1.2·(1 − cos(2π·t/2))/2 ms (분수 지연은 선형 보간)
#  0.5배는 낮은 소리 크기를 하나일 때와 맞추는 것이고, 화면 곡선 combResponseDb(f, τ, false, g) − 6.02와 같다.
#  one-two-one.wav (s1, 3.8초): 「감사합니다」 하나 1.1 → 쉼 0.25 → 둘 같이 1.1 → 쉼 0.25 → 다시 하나 1.1
#  sweep.wav       (s6, 2.0초): 「함께 예배할 수 있어 감사합니다」(2.09초를 atempo 1.045로 2.0초에 맞춤), 고개 돌릴 때
#  two-mainsub.wav (s7, 2.45초): 「감사합니다」 둘 같이 1.1 → 쉼 0.25 → 메인·서브 1.1
#  크기: 세 파일에 같은 배율을 곱해 one-two-one의 가장 큰 값을 0.5로 둔다(셋 사이 크기 관계는 식 그대로).
# 돌리기: bash make-tone.sh <출력 폴더>   (기본: 편 폴더 assets/tone/). numpy가 있는 Homebrew 파이썬을 쓴다
set -euo pipefail
DIR="$(cd "$(dirname "$0")/.." && pwd)"
OUT="${1:-$DIR/assets/tone}"
SRC="$DIR/assets/tone/speech.mp3"
PY=/opt/homebrew/opt/python@3.14/bin/python3.14
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
mkdir -p "$OUT"
FF="timeout 60 ffmpeg -hide_banner -loglevel error -y"
# 「감사합니다」 1.995~2.950초, 「함께 … 감사합니다」 0.860~2.950초(2.0초로 맞춤). 경계는 20 ms RMS가 −40 dB 아래로 떨어진 자리
$FF -i "$SRC" -af "atrim=1.995:2.95,asetpts=PTS-STARTPTS,aresample=48000" -ac 1 -f f32le "$TMP/word.f32" </dev/null
$FF -i "$SRC" -af "atrim=0.86:2.95,asetpts=PTS-STARTPTS,aresample=48000,atempo=1.045" -ac 1 -f f32le "$TMP/phrase.f32" </dev/null
"$PY" -I - "$TMP" "$OUT" <<'EOF'
import sys, wave
import numpy as np
tmp, out = sys.argv[1], sys.argv[2]
R = 48000
def load(n): return np.fromfile(f'{tmp}/{n}.f32', dtype=np.float32).astype(np.float64)
def fade(x, d=0.01):
    k = int(d * R); w = np.linspace(0, 1, k); x = x.copy(); x[:k] *= w; x[-k:] *= w[::-1]; return x
def fit(x, sec):  # 뒤를 무음으로 채우거나 잘라 길이를 맞춘다
    n = int(round(sec * R)); return np.pad(x, (0, max(0, n - len(x))))[:n]
def delay(x, smp): return np.concatenate([np.zeros(smp), x[:len(x) - smp]])
sil = np.zeros(int(0.25 * R))
word = fit(fade(load('word')), 1.1)
two = 0.5 * (word + delay(word, 48))
mainsub = 0.5 * (word + 0.5 * delay(word, 48))
A = np.concatenate([word, sil, two, sil, word])
C = np.concatenate([two, sil, mainsub])
ph = fit(fade(load('phrase')), 2.0)
t = np.arange(len(ph)) / R
tau = (0.3 + 1.2 * (1 - np.cos(2 * np.pi * t / 2)) / 2) / 1000 * R  # 샘플
B = 0.5 * (ph + np.interp(np.arange(len(ph)) - tau, np.arange(len(ph)), ph, left=0.0))
g = 0.5 / np.max(np.abs(A))
assert abs(len(A) / R - 3.8) < 1e-6 and abs(len(B) / R - 2.0) < 1e-6 and abs(len(C) / R - 2.45) < 1e-6
for name, x in (('one-two-one', A), ('sweep', B), ('two-mainsub', C)):
    with wave.open(f'{out}/{name}.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(R)
        w.writeframes(np.clip(x * g * 32767, -32768, 32767).astype('<i2').tobytes())
print('gain', round(g, 3))
EOF
