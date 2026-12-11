# 진행표 체크: python3 tools/figs/tick.py G02 Fig2-G02-Vibration.dc.html 5440 0 1310 <버전>
import sys, datetime, os
g, f, x, y, h, ver = sys.argv[1:7]
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../docs/research/figure-checklist.md")
s = open(p).read()
a = s.index(f"### {g} "); b = min([i for i in (s.find("\n### ", a + 5), s.find("\n## ", a + 5)) if i >= 0] or [len(s)])
sec = s[a:b].replace("- [ ]", "- [x]")
head, rest = sec.split("\n", 1)
if "✅" not in head: head += " ✅"
s = s[:a] + head + "\n" + rest + s[b:]
s = s.rstrip("\n") + f"\n| {g} | {f} | {x}, {y}, {h} | {ver} | {datetime.date.today()} |\n"
open(p, "w").write(s); print("ticked", g)
