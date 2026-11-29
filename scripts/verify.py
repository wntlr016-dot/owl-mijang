#!/usr/bin/env python3
"""게시 전 자동 검토: 숫자(출처 교차 확인·일관성·계산) + 레이아웃.

사용:
  python3 scripts/verify.py today.json                  # 숫자 + 레이아웃
  python3 scripts/verify.py today.json --indep indep.json  # + 독립 검토 결과 대조
  python3 scripts/verify.py today.json --no-layout      # 숫자만

today.json에 필요한 키
  "trade_date": "YYYY-MM-DD"   대상 거래일(미장: 미국 현지 날짜, 국장: 오늘)
  "facts": [ {"name": "코스피", "close": "4,915.68", "chg": "+4.34%",
              "sources": [{"title": "...", "url": "...", "date": "YYYY-MM-DD", "close": "...", "chg": "..."}, ...]}, ... ]
    - 기준일이 거래일과 다른 항목(예: 코스피200 야간선물)은 fact에 "date": "YYYY-MM-DD"를 따로 적음
    - 만화·캡션·지수 바·지수 카드·reel_hook에 나오는 모든 퍼센트, 억/조 금액, 지수 값은 facts에 있어야 함
    - 수급은 {"name": "외국인(코스피)", "chg": "+1조1300억", ...}, 환율은 {"name": "원/달러", "close": "1,337.9원", "chg": "-4.8원"}
indep.json (다른 에이전트가 따로 찾은 값): [{"name": "코스피", "close": "...", "chg": "...", "source": "url"}, ...]

결과: JSON {"ok", "errors", "warnings"} 출력. 오류가 있으면 종료 코드 1.
"""
import json, os, re, subprocess, sys, html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
from render import chrome, check as schema_check, slide_count  # noqa: E402

MINUS = "-−▼"
REQUIRED = {"us": ["나스닥", "S&P500", "다우"], "kr": ["코스피", "코스닥"], "wk": []}
FLOW_KEYS = ("외국인", "기관", "개인")


# ---------- 숫자 읽기 ----------
def sign_of(s):
    s = s.strip()
    return -1 if s[:1] in MINUS else (1 if s[:1] in "+▲" else 0)


def parse(v):
    """값 문자열 → (종류, 숫자, 부호 표시 여부). 종류: pct, bp, eok(억 단위), won, num"""
    if v is None:
        return None
    s = str(v).strip().replace("−", "-").replace("▲", "+").replace("▼", "-")
    sg = -1 if s.startswith("-") else 1
    signed = s[:1] in "+-"
    body = s.lstrip("+-").strip()
    m = re.fullmatch(r"([\d,]+(?:\.\d+)?)\s*%", body)
    if m:
        return ("pct", sg * float(m.group(1).replace(",", "")), signed)
    m = re.fullmatch(r"([\d,]+(?:\.\d+)?)\s*bp", body, re.I)
    if m:
        return ("bp", sg * float(m.group(1).replace(",", "")), signed)
    m = re.fullmatch(r"(?:([\d,]+)\s*조)?\s*(?:([\d,]+)\s*억)?(?:\s*원)?", body)
    if m and (m.group(1) or m.group(2)):
        n = int((m.group(1) or "0").replace(",", "")) * 10000 + int((m.group(2) or "0").replace(",", ""))
        return ("eok", sg * n, signed)
    m = re.fullmatch(r"([\d,]+(?:\.\d+)?)\s*원", body)
    if m:
        return ("won", sg * float(m.group(1).replace(",", "")), signed)
    m = re.fullmatch(r"([\d,]+(?:\.\d+)?)", body)
    if m:
        return ("num", sg * float(m.group(1).replace(",", "")), signed)
    return None


def same(a, b, kind_tol=None):
    """두 값이 같은지(허용 오차 안). 하나라도 못 읽으면 None."""
    pa, pb = parse(a), parse(b)
    if not pa or not pb:
        return None
    ka, va, _ = pa
    kb, vb, _ = pb
    if {ka, kb} <= {"num", "won"}:
        ka = kb = "num"
    if ka != kb:
        return False
    tol = (kind_tol or {}).get(ka)
    if tol is None:
        tol = {"pct": 0.011, "bp": 0.6, "eok": max(1, abs(va) * 0.002), "num": max(0.6, abs(va) * 0.0005)}[ka]
    if ka == "eok" and isinstance(tol, float) and tol < 1:
        tol = abs(va) * tol
    return abs(va - vb) <= tol + 1e-9


