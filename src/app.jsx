import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { createRoot } from "react-dom/client";
import { Owl, Kim, INK, OWL_POSES, KIM_POSES } from "./chars.jsx";

const OWL_KEYS = OWL_POSES.map((p) => p[0]), KIM_KEYS = KIM_POSES.map((p) => p[0]);
const str = (v, n) => (typeof v === "string" ? v : "").slice(0, n);
function normalizeScript(j) {
  if (!j || !Array.isArray(j.cuts) || j.cuts.length !== 4) return null;
  const cuts = j.cuts.map((c) => ({
    title: str(c && c.title, 60),
    cast: ["owl", "kim", "both"].includes(c && c.cast) ? c.cast : "both",
    owl: { expr: OWL_KEYS.includes(c && c.owl && c.owl.expr) ? c.owl.expr : "explain", line: str(c && c.owl && c.owl.line, 200) },
    kim: { expr: KIM_KEYS.includes(c && c.kim && c.kim.expr) ? c.kim.expr : "question", line: str(c && c.kim && c.kim.line, 200) },
  }));
  return {
    id: str(j.id, 40) || str(j.date, 40),
    name: "오늘 자동 대본 · " + (str(j.date, 20) || "최신"),
    theme: ["bull", "bear", "flat"].includes(j.theme) ? j.theme : "flat",
    ticker: str(j.ticker, 160),
    asof: str(j.asof, 80),
    caption: str(j.caption, 2200),
    cuts,
  };
}

import { W, H, FONT, THEMES, est, wrap, fit, clamp, layoutCut, CutSVG } from "./cut.jsx";
const SAMPLE_OLD = [
  {
    title: "실적 역대급인데 주가는 -8%?!",
    cast: "kim",
    owl: { expr: "explain", line: "" },
    kim: { expr: "bed_shock", line: "매출 사상 최대라며...\n근데 왜 시간외 -8%야?!" },
  },
  {
    title: "주가는 '좋은 실적'을 이미 알고 있었다",
    cast: "owl",
    owl: { expr: "explain", line: "역대급 실적은 이미 기대감으로\n주가에 먼저 반영됐어.\n시장은 늘 미래를 먼저 사거든." },
    kim: { expr: "question", line: "" },
  },
  {
    title: "진짜 범인은 '가이던스'",
    cast: "both",
    owl: { expr: "sigh", line: "다음 분기 전망을\n시장 기대보다 낮게\n내놨거든..." },
    kim: { expr: "question", line: "지난 성적보다\n앞으로가 더\n중요하다고?" },
  },
  {
    title: "교훈: 소문에 사서 뉴스에 판다",
    cast: "both",
    owl: { expr: "coffee", line: "숫자 말고 '기대 대비'를 봐.\n...커피 한 잔 더." },
    kim: { expr: "subway_blank", line: "출근길에 영혼이\n먼저 퇴근했다..." },
  },
];

