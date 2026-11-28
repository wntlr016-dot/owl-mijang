import React, { useMemo } from "react";
import { Owl, Kim, INK, star } from "./chars.jsx";

export const W = 1080, H = 1350;
export const FONT = "'Jua', 'Noto Sans KR', sans-serif";

export const themeFor = (key, market) => {
  const t = THEMES[key] || THEMES.flat;
  return market === "kr" ? { ...t, chip: `퇴근길 국장 · ${t.name.replace("장", "")}`, dusk: true } : t;
};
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
  texts.push({ t: theme.chip, x: 56 + chipW / 2, y: 74, fs: chipFs, fill: "#fff", role: "chip" });
  const pg = `${idx + 1}/${total}`, pgW = est(pg, 30) + 48;
  texts.push({ t: pg, x: W - 56 - pgW / 2, y: 74, fs: 30, fill: INK });

  const tf = fit(cut.title || " ", 960, [70, 62, 54, 48], 2);
  const tlh = tf.fs * 1.22, ty = 172;
  const highlights = [];
  tf.lines.forEach((l, i) => {
    const y = ty + i * tlh, w = est(l, tf.fs);
    texts.push({ t: l, x: W / 2, y, fs: tf.fs, fill: INK, role: "title" });
    if (l.trim()) highlights.push({ x: W / 2 - w / 2 - 14, y: y + tf.fs * 0.14, w: w + 28, h: tf.fs * 0.34 });
  });
  const titleBottom = ty + (tf.lines.length - 1) * tlh + tf.fs * 0.55;

  const bubbles = [], chars = [];
  const mkBubble = (who, line, cxWant, top, maxW, sizes, maxLines, minW, capW) => {
    if (!String(line || "").trim()) return null;
    const f = fit(line, maxW, sizes, maxLines);
    const lh = f.fs * 1.32;
    const bw = clamp(Math.max(...f.lines.map((l) => est(l, f.fs))) + 110, minW, capW);
    const bh = f.lines.length * lh + 80;
    const bx = clamp(cxWant - bw / 2, 36, W - 36 - bw);
    f.lines.forEach((l, i) => texts.push({ t: l, x: bx + bw / 2, y: top + (bh - f.lines.length * lh) / 2 + lh * (i + 0.5), fs: f.fs, fill: INK, who }));
    return { x: bx, y: top, w: bw, h: bh, who };
  };

  if (cut.cast === "both") {
    const b1 = mkBubble("owl", cut.owl.line, 285, titleBottom + 36, 390, [44, 40, 36, 32], 4, 280, 480);
    const b2 = mkBubble("kim", cut.kim.line, 795, titleBottom + 84, 390, [44, 40, 36, 32], 4, 280, 480);
    const bottom = Math.max(b1 ? b1.y + b1.h : 0, b2 ? b2.y + b2.h : 0);
    const y = Math.max(680, bottom + 52 - 96);
    const s = Math.min(0.94, (1206 - y) / 556);
    chars.push({ who: "owl", expr: cut.owl.expr, x: 272 - 250 * s, y, s });
    chars.push({ who: "kim", expr: cut.kim.expr, x: 818 - 250 * s, y, s });
    if (b1) bubbles.push({ ...b1, tip: [280 + 20, Math.min(b1.y + b1.h + 52, y + 120 * s)] });
    if (b2) bubbles.push({ ...b2, tip: [812 - 20, Math.min(b2.y + b2.h + 52, y + 120 * s)] });
  } else {
    const who = cut.cast === "kim" ? "kim" : "owl";
    const b = mkBubble(who, cut[who].line, W / 2, titleBottom + 42, 820, [52, 46, 40, 36], 4, 380, 980);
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
    texts.push({ t: x, x: cx + sw / 2, y: 1258, fs: tfs, fill, role: "ticker", seg: [cx, cx + sw] });
    cx += sw;
    if (i < segs.length - 1) dividers.push(cx);
  });
  texts.push({ t: "밤새미 & 김출근의 시황툰" + (asof ? " · " + asof : ""), x: W / 2, y: 1323, fs: 22, fill: INK, op: 0.45 });

  return { texts, highlights, bubbles, chars, chipW, pgW, dividers };
}

