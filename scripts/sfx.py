"""릴스 효과음: 코드로 합성(저작권 걱정 없음). 귀여운 게임풍 짧은 소리들."""
import numpy as np, wave

SR = 44100


def _t(d):
    return np.linspace(0, d, int(SR * d), endpoint=False)


def _env(n, a=0.005, r=0.08):
    e = np.ones(n)
    ai, ri = int(SR * a), int(SR * r)
    if ai: e[:ai] = np.linspace(0, 1, ai)
    if ri: e[-ri:] *= np.linspace(1, 0, ri) ** 2
    return e


def _sweep(f0, f1, d, shape="sine"):
    t = _t(d)
    f = f0 + (f1 - f0) * (t / d)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) if shape == "sine" else np.sign(np.sin(ph)) * 0.6


def _noise(d, lo=0.0):
    n = np.random.default_rng(7).standard_normal(int(SR * d))
    if lo:  # 간단한 저역 통과
        k = int(lo); n = np.convolve(n, np.ones(k) / k, "same")
    return n / (np.abs(n).max() + 1e-9)


def pop():      # 말풍선 뿅
    s = _sweep(380, 1250, 0.11)
    return s * _env(len(s), 0.003, 0.06) * 0.8


def boing():    # 외침 띠용
    d = 0.42; t = _t(d)
    f = 520 - 260 * (t / d) + 60 * np.sin(2 * np.pi * 18 * t)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR)
    return s * _env(len(s), 0.004, 0.2) * 0.75


def mong():     # 생각 몽글
    d = 0.35; t = _t(d)
    s = np.sin(2 * np.pi * (300 + 40 * np.sin(2 * np.pi * 7 * t)) * t) * 0.6 + np.sin(2 * np.pi * 600 * t) * 0.15
    return s * _env(len(s), 0.06, 0.18) * 0.6


def shh():      # 속삭임
    n = _noise(0.35, 6)
    return n * _env(len(n), 0.08, 0.2) * 0.25


def swish():    # 정보 박스 슥(부드럽게)
    d = 0.22; n = _noise(d, 12)
    t = _t(d); e = np.sin(np.pi * t / d) ** 2
    return n * e * 0.35


def thud():     # 클로즈업 쿵
    d = 0.45; t = _t(d)
    s = np.sin(2 * np.pi * (90 - 40 * t / d) * t) + 0.3 * _noise(d, 40)
    return s * np.exp(-t * 9) * 0.95


def ding():     # 카드 딩동
    t = _t(0.7)
    a = (np.sin(2 * np.pi * 1318.5 * t) + 0.4 * np.sin(2 * np.pi * 2637 * t)) * np.exp(-t * 5)
    b = (np.sin(2 * np.pi * 987.8 * t) + 0.4 * np.sin(2 * np.pi * 1975.5 * t)) * np.exp(-t * 4)
    out = np.zeros(int(SR * 1.0)); out[:len(a)] += a * 0.5
    off = int(SR * 0.22); out[off:off + len(b)] += b * 0.5
    return out * 0.6


def notify():   # 휴대폰 띵
    t = _t(0.09)
    one = np.sin(2 * np.pi * 1760 * t) * _env(len(t), 0.002, 0.04)
    out = np.zeros(int(SR * 0.26)); out[:len(one)] += one; out[int(SR * 0.13):int(SR * 0.13) + len(one)] += one
    return out * 0.45


def slideup():  # 휴대폰 쓱 올라옴
    s = _sweep(200, 700, 0.25) * 0.3 + _noise(0.25, 4) * 0.25
    return s * _env(len(s), 0.02, 0.1)


def drop():     # 효과 글자 툭(뜨끔)
    s = _sweep(900, 220, 0.16, "square")
    return s * _env(len(s), 0.002, 0.06) * 0.45


def sparkle():  # 반짝
    out = np.zeros(int(SR * 0.5))
    for i, f in enumerate((1568, 2093, 2637, 3136)):
        t = _t(0.18); s = np.sin(2 * np.pi * f * t) * np.exp(-t * 18)
        o = int(SR * 0.07 * i); out[o:o + len(s)] += s * 0.3
    return out


SOUNDS = {k: v for k, v in globals().items() if k in ("pop", "boing", "mong", "shh", "swish", "thud", "ding", "notify", "slideup", "drop", "sparkle")}


def _note(f, d, decay=6.0, harm=0.25):
    t = _t(d)
    s = np.sin(2 * np.pi * f * t) + harm * np.sin(2 * np.pi * 2 * f * t)
    return s * np.exp(-t * decay) * _env(len(t), 0.004, 0.03)


def _add(out, a, x):
    b = min(len(out), a + len(x))
    if b > a:
        out[a:b] += x[: b - a]


def bgm(total, bpm=100):
    """배경음악: 코드로 합성한 가벼운 로파이풍 반주(저작권 걱정 없음). C-G-Am-F 진행."""
    n = int(SR * total)
    out = np.zeros(n + SR)
    beat = 60.0 / bpm
    bar = beat * 4
    chords = [(261.63, 329.63, 392.0), (196.0, 246.94, 293.66), (220.0, 261.63, 329.63), (174.61, 220.0, 261.63)]
    k = 0
    while k * bar < total:
        ch = chords[k % 4]
        i0 = int(SR * k * bar)
        # 패드: 부드럽게 깔리는 화음
        t = _t(bar)
        pad = sum(np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 0.5 * t) for f in ch) / 3
        pad *= _env(len(t), 0.25, 0.3) * 0.10
        _add(out, i0, pad)
        # 아르페지오: 8분음표로 화음을 한 옥타브 위에서 톡톡
        seq = [ch[0], ch[1], ch[2], ch[1] * 2, ch[2], ch[1], ch[0] * 2, ch[2]]
        for s_i, f in enumerate(seq):
            p = _note(f * 2, beat * 0.5, 9.0) * 0.07
            _add(out, i0 + int(SR * s_i * beat * 0.5), p)
        # 킥(1·3박), 하이햇(엇박)
        for b_i in range(4):
            a = i0 + int(SR * b_i * beat)
            if b_i in (0, 2):
                tt = _t(0.25); kk = np.sin(2 * np.pi * (110 - 70 * tt / 0.25) * tt) * np.exp(-tt * 14) * 0.22
                _add(out, a, kk)
            h = np.diff(_noise(0.05), prepend=0) * np.exp(-_t(0.05) * 70) * 0.03
            _add(out, a + int(SR * beat * 0.5), h)
        k += 1
    out = out[:n]
    fi, fo = int(SR * 0.3), int(SR * 1.0)
    out[:fi] *= np.linspace(0, 1, fi)
    if n > fo: out[-fo:] *= np.linspace(1, 0, fo)
    return out


def mix(events, total, path, music=True):
    """events: [(초, 소리이름, 음량)] → wav 파일 (music=True면 배경음악을 밑에 깜)"""
    buf = np.zeros(int(SR * (total + 1.0)))
    if music:
        m = bgm(total)
        buf[: len(m)] += m
    cache = {}
    for t, name, g in events:
        if name not in SOUNDS or t < 0 or t > total:
            continue
        s = cache.setdefault(name, SOUNDS[name]())
        i = int(SR * t)
        j = min(len(buf), i + len(s))
        buf[i:j] += s[: j - i] * g
    buf = buf[: int(SR * total)]
    peak = np.abs(buf).max()
    if peak > 0.95:
        buf *= 0.95 / peak
    pcm = (buf * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
