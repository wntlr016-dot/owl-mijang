import React from "react";
import { createRoot } from "react-dom/client";
import { themeFor, SlideSVG, buildSlides, cardsFromJson } from "./cut.jsx";
import { ANIM } from "./chars.jsx";
const d = window.TODAY;
const q = new URLSearchParams(location.search);
const i = +(q.get("i") || 0);
// 릴스용: 부위 애니메이션(anim=blink,talk,alt), 바뀌기 전 표정(from=1 → cut[who].from)
(q.get("anim") || "").split(",").filter(Boolean).forEach((k) => { ANIM[k] = true; });
if (q.get("from") && d.cuts[i]) ["owl", "kim"].forEach((w) => { const c = d.cuts[i][w]; if (c && c.from) c.expr = c.from; });
const layer = q.get("layer") || "full";
if (layer !== "full") document.documentElement.style.background = document.body.style.background = "transparent";
const theme = themeFor(d.theme, d.market);
const slides = buildSlides(d.cuts, cardsFromJson(d.cards));
window.SLIDE_COUNT = slides.length;
createRoot(document.getElementById("root")).render(
  <SlideSVG id={`s-${i}`} slide={slides[i]} theme={theme} ticker={d.ticker} idx={i} total={slides.length} asof={d.asof} layer={layer} />
);

// ---------- 레이아웃 검사 (?check=1) : 결과를 <pre id="check">에 JSON으로 ----------
const box = (el, svg) => {
  const r = el.getBoundingClientRect(), o = svg.getBoundingClientRect();
  return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height };
};
const inter = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
const shrink = (b, k = 0.18) => ({ x: b.x + 2, y: b.y + b.h * k, w: b.w - 4, h: b.h * (1 - 2 * k) });
const inside = (b, o, pad = 0) => b.x >= o.x + pad - 0.5 && b.y >= o.y + pad - 0.5 && b.x + b.w <= o.x + o.w - pad + 0.5 && b.y + b.h <= o.y + o.h - pad + 0.5;

function runCheck() {
  const svg = document.querySelector("svg.cut-svg");
  const errors = [], warnings = [];
  const page = { x: 0, y: 0, w: 1080, h: 1350 };
  const texts = [...svg.querySelectorAll("text[data-tx]")].filter((el) => el.textContent.trim()).map((el) => ({ el, t: el.textContent, role: el.dataset.role, who: el.dataset.who, seg: el.dataset.seg, b: box(el, svg) }));
  const bubbles = [...svg.querySelectorAll("[data-bubble]")].map((g) => { const [x, y, w, h] = g.dataset.box.split(",").map(Number); return { who: g.dataset.bubble, b: { x, y, w, h } }; });
  const chars = [...svg.querySelectorAll("[data-char]")].map((g) => ({ who: g.dataset.char, b: box(g, svg) }));
  const pills = [...svg.querySelectorAll("[data-pill]")].map((r) => box(r, svg));
  const panel = svg.querySelector("[data-panel]");
  const nm = (t) => `"${t.t}"`;
  texts.forEach((t) => { if (!inside(t.b, page, 16)) errors.push(`화면 밖으로 나간 글자 ${nm(t)}`); });
  texts.filter((t) => t.who).forEach((t) => {
    const bb = bubbles.find((b) => b.who === t.who);
    if (bb && !inside(t.b, bb.b, 10)) errors.push(`말풍선(${t.who}) 밖으로 넘친 글자 ${nm(t)}`);
  });
  texts.filter((t) => t.role === "title").forEach((t) => {
    if (t.b.w > 1000) errors.push(`제목이 너무 김 ${nm(t)}`);
    bubbles.forEach((b) => { if (inter(t.b, b.b) > 0) errors.push(`제목과 말풍선이 겹침 ${nm(t)}`); });
  });
  texts.filter((t) => t.role === "ticker").forEach((t) => {
    const [a, z] = t.seg.split(",").map(Number);
    if (t.b.x < a + 4 || t.b.x + t.b.w > z - 4) errors.push(`지수 바 칸을 넘친 글자 ${nm(t)}`);
  });
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    if (inter(shrink(texts[i].b), shrink(texts[j].b)) > 4) errors.push(`글자끼리 겹침 ${nm(texts[i])} / ${nm(texts[j])}`);
  }
  for (let i = 0; i < bubbles.length; i++) for (let j = i + 1; j < bubbles.length; j++) {
    if (inter(bubbles[i].b, bubbles[j].b) > 0) errors.push("말풍선끼리 겹침");
  }
  bubbles.forEach((b) => chars.forEach((c) => {
    const a = inter(b.b, c.b);
    if (a > 0.12 * b.b.w * b.b.h) errors.push(`말풍선(${b.who})이 캐릭터(${c.who})를 많이 가림`);
    else if (a > 0) warnings.push(`말풍선(${b.who})이 캐릭터(${c.who})와 살짝 겹침 — 이미지로 확인`);
  }));
  pills.forEach((p) => texts.filter((t) => t.role !== "pill").forEach((t) => { if (inter(shrink(t.b), p) > 4) errors.push(`변동 칸과 겹친 글자 ${nm(t)}`); }));
  texts.filter((t) => t.role === "pill").forEach((t) => { if (!pills.some((p) => inside(t.b, p, 4))) errors.push(`변동 칸 밖으로 넘친 글자 ${nm(t)}`); });
  if (panel) { const pb = box(panel, svg); texts.filter((t) => t.b.y > pb.y && t.b.y < pb.y + pb.h).forEach((t) => { if (!inside(t.b, pb, 12)) errors.push(`카드 밖으로 넘친 글자 ${nm(t)}`); }); }
  const titles = texts.filter((t) => t.role === "title");
  if (titles.length > 1) warnings.push(`제목이 ${titles.length}줄 — 한 줄로 줄이기 권장`);
  texts.filter((t) => t.role === "ticker").forEach((t) => {
    const fs = +t.el.getAttribute("font-size");
    if (fs < 21) errors.push(`지수 바 글자가 너무 작음(${fs}px) — 지수 바 항목을 줄이거나 짧게 ${nm(t)}`);
  });
  texts.filter((t) => t.who).forEach((t) => { if (+t.el.getAttribute("font-size") < 30) warnings.push(`대사 글자가 작음 ${nm(t)} — 대사를 줄이기 권장`); });
  const out = document.createElement("pre"); out.id = "check";
  out.textContent = JSON.stringify({ slide: i + 1, errors: [...new Set(errors)], warnings: [...new Set(warnings)] });
  document.body.appendChild(out);
}
if (q.get("check")) document.fonts.ready.then(() => setTimeout(runCheck, 300));