TOKEN = re.compile(
    r"(?<![\w.])[+\-−▲▼]?\s?\d[\d,]*(?:\.\d+)?\s?%"            # 퍼센트
    r"|(?<![\w.])[+\-−▲▼]?\s?(?:\d[\d,]*\s?조\s?)?\d[\d,]*\s?억"   # 억/조 금액
    r"|(?<![\w.])[+\-−▲▼]?\s?\d+(?:\.\d+)?\s?bp"
    r"|(?<![\w.%])\d{1,3}(?:,\d{3})+(?:\.\d+)?(?![\d%억조])"     # 1,000 이상 쉼표 숫자(지수 값)
)


def tokens(text):
    return [t.group(0).replace(" ", "") for t in TOKEN.finditer(text or "")]


# ---------- 숫자 검사 ----------
def check_numbers(d, indep=None):
    E, W = [], []
    facts = d.get("facts") or []
    td = d.get("trade_date")
    mk = d.get("market", "us")
    if not td or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", td):
        E.append('trade_date(YYYY-MM-DD)가 없음')
    if not facts and mk != "wk":
        E.append("facts가 비어 있음 — 모든 숫자의 출처를 facts에 기록해야 함")
        return E, W
    byname = {}
    for f in facts:
        if f.get("name") in byname:
            E.append(f"facts 이름 중복: {f.get('name')}")
        byname[f.get("name")] = f

    for name in REQUIRED[mk]:
        if name not in byname:
            E.append(f"필수 지수 {name}이(가) facts에 없음")

    # 1) 출처 교차 확인
    ticker_names = set()
    for seg in [s.strip() for s in d.get("ticker", "").split("|") if s.strip()]:
        nm, _, val = seg.rpartition(" ")
        ticker_names.add(nm.strip())
    for f in facts:
        nm, srcs = f.get("name"), f.get("sources") or []
        flow = any(k in nm for k in FLOW_KEYS) and parse(f.get("chg")) and parse(f.get("chg"))[0] == "eok"
        if len(srcs) < 2:
            E.append(f"[{nm}] 출처가 {len(srcs)}곳 — 서로 다른 두 곳 이상 필요")
        hosts = {re.sub(r"^https?://(www\.)?", "", s.get("url", "")).split("/")[0] for s in srcs}
        if len(srcs) >= 2 and len(hosts) < 2:
            E.append(f"[{nm}] 출처가 모두 같은 사이트({', '.join(hosts)}) — 다른 사이트 필요")
        fd = f.get("date") or td   # 야간선물처럼 기준일이 다른 항목은 fact에 "date"를 따로 적음
        for s in srcs:
            if fd and s.get("date") != fd:
                E.append(f"[{nm}] 출처 날짜 {s.get('date')} ≠ 기준일 {fd} ({s.get('title') or s.get('url')})")
            for key in ("close", "chg"):
                if f.get(key) and s.get(key):
                    ok = same(f[key], s[key])
                    if ok is False:
                        (W if flow else E).append(f"[{nm}] {key} 값이 출처와 다름: 사용 {f[key]} / {s.get('title') or s.get('url')} {s[key]}")
                    elif ok is None:
                        W.append(f"[{nm}] {key} 값을 읽을 수 없음: {f[key]} / {s[key]}")
        # 이상치: 지수 바에 나오는 값이 하루 ±5% 이상이면 세 곳 이상 확인
        p = parse(f.get("chg"))
        if p and p[0] == "pct" and abs(p[1]) >= 5 and nm in ticker_names and len(srcs) < 3:
            E.append(f"[{nm}] 하루 {f['chg']} 이상치 — 출처 세 곳 이상 필요")
        # 종가·변동률 계산 확인(전일 종가가 있으면)
        if f.get("prev") and f.get("close") and p and p[0] == "pct":
            c, pv = parse(f["close"]), parse(f["prev"])
            if c and pv and pv[1]:
                calc = (c[1] - pv[1]) / pv[1] * 100
                if abs(calc - p[1]) > 0.011:
                    E.append(f"[{nm}] 계산 불일치: ({f['close']}-{f['prev']})/{f['prev']} = {calc:+.2f}% ≠ {f['chg']}")

    # 2) 지수 바·지수 카드가 facts와 같은지
    for seg in ([] if mk == "wk" else [s.strip() for s in d.get("ticker", "").split("|") if s.strip()]):
        nm, _, val = seg.rpartition(" ")
        f = byname.get(nm.strip())
        if not f:
            E.append(f"지수 바 '{seg}'의 이름 '{nm}'이 facts에 없음(이름을 똑같이)")
        elif same(val, f.get("chg")) is not True:
            E.append(f"지수 바 '{seg}' ≠ facts {f.get('chg')}")
    rows = ((d.get("cards") or {}).get("numbers") or {}).get("rows") or []
    for r in rows:
        f = byname.get(r[0])
        if not f:
            E.append(f"지수 카드 행 '{r[0]}'이 facts에 없음")
            continue
        if r[2] and same(r[2], f.get("chg")) is not True:
            E.append(f"지수 카드 '{r[0]}' 변동 {r[2]} ≠ facts {f.get('chg')}")
        if parse(r[1]) and f.get("close") and same(r[1], f["close"]) is not True:
            E.append(f"지수 카드 '{r[0]}' 값 {r[1]} ≠ facts {f['close']}")

    # 3) 만화·캡션·후킹 문구에 나온 숫자가 facts에 있는지
    pool = []
    for f in facts:
        for key in ("close", "chg"):
            if f.get(key):
                pool.append((f["name"], f[key]))
    texts = []
    for i, c in enumerate(d.get("cuts", [])):
        texts.append((f"{i+1}컷 제목", c.get("title", "")))
        for w in ("owl", "kim"):
            texts.append((f"{i+1}컷 {w}", (c.get(w) or {}).get("line", "")))
        ph = c.get("phone") or {}
        texts.append((f"{i+1}컷 휴대폰", " ".join(str(ph.get(k, "")) for k in ("title", "big", "sub"))))
        texts.append((f"{i+1}컷 효과 글자", c.get("sfx", "")))
        texts.append((f"{i+1}컷 정보 박스", c.get("note", "")))
    for r in (((d.get("cards") or {}).get("summary") or {}).get("rows") or []):
        texts.append(("정리 글", r[0] if isinstance(r, list) else r))
    texts.append(("캡션", d.get("caption", "")))
    texts.append(("릴스 후킹", re.sub(r"<[^>]+>", "", d.get("reel_hook", ""))))
    for where, t in texts:
        for tok in tokens(t):
            pt = parse(tok)
            if not pt:
                continue
            hit = False
            for _, v in pool:
                pv = parse(v)
                if not pv:
                    continue
                if pt[2]:
                    ok = same(tok, v)
                else:  # 부호 없이 쓴 숫자는 크기만 비교
                    ok = same(tok, v.lstrip("+-−▲▼").strip())
                if not ok and pt[0] == pv[0] and pt[0] in ("pct", "num"):  # 반올림해서 쓴 경우(+11.43% → +11%)
                    dec = len(tok.split(".")[1].rstrip("%")) if "." in tok else 0
                    ok = round(abs(pv[1]), dec) == round(abs(pt[1]), dec) and (not pt[2] or (pt[1] > 0) == (pv[1] > 0))
                if ok:
                    hit = True
                    break
            if not hit:
                E.append(f"{where}: '{tok}'이(가) facts에 없음(출처 없는 숫자)")
        # 방향 말과 부호가 반대인지
        for line in str(t).split("\n"):
            toks = [parse(x) for x in tokens(line)]
            signs = {1 if x[1] > 0 else -1 for x in toks if x and x[2] and x[0] in ("pct", "eok")}
            if re.search(r"올랐|상승|반등|급등|강세", line) and signs == {-1}:
                W.append(f"{where}: '{line}' — 오름 표현인데 숫자는 마이너스")
            if re.search(r"내렸|하락|빠졌|급락|약세", line) and signs == {1}:
                W.append(f"{where}: '{line}' — 내림 표현인데 숫자는 플러스")

    # 4) 테마와 지수 방향
    vals = []
    for seg in [s.strip() for s in d.get("ticker", "").split("|") if s.strip()]:
        p = parse(seg.rpartition(" ")[2])
        if p and p[0] == "pct" and "야선" not in seg:
            vals.append(p[1])
    pos, neg = sum(v > 0 for v in vals), sum(v < 0 for v in vals)
    th = d.get("theme") if mk != "wk" else None
    if th == "bull" and neg > pos:
        E.append(f"테마 bull인데 지수 바는 하락이 많음({vals})")
    if th == "bear" and pos > neg:
        E.append(f"테마 bear인데 지수 바는 상승이 많음({vals})")
    if th == "flat" and len(vals) >= 2 and (pos == 0 or neg == 0):
        W.append(f"테마 flat인데 지수 방향이 한쪽으로 같음({vals})")

    # 5) 수급 합계(국장)
    flows = [parse(f.get("chg")) for f in facts if any(k in f.get("name", "") for k in FLOW_KEYS)]
    flows = [x[1] for x in flows if x and x[0] == "eok"]
    if len(flows) == 3:
        s, mx = sum(flows), max(abs(x) for x in flows)
        if abs(s) > 0.3 * mx:
            W.append(f"외국인·기관·개인 순매수 합이 {s:+,}억 — 0 근처여야 정상, 부호·금액 다시 확인")

    # 6) 독립 검토 대조
    if indep is not None:
        ib = {x.get("name"): x for x in indep}
        must = set(ticker_names) | {r[0] for r in rows}
        for nm in sorted(must):
            f, x = byname.get(nm), ib.get(nm)
            if not f:
                continue
            if not x:
                E.append(f"[독립 검토] {nm} — 독립 검토에서 확인되지 않음(확인 안 되면 빼기)")
                continue
            flow = any(k in nm for k in FLOW_KEYS)
            for key in ("close", "chg"):
                if f.get(key) and x.get(key):
                    ok = same(f[key], x[key], {"num": max(0.6, abs(parse(f[key])[1]) * 0.001)} if key == "close" and parse(f[key]) else None)
                    if ok is False:
                        (W if flow else E).append(f"[독립 검토] {nm} {key}: 사용 {f[key]} / 독립 {x[key]} ({x.get('source','')})")
    return E, W


