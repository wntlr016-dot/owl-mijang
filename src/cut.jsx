import React, { useMemo } from "react";
import { Owl, Kim, INK } from "./chars.jsx";

export const W = 1080, H = 1350;
export const FONT = "'Jua', 'Noto Sans KR', sans-serif";

export const THEMES = {
  bull: { key: "bull", name: "상승장", bg: "#FFF0F0", point: "#E53935", chip: "상승장 브리핑", trend: "up" },
  bear: { key: "bear", name: "하락장", bg: "#EEF6FF", point: "#1E88E5", chip: "하락장 브리핑", trend: "down" },
  flat: { key: "flat", name: "보합장", bg: "#FFFBEB", point: "#F59E0B", chip: "보합장 브리핑", trend: "flat" },
};


/* ---------- 텍스트 폭 추정 & 줄바꿈 (미리보기/PNG 공용) ---------- */
export function est(str, fs) {
  let w = 0;
  for (const ch of str) {
    if (/[ᄀ-ᇿ㄰-㆏가-힯一-鿿]/.test(ch)) w += 0.94;
    else if (ch === " ") w += 0.3;
    else if (/[A-Z0-9%$&]/.test(ch)) w += 0.62;
    else if (/[a-z]/.test(ch)) w += 0.52;
    else w += 0.42;
  }
  return w * fs;
}
export function wrap(text, maxW, fs) {
  const out = [];
  for (const para of String(text || "").split("\n")) {
    let line = "";
    for (const word of para.split(" ")) {
      const cand = line ? line + " " + word : word;
      if (est(cand, fs) <= maxW) { line = cand; continue; }
      if (line) out.push(line);
      if (est(word, fs) <= maxW) line = word;
      else {
        let chunk = "";
        for (const ch of word) {
          if (est(chunk + ch, fs) > maxW) { out.push(chunk); chunk = ch; } else chunk += ch;
        }
        line = chunk;
      }
    }
    out.push(line);
  }
  return out;
}
export function fit(text, maxW, sizes, maxLines) {
  let r;
  for (const fs of sizes) {
    r = { fs, lines: wrap(text, maxW, fs) };
    if (r.lines.length <= maxLines) return r;
  }
  return r;
}

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function bubblePath(x, y, w, h) {
  const r = Math.min(52, h / 2 - 4), cx = x + w / 2, cy = y + h / 2;
  return `M${x + r} ${y} Q${cx} ${y - 7} ${x + w - r} ${y} Q${x + w} ${y} ${x + w} ${y + r} Q${x + w + 7} ${cy} ${x + w} ${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} Q${cx} ${y + h + 7} ${x + r} ${y + h} Q${x} ${y + h} ${x} ${y + h - r} Q${x - 7} ${cy} ${x} ${y + r} Q${x} ${y} ${x + r} ${y} Z`;
}

