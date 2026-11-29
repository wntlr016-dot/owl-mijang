import React, { useMemo } from "react";
import { Owl, Kim, INK, star } from "./chars.jsx";

export const W = 1080, H = 1350;
export const FONT = "'Jua', 'Noto Sans KR', sans-serif";

export const themeFor = (key, market) => {
  const t = THEMES[key] || THEMES.flat;
  if (market === "kr") return { ...t, chip: `퇴근길 국장 · ${t.name.replace("장", "")}`, dusk: true };
  if (market === "wk") return { ...t, chip: "월요일 · 주말 브리핑" };
  return t;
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


// 정면 표정 → 옆·뒷모습 자동 매핑(마주 보기·오버더숄더용). 대본에 side_*/back_* 를 직접 쓰면 그대로 씀
const OWL_SIDE = { celebrate: "side_happy", wink: "side_happy", shock: "side_shock", dizzy: "side_shock", sigh: "side_sad", umbrella: "side_sad", facepalm: "side_sad", coffee: "side_tired", sleepy: "side_tired", yawn: "side_tired" };
const KIM_SIDE = { happy: "side_happy", group_chat: "side_phone", office_peek: "side_phone", crying: "side_sad", empty_wallet: "side_sad", card_bill: "side_sad", nervous: "side_shock", bed_shock: "side_shock", angry: "side_shock", question: "side_scratch", shrug: "side_scratch" };
const KIM_BACK = { crying: "back_slump", nervous: "back_slump", subway_blank: "back_slump", card_bill: "back_slump", empty_wallet: "back_slump", happy: "back_phone", group_chat: "back_phone", office_peek: "back_phone", bed_shock: "back_phone" };
const OWL_BACK = { celebrate: "back_wave", wink: "back_wave", sigh: "back_slump", umbrella: "back_slump", facepalm: "back_slump" };
export const toSide = (who, expr, talking) => (/^(side|back)/.test(expr) ? expr : (who === "owl" ? OWL_SIDE : KIM_SIDE)[expr] || (talking ? "side_talk" : "side"));
export const toBack = (who, expr) => (/^back/.test(expr) ? expr : (who === "owl" ? OWL_BACK : KIM_BACK)[expr] || "back");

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
  let titleBottom = ty + (tf.lines.length - 1) * tlh + tf.fs * 0.55;
  // 정보 박스(내레이션 박스): 대사와 별도로 그 컷의 핵심 수치·사실 한 줄
  let note = null;
  if (cut.note && String(cut.note).trim()) {
    const nf = fit(String(cut.note), 860, [34, 31, 28], 1);
    const nw = Math.min(960, est(nf.lines[0], nf.fs) + 70), nh = 62;
    note = { x: W / 2 - nw / 2, y: titleBottom + 14, w: nw, h: nh };
    texts.push({ t: nf.lines[0], x: W / 2, y: note.y + nh / 2, fs: nf.fs, fill: INK, role: "note" });
    titleBottom += nh + 18;
  }

  const bubbles = [], chars = [];
  const mkBubble = (who, line, cxWant, top0, maxW, sizes, maxLines, minW, capW) => {
    if (!String(line || "").trim()) return null;
    let top = top0;
    const style = (cut[who] && cut[who].bubble) || "say";
    const fat = style === "shout" || style === "think";
    const f = fit(line, maxW - (fat ? 60 : 0), sizes, maxLines);
    const lh = f.fs * 1.32;
    const bw = clamp(Math.max(...f.lines.map((l) => est(l, f.fs))) + 110, minW, capW - (fat ? 60 : 0));
    const bh = f.lines.length * lh + 80;
    const mg = fat ? 70 : 36;
    const bx = clamp(cxWant - bw / 2, mg, W - mg - bw);
    if (fat) top += 22;
    f.lines.forEach((l, i) => texts.push({ t: l, x: bx + bw / 2, y: top + (bh - f.lines.length * lh) / 2 + lh * (i + 0.5), fs: f.fs, fill: INK, who }));
    return { x: bx, y: top, w: bw, h: bh, who, style, bottomPad: fat ? 30 : 0 };
  };

  const shot = cut.shot || "medium";
  let focusPt = null, phone = null, sfx = null;
  if (shot === "phone") {
    // 휴대폰 화면 클로즈업: 손에 든 휴대폰 화면에 그날 숫자
    const who = cut.focus || (cut.cast === "owl" ? "owl" : "kim");
    const b = mkBubble(who, cut[who].line, W / 2 - 120, titleBottom + 30, 560, [46, 42, 38], 3, 300, 640);
    const top = Math.max(500, (b ? b.y + b.h : titleBottom) + 40);
    const ph = cut.phone || {};
    const pw = 470, px = W / 2 - pw / 2 + 60;
    phone = { x: px, y: top, w: pw, h: 1214 - top + 160, title: ph.title || "내 계좌", big: ph.big || "", sub: ph.sub || "", up: !/^[-−▼]/.test(String(ph.big || "").trim()), who };
    if (b) bubbles.push({ ...b, tip: [px + 40, top + 30] });
    focusPt = [px + pw / 2, top + 260];
  } else if (shot === "facing" && cut.cast === "both") {
    // 마주 보고 대화: 밤새미는 오른쪽을, 김출근은 왼쪽을 봄(옆모습)
    const b1 = mkBubble("owl", cut.owl.line, 285, titleBottom + 36, 390, [44, 40, 36, 32], 4, 280, 480);
    const b2 = mkBubble("kim", cut.kim.line, 795, titleBottom + 84, 390, [44, 40, 36, 32], 4, 280, 480);
    const bottom = Math.max(b1 ? b1.y + b1.h : 0, b2 ? b2.y + b2.h : 0);
    const y = Math.max(690, bottom + 40 - 96);
    const s = Math.min(0.9, (1206 - y) / 556);
    const owlSide = toSide("owl", cut.owl.expr, !!String(cut.owl.line || "").trim());
    const kimSide = toSide("kim", cut.kim.expr, !!String(cut.kim.line || "").trim());
    chars.push({ who: "owl", expr: owlSide, x: 300 - 250 * s, y, s });
    chars.push({ who: "kim", expr: kimSide, x: 780 - 250 * s, y, s, flip: true });
    if (b1) bubbles.push({ ...b1, tip: [330, Math.min(b1.y + b1.h + 52, y + 120 * s)] });
    if (b2) bubbles.push({ ...b2, tip: [760, Math.min(b2.y + b2.h + 52, y + 120 * s)] });
  } else if (shot === "close") {
    // 클로즈업: 한 캐릭터만 크게, 얼굴 중심 + 집중선
    const who = cut.focus || (cut.cast === "both" ? "kim" : cut.cast === "kim" ? "kim" : "owl");
    const b = mkBubble(who, cut[who].line, W / 2, titleBottom + 34, 820, [50, 46, 42, 36], 4, 380, 980);
    const bottom = b ? b.y + b.h : titleBottom;
    const s = 1.72, y = Math.max(470, bottom + 24);
    chars.push({ who, expr: cut[who].expr, x: W / 2 - 250 * s, y, s });
    if (b) bubbles.push({ ...b, tip: [W / 2 + 40, Math.min(b.y + b.h + 46, y + 20)] });
    focusPt = [W / 2, y + 190 * s];
  } else if (shot === "ots" && cut.cast === "both") {
    // 오버더숄더: 앞쪽 캐릭터는 크게·흐리게 화면 가장자리에 걸치고, 초점 캐릭터는 뒤쪽 중간 크기
    const focus = cut.focus === "kim" ? "kim" : "owl", fg = focus === "owl" ? "kim" : "owl";
    const fgLeft = focus === "owl" ? false : true;  // 초점 캐릭터 반대편에 앞쪽 캐릭터
    const fx = fgLeft ? 700 : 380, gx = fgLeft ? 170 : W - 170;
    const bf = mkBubble(focus, cut[focus].line, fx, titleBottom + 36, 480, [46, 42, 38, 34], 4, 300, 560);
    const bg = mkBubble(fg, cut[fg].line, fgLeft ? 250 : W - 250, titleBottom + 70, 300, [40, 36, 32], 3, 240, 380);
    const s1 = 0.8, y1 = Math.max(1150 - 540 * 0.8, (bf ? bf.y + bf.h : titleBottom) + 40);
    chars.push({ who: focus, expr: cut[focus].expr, x: fx - 250 * s1, y: y1, s: s1 });
    const s2 = 1.5, y2 = 800;
    chars.push({ who: fg, expr: toBack(fg, cut[fg].expr), x: gx - 250 * s2, y: y2, s: s2, blur: true });
    if (bf) bubbles.push({ ...bf, tip: [fx + (fgLeft ? -10 : 10), Math.min(bf.y + bf.h + 50, y1 + 40)] });
    if (bg) bubbles.push({ ...bg, tip: [gx + (fgLeft ? 40 : -40), Math.min(bg.y + bg.h + 50, y2)] });
  } else if (cut.cast === "both") {
    const full = shot === "full";
    const b1 = mkBubble("owl", cut.owl.line, 285, titleBottom + 36, 390, [44, 40, 36, 32], 4, 280, 480);
    const b2 = mkBubble("kim", cut.kim.line, 795, titleBottom + 84, 390, [44, 40, 36, 32], 4, 280, 480);
    const bottom = Math.max(b1 ? b1.y + b1.h : 0, b2 ? b2.y + b2.h : 0);
    const y0 = Math.max(680, bottom + 52 - 96);
    const s = full ? 0.58 : Math.min(0.94, (1206 - y0) / 556);
    const y = full ? 1196 - 540 * s : y0;
    const ox = full ? 330 : 272, kx = full ? 760 : 818;
    chars.push({ who: "owl", expr: cut.owl.expr, x: ox - 250 * s, y, s });
    chars.push({ who: "kim", expr: cut.kim.expr, x: kx - 250 * s, y, s });
    if (b1) bubbles.push({ ...b1, tip: [ox + 8 + 20, Math.min(b1.y + b1.h + 52, y + 120 * s)] });
    if (b2) bubbles.push({ ...b2, tip: [kx - 6 - 20, Math.min(b2.y + b2.h + 52, y + 120 * s)] });
  } else {
    const full = shot === "full";
    const who = cut.cast === "kim" ? "kim" : "owl";
    const b = mkBubble(who, cut[who].line, W / 2, titleBottom + 42, 820, [52, 46, 40, 36], 4, 380, 980);
    const bottom = b ? b.y + b.h : titleBottom;
    const y0 = Math.max(648, bottom + 58 - 100);
    const s = full ? 0.6 : Math.min(1, (1206 - y0) / 556);
    const y = full ? 1196 - 540 * s : y0;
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

  // 앵글: high(내려다봄, 작고 초라하게) / low(올려다봄, 크고 위압적으로) / dutch(기울임, 불안)
  const angle = cut.angle || "eye";
  if (angle === "high" || angle === "low") {
    chars.forEach((c) => {
      if (c.blur) return;
      const cx = c.x + 250 * c.s, foot = c.y + 540 * c.s;
      c.s = angle === "high" ? Math.max(c.s * 0.8, 0.66) : c.s * 1.1;
      c.x = cx - 250 * c.s;
      c.y = angle === "high" ? foot - 540 * c.s + 30 : Math.min(foot + 40, 1250) - 540 * c.s;
    });
  }
  const rot = angle === "dutch" ? -8 : 0;
  const mood = cut.mood || null;   // gloom(우울 세로줄) / sparkle(반짝반짝) / shock(번개 충격)
  if (cut.sfx) {
    const c = chars[chars.length - 1] || chars[0];
    const fs = 64;
    sfx = c ? { t: cut.sfx, x: clamp(c.x + 250 * c.s + 150 * Math.min(c.s, 1.2), 140, W - 140), y: clamp(c.y + 30, titleBottom + 80, 1100), fs }
            : { t: cut.sfx, x: W / 2, y: 700, fs: 96 };
  }
  const c0 = chars.find((c) => !c.blur) || chars[0];
  const moodPt = focusPt || (c0 ? [c0.x + 250 * c0.s, c0.y + 220 * c0.s] : [W / 2, 800]);
  return { texts, highlights, bubbles, chars, chipW, pgW, dividers, shot, focusPt, phone, sfx, note, rot, mood, moodPt, angle };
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
// 말풍선 모양: say(기본) / shout(뾰족, 외침) / think(구름, 속생각) / whisper(점선, 속삭임)
function perimeterPts(x, y, w, h, n) {
  const P = 2 * (w + h), out = [];
  for (let k = 0; k < n; k++) {
    let d = (k / n) * P, px, py, nx, ny;
    if (d < w) { px = x + d; py = y; nx = 0; ny = -1; }
    else if ((d -= w) < h) { px = x + w; py = y + d; nx = 1; ny = 0; }
    else if ((d -= h) < w) { px = x + w - d; py = y + h; nx = 0; ny = 1; }
    else { d -= w; px = x; py = y + h - d; nx = -1; ny = 0; }
    out.push([px, py, nx, ny]);
  }
  return out;
}
function BubbleShape({ b }) {
  const [tx, ty] = b.tip, by = b.y + b.h;
  const bc = clamp(tx + (tx < W / 2 ? 26 : -26), b.x + 70, b.x + b.w - 70);
  if (b.style === "shout") {
    const n = Math.round((b.w + b.h) / 34) * 2;
    const pts = perimeterPts(b.x - 6, b.y - 6, b.w + 12, b.h + 12, n).map(([px, py, nx, ny], k) => {
      const o = k % 2 ? 46 : 6;
      return [px + nx * o, py + ny * o];
    });
    // 아래쪽 가운데 근처 뾰족점 하나를 꼬리로 길게
    let best = 0, bd = 1e9;
    pts.forEach(([px, py], k) => { const dd = Math.hypot(px - tx, py - ty); if (k % 2 && dd < bd) { bd = dd; best = k; } });
    pts[best] = [tx, ty];
    const d = "M" + pts.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join(" L") + " Z";
    return (<>
      <path d={d} transform="translate(8 10)" fill={INK} opacity="0.12" />
      <path d={d} fill="#fff" stroke={INK} strokeWidth="6" strokeLinejoin="miter" />
    </>);
  }
  if (b.style === "think") {
    const n = Math.max(10, Math.round((b.w + b.h) / 46));
    const cs = perimeterPts(b.x + 10, b.y + 10, b.w - 20, b.h - 20, n).map(([px, py], k) => [px, py, 44 + (k % 3) * 8]);
    const dots = [0.35, 0.65, 0.88].map((t, k) => [bc + (tx - bc) * t, by + (ty - by) * t, 22 - k * 7]);
    return (<>
      <g transform="translate(8 10)" opacity="0.12">{cs.map(([cx, cy, r], k) => <circle key={k} cx={cx} cy={cy} r={r} fill={INK} />)}</g>
      {cs.map(([cx, cy, r], k) => <circle key={"o" + k} cx={cx} cy={cy} r={r} fill="#fff" stroke={INK} strokeWidth="6" />)}
      {cs.map(([cx, cy, r], k) => <circle key={"i" + k} cx={cx} cy={cy} r={r - 3} fill="#fff" />)}
      <rect x={b.x + 10} y={b.y + 10} width={b.w - 20} height={b.h - 20} fill="#fff" />
      {dots.map(([cx, cy, r], k) => <circle key={"d" + k} cx={cx} cy={cy} r={r} fill="#fff" stroke={INK} strokeWidth="5" />)}
    </>);
  }
  const dash = b.style === "whisper" ? "16 12" : undefined;
  return (<>
    <path d={bubblePath(b.x + 8, b.y + 10, b.w, b.h)} fill={INK} opacity="0.12" />
    <path d={bubblePath(b.x, b.y, b.w, b.h)} fill="#fff" stroke={INK} strokeWidth="6" strokeLinejoin="round" strokeDasharray={dash} />
    <path d={`M${bc - 30} ${by - 12} L${bc - 30} ${by + 1} Q${(bc + tx) / 2 - 8} ${(by + ty) / 2} ${tx} ${ty} Q${(bc + tx) / 2 + 12} ${(by + ty) / 2 - 4} ${bc + 30} ${by + 1} L${bc + 30} ${by - 12} Z`} fill="#fff" />
    <path d={`M${bc - 30} ${by + 1} Q${(bc + tx) / 2 - 8} ${(by + ty) / 2} ${tx} ${ty} Q${(bc + tx) / 2 + 12} ${(by + ty) / 2 - 4} ${bc + 30} ${by + 1}`} fill="none" stroke={INK} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={dash} />
  </>);
}

// 휴대폰 화면 클로즈업
function PhoneShot({ p, P }) {
  const col = p.up ? "#E53935" : "#1E88E5";
  const sx = p.x + 30, sy = p.y + 70, sw = p.w - 60;
  const bigFs = Math.min(110, Math.floor((sw - 40) / Math.max(1, est(p.big || " ", 1))));
  const chart = p.up ? [[0, 70], [40, 60], [80, 66], [120, 40], [160, 46], [200, 18], [240, 8]] : [[0, 8], [40, 20], [80, 14], [120, 40], [160, 34], [200, 62], [240, 72]];
  const cw = sw - 80, cx0 = sx + 40, cy0 = sy + 430;
  const pts = chart.map(([a, b2]) => `${(cx0 + (a / 240) * cw).toFixed(1)},${(cy0 + b2 * 1.6).toFixed(1)}`).join(" ");
  const hand = (hx, hy, fl) => (
    <g transform={`translate(${hx} ${hy}) scale(${fl} 1)`}>
      <ellipse cx="0" cy="0" rx="62" ry="40" fill="#EBB78F" stroke={INK} strokeWidth="6" />
      <path d="M-30 -30 Q-10 -48 14 -34 M-34 -6 Q-8 -22 20 -8 M-30 18 Q-8 4 18 16" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    </g>
  );
  return (
    <g transform={`rotate(-5 ${p.x + p.w / 2} ${p.y + 400})`}>
      <rect x={p.x + 14} y={p.y + 18} width={p.w} height={p.h} rx="64" fill={INK} opacity="0.15" />
      <rect x={p.x} y={p.y} width={p.w} height={p.h} rx="64" fill="#2D2D3A" stroke={INK} strokeWidth="8" />
      <rect x={sx} y={sy - 40} width={sw} height={p.h} rx="40" fill="#fff" />
      <rect x={p.x + p.w / 2 - 60} y={p.y + 18} width="120" height="22" rx="11" fill="#111" />
      <text x={sx + 34} y={sy + 20} fontSize="34" fill={INK} fontFamily={FONT} dominantBaseline="central">{p.title}</text>
      <rect x={sx + 30} y={sy + 70} width={sw - 60} height="230" rx="28" fill={p.up ? "#FFF0F0" : "#EEF6FF"} />
      <text x={sx + sw / 2} y={sy + 150} fontSize={bigFs} fill={col} fontFamily={FONT} textAnchor="middle" dominantBaseline="central">{p.big}</text>
      <text x={sx + sw / 2} y={sy + 250} fontSize="32" fill={INK} opacity="0.6" fontFamily={FONT} textAnchor="middle" dominantBaseline="central">{p.sub}</text>
      <polyline points={pts} fill="none" stroke={col} strokeWidth="10" strokeLinejoin="round" strokeLinecap="round" />
      {hand(p.x - 6, p.y + 640, 1)}
      {hand(p.x + p.w + 6, p.y + 600, -1)}
    </g>
  );
}

// 감정 배경
function MoodFx({ kind, cx, cy, P }) {
  if (kind === "gloom") {
    const lines = [];
    for (let k = 0; k < 34; k++) { const x = 20 + k * 31 + (k % 3) * 6; lines.push(`M${x} 0 L${x} ${560 + (k % 5) * 90}`); }
    return (<g>
      <rect width={W} height={H} fill="#2E3B5C" opacity="0.2" />
      <path d={lines.join(" ")} stroke="#2E3B5C" strokeWidth="5" opacity="0.32" />
    </g>);
  }
  if (kind === "sparkle") {
    const pts = [[160, 420], [900, 380], [240, 760], [860, 820], [120, 1040], [960, 1080], [520, 330], [700, 560], [330, 560]];
    return (<g>
      <circle cx={cx} cy={cy} r="520" fill="#FFD6E7" opacity="0.5" />
      {pts.map(([x, y], k) => <path key={k} d={star(x, y, 22 + (k % 3) * 12, (22 + (k % 3) * 12) * 0.4)} fill={k % 2 ? "#FFC83D" : P} opacity="0.85" />)}
      {pts.map(([x, y], k) => <circle key={"c" + k} cx={x + 60} cy={y + 40} r={7 + (k % 2) * 5} fill="#fff" />)}
    </g>);
  }
  if (kind === "shock") {
    const pts = [];
    for (let k = 0; k < 28; k++) { const a = (k / 28) * Math.PI * 2, r = k % 2 ? 300 : 470; pts.push(`${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`); }
    return (<g>
      <rect width={W} height={H} fill="#FFF7B8" opacity="0.55" />
      <path d={"M" + pts.join(" L") + " Z"} fill="#fff" stroke={INK} strokeWidth="7" strokeLinejoin="miter" />
      <FocusLines cx={cx} cy={cy} />
    </g>);
  }
  return null;
}

// 집중선(클로즈업 강조)
function FocusLines({ cx, cy }) {
  const rays = [];
  for (let k = 0; k < 64; k++) {
    const a = (k / 64) * Math.PI * 2 + (k % 3) * 0.02, w = 0.012 + (k % 4) * 0.006;
    const r0 = 360 + (k % 5) * 40, r1 = 1600;
    const p = (r, t) => `${(cx + Math.cos(t) * r).toFixed(1)} ${(cy + Math.sin(t) * r).toFixed(1)}`;
    rays.push(`M${p(r0, a)} L${p(r1, a - w)} L${p(r1, a + w)} Z`);
  }
  return <path d={rays.join(" ")} fill={INK} opacity="0.13" />;
}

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
  // layer: full(전체) / base / fx(집중선·감정 배경) / note / phone / sfx / c-owl·c-kim / b-owl·b-kim  (릴스용 분리)
  const full = layer === "full", base = full || layer === "base";
  const L = (k) => full || layer === k;
  const showChar = (w) => full || layer === "c-" + w;
  const showBub = (w) => full || layer === "b-" + w;
  const lay = useMemo(() => layoutCut(cut, theme, ticker, idx, total, asof), [cut, theme, ticker, idx, total, asof]);
  const P = theme.point;
  const bgKind = resolveBg(cut);
  const rot = lay.rot ? `rotate(${lay.rot} ${W / 2} 760)` : undefined;
  const special = lay.focusPt || lay.mood;
  return (
    <svg id={id} viewBox={`0 0 ${W} ${H}`} width={W} height={H} xmlns="http://www.w3.org/2000/svg" className="cut-svg" role="img" aria-label={`${idx + 1}컷: ${cut.title}`}>
      <defs>
        <pattern id={`dots-${id}`} width="36" height="36" patternUnits="userSpaceOnUse">
          <circle cx="18" cy="18" r="2.8" fill={P} opacity="0.16" />
        </pattern>
        <clipPath id={`clip-${id}`}><rect x="0" y="0" width={W} height={1214} /></clipPath>
        <filter id={`blur-${id}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.6" /></filter>
      </defs>
      {base && <>
        <rect width={W} height={H} fill={theme.bg} />
        <rect width={W} height={H} fill={`url(#dots-${id})`} />
        {theme.dusk && (<>
          <defs><linearGradient id={`dusk-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FF9E6B" stopOpacity="0.28" /><stop offset="0.55" stopColor="#FFC7A1" stopOpacity="0.12" /><stop offset="1" stopColor="#FFC7A1" stopOpacity="0" /></linearGradient></defs>
          <rect width={W} height={H} fill={`url(#dusk-${id})`} />
        </>)}
        <g transform={rot}>
          {bgKind === "none" && !special && <path d={TREND[theme.trend]} fill="none" stroke={P} strokeWidth="18" strokeLinejoin="round" strokeLinecap="round" opacity="0.12" />}
          {special ? null : bgKind === "none" ? <circle cx={W / 2} cy={930} r={390} fill="#fff" opacity="0.55" /> : <Backdrop kind={bgKind} P={P} />}
          {lay.rot !== 0 && bgKind === "none" && (<g opacity="0.35">
            <rect x={-300} y={1040} width={W + 600} height={500} fill={P} opacity="0.18" />
            <path d={`M-300 1040 L${W + 300} 1040`} stroke={INK} strokeWidth="6" />
            {[-200, 0, 200, 400, 600, 800, 1000, 1200].map((x) => <path key={x} d={`M${x} 1040 L${x + (x - W / 2) * 0.6} 1400`} stroke={INK} strokeWidth="3" opacity="0.5" />)}
            {[160, 320, 480, 640, 800, 960].map((x) => <rect key={"w" + x} x={x - 50} y={300} width={100} height={150} rx={10} fill="#fff" stroke={INK} strokeWidth="4" opacity="0.6" />)}
          </g>)}
          {(lay.shot === "medium" || lay.shot === "full") && !lay.mood && <ellipse cx={W / 2} cy={1196} rx={cut.cast === "both" ? 460 : 300} ry={24} fill={P} opacity="0.13" />}
        </g>
      </>}
      {L("fx") && special && (
        <g transform={rot}>
          {lay.mood ? <MoodFx kind={lay.mood} cx={lay.moodPt[0]} cy={lay.moodPt[1]} P={P} /> : <FocusLines cx={lay.focusPt[0]} cy={lay.focusPt[1]} />}
        </g>
      )}
      {base && <>
        <rect x={56} y={46} width={lay.chipW} height={56} rx={28} fill={P} />
        <rect x={W - 56 - lay.pgW} y={46} width={lay.pgW} height={56} rx={28} fill="#fff" stroke={INK} strokeWidth="4" />
        {lay.highlights.map((h, i) => (
          <rect key={i} x={h.x} y={h.y} width={h.w} height={h.h} rx={10} fill={P} opacity="0.26" />
        ))}
      </>}
      {L("note") && lay.note && (<>
        <rect x={lay.note.x + 6} y={lay.note.y + 7} width={lay.note.w} height={lay.note.h} fill={INK} opacity="0.12" />
        <rect x={lay.note.x} y={lay.note.y} width={lay.note.w} height={lay.note.h} fill="#FFF6C9" stroke={INK} strokeWidth="5" />
      </>)}

      <g clipPath={`url(#clip-${id})`}>
        <g transform={rot}>
          {L("phone") && lay.phone && <PhoneShot p={lay.phone} P={P} />}
          {lay.chars.filter((c) => showChar(c.who)).map((c, i) => (
            <g key={i} data-char={c.who} filter={c.blur ? `url(#blur-${id})` : undefined} opacity={c.blur ? 0.95 : 1} transform={c.flip ? `translate(${(c.x + 500 * c.s).toFixed(1)} ${c.y.toFixed(1)}) scale(${(-c.s).toFixed(3)} ${c.s.toFixed(3)})` : `translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) scale(${c.s.toFixed(3)})`}>
              {c.who === "owl" ? <Owl pose={c.expr} accent={P} trend={theme.trend} /> : <Kim pose={c.expr} accent={P} trend={theme.trend} />}
            </g>
          ))}
        </g>
      </g>

      {lay.bubbles.filter((b) => showBub(b.who)).map((b, i) => (
        <g key={i} data-bubble={b.who} data-box={[b.x, b.y, b.w, b.h].map((v) => v.toFixed(1)).join(",")}>
          <BubbleShape b={b} />
        </g>
      ))}

      {L("sfx") && lay.sfx && (
        <text x={lay.sfx.x} y={lay.sfx.y} fontSize={lay.sfx.fs} fill={INK} stroke="#fff" strokeWidth="14" paintOrder="stroke" strokeLinejoin="round"
          transform={`rotate(-8 ${lay.sfx.x} ${lay.sfx.y})`} textAnchor="middle" dominantBaseline="central" fontFamily={FONT}>{lay.sfx.t}</text>
      )}
      {base && <rect x={50} y={1218} width={980} height={80} rx={40} fill={INK} />}
      {base && lay.dividers.map((x, i) => (
        <path key={i} d={`M${x} 1240 L${x} 1276`} stroke="#fff" strokeWidth="3" opacity="0.3" strokeLinecap="round" />
      ))}

      {lay.texts.filter((t) => (t.who ? showBub(t.who) : t.role === "note" ? L("note") : base)).map((t, i) => (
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
  if (cards && cards.summary && cards.summary.on) out.push({ kind: "summary", card: cards.summary });
  return out;
}
// 지수·가격 값은 소수점 없이 반올림(퍼센트·bp 같은 변동 칸은 그대로)
export const noDecimal = (v) => {
  const m = String(v).trim().match(/^([+-]?)([\d,]+)\.(\d+)(\D*)$/);
  if (!m || /%|bp|원/i.test(m[4])) return v;  // 퍼센트·bp·환율(원)은 그대로
  const n = Math.round(parseFloat(m[2].replace(/,/g, "") + "." + m[3]));
  return m[1] + n.toLocaleString("en-US") + m[4];
};
const chgColor = (v) => (/^[-−▼]/.test(v) ? "#1E88E5" : /^[+▲]/.test(v) ? "#E53935" : "#8A817C");

export function layoutCard(kind, card, theme, idx, total, asof) {
  const texts = [], rects = [], lines = [];
  const chip = kind === "summary" ? "한눈에 정리" : kind === "numbers" ? "지수 정리" : /이번 주/.test(card.title || "") ? "이번 주 일정" : "오늘 일정";
  const chipW = est(chip, 28) + 52;
  texts.push({ t: chip, x: 56 + chipW / 2, y: 74, fs: 28, fill: "#fff" });
  const pg = `${idx + 1}/${total}`, pgW = est(pg, 30) + 48;
  texts.push({ t: pg, x: W - 56 - pgW / 2, y: 74, fs: 30, fill: INK });
  const tf = fit(card.title || " ", 960, [70, 62, 54], 1);
  const tw = est(tf.lines[0], tf.fs);
  texts.push({ t: tf.lines[0], x: W / 2, y: 180, fs: tf.fs, fill: INK, role: "title" });
  const highlights = [{ x: W / 2 - tw / 2 - 14, y: 180 + tf.fs * 0.14, w: tw + 28, h: tf.fs * 0.34 }];
  if (kind === "summary") {
    // 정리 글: 번호 동그라미 + 1~2줄 문장
    const items = parseRows(card.text, 1).map((r) => r[0]).slice(0, 4);
    const top = 290, panelH = 830, gap = (panelH - 60) / Math.max(3, items.length);
    items.forEach((t, i) => {
      const cy = top + 30 + gap * (i + 0.5);
      if (i) lines.push(top + 30 + gap * i);
      rects.push({ x: 104, y: cy - 34, w: 68, h: 68, fill: theme.point, num: i + 1 });
      texts.push({ t: String(i + 1), x: 138, y: cy, fs: 40, fill: "#fff", role: "pill" });
      const f = fit(t, 740, [42, 38, 34], 2);
      f.lines.forEach((ln, k) => texts.push({ t: ln, x: 200, y: cy + (k - (f.lines.length - 1) / 2) * f.fs * 1.32, fs: f.fs, fill: INK, anchor: "start", role: "summary" }));
    });
    texts.push({ t: "밤새미 & 김출근의 시황툰" + (asof ? " · " + asof : ""), x: W / 2, y: 1323, fs: 22, fill: INK, op: 0.45 });
    return { texts, rects, lines, highlights, chipW, pgW, top, panelH };
  }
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
      <g transform={`translate(${kind === "numbers" ? 870 : kind === "summary" ? 850 : 860} 1060) scale(0.36)`}>
        {kind === "numbers" ? <Owl pose="chart" accent={P} trend={theme.trend} /> : kind === "summary" ? <Owl pose="wink" accent={P} trend={theme.trend} /> : <Kim pose="office_peek" accent={P} trend={theme.trend} />}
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
    summary: { on: !!(c && c.summary && Array.isArray(c.summary.rows) && c.summary.rows.length), title: (c && c.summary && c.summary.title) || "오늘의 정리", text: rowsToText(c && c.summary && c.summary.rows) },
  };
}