# ---------- 레이아웃 검사 ----------
def check_layout(d, path):
    E, W = [], []
    rdir = os.path.join(ROOT, "render")
    with open(os.path.join(rdir, "data.js"), "w", encoding="utf-8") as f:
        f.write("window.TODAY=" + json.dumps(d, ensure_ascii=False).replace("<", "\\u003c") + ";")
    for i in range(slide_count(d)):
        out = subprocess.run([chrome(), "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
                              "--allow-file-access-from-files", "--window-size=1080,1350", "--virtual-time-budget=8000",
                              "--dump-dom", f"file://{rdir}/render.html?i={i}&check=1"],
                             capture_output=True, text=True, timeout=120).stdout
        m = re.search(r'<pre id="check">(.*?)</pre>', out, re.S)
        if not m:
            E.append(f"{i+1}장: 레이아웃 검사 결과를 못 읽음")
            continue
        r = json.loads(html.unescape(m.group(1)))
        E += [f"{i+1}장: {e}" for e in r["errors"]]
        W += [f"{i+1}장: {w}" for w in r["warnings"]]
    # 같은 문제가 여러 장에서 나오면 한 줄로 묶기
    def group(xs):
        seen = {}
        for x in xs:
            m = re.match(r"(\d+)장: (.*)", x)
            k, n = (m.group(2), m.group(1)) if m else (x, None)
            seen.setdefault(k, []).append(n)
        return [(",".join(n for n in v if n) + "장: " if v[0] else "") + k for k, v in seen.items()]
    E, W = group(E), group(W)
    for i, c in enumerate(d.get("cuts", [])):
        lim = 9 if c.get("cast") == "both" else 15
        for w in ("owl", "kim"):
            ls = [l for l in (c.get(w) or {}).get("line", "").split("\n") if l.strip()]
            if len(ls) > 4:
                W.append(f"{i+1}컷 {w} 대사 {len(ls)}줄 — 4줄 이하로")
            for l in ls:
                if len(l.replace(" ", "")) > lim + 2:
                    W.append(f"{i+1}컷 {w} 대사 한 줄이 김: '{l}' — {lim}자 안팎으로")
        if len(c.get("title", "")) > 20:
            W.append(f"{i+1}컷 제목 {len(c['title'])}자 — 20자 이내로")
    hook = re.sub(r"<[^>]+>", "", d.get("reel_hook", ""))
    if len(hook) > 22:
        W.append(f"릴스 후킹 문구가 {len(hook)}자 — 22자 이하 권장(자동으로 글자가 작아짐)")
    return E, W