/* ---------- 컷 레이아웃 (미리보기와 PNG가 같은 값을 씀) ---------- */
export function layoutCut(cut, theme, ticker, idx, total, asof) {
  const texts = [];
  const chipFs = 28, chipW = est(theme.chip, chipFs) + 52;
  texts.push({ t: theme.chip, x: 56 + chipW / 2, y: 74, fs: chipFs, fill: "#fff" });
  const pg = `${idx + 1}/${total}`, pgW = est(pg, 30) + 48;
  texts.push({ t: pg, x: W - 56 - pgW / 2, y: 74, fs: 30, fill: INK });

  const tf = fit(cut.title || " ", 960, [70, 62, 54, 48], 2);
  const tlh = tf.fs * 1.22, ty = 172;
  const highlights = [];
  tf.lines.forEach((l, i) => {
    const y = ty + i * tlh, w = est(l, tf.fs);
    texts.push({ t: l, x: W / 2, y, fs: tf.fs, fill: INK });
    if (l.trim()) highlights.push({ x: W / 2 - w / 2 - 14, y: y + tf.fs * 0.14, w: w + 28, h: tf.fs * 0.34 });
  });
  const titleBottom = ty + (tf.lines.length - 1) * tlh + tf.fs * 0.55;

  const bubbles = [], chars = [];
  const mkBubble = (line, cxWant, top, maxW, sizes, maxLines, minW, capW) => {
    if (!String(line || "").trim()) return null;
    const f = fit(line, maxW, sizes, maxLines);
    const lh = f.fs * 1.32;
    const bw = clamp(Math.max(...f.lines.map((l) => est(l, f.fs))) + 110, minW, capW);
    const bh = f.lines.length * lh + 80;
    const bx = clamp(cxWant - bw / 2, 36, W - 36 - bw);
    f.lines.forEach((l, i) => texts.push({ t: l, x: bx + bw / 2, y: top + (bh - f.lines.length * lh) / 2 + lh * (i + 0.5), fs: f.fs, fill: INK }));
    return { x: bx, y: top, w: bw, h: bh };
  };

  if (cut.cast === "both") {
    const b1 = mkBubble(cut.owl.line, 285, titleBottom + 36, 390, [44, 40, 36, 32], 4, 280, 480);
    const b2 = mkBubble(cut.kim.line, 795, titleBottom + 84, 390, [44, 40, 36, 32], 4, 280, 480);
    const bottom = Math.max(b1 ? b1.y + b1.h : 0, b2 ? b2.y + b2.h : 0);
    const y = Math.max(680, bottom + 52 - 96);
    const s = Math.min(0.94, (1206 - y) / 556);
    chars.push({ who: "owl", expr: cut.owl.expr, x: 272 - 250 * s, y, s });
    chars.push({ who: "kim", expr: cut.kim.expr, x: 818 - 250 * s, y, s });
    if (b1) bubbles.push({ ...b1, tip: [280 + 20, Math.min(b1.y + b1.h + 52, y + 120 * s)] });
    if (b2) bubbles.push({ ...b2, tip: [812 - 20, Math.min(b2.y + b2.h + 52, y + 120 * s)] });
  } else {
    const who = cut.cast === "kim" ? "kim" : "owl";
    const b = mkBubble(cut[who].line, W / 2, titleBottom + 42, 820, [52, 46, 40, 36], 4, 380, 980);
    const bottom = b ? b.y + b.h : titleBottom;
    const y = Math.max(648, bottom + 58 - 100);
    const s = Math.min(1, (1206 - y) / 556);
    chars.push({ who, expr: cut[who].expr, x: W / 2 - 250 * s, y, s });
    if (b) bubbles.push({ ...b, tip: [W / 2 - 20, Math.min(b.y + b.h + 58, y + 115 * s)] });
  }

  const segs = String(ticker || "").split("|").map((s) => s.trim()).filter(Boolean);
  const pad = 34, ws = segs.map((x) => Math.max(1, est(x, 1)));
  const sumW = ws.reduce((a, b) => a + b, 0) || 1;
  const tfs = Math.max(16, Math.min(32, Math.floor((960 - pad * segs.length) / sumW)));
  const extra = (960 - ws.reduce((a, w) => a + w * tfs + pad, 0)) / Math.max(1, segs.length);
  let cx = 60;
  const dividers = [];
  segs.forEach((x, i) => {
    const sw = ws[i] * tfs + pad + extra;
    const fill = /-\s?\d|▼/.test(x) ? "#8CC4FF" : /\+\s?\d|▲/.test(x) ? "#FF9C9C" : "#FFFFFF";
    texts.push({ t: x, x: cx + sw / 2, y: 1258, fs: tfs, fill });
    cx += sw;
    if (i < segs.length - 1) dividers.push(cx);
  });
  texts.push({ t: "밤새미 & 김출근의 미장 시황툰" + (asof ? " · " + asof : ""), x: W / 2, y: 1323, fs: 22, fill: INK, op: 0.45 });

  return { texts, highlights, bubbles, chars, chipW, pgW, dividers };
}

export const TREND = {
  down: "M-20 440 L170 410 L300 540 L460 500 L620 690 L790 650 L1100 890",
  up: "M-20 890 L170 920 L300 790 L460 830 L620 640 L790 680 L1100 440",
  flat: "M-20 660 L170 620 L300 700 L460 640 L620 700 L790 630 L1100 680",
};

