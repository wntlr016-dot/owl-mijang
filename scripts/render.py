#!/usr/bin/env python3
"""today.json -> posts/<id>/1.jpg..N.jpg (1080x1350, JPEG). 만화 컷 2~8개 + 선택 카드(숫자 정리, 오늘 일정), 합계 최대 10장

사용법: python3 scripts/render.py today.json
- 표정 키·컷 수·해시태그 개수를 검사한 뒤 헤드리스 크롬으로 컷마다 스크린샷을 찍어 JPEG로 저장한다.
- 출력 경로와 raw.githubusercontent.com 공개 URL을 출력한다.
"""
import json, os, re, shutil, subprocess, sys
from PIL import Image

REPO = "wntlr016-dot/owl-mijang"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OWL = {"explain","coffee","shock","celebrate","sigh","chart","news","sleepy","wink","dizzy","deadpan","facepalm","yawn","laptop","umbrella","pat","side","side_talk","side_happy","side_shock","side_sad","side_tired","back","back_wave","back_slump"}
BGS = {"none","auto","subway","office","bedroom","cafe","rain","night_subway","dusk_street"}
KIM = {"bed_shock","happy","crying","subway_blank","question","pray","angry","empty_wallet","office_peek","fire_buy","group_chat","lunch","card_bill","shrug","nervous","blanket_hide","side","side_phone","side_talk","side_happy","side_shock","side_sad","side_scratch","back","back_slump","back_phone"}

def chrome():
    for c in ("google-chrome", "chromium", "chromium-browser"):
        if shutil.which(c): return c
    sys.exit("크롬을 찾을 수 없어요")

def slide_count(d):
    cards = d.get("cards") or {}
    return len(d["cuts"]) + sum(1 for k in ("numbers", "schedule", "summary") if cards.get(k) and cards[k].get("rows"))

def check(d):
    assert d.get("theme") in ("bull","bear","flat"), "theme"
    assert d.get("market", "us") in ("us", "kr", "wk"), "market은 us, kr, wk"
    assert isinstance(d.get("cuts"), list) and 2 <= len(d["cuts"]) <= 8, "cuts는 2~8개"
    for c in d["cuts"]:
        assert c["cast"] in ("owl","kim","both"), "cast"
        assert c.get("bg", "none") in BGS, f"bg 값: {c.get('bg')}"
        assert c.get("shot", "medium") in ("full", "medium", "close", "ots", "phone", "facing"), f"shot 값: {c.get('shot')}"
        assert c.get("shot") not in ("ots", "facing") or c["cast"] == "both", "ots·facing은 cast both에서만"
        assert c.get("focus", "owl") in ("owl", "kim"), "focus는 owl 또는 kim"
        for w in ("owl", "kim"):
            assert c[w].get("bubble", "say") in ("say", "shout", "think", "whisper"), f"bubble 값: {c[w].get('bubble')}"
        assert c.get("shot") != "phone" or isinstance(c.get("phone"), dict), "phone 샷은 phone {title, big, sub} 필요"
        assert len(str(c.get("sfx", ""))) <= 8, "sfx(효과 글자)는 8자 이하"
        assert not str(c.get("note", "")).strip(), "note(정보 박스)는 쓰지 않음 — 정보·용어 풀이는 밤새미 대사로, 핵심 사실은 제목에"
        assert c.get("angle", "eye") in ("eye", "high", "low", "dutch"), f"angle 값: {c.get('angle')}"
        assert c.get("mood") in (None, "gloom", "sparkle", "shock"), f"mood 값: {c.get('mood')}"
        assert c["owl"]["expr"] in OWL and c["kim"]["expr"] in KIM, f"표정 키: {c['owl']['expr']}/{c['kim']['expr']}"
        for w, S in (("owl", OWL), ("kim", KIM)):
            assert c[w].get("from") in (None, *S), f"{w}.from 표정 키: {c[w].get('from')}"
    cards = d.get("cards") or {}
    for k, n in (("numbers", 3), ("schedule", 2)):
        c = cards.get(k)
        if c:
            assert isinstance(c.get("rows"), list) and 1 <= len(c["rows"]) <= 8, f"{k}.rows는 1~8줄"
            for r in c["rows"]: assert isinstance(r, list) and len(r) == n, f"{k} 행은 {n}칸: {r}"
    sm = cards.get("summary")
    assert sm and isinstance(sm.get("rows"), list) and 3 <= len(sm["rows"]) <= 4, "cards.summary(마지막 정리 글) rows 3~4줄 필요"
    for r in sm["rows"]:
        t = r[0] if isinstance(r, list) else r
        assert isinstance(t, str) and 6 <= len(t) <= 36, f"정리 글 한 줄은 6~36자: {t}"
    assert slide_count(d) <= 10, "전체 장 수는 10장 이하(인스타 캐러셀 한도)"
    tags = re.findall(r"#\S+", d.get("caption",""))
    assert len(tags) <= 5, f"해시태그 {len(tags)}개(5개 이하)"
    assert re.fullmatch(r"\d{4}-\d{2}-\d{2}(-kr|-wk)?(-v\d+)?", d.get("id","")), "id는 YYYY-MM-DD"

def main(path):
    d = json.load(open(path, encoding="utf-8")); check(d)
    rdir = os.path.join(ROOT, "render")
    with open(os.path.join(rdir, "data.js"), "w", encoding="utf-8") as f:
        f.write("window.TODAY=" + json.dumps(d, ensure_ascii=False).replace("<", "\\u003c") + ";")
    out = os.path.join(ROOT, "posts", d["id"]); os.makedirs(out, exist_ok=True)
    tmp = os.path.join(rdir, "tmp"); os.makedirs(tmp, exist_ok=True)
    urls = []
    for i in range(slide_count(d)):
        png = os.path.join(tmp, f"{i+1}.png")
        subprocess.run([chrome(), "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
                        "--allow-file-access-from-files", "--window-size=1080,1350", "--virtual-time-budget=6000",
                        f"--screenshot={png}", f"file://{rdir}/render.html?i={i}"],
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)
        im = Image.open(png).convert("RGB")
        assert im.size == (1080, 1350), im.size
        jpg = os.path.join(out, f"{i+1}.jpg"); im.save(jpg, "JPEG", quality=92, optimize=True)
        urls.append(f"https://raw.githubusercontent.com/{REPO}/main/posts/{d['id']}/{i+1}.jpg")
    shutil.copy(path, os.path.join(out, "today.json"))
    shutil.rmtree(tmp, ignore_errors=True)
    print(json.dumps({"dir": out, "image_urls": urls}, ensure_ascii=False, indent=1))

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "today.json")