export const TREND = {
  down: "M-20 440 L170 410 L300 540 L460 500 L620 690 L790 650 L1100 890",
  up: "M-20 890 L170 920 L300 790 L460 830 L620 640 L790 680 L1100 440",
  flat: "M-20 660 L170 620 L300 700 L460 640 L620 700 L790 630 L1100 680",
};


/* ---------- 장소 배경 (연한 선화) ---------- */
export const BG_LIST = [["none", "없음"], ["subway", "출근길 지하철"], ["office", "사무실"], ["bedroom", "새벽 침실"], ["cafe", "카페"], ["rain", "비 오는 거리"], ["night_subway", "퇴근길 지하철(저녁)"], ["dusk_street", "노을 진 퇴근길"]];
const BG_AUTO = { subway_blank: "subway", office_peek: "office", lunch: "office", laptop: "office", bed_shock: "bedroom", blanket_hide: "bedroom", sleepy: "bedroom", coffee: "cafe", umbrella: "rain", crying: "rain" };
export function resolveBg(cut) {
  const b = cut.bg || "none";
  if (b !== "auto") return b;
  const keys = [];
  if (cut.cast !== "owl") keys.push(cut.kim.expr);
  if (cut.cast !== "kim") keys.push(cut.owl.expr);
  for (const k of keys) if (BG_AUTO[k]) return BG_AUTO[k];
  return "none";
}
const BL = { fill: "#fff", fillOpacity: 0.55, stroke: INK, strokeOpacity: 0.22, strokeWidth: 5, strokeLinejoin: "round", strokeLinecap: "round" };
const BS = { fill: "none", stroke: INK, strokeOpacity: 0.22, strokeWidth: 5, strokeLinecap: "round", strokeLinejoin: "round" };
function Backdrop({ kind, P }) {
  if (kind === "subway") return (
    <g>
      <rect x={0} y={560} width={W} height={640} fill="#fff" opacity={0.35} />
      <path d="M0 600 L1080 600" {...BS} strokeWidth={10} />
      {[150, 330, 750, 930].map((x) => <g key={x}><path d={`M${x} 600 L${x} 640`} {...BS} /><circle cx={x} cy={662} r={22} {...BS} /></g>)}
      {[60, 400, 740].map((x) => <rect key={x} x={x} y={700} width={280} height={180} rx={36} {...BL} fill="#E6F1FB" />)}
      {[60, 400, 740].map((x) => <path key={x} d={`M${x + 40} ${740} L${x + 110} ${700}`} {...BS} strokeOpacity={0.12} strokeWidth={14} />)}
      <rect x={40} y={1010} width={1000} height={70} rx={30} {...BL} fill={P} fillOpacity={0.12} />
      <path d="M40 600 L40 1190 M1040 600 L1040 1190" {...BS} strokeWidth={8} />
      <path d="M0 1192 L1080 1192" {...BS} />
    </g>
  );
  if (kind === "office") return (
    <g>
      <rect x={70} y={570} width={270} height={300} rx={10} {...BL} fill="#EAF4FF" />
      {[610, 650, 690, 730, 770, 810].map((y) => <path key={y} d={`M84 ${y} L326 ${y}`} {...BS} strokeWidth={4} />)}
      <circle cx={930} cy={650} r={62} {...BL} />
      <path d="M930 650 L930 610 M930 650 L898 668" {...BS} strokeWidth={6} />
      <rect x={0} y={880} width={W} height={300} fill="#fff" opacity={0.3} />
      {[0, 270, 540, 810].map((x) => <rect key={x} x={x + 10} y={880} width={250} height={300} rx={14} {...BL} fill={P} fillOpacity={0.08} />)}
      <path d="M960 1180 L950 1100 L1030 1100 L1020 1180 Z" {...BL} fill="#F3E3D3" />
      <path d="M990 1100 C 960 1040 940 1020 950 990 M990 1100 C 1000 1030 1030 1010 1040 990 M990 1100 C 990 1040 990 1010 995 980" {...BS} stroke="#5E9E6E" strokeOpacity={0.5} strokeWidth={8} />
    </g>
  );
  if (kind === "bedroom") return (
    <g>
      <rect x={0} y={560} width={W} height={640} fill="#3B3F6B" opacity={0.08} />
      <rect x={80} y={590} width={330} height={260} rx={14} {...BL} fill="#2F3560" fillOpacity={0.55} />
      <path d="M245 590 L245 850 M80 720 L410 720" {...BS} stroke="#fff" strokeOpacity={0.6} strokeWidth={6} />
      <path d="M180 640 A44 44 0 1 0 214 704 A34 34 0 1 1 180 640 Z" fill="#FFE9A8" opacity={0.95} />
      {[[320, 640], [360, 690], [300, 790], [130, 780]].map(([x, y], i) => <path key={i} d={star(x, y, 10, 4)} fill="#FFE9A8" />)}
      <path d="M60 580 Q90 720 60 870 M430 580 Q400 720 430 870" {...BS} stroke={P} strokeOpacity={0.35} strokeWidth={14} />
      <rect x={880} y={1040} width={140} height={150} rx={14} {...BL} />
      <path d="M950 1040 L950 900 M900 900 L1000 900 L980 840 L920 840 Z" {...BS} />
      <ellipse cx={950} cy={870} rx={70} ry={50} fill="#FFE9A8" opacity={0.35} />
    </g>
  );
  if (kind === "cafe") return (
    <g>
      {[200, 540, 880].map((x) => <g key={x}><path d={`M${x} 560 L${x} 610`} {...BS} /><path d={`M${x - 46} 650 Q${x} 590 ${x + 46} 650 Z`} {...BL} fill="#FFE9A8" fillOpacity={0.7} /><ellipse cx={x} cy={672} rx={60} ry={18} fill="#FFE9A8" opacity={0.35} /></g>)}
      <rect x={760} y={720} width={260} height={200} rx={16} {...BL} fill="#4B4F45" fillOpacity={0.35} />
      {[760, 800, 840, 880].map((y) => <path key={y} d={`M790 ${y} L${y === 760 ? 960 : 930} ${y}`} {...BS} stroke="#fff" strokeOpacity={0.7} strokeWidth={6} />)}
      <rect x={0} y={1080} width={W} height={110} fill="#E8C9A0" opacity={0.35} />
      <path d="M0 1080 L1080 1080" {...BS} />
      {[100, 180].map((x) => <path key={x} d={`M${x} 1080 L${x + 8} 1020 L${x + 52} 1020 L${x + 60} 1080`} {...BL} />)}
    </g>
  );
  if (kind === "rain") return (
    <g>
      <rect x={0} y={560} width={W} height={640} fill="#6C7A91" opacity={0.08} />
      {[[160, 600, 1.2], [520, 580, 1.5], [880, 610, 1.1]].map(([x, y, sc], i) => (
        <path key={i} transform={`translate(${x} ${y}) scale(${sc})`} d="M-70 20 C -90 20 -90 -10 -66 -12 C -64 -40 -20 -46 -8 -22 C 10 -44 56 -36 54 -6 C 80 -6 82 20 60 20 Z" {...BL} fill="#C9D3E2" fillOpacity={0.7} />
      ))}
      {Array.from({ length: 26 }, (_, i) => { const x = 40 + (i * 157) % 1000, y = 680 + ((i * 89) % 420); return <path key={i} d={`M${x} ${y} l-14 34`} stroke="#7FB8E6" strokeWidth={5} strokeLinecap="round" opacity={0.6} />; })}
      {[[200, 1180, 120], [820, 1176, 150]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={14} fill="#BFE0F7" opacity={0.6} />)}
    </g>
  );
  if (kind === "night_subway") return (
    <g>
      <rect x={0} y={560} width={W} height={640} fill="#fff" opacity={0.3} />
      <path d="M0 600 L1080 600" {...BS} strokeWidth={10} />
      {[150, 330, 750, 930].map((x) => <g key={x}><path d={`M${x} 600 L${x} 640`} {...BS} /><circle cx={x} cy={662} r={22} {...BS} /></g>)}
      {[60, 400, 740].map((x) => (
        <g key={x}>
          <rect x={x} y={700} width={280} height={180} rx={36} {...BL} fill="#2E3358" fillOpacity={0.75} />
          {[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={x + 30 + k * 40} y={790 - ((k * 37) % 50)} width={22} height={90 - ((k * 37) % 50)} fill="#4A5080" />)}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <circle key={k} cx={x + 40 + ((k * 61) % 210)} cy={730 + ((k * 23) % 60)} r={4} fill="#FFE9A8" />)}
        </g>
      ))}
      <rect x={40} y={1010} width={1000} height={70} rx={30} {...BL} fill={P} fillOpacity={0.12} />
      <path d="M40 600 L40 1190 M1040 600 L1040 1190" {...BS} strokeWidth={8} />
      <path d="M0 1192 L1080 1192" {...BS} />
    </g>
  );
  if (kind === "dusk_street") return (
    <g>
      <rect x={0} y={560} width={W} height={640} fill="#FFB38A" opacity={0.18} />
      <circle cx={540} cy={900} r={150} fill="#FF9E6B" opacity={0.35} />
      {[[30, 720, 150, 470], [190, 640, 120, 550], [320, 780, 110, 410], [650, 700, 130, 490], [790, 620, 140, 570], [940, 760, 120, 430]].map(([x, y, w, h], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={h} {...BL} fill="#8C7AA8" fillOpacity={0.28} />
          {Array.from({ length: 8 }, (_, k) => <rect key={k} x={x + 18 + (k % 3) * (w / 3.4)} y={y + 30 + Math.floor(k / 3) * 70} width={18} height={26} fill="#FFE9A8" opacity={(k + i) % 3 ? 0.9 : 0.25} />)}
        </g>
      ))}
      <path d="M0 1192 L1080 1192" {...BS} />
      {[160, 920].map((x) => <g key={x}><path d={`M${x} 1190 L${x} 960`} {...BS} strokeWidth={8} /><path d={`M${x} 960 q30 -20 60 0`} {...BS} /><circle cx={x + 60} cy={970} r={12} fill="#FFE9A8" /></g>)}
    </g>
  );
  return null;
}