export function CutSVG({ cut, theme, ticker, idx, total, id, asof }) {
  const lay = useMemo(() => layoutCut(cut, theme, ticker, idx, total, asof), [cut, theme, ticker, idx, total, asof]);
  const P = theme.point;
  return (
    <svg id={id} viewBox={`0 0 ${W} ${H}`} width={W} height={H} xmlns="http://www.w3.org/2000/svg" className="cut-svg" role="img" aria-label={`${idx + 1}컷: ${cut.title}`}>
      <defs>
        <pattern id={`dots-${id}`} width="36" height="36" patternUnits="userSpaceOnUse">
          <circle cx="18" cy="18" r="2.8" fill={P} opacity="0.16" />
        </pattern>
      </defs>
      <rect width={W} height={H} fill={theme.bg} />
      <rect width={W} height={H} fill={`url(#dots-${id})`} />
      <path d={TREND[theme.trend]} fill="none" stroke={P} strokeWidth="18" strokeLinejoin="round" strokeLinecap="round" opacity="0.12" />
      <circle cx={W / 2} cy={930} r={390} fill="#fff" opacity="0.55" />
      <ellipse cx={W / 2} cy={1196} rx={cut.cast === "both" ? 460 : 300} ry={24} fill={P} opacity="0.13" />

      <rect x={56} y={46} width={lay.chipW} height={56} rx={28} fill={P} />
      <rect x={W - 56 - lay.pgW} y={46} width={lay.pgW} height={56} rx={28} fill="#fff" stroke={INK} strokeWidth="4" />
      {lay.highlights.map((h, i) => (
        <rect key={i} x={h.x} y={h.y} width={h.w} height={h.h} rx={10} fill={P} opacity="0.26" />
      ))}

      {lay.chars.map((c, i) => (
        <g key={i} transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) scale(${c.s.toFixed(3)})`}>
          {c.who === "owl" ? <Owl pose={c.expr} accent={P} trend={theme.trend} /> : <Kim pose={c.expr} accent={P} trend={theme.trend} />}
        </g>
      ))}

      {lay.bubbles.map((b, i) => {
        const [tx, ty] = b.tip, by = b.y + b.h;
        const bc = clamp(tx + (tx < W / 2 ? 26 : -26), b.x + 70, b.x + b.w - 70);
        return (
          <g key={i}>
            <path d={bubblePath(b.x + 8, b.y + 10, b.w, b.h)} fill={INK} opacity="0.12" />
            <path d={bubblePath(b.x, b.y, b.w, b.h)} fill="#fff" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
            <path d={`M${bc - 30} ${by - 12} L${bc - 30} ${by + 1} Q${(bc + tx) / 2 - 8} ${(by + ty) / 2} ${tx} ${ty} Q${(bc + tx) / 2 + 12} ${(by + ty) / 2 - 4} ${bc + 30} ${by + 1} L${bc + 30} ${by - 12} Z`} fill="#fff" />
            <path d={`M${bc - 30} ${by + 1} Q${(bc + tx) / 2 - 8} ${(by + ty) / 2} ${tx} ${ty} Q${(bc + tx) / 2 + 12} ${(by + ty) / 2 - 4} ${bc + 30} ${by + 1}`} fill="none" stroke={INK} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
          </g>
        );
      })}

      <rect x={50} y={1218} width={980} height={80} rx={40} fill={INK} />
      {lay.dividers.map((x, i) => (
        <path key={i} d={`M${x} 1240 L${x} 1276`} stroke="#fff" strokeWidth="3" opacity="0.3" strokeLinecap="round" />
      ))}

      {lay.texts.map((t, i) => (
        <text key={i} data-tx="1" x={t.x} y={t.y} fontSize={t.fs} fill={t.fill} opacity={t.op ?? 1} textAnchor="middle" dominantBaseline="central" fontFamily={FONT}>
          {t.t}
        </text>
      ))}
    </svg>
  );
}

