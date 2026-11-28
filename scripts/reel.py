#!/usr/bin/env python3
"""today.json -> 9:16 릴스 영상(posts/<id>/reel.mp4).

컷마다 배경·캐릭터·말풍선을 따로 그린 뒤 ffmpeg로 움직임을 입힌다.
- 캐릭터: 제자리에서 살랑살랑(밤새미는 느리게, 김출근은 통통)
- 말풍선: 밤새미 먼저, 김출근은 읽을 시간을 두고 뒤에 뿅
- 지수 카드: 천천히 확대
사용: python3 scripts/reel.py today.json [--out 경로]
"""
import json, os, subprocess, sys, shutil, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from render import chrome, check, slide_count  # noqa: E402

FPS = 30
CW, CH, CX, CY = 960, 1200, 60, 240          # 릴스 화면 안 만화 위치
T_SINGLE, T_BOTH, T_CARD, XF = 3.8, 5.0, 5.0, 0.35
OWL_AT, KIM_AT = 0.35, 2.1                   # 말풍선 등장 시각

FRAME_HTML = """<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="fonts/jua.css">
<style>html,body{margin:0;width:1080px;height:1920px;overflow:hidden;font-family:Jua,sans-serif;background:__BG__}
.top{position:absolute;top:0;left:0;right:0;height:240px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px}
.chip{background:#2D2424;color:#fff;font-size:34px;padding:10px 28px;border-radius:40px}
.t{font-size:66px;color:#2D2424;white-space:nowrap}.t b{color:__P__;font-weight:400}
.bot{position:absolute;top:1478px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:22px}
.bar{display:flex;gap:10px}.bar i{width:__BW__px;height:12px;border-radius:6px;background:#2D242422}.bar i.on{background:__P__}
.msg{font-size:40px;color:#2D2424}</style></head><body>
<div class="top"><div class="chip">__CHIP__</div><div class="t">__HOOK__</div></div>
<div class="bot"><div class="bar" id="bar"></div><div class="msg" id="msg"></div></div>
<script>{const t=document.querySelector('.t');let f=66;while(t.scrollWidth>1000&&f>36){f-=2;t.style.fontSize=f+'px';}}
const i=+new URLSearchParams(location.search).get('i'),n=__N__;
document.getElementById('bar').innerHTML=Array.from({length:n},(_,k)=>`<i class="${k<=i?'on':''}"></i>`).join('');
document.getElementById('msg').textContent=i<n-1?'끝까지 보면 __END__ 📊':'저장해 두고 다시 보기 🦉';</script></body></html>"""

THEME = {"bull": ("#FFE3E3", "#E53935"), "bear": ("#E1EEFF", "#1E88E5"), "flat": ("#FFF3D6", "#F59E0B")}


def shot(url, png, h):
    subprocess.run([chrome(), "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
                    "--allow-file-access-from-files", f"--window-size=1080,{h}", "--virtual-time-budget=6000",
                    "--default-background-color=00000000", f"--screenshot={png}", url],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)


def hook_html(d):
    h = d.get("reel_hook")
    if h:
        return h
    seg = d["ticker"].split("|")[0].strip()          # 예: "코스피 +4.34%"
    name, _, pct = seg.rpartition(" ")
    return f"{name} <b>{pct}</b>, 무슨 일?"


