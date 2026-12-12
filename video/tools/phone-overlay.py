# 영상 프레임 위에 휴대폰 릴스 UI 자리(사용자 스크린샷 920x2000에서 잰 값)를 겹쳐 그린다.
# 가정: 9:16 영상이 폭에 맞춰 화면 위 82px부터 놓인다(0.8519배). 실제 기기마다 조금 다르다.
# 사용: python3 video/tools/phone-overlay.py <영상> <초,초,...> <나올 png>
import subprocess, sys, io
from PIL import Image, ImageDraw

src, times, out = sys.argv[1], sys.argv[2].split(','), sys.argv[3]
K, TOP = 0.8519, 82
def v(py): return (py - TOP) / K
UI = [  # (이름, x0, y0, x1, y1) 휴대폰 좌표
    ('header', 0, 150, 920, 250),
    ('buttons', 800, 720, 905, 1600),
    ('name+caption', 0, 1330, 780, 1620),
]
frames = []
for t in times:
    png = subprocess.run(['ffmpeg', '-v', 'error', '-ss', t, '-i', src, '-frames:v', '1', '-vf', 'scale=1080:1920', '-f', 'image2pipe', '-vcodec', 'png', '-'], capture_output=True).stdout
    im = Image.open(io.BytesIO(png)).convert('RGBA')
    ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    for _, x0, y0, x1, y1 in UI:
        d.rectangle((x0 / K, v(y0), x1 / K, v(y1)), fill=(240, 68, 60, 70), outline=(240, 68, 60, 200), width=4)
    d.line((0, 960, 1080, 960), fill=(20, 196, 118, 220), width=3)  # 세로 가운데
    frames.append(Image.alpha_composite(im, ov).convert('RGB').resize((360, 640)))
sheet = Image.new('RGB', (360 * len(frames), 640), 'white')
for i, f in enumerate(frames): sheet.paste(f, (i * 360, 0))
sheet.save(out); print(out, sheet.size)
