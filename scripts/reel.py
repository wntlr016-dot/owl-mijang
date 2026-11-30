#!/usr/bin/env python3
"""today.json -> 9:16 릴스 영상(posts/<id>/reel.mp4).

컷마다 배경·집중선·정보 박스·휴대폰·캐릭터·말풍선·효과 글자를 따로 그린 뒤 ffmpeg로 연출을 입힌다.
- 캐릭터: 제자리에서 살랑살랑(밤새미는 느리게, 김출근은 통통). 침묵 컷은 정지.
- 말풍선: 밤새미 먼저, 김출근은 뒤에. 외침은 덜덜, 생각은 둥실, 속삭임은 천천히.
- 정보 박스는 옆에서 들어오고, 휴대폰은 아래에서 올라오고, 효과 글자는 툭 떨어짐.
- 클로즈업은 펀치 줌인 + 스매시 컷, 집중선·감정 배경은 숨쉬듯 움직임, 침묵 컷 앞은 페이드.
- 지수 카드: 천천히 확대
- 첫 1.2초는 핵심 컷(story.key)을 미리 보여 주는 티저(스크롤 멈추기), 화면은 9:16에 컷을 가로 꽉 차게
- 릴스는 짧게: 지수 카드는 빼고(캐러셀에만) 정리 카드로 끝냄, 배경음악(합성) 깔기
사용: python3 scripts/reel.py today.json [--out 경로]
"""
import json, os, subprocess, sys, shutil, tempfile

NO_SFX = False
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from render import chrome, check, slide_count  # noqa: E402

FPS = 30
CW, CH, CX, CY = 1080, 1350, 0, 330          # 릴스 화면 안 만화 위치(가로 꽉 차게)
T_SINGLE, T_BOTH, T_CARD, XF = 3.8, 5.0, 3.0, 0.3
READ = 16.0                                    # 초당 읽는 글자 수(한글)
OWL_AT, KIM_AT = 0.35, 2.1                   # 말풍선 등장 시각

FRAME_HTML = """<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="fonts/jua.css">
<style>html,body{margin:0;width:1080px;height:1920px;overflow:hidden;font-family:Jua,sans-serif;background:__BG__}
.bar{position:absolute;top:44px;left:0;right:0;display:flex;justify-content:center;gap:10px}.bar i{width:__BW__px;height:10px;border-radius:5px;background:#2D242422}.bar i.on{background:__P__}
.top{position:absolute;top:70px;left:0;right:0;height:260px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px}
.chip{color:#2D2424aa;font-size:34px}
.t{font-size:84px;color:#2D2424;white-space:nowrap}.t b{color:__P__;font-weight:400}
.bot{position:absolute;top:1712px;left:0;right:0;display:flex;justify-content:center}
.msg{font-size:40px;color:#2D2424}</style></head><body>
<div class="bar" id="bar"></div>
<div class="top"><div class="t">__HOOK__</div><div class="chip">__CHIP__</div></div>
<div class="bot"><div class="msg" id="msg"></div></div>
<script>{const t=document.querySelector('.t');let f=84;while(t.scrollWidth>1020&&f>40){f-=2;t.style.fontSize=f+'px';}}
const i=+new URLSearchParams(location.search).get('i'),n=__N__;
document.getElementById('bar').innerHTML=Array.from({length:n},(_,k)=>`<i class="${k<=i?'on':''}"></i>`).join('');
document.getElementById('msg').textContent=i<n-1?'끝까지 보면 __END__':'저장해 두고 다시 보기 🦉';</script></body></html>"""

THEME = {"bull": ("#FFE3E3", "#E53935"), "bear": ("#E1EEFF", "#1E88E5"), "flat": ("#FFF3D6", "#F59E0B")}