const SCRIPTS = [
  {
    name: "뉴욕 마켓 브리핑 (11/25 마감)",
    theme: "flat",
    ticker: "다우 +0.33%  |  S&P500 -0.25%  |  나스닥 -0.62%  |  코스피200 야선 +0.35%",
    asof: "미국 11/25(현지) · 야선 11/26 마감 기준",
    cuts: [
      { title: "필라델피아 반도체, 장중 -8%?!", cast: "kim",
        owl: { expr: "explain", line: "" },
        kim: { expr: "bed_shock", line: "자다 깼는데\n반도체가 -8%...?!" } },
      { title: "발단: 엔비디아 신용등급 '부정적 관찰'", cast: "owl",
        owl: { expr: "shock", line: "S&P가 엔비디아 AA 등급을\n'부정적 관찰'에 올렸어!\n이유는 취약한 지배구조.\n90일 안에 강등될 수도..." },
        kim: { expr: "question", line: "" } },
      { title: "장 막판, 낙폭 대부분 만회", cast: "both",
        owl: { expr: "explain", line: "기술주 저가 매수!\n국채·달러로 숨었던\n돈도 돌아왔어." },
        kim: { expr: "question", line: "그래서 나스닥\n-0.62%로\n선방한 거야?" } },
      { title: "남은 변수: 유가 83달러 · 금리", cast: "both",
        owl: { expr: "sigh", line: "후티 반군이\n사우디 정유시설\n공격해 유가 +2%.\n물가 압력도 여전..." },
        kim: { expr: "crying", line: "기름값도 금리도\n오르면\n내 월급은..." } },
    ],
  },
  {
    name: "블프 반등 (11/27 마감)",
    theme: "bull",
    ticker: "나스닥 +2.31%  |  S&P500 +1.60%  |  다우 +1.18%  |  코스피200 야선 +0.38%",
    asof: "미국 11/27(현지) · 야선 11/28 마감 기준",
    cuts: [
      { title: "블프 선물? 나스닥 +2.3% 급반등!", cast: "kim",
        owl: { expr: "explain", line: "" },
        kim: { expr: "happy", line: "계좌에 오랜만에\n빨간불 들어왔다!!" } },
      { title: "S&P500, 1년 반 만에 '최고의 한 주'", cast: "owl",
        owl: { expr: "celebrate", line: "이번 주 S&P500 +5.6%,\n나스닥은 +6.7%!\n얻어맞던 AI·반도체가 앞장섰어." },
        kim: { expr: "happy", line: "" } },
      { title: "근데 오늘은 '반나절 장'이었다", cast: "both",
        owl: { expr: "explain", line: "블프라 새벽 3시\n조기 마감이었어.\n거래 적은 날은\n더 크게 출렁여." },
        kim: { expr: "question", line: "얇은 장이라\n더 크게\n튄 거야?" } },
      { title: "남은 숙제: AI 부채 · 12월 금리", cast: "both",
        owl: { expr: "sigh", line: "AI 투자 둔화,\n12월 금리 인상\n우려는 아직\n그대로야..." },
        kim: { expr: "subway_blank", line: "월요일 출근길에\n다시 확인할게..." } },
    ],
  },
  {
    name: "예시: 실적 선반영과 가이던스",
    theme: "bear",
    ticker: "나스닥 -1.8%  |  S&P500 -0.9%  |  다우 -0.3%  |  환율 1,395원",
    asof: "",
    cuts: SAMPLE_OLD,
  },
];
const SAMPLE = SCRIPTS[0].cuts;
const DEFAULT_TICKER = SCRIPTS[0].ticker;

/* ---------- PNG 내보내기: SVG(그림) → Canvas + Canvas 텍스트(Jua) ---------- */
async function renderPng(svgEl, lay) {
  const allText = lay.texts.map((t) => t.t).join("");
  try {
    await Promise.all([52, 32, 22].map((s) => document.fonts.load(`${s}px Jua`, allText)));
    await document.fonts.ready;
  } catch (e) {}
  const clone = svgEl.cloneNode(true);
  clone.querySelectorAll("[data-tx]").forEach((n) => n.remove());
  clone.setAttribute("width", W);
  clone.setAttribute("height", H);
  clone.removeAttribute("class");
  const xml = new XMLSerializer().serializeToString(clone);
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml);
  await img.decode();
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d");
  ctx.drawImage(img, 0, 0, W, H);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (const t of lay.texts) {
    ctx.globalAlpha = t.op ?? 1;
    ctx.fillStyle = t.fill;
    ctx.font = `${t.fs}px Jua, "Noto Sans KR", sans-serif`;
    ctx.fillText(t.t, t.x, t.y);
  }
  ctx.globalAlpha = 1;
  return new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error("toBlob"))), "image/png"));
}