def main(path, out=None):
    d = json.load(open(path, encoding="utf-8")); check(d)
    rdir = os.path.join(ROOT, "render")
    with open(os.path.join(rdir, "data.js"), "w", encoding="utf-8") as f:
        f.write("window.TODAY=" + json.dumps(d, ensure_ascii=False).replace("<", "\\u003c") + ";")
    n = slide_count(d)
    cuts = d["cuts"]
    tmp = tempfile.mkdtemp(prefix="reel-", dir=rdir)
    bg, P = THEME[d["theme"]]
    kr = d.get("market") == "kr"
    html = (FRAME_HTML.replace("__BG__", bg).replace("__P__", P).replace("__N__", str(n))
            .replace("__BW__", str(min(110, (760 - 10 * (n - 1)) // n)))
            .replace("__CHIP__", f"밤새미의 1분 {'국장' if kr else '미장'} · {d['date']}")
            .replace("__HOOK__", hook_html(d))
            .replace("__END__", "오늘의 국장 지수" if kr else "오늘의 지수 정리"))
    shutil.copytree(os.path.join(rdir, "fonts"), os.path.join(tmp, "fonts"))
    open(os.path.join(tmp, "frame.html"), "w", encoding="utf-8").write(html)

    inputs, fc, durs = [], [], []
    k = 0

    def add(png, dur):
        nonlocal k
        inputs.extend(["-framerate", str(FPS), "-loop", "1", "-t", f"{dur:.2f}", "-i", png]); k += 1
        return k - 1

    for i in range(n):
        frame = os.path.join(tmp, f"f{i}.png"); shot(f"file://{tmp}/frame.html?i={i}", frame, 1920)
        if i < len(cuts):
            c = cuts[i]
            whos = ["owl", "kim"] if c["cast"] == "both" else [c["cast"]]
            dur = T_BOTH if len(whos) == 2 else T_SINGLE
            layers = {}
            for lay in ["base"] + [f"c-{w}" for w in whos] + [f"b-{w}" for w in whos if c[w]["line"].strip()]:
                png = os.path.join(tmp, f"{i}-{lay}.png")
                shot(f"file://{rdir}/render.html?i={i}&layer={lay}", png, 1350)
                layers[lay] = add(png, dur)
            fi = add(frame, dur)
            cur = f"[{layers['base']}]format=rgba[a{i}_0]"; fc.append(cur); last = f"a{i}_0"; m = 0
            for w in whos:  # 캐릭터 살랑살랑
                amp, per, ph = (7, 1.7, 0.0) if w == "owl" else (11, 0.95, 0.6)
                m += 1
                fc.append(f"[{last}][{layers['c-'+w]}]overlay=x=0:y='{amp}*sin(2*PI*(t/{per}+{ph}))':eval=frame[a{i}_{m}]")
                last = f"a{i}_{m}"
            for j, w in enumerate(whos):  # 말풍선 뿅
                if f"b-{w}" not in layers:
                    continue
                at = OWL_AT if (j == 0) else KIM_AT
                m += 1
                fc.append(f"[{layers['b-'+w]}]format=rgba,fade=in:st={at}:d=0.22:alpha=1[bb{i}_{j}]")
                fc.append(f"[{last}][bb{i}_{j}]overlay=x=0:y='if(lt(t,{at}),26,max(0,26-26*(t-{at})/0.22))':eval=frame[a{i}_{m}]")
                last = f"a{i}_{m}"
            fc.append(f"[{last}]scale={CW}:{CH}[cut{i}];[{fi}][cut{i}]overlay={CX}:{CY},format=yuv420p,settb=1/{FPS},setpts=N/{FPS}/TB[s{i}]")
        else:  # 정보 카드: 천천히 확대
            dur = T_CARD
            png = os.path.join(tmp, f"{i}-card.png"); shot(f"file://{rdir}/render.html?i={i}", png, 1350)
            ci, fi = add(png, dur), add(frame, dur)
            N = int(dur * FPS)
            fc.append(f"[{ci}]scale=1920:2400,zoompan=z='1+0.03*on/{N}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s={CW}x{CH}:fps={FPS}[cut{i}];"
                      f"[{fi}][cut{i}]overlay={CX}:{CY},format=yuv420p,settb=1/{FPS},setpts=N/{FPS}/TB[s{i}]")
        durs.append(dur)

    prev, off = "s0", 0.0
    for i in range(1, n):
        off += durs[i - 1] - XF
        fc.append(f"[{prev}][s{i}]xfade=transition=slideleft:duration={XF}:offset={off:.2f}[x{i}]"); prev = f"x{i}"
    out = out or os.path.join(ROOT, "posts", d["id"], "reel.mp4")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    part = out[:-4] + ".part.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(fc), "-map", f"[{prev}]",
                    "-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-r", str(FPS),
                    "-movflags", "+faststart", part], check=True)
    os.replace(part, out)
    shutil.rmtree(tmp, ignore_errors=True)
    print(json.dumps({"reel": out, "seconds": round(sum(durs) - XF * (n - 1), 1)}, ensure_ascii=False))


if __name__ == "__main__":
    a = sys.argv[1:]
    o = a[a.index("--out") + 1] if "--out" in a else None
    main(a[0] if a else "today.json", o)