export function CutSVG({ cut, theme, ticker, idx, total, id, asof, layer = "full" }) {
  const full = layer === "full", base = full || layer === "base";
  const showChar = (w) => full || layer === "c-" + w;
  const showBub = (w) => full || layer === "b-" + w;
  const lay = useMemo(() => layoutCut(cut, theme, ticker, idx, total, asof), [cut, theme, ticker, idx, total, asof]);
  const P = theme.point;
  const bgKind = resolveBg(cut);
  return (
    <svg id={id} viewBox={`0 0 ${W} ${H}`} width={W} height={H} xmlns="http://www.w3.org/2000/svg" className="cut-svg" role="img" aria-label={`${idx + 1}컷: ${cut.title}`}>
      <defs>
        <pattern id={`dots-${id}`} width="36" height="36" patternUnits="userSpaceOnUse">
          <circle cx="18" cy="18" r="2.8" fill={P} opacity="0.16" />
        </pattern>
      </defs>
      {base && <>
      <rect width={W} height={H} fill={theme.bg} />
      <rect width={W} height={H} fill={`url(#dots-${id})`} />
      {theme.dusk && (<>
        <defs><linearGradient id={`dusk-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF9E6B" stopOpacity="0.28" /><stop offset="0.55" stopColor="#FFC7A1" stopOpacity="0.12" /><stop offset="1" stopColor="#FFC7A1" stopOpacity="0" /></linearGradient></defs>
        <rect width={W} height={H} fill={`url(#dusk-${id})`} />
      </>)}
      {bgKind === "none" && <path d={TREND[theme.trend]} fill="none" stroke={P} strokeWidth="18" strokeLinejoin="round" strokeLinecap="round" opacity="0.12" />}
      {bgKind === "none" ? <circle cx={W / 2} cy={930} r={390} fill="#fff" opacity="0.55" /> : <Backdrop kind={bgKind} P={P} />}
      <ellipse cx={W / 2} cy={1196} rx={cut.cast === "both" ? 460 : 300} ry={24} fill={P} opacity="0.13" />

      <rect x={56} y={46} width={lay.chipW} height={56} rx={28} fill={P} />
      <rect x={W - 56 - lay.pgW} y={46} width={lay.pgW} height={56} rx={28} fill="#fff" stroke={INK} strokeWidth="4" />
      {lay.highlights.map((h, i) => (
        <rect key={i} x={h.x} y={h.y} width={h.w} height={h.h} rx={10} fill={P} opacity="0.26" />
      ))}
      </>}

      {lay.chars.filter((c) => showChar(c.who)).map((c, i) => (
        <g key={i} data-char={c.who} transform={`translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) scale(${c.s.toFixed(3)})`}>
          {c.who === "owl" ? <Owl pose={c.expr} accent={P} trend={theme.trend} /> : <Kim pose={c.expr} accent={P} trend={theme.trend} />}
        </g>
      ))}

      {lay.bubbles.filter((b) => showBub(b.who)).map((b, i) => {
        const [tx, ty] = b.tip, by = b.y + b.h;
        const bc = clamp(tx + (tx < W / 2 ? 26 : -26), b.x + 70, b.x + b.w - 70);
        return (
          <g key={i} data-bubble={b.who} data-box={[b.x, b.y, b.w, b.h].map((v) => v.toFixed(1)).join(",")}>
            <path d={bubblePath(b.x + 8, b.y + 10, b.w, b.h)} fill={INK} opacity="0.12" />
            <path d={bubblePath(b.x, b.y, b.w, b.h)} fill="#fff" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
            <path d={`M${bc - 30} ${by - 12} L${bc - 30} ${by + 1} Q${(bc + tx) / 2 - 8} ${(by + ty) / 2} ${tx} ${ty} Q${(bc + tx) / 2 + 12} ${(by + ty) / 2 - 4} ${bc + 30} ${by + 1} L${bc + 30} ${by - 12} Z`} fill="#fff" />
            <path d={`M${bc - 30} ${by + 1} Q${(bc + tx) / 2 - 8} ${(by + ty) / 2} ${tx} ${ty} Q${(bc + tx) / 2 + 12} ${(by + ty) / 2 - 4} ${bc + 30} ${by + 1}`} fill="none" stroke={INK} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
          </g>
        );
      })}

      {base && <rect x={50} y={1218} width={980} height={80} rx={40} fill={INK} />}
      {base && lay.dividers.map((x, i) => (
        <path key={i} d={`M${x} 1240 L${x} 1276`} stroke="#fff" strokeWidth="3" opacity="0.3" strokeLinecap="round" />
      ))}

      {lay.texts.filter((t) => (t.who ? showBub(t.who) : base)).map((t, i) => (
        <text key={i} data-tx="1" data-role={t.role || ""} data-who={t.who || ""} data-seg={t.seg ? t.seg.map((v) => v.toFixed(1)).join(",") : ""} x={t.x} y={t.y} fontSize={t.fs} fill={t.fill} opacity={t.op ?? 1} textAnchor={t.anchor || "middle"} dominantBaseline="central" fontFamily={FONT}>
          {t.t}
        </text>
      ))}
    </svg>
  );
}



/* ---------- 정보 카드 (숫자 정리 / 오늘 일정) ---------- */
export const CARD_DEFAULT = {
  numbers: { on: true, title: "오늘의 지수 정리", text: "" },
  schedule: { on: false, title: "오늘 밤 체크할 일정", text: "" },
};
export const parseRows = (text, n) =>
  String(text || "").split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((r) => r[0]).slice(0, 8).map((r) => { while (r.length < n) r.push(""); return r.slice(0, n); });
export const rowsToText = (rows) => (Array.isArray(rows) ? rows : []).map((r) => (Array.isArray(r) ? r : [r]).map((x) => String(x ?? "")).join(" | ")).join("\n");

export function buildSlides(cuts, cards) {
  const out = cuts.map((c, i) => ({ kind: "cut", cut: c, ci: i }));
  if (cards && cards.numbers && cards.numbers.on) out.push({ kind: "numbers", card: cards.numbers });
  if (cards && cards.schedule && cards.schedule.on) out.push({ kind: "schedule", card: cards.schedule });
  return out;
}
// 지수·가격 값은 소수점 없이 반올림(퍼센트·bp 같은 변동 칸은 그대로)
export const noDecimal = (v) => {
  const m = String(v).trim().match(/^([+-]?)([\d,]+)\.(\d+)(\D*)$/);
  if (!m || /%|bp/i.test(m[4])) return v;
  const n = Math.round(parseFloat(m[2].replace(/,/g, "") + "." + m[3]));
  return m[1] + n.toLocaleString("en-US") + m[4];
};
const chgColor = (v) => (/^[-−▼]/.test(v) ? "#1E88E5" : /^[+▲]/.test(v) ? "#E53935" : "#8A817C");

export function layoutCard(kind, card, theme, idx, total, asof) {
  const texts = [], rects = [], lines = [];
  const chip = kind === "numbers" ? "지수 정리" : "오늘 일정";
  const chipW = est(chip, 28) + 52;
  texts.push({ t: chip, x: 56 + chipW / 2, y: 74, fs: 28, fill: "#fff" });
  const pg = `${idx + 1}/${total}`, pgW = est(pg, 30) + 48;
  texts.push({ t: pg, x: W - 56 - pgW / 2, y: 74, fs: 30, fill: INK });
  const tf = fit(card.title || " ", 960, [70, 62, 54], 1);
  const tw = est(tf.lines[0], tf.fs);
  texts.push({ t: tf.lines[0], x: W / 2, y: 180, fs: tf.fs, fill: INK, role: "title" });
  const highlights = [{ x: W / 2 - tw / 2 - 14, y: 180 + tf.fs * 0.14, w: tw + 28, h: tf.fs * 0.34 }];
  const cols = kind === "numbers" ? 3 : 2;
  const rows = parseRows(card.text, cols);
  const top = 290, panelH = 830;
  const rowH = rows.length ? Math.min(118, (panelH - 40) / rows.length) : 118;
  const fs = Math.min(46, Math.floor(rowH * 0.42));
  rows.forEach((r, i) => {
    const cy = top + 20 + rowH * (i + 0.5);
    if (i) lines.push(top + 20 + rowH * i);
    if (kind === "numbers") {
      const lf = fit(r[0], 330, [fs, fs - 6, fs - 12], 1).fs;
      texts.push({ t: r[0], x: 120, y: cy, fs: lf, fill: INK, anchor: "start" });
      let cw = 0;
      if (r[2]) {
        const cf = Math.min(fs - 4, 38);
        cw = Math.max(150, est(r[2], cf) + 40);
        rects.push({ x: 960 - cw, y: cy - cf * 0.8, w: cw, h: cf * 1.6, fill: chgColor(r[2]) });
        texts.push({ t: r[2], x: 960 - cw / 2, y: cy, fs: cf, fill: "#fff", role: "pill" });
      }
      const vx = Math.min(740, 960 - cw - 24);
      r[1] = noDecimal(r[1]);
      const vf = fit(r[1], Math.max(120, vx - 470), [fs, fs - 6, fs - 12, fs - 18], 1).fs;
      texts.push({ t: r[1], x: vx, y: cy, fs: vf, fill: INK, anchor: "end" });
    } else {
      const tf2 = Math.min(fs - 4, 36), tw2 = Math.max(150, est(r[0], tf2) + 40);
      rects.push({ x: 110, y: cy - tf2 * 0.8, w: tw2, h: tf2 * 1.6, fill: theme.point });
      texts.push({ t: r[0], x: 110 + tw2 / 2, y: cy, fs: tf2, fill: "#fff", role: "pill" });
      const x0 = 110 + tw2 + 28, mf = fit(r[1], 960 - x0, [fs, fs - 6, fs - 12, fs - 18], 1).fs;
      texts.push({ t: r[1], x: x0, y: cy, fs: mf, fill: INK, anchor: "start" });
    }
  });
  if (!rows.length) texts.push({ t: kind === "numbers" ? "라벨 | 값 | 변동 형식으로 입력하세요" : "시간 | 내용 형식으로 입력하세요", x: W / 2, y: top + panelH / 2, fs: 36, fill: INK, op: 0.4 });
  texts.push({ t: "밤새미 & 김출근의 시황툰" + (asof ? " · " + asof : ""), x: W / 2, y: 1323, fs: 22, fill: INK, op: 0.45 });
  return { texts, rects, lines, highlights, chipW, pgW, top, panelH };
}

export function CardSVG({ kind, card, theme, idx, total, id, asof }) {
  const lay = useMemo(() => layoutCard(kind, card, theme, idx, total, asof), [kind, card, theme, idx, total, asof]);
  const P = theme.point;
  return (
    <svg id={id} viewBox={`0 0 ${W} ${H}`} width={W} height={H} xmlns="http://www.w3.org/2000/svg" className="cut-svg" role="img" aria-label={card.title}>
      <defs>
        <pattern id={`dots-${id}`} width="36" height="36" patternUnits="userSpaceOnUse"><circle cx="18" cy="18" r="2.8" fill={P} opacity="0.16" /></pattern>
      </defs>
      <rect width={W} height={H} fill={theme.bg} />
      <rect width={W} height={H} fill={`url(#dots-${id})`} />
      {theme.dusk && (<>
        <defs><linearGradient id={`dusk-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF9E6B" stopOpacity="0.28" /><stop offset="0.55" stopColor="#FFC7A1" stopOpacity="0.12" /><stop offset="1" stopColor="#FFC7A1" stopOpacity="0" /></linearGradient></defs>
        <rect width={W} height={H} fill={`url(#dusk-${id})`} />
      </>)}
      <rect x={56} y={46} width={lay.chipW} height={56} rx={28} fill={P} />
      <rect x={W - 56 - lay.pgW} y={46} width={lay.pgW} height={56} rx={28} fill="#fff" stroke={INK} strokeWidth="4" />
      {lay.highlights.map((h, i) => <rect key={i} x={h.x} y={h.y} width={h.w} height={h.h} rx={10} fill={P} opacity="0.26" />)}
      <rect x={78} y={lay.top + 10} width={924} height={lay.panelH} rx={40} fill={INK} opacity="0.1" />
      <rect data-panel="1" x={70} y={lay.top} width={924} height={lay.panelH} rx={40} fill="#fff" stroke={INK} strokeWidth="6" />
      {lay.lines.map((y, i) => <path key={i} d={`M110 ${y} L954 ${y}`} stroke={INK} strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" opacity="0.35" />)}
      {lay.rects.map((r, i) => <rect key={i} data-pill="1" x={r.x} y={r.y} width={r.w} height={r.h} rx={r.h / 2} fill={r.fill} />)}
      <g transform={`translate(${kind === "numbers" ? 870 : 860} 1060) scale(0.36)`}>
        {kind === "numbers" ? <Owl pose="chart" accent={P} trend={theme.trend} /> : <Kim pose="office_peek" accent={P} trend={theme.trend} />}
      </g>
      {lay.texts.map((t, i) => (
        <text key={i} data-tx="1" data-role={t.role || ""} data-who={t.who || ""} data-seg={t.seg ? t.seg.map((v) => v.toFixed(1)).join(",") : ""} x={t.x} y={t.y} fontSize={t.fs} fill={t.fill} opacity={t.op ?? 1} textAnchor={t.anchor || "middle"} dominantBaseline="central" fontFamily={FONT}>{t.t}</text>
      ))}
    </svg>
  );
}

export function SlideSVG({ slide, theme, ticker, idx, total, id, asof, layer }) {
  return slide.kind === "cut"
    ? <CutSVG id={id} cut={slide.cut} theme={theme} ticker={ticker} idx={idx} total={total} asof={asof} layer={layer} />
    : <CardSVG id={id} kind={slide.kind} card={slide.card} theme={theme} idx={idx} total={total} asof={asof} />;
}
export function slideLayout(slide, theme, ticker, idx, total, asof) {
  return slide.kind === "cut" ? layoutCut(slide.cut, theme, ticker, idx, total, asof) : layoutCard(slide.kind, slide.card, theme, idx, total, asof);
}
export function cardsFromJson(c) {
  const n = c && c.numbers, s = c && c.schedule;
  return {
    numbers: { on: !!(n && Array.isArray(n.rows) && n.rows.length), title: (n && n.title) || CARD_DEFAULT.numbers.title, text: rowsToText(n && n.rows) },
    schedule: { on: !!(s && Array.isArray(s.rows) && s.rows.length), title: (s && s.title) || CARD_DEFAULT.schedule.title, text: rowsToText(s && s.rows) },
  };
}