# ---------- 연출 반복 검사 ----------
def shot_seq(d):
    out = []
    for c in d.get("cuts", []):
        sh = c.get("shot", "medium")
        if not any((c.get(w) or {}).get("line", "").strip() for w in ("owl", "kim")):
            sh = "silent"
        if str((c.get("owl") or {}).get("expr", "")).startswith("back") and str((c.get("kim") or {}).get("expr", "")).startswith("back"):
            sh = "backview"
        out.append(sh + (":" + c["angle"] if c.get("angle") and c["angle"] != "eye" else ""))
    return out


def similarity(a, b):
    """두 숏 순서의 유사도(0~1): 1 - 편집거리/긴 길이"""
    n, m = len(a), len(b)
    dp = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n + 1): dp[i][0] = i
    for j in range(m + 1): dp[0][j] = j
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            dp[i][j] = min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] != b[j - 1]))
    return 1 - dp[n][m] / max(n, m, 1)


def check_variety(d):
    E, W = [], []
    seq = shot_seq(d)
    base = [x.split(":")[0] for x in seq]
    if len(set(base)) < 3:
        E.append(f"연출: 숏 종류가 {len(set(base))}개뿐 — 3종류 이상({seq})")
    for i in range(len(base) - 2):
        if base[i] == base[i + 1] == base[i + 2]:
            E.append(f"연출: {i+1}~{i+3}컷이 모두 {base[i]} — 같은 숏 3연속 금지")
            break
    # 같은 시리즈 최근 회차
    mk = d.get("market", "us")
    me = re.sub(r"-v\d+$", "", d.get("id", ""))
    posts = os.path.join(ROOT, "posts")
    prev = []
    for name in sorted(os.listdir(posts)) if os.path.isdir(posts) else []:
        pj = os.path.join(posts, name, "today.json")
        if not os.path.isfile(pj) or re.sub(r"-v\d+$", "", name) >= me:
            continue
        try:
            pd = json.load(open(pj, encoding="utf-8"))
        except Exception:
            continue
        if pd.get("market", "us") == mk and pd.get("cuts"):
            prev.append((name, pd))
    # 같은 날짜의 수정본(-v2 등)은 하나만
    seen, uniq = set(), []
    for name, pd in reversed(prev):
        key = re.sub(r"-v\d+$", "", name)
        if key not in seen:
            seen.add(key); uniq.append((name, pd))
    recent = uniq[:5]
    for name, pd in recent:
        ps = shot_seq(pd)
        sim = similarity(seq, ps)
        if sim >= 0.7:
            E.append(f"연출: {name}와 숏 순서가 {sim:.0%} 비슷함 — 이야기 틀·숏을 바꿔서 다시 짜기 ({seq} vs {ps})")
    if recent:
        last = shot_seq(recent[0][1])
        if seq and last and seq[0] == last[0]:
            W.append(f"연출: 첫 컷 숏({seq[0]})이 직전 회차({recent[0][0]})와 같음")
        if seq and last and seq[-1] == last[-1]:
            W.append(f"연출: 마지막 컷 숏({seq[-1]})이 직전 회차와 같음")
        cpos = [i for i, x in enumerate(base) if x == "close"]
        prevpos = [[i for i, x in enumerate(shot_seq(pd)) if x.split(":")[0] == "close"] for _, pd in recent[:2]]
        if cpos and len(prevpos) == 2 and all(p == cpos for p in prevpos):
            W.append(f"연출: 클로즈업 위치({cpos[0]+1}컷)가 직전 2회차와 같음")
        ends = [shot_seq(pd)[-1] for _, pd in recent[:2]]
        if len(ends) == 2 and seq and all(e == seq[-1] for e in ends):
            W.append(f"연출: 마지막 컷({seq[-1]})이 3회차 연속 같음")
    # 강약: 강조 연출은 한 화 2개 이하, 핵심 컷(story.key)에 몰기 (책: 모든 컷이 크면 대비가 사라짐)
    cuts_ = d.get("cuts", [])
    key = (d.get("story") or {}).get("key")
    loud = []
    for i, c in enumerate(cuts_):
        why = []
        if c.get("shot") == "close": why.append("클로즈업")
        if c.get("mood"): why.append("감정 배경")
        if c.get("angle") in ("dutch", "low"): why.append("기울임" if c["angle"] == "dutch" else "올려다봄")
        if c.get("sfx"): why.append("효과 글자")
        if any((c.get(w) or {}).get("bubble") == "shout" for w in ("owl", "kim")): why.append("외침")
        if why: loud.append((i + 1, why))
    n_loud = sum(len(w) for _, w in loud)
    if n_loud > 3:
        W.append(f"연출: 강조 연출이 {n_loud}개({loud}) — 핵심 컷에만 몰고 나머지는 차분하게")
    if key:
        off = [(i, w) for i, w in loud if i != key and abs(i - key) > 1]
        if off:
            W.append(f"연출: 핵심 컷({key}컷)과 먼 곳에 강조 연출 {off} — 핵심 컷(또는 바로 앞 컷)으로 옮기기")
    # 대사 정보량: 밤새미 대사 절반 이상에 구체적 사실(숫자·날짜·기관·지표)
    INFO = re.compile(r"\d|美|中|日|연준|한은|정부|금리|환율|물가|코스피|코스닥|나스닥|S&P|다우|외국인|기관|개인|실적|관세|국채|유가|달러|증안펀드|공매도|자사주|PCE|CPI|금통위|FOMC")
    owl_lines = [(i + 1, (c.get("owl") or {}).get("line", "")) for i, c in enumerate(cuts_) if c.get("cast") in ("owl", "both") and (c.get("owl") or {}).get("line", "").strip()]
    rich = [i for i, l in owl_lines if INFO.search(l)]
    if owl_lines and len(rich) * 2 < len(owl_lines):
        poor = [i for i, _ in owl_lines if i not in rich]
        W.append(f"대사: 밤새미 대사 {len(owl_lines)}개 중 구체적 사실이 든 건 {len(rich)}개뿐({poor}컷) — 숫자·날짜·기관·원인을 대사에")
    # 제목: 훑어보는 사람을 위해 핵심 사실 하나(숫자·날짜·기관·지표)
    tl = [(i + 1, c.get("title", "")) for i, c in enumerate(cuts_) if c.get("title", "").strip()]
    poor_t = [i for i, t in tl if not INFO.search(t)]
    if tl and len(poor_t) * 2 > len(tl):
        W.append(f"제목: 핵심 사실이 없는 제목이 많음({poor_t}컷) — 예) '자사주 한도 완화, 24일부터'")
    # 말과 그림 중복: 같은 숫자를 대사와 정보 박스(휴대폰)에 두 번 쓰지 않기
    for i, c in enumerate(cuts_):
        said = set()
        for w in ("owl", "kim"):
            said |= set(tokens((c.get(w) or {}).get("line", "")))
        shown = set(tokens(c.get("note", ""))) | set(tokens(" ".join(str(v) for v in (c.get("phone") or {}).values())))
        dup = said & shown
        if dup:
            W.append(f"연출: {i+1}컷 숫자 {sorted(dup)}를 대사와 정보 박스에 두 번 씀 — 숫자는 박스에, 대사는 반응·농담으로")
    # 질문 → 다음 컷 대사로 답했는지(마지막 컷 제외)
    cuts = d.get("cuts", [])
    for i, c in enumerate(cuts[:-1]):
        for w in ("owl", "kim"):
            line = (c.get(w) or {}).get("line", "").strip()
            if line.endswith("?") or line.endswith("?)"):
                other = "kim" if w == "owl" else "owl"
                nxt = cuts[i + 1]
                same = (c.get(other) or {}).get("line", "").strip() and c.get("cast") == "both"
                if not same and not (nxt.get(other) or {}).get("line", "").strip():
                    W.append(f"연출: {i+1}컷 질문('{line.splitlines()[-1]}')에 {i+2}컷에서 대사로 답하지 않음 — 답을 대사로")
    return E, W


def main():
    a = sys.argv[1:]
    path = a[0] if a and not a[0].startswith("--") else "today.json"
    d = json.load(open(path, encoding="utf-8"))
    E, W = [], []
    try:
        schema_check(d)
    except AssertionError as e:
        E.append(f"형식: {e}")
    indep = json.load(open(a[a.index("--indep") + 1], encoding="utf-8")) if "--indep" in a else None
    e, w = check_numbers(d, indep); E += e; W += w
    e, w = check_variety(d); E += e; W += w
    if "--no-layout" not in a and not any(x.startswith("형식") for x in E):
        e, w = check_layout(d, path); E += e; W += w
    res = {"ok": not E, "errors": E, "warnings": W}
    print(json.dumps(res, ensure_ascii=False, indent=1))
    sys.exit(0 if not E else 1)


if __name__ == "__main__":
    main()