def shoot(url, png, h):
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
    n_all = slide_count(d)
    cuts = d["cuts"]
    has_sum = bool(((d.get("cards") or {}).get("summary") or {}).get("rows"))
    # 릴스는 짧게: 정리 카드가 있으면 지수 카드는 빼고(캐러셀에서 보기), 컷 + 정리 카드만
    seq = list(range(len(cuts))) + ([n_all - 1] if has_sum else list(range(len(cuts), n_all)))
    n = len(seq)
    tmp = tempfile.mkdtemp(prefix="reel-", dir=rdir)
    bg, P = THEME[d["theme"]]
    kr = d.get("market") == "kr"
    html = (FRAME_HTML.replace("__BG__", bg).replace("__P__", P).replace("__N__", str(n))
            .replace("__BW__", str(min(110, (760 - 10 * (n - 1)) // n)))
            .replace("__CHIP__", f"밤새미의 주말 브리핑 · {d['date']}" if d.get("market") == "wk" else f"밤새미의 1분 {'국장' if kr else '미장'} · {d['date']}")
            .replace("__HOOK__", hook_html(d))
            .replace("__END__", "한눈에 정리 ✅"))
    shutil.copytree(os.path.join(rdir, "fonts"), os.path.join(tmp, "fonts"))
    open(os.path.join(tmp, "frame.html"), "w", encoding="utf-8").write(html)

    inputs, fc, durs, trans, cev, segs = [], [], [], [], [], []
    k = 0

    def add(png, dur):
        nonlocal k
        inputs.extend(["-framerate", str(FPS), "-loop", "1", "-t", f"{dur:.2f}", "-i", png]); k += 1
        return k - 1

    def shot(lay, i, png, extra=""):
        tag = extra.replace("&", "_").replace("=", "").replace(",", "")
        shot_png = os.path.join(tmp, f"{i}-{lay}{tag}.png")
        shoot(f"file://{rdir}/render.html?i={i}&layer={lay}{extra}", shot_png, 1350)
        return shot_png

    # 티저: 핵심 컷을 1.2초 먼저 보여 줌(쿵 + 흔들림). 첫 1초에 스크롤을 멈추게 하는 용도
    key = (d.get("story") or {}).get("key")
    if isinstance(key, int) and 1 <= key <= len(cuts):
        TD = 1.2
        tpng = os.path.join(tmp, "teaser.png"); shoot(f"file://{rdir}/render.html?i={key - 1}", tpng, 1350)
        tf = os.path.join(tmp, "f-teaser.png"); shoot(f"file://{tmp}/frame.html?i=-1", tf, 1920)
        ti, tfi = add(tpng, TD), add(tf, TD)
        Z = "if(lt(t,0.18),1.14-0.14*t/0.18,1+0.02*(t-0.18))"
        fc.append(f"[{ti}]format=rgba,scale=w='trunc({CW}*{Z}/2)*2':h='trunc({CH}*{Z}/2)*2':eval=frame,crop={CW}:{CH}[tz];"
                  f"[{tfi}][tz]overlay=x='{CX}+if(lt(t,0.35),12*sin(2*PI*t*22)*(1-t/0.35),0)':y={CY}:eval=frame,format=yuv420p,settb=1/{FPS},setpts=N/{FPS}/TB[steaser]")
        segs.append("steaser"); durs.append(TD); trans.append("hard"); cev.append([(0.0, "thud", 1.0), (0.05, "pop", 0.5)])

    for pos, i in enumerate(seq):
        frame = os.path.join(tmp, f"f{i}.png"); shoot(f"file://{tmp}/frame.html?i={pos}", frame, 1920)
        if i < len(cuts):
            c = cuts[i]
            sh = c.get("shot", "medium")
            whos = ["owl", "kim"] if c["cast"] == "both" else [c["cast"]]
            talk = [w for w in whos if c[w]["line"].strip()]
            silent = not talk
            # 컷 길이: 침묵 컷은 짧게 멈춤, 클로즈업·휴대폰은 펀치를 느낄 시간
            # 컷 길이: 대사 글자 수로 계산(읽는 데 필요한 만큼만)
            ats, t0 = [], (0.6 if sh == "phone" else 0.3)
            for j, w in enumerate(talk):
                ats.append(t0)
                n_ch = len(c[w]["line"].replace("\n", "").replace(" ", ""))
                t0 = t0 + min(2.0, max(0.9, 0.2 + n_ch / READ))
            if silent:
                dur = 1.5
            else:
                last_n = len(c[talk[-1]]["line"].replace("\n", "").replace(" ", ""))
                dur = min(4.0, max(2.0, ats[-1] + 0.5 + last_n / READ))
            if sh in ("close", "phone") and not silent:
                dur += 0.2
            special = sh in ("close", "phone") or c.get("mood")
            base_png = shot("base", i, None)
            L = {"base": add(base_png, dur), "tick": add(base_png, dur)}
            if special:
                L["fx"] = add(shot("fx", i, None), dur)
            if c.get("note"):
                L["note"] = add(shot("note", i, None), dur)
            if sh == "phone":
                L["phone"] = add(shot("phone", i, None), dur)
            for w in whos:
                L["c-" + w] = add(shot("c-" + w, i, None), dur)
                # 부위 애니메이션 변형: 눈 깜빡임 / 입 벙긋 / 날개·더듬이 / 입+날개, 바뀌기 전 표정
                for v, ex in (("blink", "&anim=blink"), ("talk", "&anim=talk"), ("alt", "&anim=alt"), ("ta", "&anim=talk,alt")):
                    L[f"c-{w}-{v}"] = add(shot("c-" + w, i, None, ex), dur)
                if c[w].get("from"):
                    L[f"c-{w}-from"] = add(shot("c-" + w, i, None, "&from=1"), dur)
            for w in talk:
                L["b-" + w] = add(shot("b-" + w, i, None), dur)
            if c.get("sfx"):
                L["sfx"] = add(shot("sfx", i, None), dur)
            fi = add(frame, dur)

            chain = [f"[{L['base']}]format=rgba[a{i}_0]"]; last = f"a{i}_0"; m = 0

            def over(src, x="0", y="0", enable=None):
                nonlocal last, m
                m += 1
                en = f":enable='{enable}'" if enable else ""
                chain.append(f"[{last}][{src}]overlay=x='{x}':y='{y}':eval=frame{en}[a{i}_{m}]")
                last = f"a{i}_{m}"

            # 집중선·감정 배경: 살짝 숨쉬듯 커졌다 작아짐
            if "fx" in L:
                chain.append(f"[{L['fx']}]format=rgba,scale=w='trunc(1080*(1+0.03*sin(2*PI*t*1.4))/2)*2':h='trunc(1350*(1+0.03*sin(2*PI*t*1.4))/2)*2':eval=frame[fx{i}]")
                over(f"fx{i}", "(main_w-overlay_w)/2", "(main_h-overlay_h)/2")
            # 정보 박스: 왼쪽에서 미끄러져 들어옴
            if "note" in L:
                chain.append(f"[{L['note']}]format=rgba[nt{i}]")
                over(f"nt{i}", "if(lt(t,0.1),-1080,-1080*pow(max(0,1-(t-0.1)/0.35),2))", "0")
            # 휴대폰: 아래에서 쑥 올라옴
            if "phone" in L:
                chain.append(f"[{L['phone']}]format=rgba[ph{i}]")
                over(f"ph{i}", "0", "if(lt(t,0.5),600*pow(1-t/0.5,2),0)")
            # 캐릭터: 침묵 컷은 멈춤, 그 외 살랑살랑 + 부위 애니메이션(깜빡·벙긋·파닥)과 표정 바뀜
            for w in whos:
                amp, per, ph = (7, 1.7, 0.0) if w == "owl" else (11, 0.95, 0.6)
                if silent:
                    amp = 0
                y = f"{amp}*sin(2*PI*(t/{per}+{ph}))"
                me = oth = None
                for j, ww in enumerate(talk):
                    at = ats[j]
                    if ww == w: me = at
                    else: oth = at
                if me is not None:
                    tl = min(1.8, 0.35 + 0.045 * len(c[w]["line"].replace("\n", "")))
                    M = f"between(t,{me},{me + tl})*eq(mod(floor((t-{me})/0.13),2),0)"
                    LB = f"between(t,{me},{me + tl})*eq(mod(floor((t-{me})/0.3),2),1)"
                else:
                    M, LB = "0", "0"
                if c[w]["expr"] in ("celebrate", "happy", "side_happy", "fire_buy", "back_wave"):
                    LB = f"gt({LB}+eq(mod(floor(t/0.35),2),1),0)"
                has_from = f"c-{w}-from" in L
                chg = me if me is not None else ((oth + 0.9) if oth is not None else 1.0)
                F = f"lt(t,{chg})" if has_from else "0"
                B = f"lt(mod(t+{0.0 if w == 'owl' else 1.3},3.1),0.12)"
                nf, nm, nl = f"(1-{F})", f"(1-({M}))", f"(1-({LB}))"
                states = {
                    "": f"{nf}*{nm}*{nl}*(1-{B})",
                    "-talk": f"{nf}*({M})*{nl}",
                    "-ta": f"{nf}*({M})*({LB})",
                    "-alt": f"{nf}*{nm}*({LB})",
                    "-blink": f"{nf}*{nm}*{nl}*{B}",
                }
                if has_from:
                    states["-from"] = F
                for v, en in states.items():
                    tag = f"ch{i}{w}{v.replace('-', '')}"
                    chain.append(f"[{L['c-' + w + v]}]format=rgba[{tag}]")
                    over(tag, "0", y, f"gt({en},0)")
            # 말풍선: 모양별 등장
            for j, w in enumerate(talk):
                at = ats[j]
                if sh == "phone":
                    at = 0.6
                style = c[w].get("bubble", "say")
                fade = 0.5 if style == "whisper" else 0.18
                chain.append(f"[{L['b-' + w]}]format=rgba,fade=in:st={at}:d={fade}:alpha=1[bb{i}{w}]")
                if style == "shout":   # 뾰족 말풍선: 나타나며 덜덜 흔들림
                    over(f"bb{i}{w}", f"if(between(t,{at},{at}+0.5),10*sin(2*PI*(t-{at})*20)*(1-(t-{at})/0.5),0)", "0")
                elif style == "think":  # 생각 말풍선: 둥실둥실
                    over(f"bb{i}{w}", "0", f"if(lt(t,{at}),26,max(0,26-26*(t-{at})/0.3))+4*sin(2*PI*t/2.2)")
                else:
                    over(f"bb{i}{w}", "0", f"if(lt(t,{at}),26,max(0,26-26*(t-{at})/0.22))")
            # 효과 글자: 위에서 툭 떨어지며 등장(침묵 컷은 1초 멈춘 뒤)
            if "sfx" in L:
                st = 1.0 if silent else 0.6
                chain.append(f"[{L['sfx']}]format=rgba,fade=in:st={st}:d=0.12:alpha=1[sx{i}]")
                over(f"sx{i}", f"if(between(t,{st}+0.12,{st}+0.42),6*sin(2*PI*(t-{st})*18),0)", f"if(lt(t,{st}),-60,max(0,-60+60*(t-{st})/0.12))")
            # 클로즈업: 펀치 줌인(지수 바는 줌 밖에서 고정)
            if sh == "close":
                m += 1
                chain.append(f"[{last}]scale=w='trunc(1080*if(lt(t,0.22),1+0.07*t/0.22,1.07)/2)*2':h='trunc(1350*if(lt(t,0.22),1+0.07*t/0.22,1.07)/2)*2':eval=frame,crop=1080:1350[a{i}_{m}]")
                last = f"a{i}_{m}"
            # 지수 바는 항상 맨 위(움직이는 휴대폰·캐릭터·줌에 가리지 않게)
            chain.append(f"[{L['tick']}]format=rgba,crop=1080:136:0:1214[tk{i}]")
            over(f"tk{i}", "0", "1214")
            chain.append(f"[{last}]format=rgba,scale={CW}:{CH}[cut{i}];[{fi}][cut{i}]overlay={CX}:{CY},format=yuv420p,settb=1/{FPS},setpts=N/{FPS}/TB[s{i}]")
            fc.extend(chain)
            # 전환: 클로즈업으로는 딱 끊어 붙이기(스매시 컷), 침묵 컷으로는 페이드, 나머지는 밀기
            ev = []
            if sh == "phone": ev += [(0.0, "slideup", 0.7), (0.5, "notify", 0.8)]
            if sh == "close": ev.append((0.0, "thud", 1.0))
            if c.get("mood") == "sparkle": ev.append((0.2, "sparkle", 0.7))
            for j, w in enumerate(talk):
                at = ats[j]
                style = c[w].get("bubble", "say")
                ev.append((at, {"shout": "boing", "think": "mong", "whisper": "shh"}.get(style, "pop"), 0.9 if style == "shout" else 0.6))
            if c.get("sfx"):
                ev.append((1.0 if silent else 0.6, "drop", 0.8))
            cev.append(ev)
            trans.append("hard" if sh == "close" else ("fade" if silent else "slideleft"))
        else:  # 정보 카드: 천천히 확대
            sm = ((d.get("cards") or {}).get("summary") or {}).get("rows") or []
            dur = T_CARD
            if i == n_all - 1 and sm:   # 정리 글: 읽는 시간만큼
                dur = min(5.0, max(3.0, 1.0 + sum(len(r[0] if isinstance(r, list) else r) for r in sm) / READ))
            png = os.path.join(tmp, f"{i}-card.png"); shoot(f"file://{rdir}/render.html?i={i}", png, 1350)
            ci, fi = add(png, dur), add(frame, dur)
            N = int(dur * FPS)
            fc.append(f"[{ci}]scale=1920:2400,zoompan=z='1+0.03*on/{N}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s={CW}x{CH}:fps={FPS}[cut{i}];"
                      f"[{fi}][cut{i}]overlay={CX}:{CY},format=yuv420p,settb=1/{FPS},setpts=N/{FPS}/TB[s{i}]")
            trans.append("slideleft")
            cev.append([(0.3, "ding", 0.8)])
        durs.append(dur); segs.append(f"s{i}")

    prev, off = segs[0], 0.0
    total = durs[0]
    starts = [0.0]
    for i in range(1, len(segs)):
        kind = "hard" if i == 1 and segs[0] == "steaser" else trans[i]
        # 위쪽 후킹 문구는 고정해 두고 컷만 바뀌어 보이게: 밀기 대신 짧은 페이드
        xf = 0.04 if kind == "hard" else (XF if kind == "fade" else 0.15)
        tr = "fade"
        off = total - xf
        fc.append(f"[{prev}][{segs[i]}]xfade=transition={tr}:duration={xf}:offset={off:.2f}[x{i}]"); prev = f"x{i}"
        total = off + durs[i]
        starts.append(off)
    out = out or os.path.join(ROOT, "posts", d["id"], "reel.mp4")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    part = out[:-4] + ".part.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(fc), "-map", f"[{prev}]",
                    "-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-r", str(FPS),
                    "-movflags", "+faststart", part], check=True)
    # 효과음 입히기(합성 효과음, 저작권 걱정 없음). --no-sfx 로 끌 수 있음
    if not NO_SFX:
        from sfx import mix
        events = []
        for i, st in enumerate(starts):
            for t, name, g in cev[i]:
                events.append((st + t, name, g))
        wav = out[:-4] + ".sfx.wav"
        mix(events, total, wav)
        part2 = out[:-4] + ".part2.mp4"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", part, "-i", wav, "-map", "0:v", "-map", "1:a",
                        "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", part2], check=True)
        os.replace(part2, part)
        os.remove(wav)
    os.replace(part, out)
    shutil.rmtree(tmp, ignore_errors=True)
    print(json.dumps({"reel": out, "seconds": round(total, 1)}, ensure_ascii=False))


if __name__ == "__main__":
    a = sys.argv[1:]
    o = a[a.index("--out") + 1] if "--out" in a else None
    NO_SFX = "--no-sfx" in a
    main(a[0] if a else "today.json", o)
