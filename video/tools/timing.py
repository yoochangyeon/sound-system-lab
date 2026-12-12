#!/usr/bin/env python3
"""나레이션·시험음 길이를 재서 index.html의 시간표(data-start, data-duration)를 고친다.

사용: python3 video/tools/timing.py video/episodes/<편>

<편>/timing.json 예:
  {"lead": 0.25, "tail": 0.35, "toneGap": 0.2,
   "scenes": [{"id": "s1", "voice": "a-s1"}, {"id": "s3", "voice": "a-s3", "tone": "a-100hz", "tail": 0.8},
              {"id": "s9", "length": 1.5}],   # voice가 없으면 length초 고정(끝 화면)
   "sfx": [{"id": "x-pop1", "scene": "s2", "at": 0.6}]}   # 효과음: 장면 시작 + at초

장면 길이 = lead + 나레이션 + (tone이 있으면 toneGap + 시험음) + tail.
고치는 것: <section id="sN">, 자막 <div id="cN">(N은 장면 번호), 각 <audio id>, 루트 data-duration.
장면 안 애니메이션은 index.html이 장면·소리의 data-start를 읽어 맞춘다.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

ep = Path(sys.argv[1])
cfg = json.loads((ep / "timing.json").read_text())
html_path = ep / "index.html"
html = html_path.read_text()


def audio_src(aid):
    m = re.search(rf'<audio id="{aid}" src="([^"]+)"', html)
    if not m:
        sys.exit(f"index.html에 <audio id=\"{aid}\">가 없다")
    return m.group(1)


def duration(src):
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(ep / src)],
        capture_output=True, text=True, check=True,
    ).stdout.strip()
    return round(float(out), 2)


def set_attrs(tag_id, start, dur):
    global html
    pat = re.compile(rf'(id="{tag_id}"[^>]*?data-start=")[\d.]+("[^>]*?data-duration=")[\d.]+(")')
    html, n = pat.subn(rf"\g<1>{start:.2f}\g<2>{dur:.2f}\g<3>", html, count=1)
    if n != 1:
        sys.exit(f"id=\"{tag_id}\"에 data-start·data-duration이 없다")


t = 0.0
rows = []
for sc in cfg["scenes"]:
    if "voice" not in sc:  # 나레이션 없는 장면(끝 화면): {"id": "s9", "length": 1.5}
        set_attrs(sc["id"], t, sc["length"])
        cid = "c" + sc["id"].lstrip("s")
        if f'id="{cid}"' in html:
            set_attrs(cid, t, sc["length"])
        rows.append((sc["id"], t, sc["length"], 0.0, None))
        t = round(t + sc["length"], 2)
        continue
    lead = sc.get("lead", cfg["lead"])
    tail = sc.get("tail", cfg["tail"])
    v = duration(audio_src(sc["voice"]))
    length = lead + v + tail
    set_attrs(sc["voice"], t + lead, v)
    tone_at = None
    if sc.get("tone"):
        td = duration(audio_src(sc["tone"]))
        tone_at = t + lead + v + cfg["toneGap"]
        set_attrs(sc["tone"], tone_at, td)
        length += cfg["toneGap"] + td
    length = round(length, 2)
    set_attrs(sc["id"], t, length)
    cid = "c" + sc["id"].lstrip("s")
    if f'id="{cid}"' in html:
        set_attrs(cid, t, length)
    rows.append((sc["id"], t, length, v, tone_at))
    t = round(t + length, 2)

# 효과음: {"sfx": [{"id": "x-pop1", "scene": "s2", "at": 0.6}]} → 장면 시작 + at초
starts = {r[0]: r[1] for r in rows}
for fx in cfg.get("sfx", []):
    set_attrs(fx["id"], starts[fx["scene"]] + fx["at"], duration(audio_src(fx["id"])))

html, n = re.subn(r'(data-composition-id="main" data-start="0" data-duration=")[\d.]+(")', rf"\g<1>{t:.2f}\g<2>", html, count=1)
if n != 1:
    sys.exit("루트 data-duration을 못 찾았다")
html_path.write_text(html)

for sid, start, length, v, tone_at in rows:
    extra = f", 시험음 {tone_at:.2f}초" if tone_at is not None else ""
    print(f"{sid}: {start:6.2f} ~ {start + length:6.2f}초 (나레이션 {v:.2f}초{extra})")
print(f"전체 {t:.2f}초")
