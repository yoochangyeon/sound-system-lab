# G01~G07 질감 입히기: 평면 색을 재질 그라디언트로, 그림마다 카드 바탕을 깐다.
import re, figlib
MAT = {"#4e5968":"g2-metald","#2b2f33":"g2-plastic","#2b2b2b":"g2-plastic","#1a1c1e":"g2-plastic","#33373c":"g2-plastic",
       "#8b95a1":"g2-metal","#adb5bd":"g2-metal","#c0c6cc":"g2-metal","#c9ced4":"g2-metal",
       "#c9a227":"g2-gold","#d4a017":"g2-gold","#fbe9df":"g2-skin","#f3c9c0":"g2-skin","#efc7b4":"g2-skin",
       "#f2f8ff":"g2-glass","#c8915a":"g2-wood","#3b2a1a":"g2-wood","#7a4a3a":"g2-wood"}
_svg = figlib.svg
def svg(w, h, label, parts):
    s = _svg(w, h, label, [figlib.gpanel(2, 2, w-4, h-4, 14)] + list(parts))
    return re.sub(r'fill="(#[0-9a-fA-F]{6})"', lambda m: f'fill="url(#{MAT[m.group(1).lower()]})" filter="url(#g2-sh2)"' if m.group(1).lower() in MAT else m.group(0), s)
