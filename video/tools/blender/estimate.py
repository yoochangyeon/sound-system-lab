"""잰 값으로 65초(1,950프레임) 한 편의 Cycles 렌더 시간을 어림한다.

  python3 video/tools/blender/estimate.py <이동 렌더 초> <프레임 수> [정지 256표본 초]
기본값은 2026-12-13 M4(GPU 10코어)에서 잰 값이다.
"""
import sys

move_s = float(sys.argv[1]) if len(sys.argv) > 1 else 322.04
frames = int(sys.argv[2]) if len(sys.argv) > 2 else 45
still_s = float(sys.argv[3]) if len(sys.argv) > 3 else 13.58  # (나) 접사 256표본, 정지 화면 중 느린 쪽
EP = 65 * 30
PIX_1440 = (1440 * 2560) / (1080 * 1920)  # Remotion 렌더 크기(1440×2560)로 그리면 화소 1.78배

per = move_s / frames
assert per > 0 and frames > 0
rows = [
    ("1080×1920, 64표본(잰 값)", per),
    ("1440×2560, 64표본(화소 비례 어림)", per * PIX_1440),
    ("1080×1920, 256표본(정지 화면 값)", still_s),
]
print(f"이동 장당 {per:.2f}초 ({frames}프레임 {move_s:.0f}초)")
for name, s in rows:
    tot = s * EP
    print(f"{name}: 장당 {s:.2f}초 → 65초 한 편 {tot / 60:.0f}분 ({tot / 3600:.1f}시간)")