let downloadsP = null;
function getDownloads() {
  if (!downloadsP) downloadsP = window.claude && window.claude.use ? window.claude.use("downloads").catch(() => null) : Promise.resolve(null);
  return downloadsP;
}

/* ---------- 저장 ---------- */
const LS = "mijang-toon-v8";
function loadState() {
  try { const s = JSON.parse(localStorage.getItem(LS)); if (s && Array.isArray(s.cuts) && s.cuts.length === 4) return s; } catch (e) {}
  return null;
}

function App() {
  const saved = useMemo(loadState, []);
  const [cuts, setCuts] = useState(saved?.cuts || SAMPLE);
  const [themeKey, setThemeKey] = useState(saved?.themeKey || SCRIPTS[0].theme);
  const [asof, setAsof] = useState(saved?.asof ?? SCRIPTS[0].asof);
  const [caption, setCaption] = useState(saved?.caption ?? "");
  const [auto, setAuto] = useState(null);
  const [copied, setCopied] = useState(false);
  const lastAuto = useRef(saved?.lastAuto || "");
  const [ticker, setTicker] = useState(saved?.ticker ?? DEFAULT_TICKER);
  const [mode, setMode] = useState(saved?.mode || "grid");
  const [active, setActive] = useState(0);
  const [busy, setBusy] = useState(false);
  const [modal, setModal] = useState(null);
  const scroller = useRef(null);
  const theme = THEMES[themeKey];
  const cut = cuts[active];

  useEffect(() => { getDownloads(); }, []);
  useEffect(() => {
    try { localStorage.setItem(LS, JSON.stringify({ cuts, themeKey, ticker, mode, asof, caption, lastAuto: lastAuto.current })); } catch (e) {}
  }, [cuts, themeKey, ticker, mode, asof, caption]);

  const applyScript = useCallback((sc) => {
    setCuts(sc.cuts); setThemeKey(sc.theme); setTicker(sc.ticker); setAsof(sc.asof); setCaption(sc.caption || "");
  }, []);

  useEffect(() => {
    let dead = false;
    fetch("today.json", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        const sc = normalizeScript(j);
        if (dead || !sc) return;
        setAuto(sc);
        if (sc.id && sc.id !== lastAuto.current) { lastAuto.current = sc.id; applyScript(sc); setActive(0); }
      })
      .catch(() => {});
    return () => { dead = true; };
  }, [applyScript]);

  const allScripts = auto ? [auto, ...SCRIPTS] : SCRIPTS;
  const copyCaption = async () => {
    try { await navigator.clipboard.writeText(caption); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch (e) { setCopied(false); }
  };

  const update = (patch) => setCuts((cs) => cs.map((c, i) => (i === active ? { ...c, ...patch } : c)));
  const updateChar = (who, patch) => setCuts((cs) => cs.map((c, i) => (i === active ? { ...c, [who]: { ...c[who], ...patch } } : c)));

  const goto = useCallback((i) => {
    const n = clamp(i, 0, 3);
    setActive(n);
    const sc = scroller.current;
    if (sc) sc.scrollTo({ left: sc.clientWidth * n, behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (mode !== "carousel") return;
    const sc = scroller.current;
    if (!sc) return;
    sc.scrollTo({ left: sc.clientWidth * active });
    let t;
    const onScroll = () => { clearTimeout(t); t = setTimeout(() => setActive(clamp(Math.round(sc.scrollLeft / sc.clientWidth), 0, 3)), 80); };
    sc.addEventListener("scroll", onScroll);
    return () => sc.removeEventListener("scroll", onScroll);
  }, [mode]);

  useEffect(() => {
    const onKey = (e) => {
      if (mode !== "carousel" || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return;
      if (e.key === "ArrowRight") goto(active + 1);
      if (e.key === "ArrowLeft") goto(active - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, active, goto]);

  const savePng = async () => {
    setBusy(true);
    const name = `미장시황툰_${active + 1}of4.png`;
    try {
      const el = document.getElementById(`cut-${mode}-${active}`);
      const lay = layoutCut(cut, theme, ticker, active, 4, asof);
      const blob = await renderPng(el, lay);
      const url = URL.createObjectURL(blob);
      let msg = "";
      const dl = await getDownloads();
      if (dl) {
        try { await dl.save({ filename: name, data: blob }); msg = "저장했어요. (1080×1350 PNG)"; }
        catch (e) {
          msg = e && e.code === "declined" ? "저장을 취소했어요. 아래 이미지를 길게 눌러 저장할 수도 있어요." : "이 화면에서는 바로 저장이 안 돼요. 아래 이미지를 길게 누르거나 우클릭해 저장하세요.";
        }
      } else {
        try { const a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); } catch (e) {}
        msg = "다운로드가 시작되지 않으면 아래 이미지를 길게 누르거나 우클릭해 저장하세요.";
      }
      setModal({ url, msg, name });
    } catch (e) {
      setModal({ url: null, msg: "이미지를 만들지 못했어요: " + (e && e.message ? e.message : e) });
    }
    setBusy(false);
  };

  const castOpts = [["owl", "밤새미"], ["kim", "김출근"], ["both", "둘 다"]];
  const showOwl = cut.cast !== "kim", showKim = cut.cast !== "owl";

  return (
    <div className="app" style={{ "--pt": theme.point, "--tbg": theme.bg }}>
      <header className="top">
        <div className="brand">
          <span className="logo" aria-hidden="true">
            <svg viewBox="0 0 500 560" width="40" height="44"><Owl pose="coffee" accent={theme.point} /></svg>
          </span>
          <div>
            <h1>미장 시황툰 스튜디오</h1>
            <p>인스타 4:5 · 1080×1350 · 4컷</p>
          </div>
        </div>
        <div className="seg" role="group" aria-label="시장 분위기">
          {Object.values(THEMES).map((t) => (
            <button key={t.key} className={themeKey === t.key ? "on" : ""} style={{ "--c": t.point, "--b": t.bg }} onClick={() => setThemeKey(t.key)}>
              <i style={{ background: t.point }} />{t.name}
            </button>
          ))}
        </div>
        <label className="ticker">
          <span>하단 지수 요약 바</span>
          <input value={ticker} onChange={(e) => setTicker(e.target.value)} placeholder="나스닥 -1.8%  |  S&P500 -0.9%" />
        </label>
        <label className="ticker asof">
          <span>기준일 표기</span>
          <input value={asof} onChange={(e) => setAsof(e.target.value)} placeholder="11/27(현지) 마감 기준" />
        </label>
        <div className="seg view" role="group" aria-label="미리보기 모드">
          <button className={mode === "grid" ? "on" : ""} onClick={() => setMode("grid")}>4컷 한눈에 보기</button>
          <button className={mode === "carousel" ? "on" : ""} onClick={() => setMode("carousel")}>인스타 캐러셀 넘겨보기</button>
        </div>
      </header>

      <main className="main">
        <section className="editor" aria-label="컷 편집">
          <div className="tabs" role="tablist">
            {cuts.map((c, i) => (
              <button key={i} role="tab" aria-selected={i === active} className={i === active ? "on" : ""} onClick={() => goto(i)}>
                <b>{i + 1}컷</b>
                <small>{c.cast === "both" ? "둘 다" : c.cast === "owl" ? "밤새미" : "김출근"}</small>
              </button>
            ))}
          </div>

          <label className="field">
            <span>상단 후킹 제목</span>
            <input id="f-title" value={cut.title} onChange={(e) => update({ title: e.target.value })} />
          </label>

          <div className="field">
            <span>등장 캐릭터</span>
            <div className="seg small">
              {castOpts.map(([k, l]) => (
                <button key={k} className={cut.cast === k ? "on" : ""} onClick={() => update({ cast: k })}>{l}</button>
              ))}
            </div>
          </div>

          {showOwl && (
            <fieldset className="who owl">
              <legend>밤새미 <em>올빼미 해설자</em></legend>
              <label className="field">
                <span>표정 · 포즈</span>
                <select value={cut.owl.expr} onChange={(e) => updateChar("owl", { expr: e.target.value })}>
                  {OWL_POSES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
              </label>
              <label className="field">
                <span>말풍선 대사 <em>줄바꿈은 Enter</em></span>
                <textarea rows={3} value={cut.owl.line} onChange={(e) => updateChar("owl", { line: e.target.value })} placeholder="비워 두면 말풍선 없이 그려져요" />
              </label>
            </fieldset>
          )}
          {showKim && (
            <fieldset className="who kim">
              <legend>김출근 <em>직장인 개미</em></legend>
              <label className="field">
                <span>표정 · 포즈</span>
                <select value={cut.kim.expr} onChange={(e) => updateChar("kim", { expr: e.target.value })}>
                  {KIM_POSES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
                </select>
              </label>
              <label className="field">
                <span>말풍선 대사 <em>줄바꿈은 Enter</em></span>
                <textarea rows={3} value={cut.kim.line} onChange={(e) => updateChar("kim", { line: e.target.value })} placeholder="비워 두면 말풍선 없이 그려져요" />
              </label>
            </fieldset>
          )}

          <div className="actions">
            <select className="preset" aria-label="대본 불러오기" value="" onChange={(e) => { const sc = allScripts[+e.target.value]; if (!sc) return; applyScript(sc); goto(0); }}>
              <option value="">대본 불러오기…</option>
              {allScripts.map((sc, i) => <option key={i} value={i}>{sc.name}</option>)}
            </select>
            <button className="primary" onClick={savePng} disabled={busy}>{busy ? "만드는 중…" : `현재 컷 PNG 저장 (${active + 1}/4)`}</button>
          </div>

          <div className="field caption">
            <span>인스타 캡션 <em>{auto ? `자동 대본 ${auto.id}` : "직접 작성"}</em></span>
            <textarea rows={5} value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="게시물 캡션과 해시태그" />
            <button className="ghost" onClick={copyCaption} disabled={!caption}>{copied ? "복사했어요" : "캡션 복사"}</button>
          </div>
        </section>

        <section className="stage" aria-label="미리보기">
          {mode === "grid" ? (
            <div className="grid">
              {cuts.map((c, i) => (
                <button key={i} className={"card" + (i === active ? " on" : "")} onClick={() => setActive(i)} aria-label={`${i + 1}컷 편집`}>
                  <CutSVG id={`cut-grid-${i}`} cut={c} theme={theme} ticker={ticker} idx={i} total={4} asof={asof} />
                </button>
              ))}
            </div>
          ) : (
            <div className="carousel">
              <div className="phone">
                <div className="ig-head"><i />mijang.toon<span>···</span></div>
                <div className="snap" ref={scroller}>
                  {cuts.map((c, i) => (
                    <div className="slide" key={i}>
                      <CutSVG id={`cut-carousel-${i}`} cut={c} theme={theme} ticker={ticker} idx={i} total={4} asof={asof} />
                    </div>
                  ))}
                </div>
                <button className="nav prev" onClick={() => goto(active - 1)} disabled={active === 0} aria-label="이전 컷">‹</button>
                <button className="nav next" onClick={() => goto(active + 1)} disabled={active === 3} aria-label="다음 컷">›</button>
                <div className="dots">{cuts.map((_, i) => <i key={i} className={i === active ? "on" : ""} />)}</div>
              </div>
            </div>
          )}
        </section>
      </main>

      {modal && (
        <div className="modal" onClick={() => setModal(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <p>{modal.msg}</p>
            {modal.url && <img src={modal.url} alt={modal.name} />}
            <button className="primary" onClick={() => setModal(null)}>닫기</button>
          </div>
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
