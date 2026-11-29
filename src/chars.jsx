import React from "react";

/* ---------- 공통 스타일 ---------- */
export const INK = "#2D2424";
// 릴스용 부위 애니메이션 플래그(render.html?anim=blink,talk,alt). 캐러셀에서는 모두 꺼짐
export const ANIM = { blink: false, talk: false, alt: false };
const L = { stroke: INK, strokeWidth: 5, strokeLinecap: "round", strokeLinejoin: "round" };
const LN = { ...L, fill: "none" };
const CHEEK = "#FF9FB2";
const SWEAT = "#A8DBFF";
const CONF = ["#FF8FA3", "#FFD84D", "#7ED6A5", "#8EC5FF", "#C9A7FF", "#FFB37A"];

export const star = (cx, cy, R, r) => {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r : R;
    d += (i ? "L" : "M") + (cx + Math.cos(a) * rr).toFixed(1) + " " + (cy + Math.sin(a) * rr).toFixed(1);
  }
  return d + "Z";
};

/* ---------- 소품 레이어 ---------- */
export const Sweat = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 -24 C 10 -8 17 3 17 12 A17 17 0 0 1 -17 12 C -17 3 -10 -8 0 -24 Z" fill={SWEAT} {...L} strokeWidth={4} />
    <path d="M-7 8 Q-8 16 -2 19" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>
);

const Sparkle = ({ x, y, s = 1, fill = "#FFD84D" }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -24 Q4 -4 24 0 Q4 4 0 24 Q-4 4 -24 0 Q-4 -4 0 -24 Z" fill={fill} {...L} strokeWidth={4} />
);

export const Coffee = ({ x, y, r = 0, s = 1, straw = "up" }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    {straw === "up" ? (
      <>
        <path d="M8 -44 L18 -94" stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <path d="M8 -44 L18 -94" stroke="#7ED6A5" strokeWidth={7} strokeLinecap="round" />
      </>
    ) : (
      <>
        <path d="M8 -44 L14 -86 L-60 -78" stroke={INK} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        <path d="M8 -44 L14 -86 L-60 -78" stroke="#7ED6A5" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </>
    )}
    <path d="M-34 -44 L34 -44 L27 46 Q0 52 -27 46 Z" fill="#EAF7FF" />
    <path d="M-31 -16 L31 -16 L27 44 Q0 49 -27 44 Z" fill="#7A4A33" />
    <rect x={-22} y={-32} width={18} height={16} rx={4} fill="#fff" opacity={0.9} stroke={INK} strokeWidth={3} transform="rotate(-12 -13 -24)" />
    <rect x={2} y={-28} width={17} height={15} rx={4} fill="#fff" opacity={0.9} stroke={INK} strokeWidth={3} transform="rotate(10 10 -20)" />
    <path d="M-29.5 2 L29.5 2 L28 22 L-28 22 Z" fill="#E8C9A0" stroke={INK} strokeWidth={3} />
    <path d="M-34 -44 L34 -44 L27 46 Q0 52 -27 46 Z" fill="none" {...L} />
    <path d="M-39 -44 L39 -44" {...L} strokeWidth={8} />
    <ellipse cx={-18} cy={32} rx={3} ry={5} fill="#fff" opacity={0.8} />
    <ellipse cx={20} cy={-6} rx={3} ry={5} fill="#fff" opacity={0.8} />
  </g>
);

const Phone = ({ x, y, r = 0, s = 1, accent, trend = "down" }) => {
  const pts = trend === "up" ? "-26,36 -10,20 0,28 12,-6 26,-38" : "-26,-38 -10,-24 0,-32 12,2 26,36";
  const ah = trend === "up" ? "M14 -38 L27 -40 L26 -26" : "M14 36 L27 38 L28 24";
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <circle r={92} fill={accent} opacity={0.14} />
      <rect x={-48} y={-80} width={96} height={160} rx={16} fill="#3E3B48" {...L} />
      <rect x={-38} y={-66} width={76} height={132} rx={9} fill="#F2FBFF" />
      <polyline points={pts} fill="none" stroke={accent} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      <path d={ah} fill="none" stroke={accent} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      <rect x={-14} y={-74} width={28} height={5} rx={2.5} fill="#77748A" />
    </g>
  );
};

const QMark = ({ x, y, s = 1, r = 0, color }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M-17 -26 C -17 -52 19 -54 19 -28 C 19 -11 0 -10 0 9" fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M-17 -26 C -17 -52 19 -54 19 -28 C 19 -11 0 -10 0 9" fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    <circle cy={30} r={9} fill={color} stroke={INK} strokeWidth={4} />
  </g>
);

const Zz = ({ x, y, s = 1 }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M-12 -12 L12 -12 L-12 12 L12 12" fill="none" stroke="#8E7BB5" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
);

const CONFETTI = [
  [40, 40, 20, 0], [120, -10, -30, 1], [210, 20, 45, 2], [300, -20, 10, 3], [400, 10, -20, 4], [470, 70, 30, 5],
  [10, 120, 60, 3], [500, 160, -45, 1], [75, -40, 15, 2], [350, 60, 70, 0], [180, 80, -10, 5], [445, -30, 25, 4],
];
const Confetti = () => (
  <g>
    {CONFETTI.map(([x, y, r, c], i) =>
      i % 3 === 0 ? (
        <circle key={i} cx={x} cy={y} r={9} fill={CONF[c]} stroke={INK} strokeWidth={3} />
      ) : i % 3 === 1 ? (
        <rect key={i} x={x - 6} y={y - 13} width={12} height={26} rx={3} fill={CONF[c]} stroke={INK} strokeWidth={3} transform={`rotate(${r} ${x} ${y})`} />
      ) : (
        <path key={i} d={`M${x - 14} ${y} Q${x - 7} ${y - 12} ${x} ${y} T${x + 14} ${y}`} fill="none" stroke={CONF[c]} strokeWidth={6} strokeLinecap="round" transform={`rotate(${r} ${x} ${y})`} />
      )
    )}
  </g>
);


/* ---------- 추가 소품 ---------- */
export function chartLine(trend, x0, y0, w, h) {
  const P = trend === "up" ? [[0,1],[.2,.78],[.36,.86],[.6,.42],[.76,.52],[1,0]]
    : trend === "flat" ? [[0,.5],[.2,.3],[.4,.62],[.6,.38],[.8,.6],[1,.45]]
    : [[0,0],[.2,.22],[.36,.14],[.6,.58],[.76,.48],[1,1]];
  const pts = P.map(([a, b]) => [x0 + a * w, y0 + b * h]);
  const [ex, ey] = pts[pts.length - 1], [px, py] = pts[pts.length - 2];
  const d = Math.hypot(ex - px, ey - py) || 1, ux = (ex - px) / d, uy = (ey - py) / d;
  const head = `M${(ex - ux * 16 - uy * 10).toFixed(1)} ${(ey - uy * 16 + ux * 10).toFixed(1)} L${ex.toFixed(1)} ${ey.toFixed(1)} L${(ex - ux * 16 + uy * 10).toFixed(1)} ${(ey - uy * 16 - ux * 10).toFixed(1)}`;
  return { pts: pts.map((q) => q.map((v) => v.toFixed(1)).join(",")).join(" "), head };
}
const ChartLine = ({ trend, x, y, w, h, color, sw = 7 }) => {
  const c = chartLine(trend, x, y, w, h);
  return (
    <g>
      <polyline points={c.pts} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
      <path d={c.head} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};
const Puff = ({ x, y, s = 1 }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M-30 14 C -46 14 -46 -8 -30 -10 C -28 -28 -4 -32 4 -16 C 20 -26 40 -12 32 6 C 40 18 24 26 14 20 C 4 30 -20 28 -30 14 Z" fill="#fff" {...L} strokeWidth={4} />
);
const spiral = (cx, cy) => {
  let d = "";
  for (let t = 0; t <= 6 * Math.PI; t += 0.3) {
    const r = 3 + (t / Math.PI) * 5.2;
    d += (t ? "L" : "M") + (cx + Math.cos(t) * r).toFixed(1) + " " + (cy + Math.sin(t) * r).toFixed(1);
  }
  return d;
};

/* =====================================================
   캐릭터 1 : 밤새미 (올빼미)  — 기본 몸체 고정 + 표정/소품 레이어
   ===================================================== */
const OWL = { body: "#C9B8EC", wing: "#AE99DD", face: "#F7F2FF", belly: "#FFF4E2", beak: "#FFB443", dc: "#6E5A99" };
const OEYE = [[188, 282], [312, 282]];
const LEAF = "M0 0 C -40 22 -44 92 -6 128 C 34 96 38 24 0 0 Z";

const Wing = ({ x, y, r }) => (
  <g transform={`translate(${x} ${y}) rotate(${r + (ANIM.alt ? (x < 250 ? 14 : -14) : 0)})`}>
    <path d={LEAF} fill={OWL.wing} {...L} />
    <path d="M-6 44 Q2 66 -8 92" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.45} />
  </g>
);

const OwlBase = () => (
  <g>
    <path d="M158 184 L130 102 L210 150 Z" fill={OWL.body} {...L} />
    <path d="M342 184 L370 102 L290 150 Z" fill={OWL.body} {...L} />
    <ellipse cx={208} cy={526} rx={27} ry={14} fill={OWL.beak} {...L} />
    <ellipse cx={292} cy={526} rx={27} ry={14} fill={OWL.beak} {...L} />
    <path d="M250 134 C 362 132 430 230 428 340 C 426 452 350 524 250 523 C 150 524 74 452 72 340 C 70 230 138 132 250 134 Z" fill={OWL.body} {...L} />
    <path d="M250 318 C 330 318 362 390 356 450 C 350 505 300 518 250 518 C 200 518 150 505 144 450 C 138 390 170 318 250 318 Z" fill={OWL.belly} {...L} strokeWidth={4} />
    {[[212, 420], [250, 446], [288, 420], [230, 482], [270, 482]].map(([x, y], i) => (
      <path key={i} d={`M${x - 12} ${y - 5} Q${x} ${y + 8} ${x + 12} ${y - 5}`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.5} />
    ))}
    <path d="M250 240 C 225 204 140 200 122 270 C 108 332 178 362 250 332 C 322 362 392 332 378 270 C 360 200 275 204 250 240 Z" fill={OWL.face} {...L} />
  </g>
);

const DarkCircles = ({ heavy }) => (
  <g>
    {OEYE.map(([x, y], i) => (
      <g key={i}>
        <path d={`M${x - 40} ${y + 30} Q${x} ${y + 58} ${x + 40} ${y + 30}`} fill="none" stroke={OWL.dc} strokeWidth={heavy ? 10 : 8} strokeLinecap="round" opacity={0.75} />
        <path d={`M${x - 28} ${y + 44} Q${x} ${y + 60} ${x + 28} ${y + 44}`} fill="none" stroke={OWL.dc} strokeWidth={5} strokeLinecap="round" opacity={heavy ? 0.6 : 0.4} />
      </g>
    ))}
  </g>
);

const OWL_BLINKABLE = new Set([undefined, "normal", "bright", "tired", "calm", "wink"]);
const OwlEyes = ({ type }) => (
  <g>
    {OEYE.map(([x, y], i) => {
      if (ANIM.blink && OWL_BLINKABLE.has(type))
        return <path key={i} d={`M${x - 30} ${y + 4} Q${x} ${y + 16} ${x + 30} ${y + 4}`} {...LN} strokeWidth={7} />;
      if (type === "star")
        return (
          <g key={i}>
            <path d={star(x, y, 40, 18)} fill="#FFD84D" {...L} />
            <circle cx={x - 8} cy={y - 8} r={5} fill="#fff" />
          </g>
        );
      if (type === "smile")
        return <path key={i} d={`M${x - 28} ${y + 8} Q${x} ${y - 20} ${x + 28} ${y + 8}`} {...LN} strokeWidth={7} />;
      if (type === "squint")
        return (
          <g key={i}>
            <path d={`M${x - 30} ${y - 8} L${x + 26} ${y + 4}`} transform={i ? `scale(-1 1) translate(${-2 * x} 0)` : undefined} {...LN} strokeWidth={7} />
            <path d={`M${x - 26} ${y + 12} Q${x} ${y + 20} ${x + 26} ${y + 12}`} {...LN} strokeWidth={5} />
          </g>
        );
      if (type === "spiral")
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={38} fill="#fff" {...L} />
            <path d={spiral(x, y)} fill="none" stroke={INK} strokeWidth={4.5} strokeLinecap="round" />
          </g>
        );
      if (type === "sleep")
        return <path key={i} d={`M${x - 30} ${y + 6} Q${x} ${y + 14} ${x + 30} ${y + 6}`} {...LN} strokeWidth={7} />;
      if (type === "wink" && i === 0)
        return <path key={i} d={`M${x - 28} ${y + 8} Q${x} ${y - 22} ${x + 28} ${y + 8}`} {...LN} strokeWidth={7} />;
      if (type === "wink" || type === "bright")
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={38} fill="#fff" {...L} />
            <circle cx={x} cy={y + 2} r={19} fill={INK} />
            <circle cx={x - 6} cy={y - 5} r={7} fill="#fff" />
            <circle cx={x + 7} cy={y + 9} r={3.5} fill="#fff" />
          </g>
        );
      if (type === "closed")
        return (
          <g key={i}>
            <path d={`M${x - 30} ${y} Q${x} ${y + 20} ${x + 30} ${y}`} {...LN} strokeWidth={6} />
            <path d={`M${x - 26} ${y - 22} L${x + 22} ${y - 30}`} {...LN} strokeWidth={5} transform={i ? `scale(-1 1) translate(${-2 * x} 0)` : undefined} />
          </g>
        );
      if (type === "shock")
        return (
          <g key={i}>
            <circle cx={x} cy={y - 4} r={54} fill="#fff" {...L} />
            <circle cx={x} cy={y - 4} r={9} fill={INK} />
            {[[-70, -40], [-78, 0], [-66, 38]].map(([dx, dy], k) => (
              <path key={k} d={`M${x + (i ? -dx : dx)} ${y + dy} l${i ? 16 : -16} ${dy / 6}`} {...LN} />
            ))}
          </g>
        );
      const chord = type === "tired" ? 6 : -14;
      const hw = Math.sqrt(38 * 38 - chord * chord).toFixed(1);
      const py = type === "tired" ? y + 16 : y + 4;
      return (
        <g key={i}>
          <circle cx={x} cy={y} r={38} fill="#fff" {...L} />
          <circle cx={x + 3} cy={py} r={type === "tired" ? 13 : 17} fill={INK} />
          <circle cx={x - 4} cy={py - 5} r={5} fill="#fff" />
          <path d={`M${x - hw} ${y + chord} A38 38 0 0 1 ${x + +hw} ${y + chord} Z`} fill={OWL.wing} {...L} />
        </g>
      );
    })}
  </g>
);

const Beak = ({ type }) => {
  if (ANIM.talk) {   // 말할 때: 닫힌 부리 ↔ 벌린 부리
    if (type === "happy" || type === "shock") return <path d="M233 318 L250 305 L267 318 L250 348 Z" fill={OWL.beak} {...L} />;
    return (
      <g>
        <path d="M234 318 Q250 360 266 318 Z" fill="#5B2C2C" {...L} />
        <path d="M232 318 L250 304 L268 318 Z" fill={OWL.beak} {...L} />
      </g>
    );
  }
  if (type === "shock")
    return (
      <g>
        <path d="M232 318 Q250 382 268 318 Z" fill="#5B2C2C" {...L} />
        <path d="M230 316 L250 300 L270 316 Z" fill={OWL.beak} {...L} />
      </g>
    );
  if (type === "happy")
    return (
      <g>
        <path d="M224 316 Q250 372 276 316 Z" fill="#7A2E35" {...L} />
        <ellipse cx={250} cy={344} rx={11} ry={7} fill="#FF8FA3" />
        <path d="M228 316 L250 300 L272 316 Z" fill={OWL.beak} {...L} />
      </g>
    );
  return <path d="M233 318 L250 305 L267 318 L250 348 Z" fill={OWL.beak} {...L} />;
};

const OwlCheeks = ({ big }) => (
  <g>
    <ellipse cx={142} cy={342} rx={big ? 26 : 22} ry={big ? 15 : 12} fill={CHEEK} opacity={0.85} />
    <ellipse cx={358} cy={342} rx={big ? 26 : 22} ry={big ? 15 : 12} fill={CHEEK} opacity={0.85} />
  </g>
);


/* ---------- 밤새미 옆모습·뒷모습 (조립식) ----------
   OwlSide: eye(open·happy·shock·teary·tired) / beak(closed·open) / wing(down·up·point) / droop / extra
   OwlBack: wing(down·wave) / slump / extra                                                   */
const OwlWingSide = ({ type }) => {
  const t = type === "up" ? "translate(196 310) rotate(150) scale(1.25)" : type === "point" ? "translate(262 404) rotate(-100) scale(1.2)" : "translate(214 292) rotate(-14) scale(1.3)";
  return (
    <g transform={t}>
      <path d={LEAF} fill={OWL.wing} {...L} strokeWidth={4} />
      <path d="M-6 44 Q2 66 -8 92" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.45} />
    </g>
  );
};
function OwlSide({ eye = "open", beak = "closed", wing = "down", droop, extra }) {
  const ex = 352, ey = 282;
  return (
    <g>
      <path d={droop ? "M196 176 L150 120 L252 148 Z" : "M196 176 L172 92 L252 148 Z"} fill={OWL.body} {...L} />
      <ellipse cx={226} cy={528} rx={27} ry={14} fill={OWL.beak} {...L} />
      <ellipse cx={282} cy={530} rx={27} ry={14} fill={OWL.beak} {...L} />
      <path d="M118 420 L74 474 L140 466 Z" fill={OWL.wing} {...L} />
      <path d="M240 134 C 342 132 402 230 400 340 C 398 452 332 524 240 523 C 148 524 88 452 86 340 C 84 230 138 134 240 134 Z" fill={OWL.body} {...L} />
      <path d="M306 330 C 366 344 386 420 366 470 C 348 508 306 518 276 516 C 304 470 314 400 306 330 Z" fill={OWL.belly} {...L} strokeWidth={4} />
      {[[332, 400], [348, 448], [318, 470]].map(([x, y], i) => (
        <path key={i} d={`M${x - 10} ${y - 4} Q${x} ${y + 7} ${x + 10} ${y - 4}`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.5} />
      ))}
      <path d="M332 222 C 404 224 414 330 366 352 C 324 366 298 334 298 292 C 298 254 308 224 332 222 Z" fill={OWL.face} {...L} />
      <path d="M320 318 Q350 340 380 318" fill="none" stroke={OWL.dc} strokeWidth={eye === "tired" ? 10 : 8} strokeLinecap="round" opacity={0.7} />
      {eye === "open" && (<><circle cx={ex} cy={ey} r={30} fill="#fff" {...L} /><circle cx={ex + 10} cy={ey + 2} r={13} fill={INK} /><circle cx={ex + 5} cy={ey - 4} r={4.5} fill="#fff" /></>)}
      {eye === "happy" && <path d={`M${ex - 26} ${ey + 8} Q${ex} ${ey - 22} ${ex + 26} ${ey + 8}`} {...LN} strokeWidth={7} />}
      {eye === "shock" && (<><circle cx={ex} cy={ey} r={36} fill="#fff" {...L} /><circle cx={ex + 6} cy={ey} r={6} fill={INK} /></>)}
      {eye === "teary" && (<><circle cx={ex} cy={ey} r={28} fill="#fff" {...L} /><circle cx={ex + 8} cy={ey + 4} r={14} fill={INK} /><circle cx={ex + 3} cy={ey - 2} r={5} fill="#fff" /><path d={`M${ex - 8} ${ey + 30} Q${ex - 12} ${ey + 60} ${ex - 4} ${ey + 76}`} stroke="#8FD0FF" strokeWidth={8} fill="none" strokeLinecap="round" /></>)}
      {eye === "tired" && (<><circle cx={ex} cy={ey} r={30} fill="#fff" {...L} /><circle cx={ex + 10} cy={ey + 8} r={12} fill={INK} /><path d={`M${ex - 32} ${ey - 2} Q${ex} ${ey - 8} ${ex + 32} ${ey - 2} L${ex + 30} ${ey - 26} Q${ex} ${ey - 40} ${ex - 30} ${ey - 26} Z`} fill={OWL.face} {...L} strokeWidth={4} /></>)}
      <ellipse cx={334} cy={340} rx={18} ry={10} fill="#FFB3C7" opacity={0.75} />
      {beak === "open"
        ? (<><path d="M394 296 L434 306 L396 314 Z" fill={OWL.beak} {...L} strokeWidth={4} /><path d="M396 318 L428 326 L394 336 Z" fill={OWL.beak} {...L} strokeWidth={4} /></>)
        : <path d="M394 298 L432 314 L392 330 Z" fill={OWL.beak} {...L} strokeWidth={4} />}
      <OwlWingSide type={wing} />
      {extra}
    </g>
  );
}
function OwlBack({ wing = "down", slump, extra }) {
  return (
    <g transform={slump ? "translate(0 14)" : undefined}>
      <ellipse cx={208} cy={530} rx={27} ry={14} fill={OWL.beak} {...L} />
      <ellipse cx={292} cy={530} rx={27} ry={14} fill={OWL.beak} {...L} />
      <path d={slump ? "M158 184 L112 132 L210 150 Z" : "M158 184 L130 102 L210 150 Z"} fill={OWL.body} {...L} />
      <path d={slump ? "M342 184 L388 132 L290 150 Z" : "M342 184 L370 102 L290 150 Z"} fill={OWL.body} {...L} />
      <path d="M250 134 C 362 132 430 230 428 340 C 426 452 350 524 250 523 C 150 524 74 452 72 340 C 70 230 138 132 250 134 Z" fill={OWL.body} {...L} />
      <path d="M214 506 L250 552 L286 506 Z" fill={OWL.wing} {...L} />
      {[[250, 196], [222, 226], [278, 226], [250, 252]].map(([x, y], i) => (
        <path key={i} d={`M${x - 14} ${y - 6} Q${x} ${y + 8} ${x + 14} ${y - 6}`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.35} />
      ))}
      <g transform="translate(212 292) rotate(-6) scale(1.35)">
        <path d={LEAF} fill={OWL.wing} {...L} strokeWidth={4} />
        <path d="M-6 44 Q2 66 -8 92" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.45} />
      </g>
      <g transform={wing === "wave" ? "translate(330 250) rotate(-140) scale(-1.3 1.3)" : "translate(288 292) rotate(6) scale(-1.35 1.35)"}>
        <path d={LEAF} fill={OWL.wing} {...L} strokeWidth={4} />
        <path d="M-6 44 Q2 66 -8 92" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.45} />
      </g>
      {wing === "wave" && <path d="M432 150 Q446 130 440 110 M456 176 Q474 164 478 144" {...LN} strokeWidth={5} opacity={0.6} />}
      {extra}
    </g>
  );
}

export function Owl({ pose, accent, trend = "up" }) {
  const face = (eyes, beak, opts = {}) => (
    <>
      <OwlBase />
      <DarkCircles heavy={opts.heavy} />
      <OwlEyes type={eyes} />
      <OwlCheeks big={opts.bigCheek} />
      <Beak type={beak} />
    </>
  );
  switch (pose) {
    case "coffee":
      return (
        <g>
          {face("tired", "normal", { heavy: true })}
          <Wing x={98} y={305} r={12} />
          <Coffee x={330} y={405} r={-12} s={0.85} straw="bent" />
          <Wing x={402} y={305} r={30} />
          <Zz x={420} y={130} />
          <Zz x={462} y={82} s={0.7} />
          <Sweat x={150} y={186} s={0.7} />
        </g>
      );
    case "shock":
      return (
        <g>
          <path d="M70 120 L40 96 M60 165 L22 160 M430 120 L460 96 M440 165 L478 160" {...LN} strokeWidth={6} />
          {face("shock", "shock")}
          <Wing x={98} y={305} r={140} />
          <Wing x={402} y={305} r={-140} />
          <Coffee x={472} y={86} r={42} s={0.66} />
          {[[420, 40, 9], [520, 130, 8], [530, 40, 6], [400, 92, 6]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="#7A4A33" stroke={INK} strokeWidth={3} />
          ))}
          <Sweat x={384} y={190} s={0.9} />
          <Sweat x={118} y={210} s={0.7} />
        </g>
      );
    case "celebrate":
      return (
        <g>
          <Confetti />
          {face("star", "happy", { bigCheek: true })}
          <g>
            <path d="M226 142 L262 46 L290 136 Z" fill="#FF8FA3" {...L} />
            <circle cx={252} cy={110} r={6} fill="#FFD84D" />
            <circle cx={270} cy={86} r={5} fill="#fff" />
            <circle cx={262} cy={44} r={13} fill="#FFD84D" {...L} strokeWidth={4} />
          </g>
          <Coffee x={36} y={168} r={-18} s={0.72} />
          <Wing x={98} y={305} r={150} />
          <g transform="translate(470 196) rotate(32)">
            <path d="M0 0 L-30 -90 L30 -90 Z" fill="#FFD84D" {...L} />
            <path d="M-12 -36 L12 -36 M-21 -63 L21 -63" stroke="#FF8FA3" strokeWidth={8} strokeLinecap="round" />
          </g>
          <Wing x={402} y={305} r={-150} />
          <Sparkle x={70} y={60} s={0.9} />
          <Sparkle x={440} y={20} s={0.7} fill="#8EC5FF" />
        </g>
      );
    case "sigh":
      return (
        <g>
          <path d="M210 96 q-8 -10 0 -20 q8 -10 0 -20 M250 88 q-8 -10 0 -20 q8 -10 0 -20 M290 96 q-8 -10 0 -20 q8 -10 0 -20" fill="none" stroke="#8E7BB5" strokeWidth={5} strokeLinecap="round" />
          {face("closed", "normal", { heavy: true })}
          <Wing x={98} y={305} r={6} />
          <Coffee x={362} y={470} r={8} s={0.8} />
          <Wing x={402} y={305} r={22} />
          <path d="M48 272 C 16 272 14 228 48 226 C 50 196 96 192 106 218 C 134 208 154 240 134 262 C 132 282 60 288 48 272 Z" fill="#fff" {...L} strokeWidth={4} />
          <circle cx={112} cy={300} r={8} fill="#fff" {...L} strokeWidth={4} />
          <Sweat x={388} y={182} />
        </g>
      );
    case "chart":
      return (
        <g>
          {face("bright", "normal")}
          <g transform="rotate(-4 250 432)">
            <rect x={136} y={350} width={228} height={164} rx={16} fill="#fff" {...L} />
            <path d="M156 392 L344 392 M156 432 L344 432 M156 472 L344 472" stroke="#E9E2DA" strokeWidth={3} />
            <ChartLine trend={trend} x={160} y={372} w={176} h={118} color={accent} sw={8} />
          </g>
          <Wing x={98} y={305} r={-40} />
          <Wing x={402} y={305} r={40} />
          <Sparkle x={440} y={150} s={0.7} />
        </g>
      );
    case "news":
      return (
        <g>
          {face("calm", "normal")}
          <g fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round">
            <circle cx={188} cy={282} r={47} />
            <circle cx={312} cy={282} r={47} />
            <path d="M235 276 Q250 264 265 276 M141 276 L118 266 M359 276 L382 266" />
          </g>
          <g transform="rotate(-6 250 434)">
            <rect x={116} y={360} width={268} height={152} rx={6} fill="#F7F3EA" {...L} />
            <path d="M250 366 L250 506" stroke={INK} strokeWidth={3} opacity={0.35} />
            <rect x={134} y={378} width={100} height={16} rx={4} fill={INK} />
            <path d="M134 410 L234 410 M134 428 L226 428 M134 446 L234 446 M134 464 L214 464 M134 482 L230 482 M266 456 L366 456 M266 474 L356 474 M266 492 L364 492" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.3} />
            <rect x={266} y={376} width={98} height={64} rx={4} fill="#fff" stroke={INK} strokeWidth={3} />
            <ChartLine trend={trend} x={278} y={388} w={74} h={40} color={accent} sw={5} />
          </g>
          <Wing x={98} y={305} r={-30} />
          <Wing x={402} y={305} r={30} />
        </g>
      );
    case "sleepy":
      return (
        <g>
          {face("sleep", "normal", { heavy: true })}
          <path d="M156 186 C 168 112 236 92 298 100 C 378 112 432 174 452 252 C 420 206 372 176 340 180 Z" fill="#8EC5FF" {...L} />
          <circle cx={300} cy={128} r={6} fill="#fff" />
          <circle cx={370} cy={160} r={6} fill="#fff" />
          <path d="M148 188 C 200 160 300 160 352 186" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
          <path d="M148 188 C 200 160 300 160 352 186" fill="none" stroke="#fff" strokeWidth={20} strokeLinecap="round" />
          <circle cx={456} cy={260} r={19} fill="#fff" {...L} />
          <circle cx={286} cy={352} r={24} fill="#CFEFFF" opacity={0.9} {...L} strokeWidth={4} />
          <circle cx={278} cy={344} r={6} fill="#fff" />
          <Wing x={98} y={305} r={10} />
          <Coffee x={392} y={474} r={28} s={0.72} />
          <Wing x={402} y={305} r={18} />
          <Zz x={86} y={130} />
          <Zz x={52} y={84} s={0.7} />
        </g>
      );
    case "wink":
      return (
        <g>
          {face("wink", "happy", { bigCheek: true })}
          <Coffee x={168} y={414} r={-6} s={0.85} />
          <Wing x={98} y={305} r={-28} />
          <Wing x={402} y={305} r={-150} />
          <path d="M440 118 L466 148 L518 78" fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M440 118 L466 148 L518 78" fill="none" stroke={accent} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
          <Sparkle x={96} y={130} s={0.8} />
          <Sparkle x={420} y={40} s={0.55} fill="#FF8FA3" />
        </g>
      );
    case "dizzy":
      return (
        <g>
          <g transform="rotate(-7 250 520)">
            {face("spiral", "normal")}
            <path d="M226 362 Q238 352 250 362 Q262 372 274 362" {...LN} />
            <Wing x={98} y={305} r={118} />
            <Wing x={402} y={305} r={-96} />
          </g>
          <ellipse cx={240} cy={112} rx={130} ry={28} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="10 10" opacity={0.5} />
          <path d={star(116, 112, 18, 8)} fill="#FFD84D" {...L} strokeWidth={4} />
          <path d={star(316, 88, 15, 7)} fill="#FFD84D" {...L} strokeWidth={4} />
          <path d={star(362, 132, 12, 5)} fill="#8EC5FF" {...L} strokeWidth={3} />
          <path d="M40 300 q14 -12 0 -24 q-14 -12 0 -24 M470 330 q14 -12 0 -24 q-14 -12 0 -24" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" opacity={0.6} />
          <Sweat x={392} y={196} />
        </g>
      );
    case "deadpan":
      return (
        <g>
          {face("tired", "normal")}
          <Wing x={120} y={392} r={-90} />
          <Wing x={380} y={414} r={90} />
          <circle cx={392} cy={150} r={7} fill={INK} />
          <circle cx={418} cy={140} r={7} fill={INK} />
          <circle cx={444} cy={130} r={7} fill={INK} />
        </g>
      );
    case "facepalm":
      return (
        <g>
          <path d="M200 92 L200 64 M240 86 L240 52 M280 92 L280 64" stroke="#8E7BB5" strokeWidth={6} strokeLinecap="round" />
          {face("closed", "normal")}
          <Wing x={98} y={305} r={12} />
          <Wing x={402} y={305} r={118} />
          <Sweat x={140} y={196} />
        </g>
      );
    case "yawn":
      return (
        <g>
          {face("sleep", "shock", { heavy: true })}
          <Wing x={98} y={305} r={152} />
          <Wing x={402} y={305} r={-152} />
          <path d="M146 300 Q140 318 150 326 Q160 318 146 300 Z" fill={SWEAT} {...L} strokeWidth={3} />
          <path d="M354 300 Q348 318 358 326 Q368 318 354 300 Z" fill={SWEAT} {...L} strokeWidth={3} />
          <Zz x={440} y={90} s={0.8} />
        </g>
      );
    case "laptop":
      return (
        <g>
          {face("tired", "normal", { heavy: true })}
          <ellipse cx={250} cy={300} rx={130} ry={70} fill="#BFE6FF" opacity={0.28} />
          <Wing x={98} y={305} r={-20} />
          <Wing x={402} y={305} r={20} />
          <path d="M120 380 L380 380 L366 520 L134 520 Z" fill="#8F95A6" {...L} />
          <circle cx={250} cy={448} r={22} fill="#C9B8EC" stroke={INK} strokeWidth={4} />
          <path d="M100 520 L400 520 L420 548 L80 548 Z" fill="#B4BACB" {...L} />
          <Coffee x={455} y={500} r={6} s={0.6} />
          <Coffee x={45} y={505} r={-8} s={0.6} />
          <Zz x={440} y={150} s={0.8} />
        </g>
      );
    case "umbrella":
      return (
        <g>
          {[[40, 120], [90, 40], [470, 90], [430, 30], [30, 300], [480, 260]].map(([x, y], k) => (
            <path key={k} d={`M${x} ${y} l-8 22`} stroke="#7FB8E6" strokeWidth={5} strokeLinecap="round" />
          ))}
          {face("calm", "normal")}
          <path d="M370 330 L330 60" stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <path d="M100 110 Q130 -10 330 20 Q520 50 520 170 Q480 140 440 160 Q400 120 350 140 Q300 100 250 120 Q200 90 160 120 Q130 100 100 110 Z" fill={accent} {...L} />
          <path d="M220 40 Q250 70 250 120 M380 40 Q390 90 350 140" fill="none" stroke={INK} strokeWidth={4} opacity={0.35} />
          <Wing x={98} y={305} r={10} />
          <Wing x={402} y={305} r={-40} />
        </g>
      );
    case "pat":
      return (
        <g>
          {face("smile", "normal", { bigCheek: true })}
          <Wing x={98} y={305} r={10} />
          <Wing x={402} y={305} r={-100} />
          {[[540, 230, 1], [570, 290, 0.7], [520, 180, 0.6]].map(([x, y, sc], k) => (
            <path key={k} transform={`translate(${x} ${y}) scale(${sc})`} d="M0 8 C -24 -10 -14 -30 0 -16 C 14 -30 24 -10 0 8 Z" fill="#FF8FA3" {...L} strokeWidth={4} />
          ))}
          <path d="M520 260 q10 -8 20 0 M545 250 q10 -8 20 0" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
        </g>
      );
    case "side": return <OwlSide eye="open" beak="closed" wing="down" />;
    case "side_talk": return <OwlSide eye="open" beak="open" wing="point" />;
    case "side_happy": return <OwlSide eye="happy" beak="open" wing="up" extra={<><Sparkle x={420} y={180} s={0.8} /><Sparkle x={150} y={150} s={0.6} /></>} />;
    case "side_shock": return <OwlSide eye="shock" beak="open" wing="up" extra={<><Sweat x={300} y={170} s={0.8} /><path d="M420 200 L450 180 M430 240 L466 238" {...LN} strokeWidth={6} /></>} />;
    case "side_sad": return <OwlSide eye="teary" beak="closed" wing="down" droop extra={<Sweat x={300} y={180} s={0.7} />} />;
    case "side_tired": return <OwlSide eye="tired" beak="closed" wing="down" extra={<><Zz x={420} y={150} /><Zz x={456} y={104} s={0.7} /></>} />;
    case "back": return <OwlBack wing="down" />;
    case "back_wave": return <OwlBack wing="wave" />;
    case "back_slump": return <OwlBack wing="down" slump />;
    default: // explain
      return (
        <g>
          {face("calm", "normal")}
          <Coffee x={170} y={412} r={-6} s={0.85} />
          <Wing x={98} y={305} r={-28} />
          <path d="M478 222 L560 70" stroke={INK} strokeWidth={13} strokeLinecap="round" />
          <path d="M478 222 L560 70" stroke="#D4A574" strokeWidth={6} strokeLinecap="round" />
          <circle cx={562} cy={66} r={11} fill={accent} {...L} strokeWidth={4} />
          <Wing x={402} y={305} r={-135} />
          <Sparkle x={600} y={40} s={0.6} />
        </g>
      );
  }
}

/* =====================================================
   캐릭터 2 : 김출근 (직장인 개미)
   ===================================================== */
const ANT = { skin: "#EBB78F", dark: "#C98D66", hair: "#5B4034", shirt: "#D8E9FB", pants: "#4A5578", lan: "#5B7BE0" };
const KEYE = [[205, 245], [295, 245]];

const Limb = ({ d, hx, hy, w = 20 }) => (
  <g>
    <path d={d} fill="none" stroke={INK} strokeWidth={w + 10} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={ANT.skin} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    <circle cx={hx} cy={hy} r={w * 0.85} fill={ANT.skin} {...L} />
  </g>
);

const ANTENNA = {
  normal: [["M208 132 C 196 92 178 70 160 58", 158, 56], ["M292 132 C 304 92 322 70 340 58", 342, 56]],
  up: [["M212 130 C 205 90 200 60 196 34", 196, 30], ["M288 130 C 295 90 300 60 304 34", 304, 30]],
  droop: [["M210 130 C 190 96 150 96 136 118", 134, 122], ["M290 130 C 310 96 350 96 364 118", 366, 122]],
  bent: [["M208 132 C 196 92 178 70 160 58", 158, 56], ["M292 132 C 304 100 318 96 326 80 L 348 76", 352, 74]],
};
const Antennae = ({ type }) => (
  <g>
    {ANTENNA[type].map(([d, x, y], i) => (
      <g key={i} transform={ANIM.alt ? `rotate(${i ? 9 : -9} ${i ? 292 : 208} 132)` : undefined}>
        <path d={d} {...LN} />
        <circle cx={x} cy={y} r={13} fill={ANT.dark} {...L} strokeWidth={4} />
      </g>
    ))}
  </g>
);

const Head = () => (
  <g>
    <ellipse cx={250} cy={228} rx={124} ry={114} fill={ANT.skin} {...L} />
    <path d="M140 190 C 140 150 165 128 190 130 C 192 100 222 92 240 112 C 250 86 285 86 292 114 C 318 100 345 118 340 142 C 365 146 372 175 358 196 C 330 168 300 160 268 166 C 250 150 222 150 205 166 C 180 160 156 170 140 190 Z" fill={ANT.hair} {...L} />
    <path d="M252 96 C 248 70 262 56 278 60 M318 106 C 332 86 348 88 352 96 M168 140 C 150 128 140 132 134 140" {...LN} />
  </g>
);

const KIM_BLINKABLE = new Set([undefined, "dot", "wide", "up", "side", "teary"]);
const KimEyes = ({ type }) => (
  <g>
    {KEYE.map(([x, y], i) => {
      if (ANIM.blink && KIM_BLINKABLE.has(type))
        return <path key={i} d={`M${x - 18} ${y + 2} Q${x} ${y + 12} ${x + 18} ${y + 2}`} {...LN} strokeWidth={6} />;
      if (type === "wide")
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={25} fill="#fff" {...L} />
            <circle cx={x} cy={y} r={7} fill={INK} />
          </g>
        );
      if (type === "happy") return <path key={i} d={`M${x - 19} ${y + 7} Q${x} ${y - 18} ${x + 19} ${y + 7}`} {...LN} strokeWidth={6} />;
      if (type === "cry") return <path key={i} d={`M${x - 22} ${y - 2} Q${x} ${y + 14} ${x + 22} ${y - 2}`} {...LN} strokeWidth={6} />;
      if (type === "side")
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={22} fill="#fff" {...L} />
            <circle cx={x - 10} cy={y + 2} r={9} fill={INK} />
            <path d={`M${x - 22} ${y - 4} L${x + 22} ${y - 4}`} {...LN} strokeWidth={6} />
          </g>
        );
      if (type === "fire")
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={25} fill="#fff" {...L} />
            <path transform={`translate(${x} ${y + 4})`} d="M0 -20 C 9 -8 15 0 12 9 A12 12 0 0 1 -12 9 C -14 0 -5 -6 0 -20 Z" fill="#FF5A36" stroke={INK} strokeWidth={3} />
            <path transform={`translate(${x} ${y + 9})`} d="M0 -9 C 4 -3 6 1 5 4 A5 5 0 0 1 -5 4 C -6 1 -2 -3 0 -9 Z" fill="#FFD84D" />
          </g>
        );
      if (type === "teary")
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={13} fill={INK} />
            <circle cx={x - 4} cy={y - 5} r={5} fill="#fff" />
            <circle cx={x + 4} cy={y + 4} r={2.5} fill="#fff" />
            <path d={`M${x - 15} ${y + 15} Q${x} ${y + 22} ${x + 15} ${y + 15}`} fill="none" stroke="#8FD0FF" strokeWidth={6} strokeLinecap="round" />
          </g>
        );
      if (type === "blank")
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={9} fill="none" stroke={INK} strokeWidth={4} />
            <path d={`M${x - 16} ${y + 20} Q${x} ${y + 27} ${x + 16} ${y + 20}`} {...LN} strokeWidth={4} opacity={0.45} />
          </g>
        );
      if (type === "up")
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={21} fill="#fff" {...L} />
            <circle cx={x + 6} cy={y - 8} r={9} fill={INK} />
          </g>
        );
      return (
        <g key={i}>
          <circle cx={x} cy={y} r={12} fill={INK} />
          <circle cx={x - 4} cy={y - 4} r={4} fill="#fff" />
        </g>
      );
    })}
  </g>
);

const KimMouth = ({ type }) => {
  if (ANIM.talk) {   // 말할 때: 크게 벌린 입은 작게, 다문 입은 벌림
    if (["shock", "grin", "wail", "fierce"].includes(type)) return <path d="M226 300 Q250 318 274 300" {...LN} strokeWidth={6} />;
    return (
      <g>
        <ellipse cx={250} cy={304} rx={16} ry={14} fill="#5B2C2C" {...L} />
        <ellipse cx={250} cy={313} rx={8} ry={4} fill="#FF8FA3" />
      </g>
    );
  }
  if (type === "shock")
    return (
      <g>
        <ellipse cx={250} cy={306} rx={21} ry={27} fill="#5B2C2C" {...L} />
        <ellipse cx={250} cy={322} rx={11} ry={6} fill="#FF8FA3" />
      </g>
    );
  if (type === "grin")
    return (
      <g>
        <path d="M210 288 Q250 350 290 288 Z" fill="#7A2E35" {...L} />
        <ellipse cx={250} cy={320} rx={14} ry={8} fill="#FF8FA3" />
      </g>
    );
  if (type === "wail")
    return (
      <g>
        <path d="M208 300 Q250 276 292 300 Q284 348 250 348 Q216 348 208 300 Z" fill="#5B2C2C" {...L} />
        <ellipse cx={250} cy={334} rx={16} ry={8} fill="#FF8FA3" />
      </g>
    );
  if (type === "teeth")
    return (
      <g>
        <rect x={220} y={288} width={60} height={28} rx={9} fill="#fff" {...L} />
        <path d="M220 302 L280 302 M235 290 L235 314 M250 290 L250 314 M265 290 L265 314" stroke={INK} strokeWidth={3} />
      </g>
    );
  if (type === "fierce")
    return <path d="M212 290 Q250 334 288 290 Z" fill="#fff" {...L} />;
  if (type === "wavy") return <path d="M226 304 Q238 294 250 304 Q262 314 274 304" {...LN} />;
  if (type === "flat") return <path d="M232 304 Q250 298 268 304" {...LN} />;
  if (type === "o") return <circle cx={262} cy={304} r={10} fill="#5B2C2C" {...L} strokeWidth={4} />;
  return <path d="M232 296 Q250 314 268 296" {...LN} />;
};

const KimCheeks = () => (
  <g>
    <ellipse cx={170} cy={286} rx={21} ry={11} fill={CHEEK} opacity={0.85} />
    <ellipse cx={330} cy={286} rx={21} ry={11} fill={CHEEK} opacity={0.85} />
  </g>
);

const KimBody = ({ accent }) => (
  <g>
    <ellipse cx={374} cy={470} rx={58} ry={46} fill={ANT.dark} {...L} />
    <path d="M352 432 Q344 470 352 508 M384 426 Q376 470 384 512" {...LN} strokeWidth={4} opacity={0.45} />
    <rect x={188} y={486} width={42} height={54} rx={16} fill={ANT.pants} {...L} />
    <rect x={270} y={486} width={42} height={54} rx={16} fill={ANT.pants} {...L} />
    <ellipse cx={206} cy={544} rx={31} ry={14} fill="#3E3434" {...L} />
    <ellipse cx={294} cy={544} rx={31} ry={14} fill="#3E3434" {...L} />
    <Limb d="M168 432 Q142 442 134 462" hx={133} hy={466} w={12} />
    <Limb d="M332 432 Q358 442 366 462" hx={367} hy={466} w={12} />
    <path d="M178 330 Q250 318 322 330 L344 498 Q250 516 156 498 Z" fill={ANT.shirt} {...L} />
    <path d="M250 352 L250 500" stroke={INK} strokeWidth={3} opacity={0.25} />
    <path d="M222 328 L250 350 L230 364 Z" fill="#fff" {...L} strokeWidth={4} />
    <path d="M278 328 L250 350 L270 364 Z" fill="#fff" {...L} strokeWidth={4} />
    <path d="M230 340 L250 408 L270 340" fill="none" stroke={ANT.lan} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    <g transform="rotate(-4 250 438)">
      <rect x={224} y={404} width={52} height={68} rx={8} fill="#fff" {...L} strokeWidth={4} />
      <path d="M226 418 L226 412 Q226 406 232 406 L268 406 Q274 406 274 412 L274 418 Z" fill={accent} />
      <rect x={233} y={426} width={16} height={19} rx={3} fill="#F4D7C0" stroke={INK} strokeWidth={2.5} />
      <path d="M256 430 L268 430 M256 440 L265 440 M234 457 L266 457" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.5} />
    </g>
  </g>
);


/* ---------- 김출근 옆모습·뒷모습 (조립식) ----------
   KimSide: eye(dot·happy·wide·teary·blank) / mouth(flat·open·smile·wail) / arm(down·phone·point·scratch·fist) / ant(normal·up·droop) / extra
   KimBack: arms(down·phone) / ant(normal·up·droop) / slump / extra                                         */
const SIDE_ANT = {
  normal: [["M240 118 C 234 80 246 56 262 44", 264, 42], ["M282 116 C 292 84 310 68 330 60", 332, 58]],
  up: [["M240 118 C 238 80 242 50 246 26", 246, 22], ["M282 116 C 290 80 300 54 310 32", 312, 28]],
  droop: [["M240 118 C 226 90 196 90 182 108", 180, 112], ["M282 116 C 300 90 334 92 348 112", 350, 116]],
};
function KimSide({ eye = "dot", mouth = "flat", arm = "down", ant = "normal", accent, trend, extra }) {
  const ex = 324, ey = 240;
  return (
    <g>
      <ellipse cx={128} cy={468} rx={58} ry={46} fill={ANT.dark} {...L} />
      <path d="M108 432 Q100 470 108 508 M140 426 Q132 470 140 512" {...LN} strokeWidth={4} opacity={0.45} />
      <Limb d="M232 362 Q212 420 214 466" hx={214} hy={470} w={14} />
      <rect x={212} y={486} width={42} height={54} rx={16} fill={ANT.pants} {...L} />
      <rect x={262} y={486} width={42} height={54} rx={16} fill={ANT.pants} {...L} />
      <ellipse cx={242} cy={544} rx={33} ry={14} fill="#3E3434" {...L} />
      <ellipse cx={292} cy={544} rx={33} ry={14} fill="#3E3434" {...L} />
      <path d="M196 330 Q258 318 312 330 L330 498 Q258 514 184 498 Z" fill={ANT.shirt} {...L} />
      <path d="M296 334 L304 420" fill="none" stroke={ANT.lan} strokeWidth={8} strokeLinecap="round" />
      <rect x={292} y={418} width={26} height={44} rx={6} fill="#fff" {...L} strokeWidth={4} />
      {SIDE_ANT[ant].map(([d, x, y], i) => (
        <g key={i}><path d={d} {...LN} /><circle cx={x} cy={y} r={13} fill={ANT.dark} {...L} strokeWidth={4} /></g>
      ))}
      <ellipse cx={262} cy={228} rx={114} ry={114} fill={ANT.skin} {...L} />
      <path d="M150 236 C 136 150 186 108 250 110 C 304 104 354 130 362 172 C 332 160 300 158 272 168 C 250 160 226 168 212 192 C 196 220 176 246 150 236 Z" fill={ANT.hair} {...L} />
      <path d="M186 132 C 174 110 160 112 152 120 M232 112 C 228 90 240 80 254 84" {...LN} />
      <path d={eye === "teary" ? "M304 198 L336 206" : eye === "wide" ? "M304 192 L336 188" : "M304 204 L336 200"} {...LN} strokeWidth={6} />
      {eye === "dot" && (<><circle cx={ex} cy={ey} r={12} fill={INK} /><circle cx={ex - 4} cy={ey - 5} r={4} fill="#fff" /></>)}
      {eye === "happy" && <path d={`M${ex - 16} ${ey + 6} Q${ex} ${ey - 16} ${ex + 16} ${ey + 6}`} {...LN} strokeWidth={6} />}
      {eye === "wide" && (<><circle cx={ex} cy={ey} r={22} fill="#fff" {...L} /><circle cx={ex + 6} cy={ey} r={7} fill={INK} /></>)}
      {eye === "teary" && (<><circle cx={ex} cy={ey} r={13} fill={INK} /><circle cx={ex - 4} cy={ey - 5} r={5} fill="#fff" /><path d={`M${ex - 4} ${ey + 16} Q${ex - 8} ${ey + 60} ${ex} ${ey + 96}`} stroke="#8FD0FF" strokeWidth={10} fill="none" strokeLinecap="round" /></>)}
      {eye === "blank" && <circle cx={ex} cy={ey} r={9} fill="none" stroke={INK} strokeWidth={4} />}
      <ellipse cx={294} cy={278} rx={18} ry={10} fill="#FFA7A7" opacity={0.7} />
      {mouth === "flat" && <path d="M324 292 Q334 300 344 290" {...LN} strokeWidth={5} />}
      {mouth === "smile" && <path d="M318 286 Q334 306 350 286" {...LN} strokeWidth={6} />}
      {mouth === "open" && <ellipse cx={334} cy={294} rx={12} ry={15} fill="#7A2E2E" {...L} strokeWidth={4} />}
      {mouth === "wail" && <path d="M318 284 Q336 272 352 286 Q348 318 330 316 Q316 310 318 284 Z" fill="#7A2E2E" {...L} strokeWidth={4} />}
      {arm === "down" && <Limb d="M298 362 Q318 420 316 466" hx={316} hy={470} w={14} />}
      {arm === "phone" && (<><Phone x={396} y={292} r={-14} s={0.62} accent={accent} trend={trend} /><Limb d="M300 366 Q352 382 376 322" hx={378} hy={318} w={14} /></>)}
      {arm === "point" && <Limb d="M300 366 Q360 380 420 352" hx={424} hy={350} w={14} />}
      {arm === "scratch" && <Limb d="M232 362 Q150 300 168 150" hx={168} hy={146} w={14} />}
      {arm === "fist" && <Limb d="M300 366 Q390 350 404 240" hx={406} hy={234} w={14} />}
      {extra}
    </g>
  );
}
function KimBack({ arms = "down", ant = "normal", slump, accent, trend, extra }) {
  return (
    <g>
      <Antennae type={ant} />
      <rect x={188} y={486} width={42} height={54} rx={16} fill={ANT.pants} {...L} />
      <rect x={270} y={486} width={42} height={54} rx={16} fill={ANT.pants} {...L} />
      <ellipse cx={206} cy={544} rx={31} ry={14} fill="#3E3434" {...L} />
      <ellipse cx={294} cy={544} rx={31} ry={14} fill="#3E3434" {...L} />
      <Limb d="M176 350 Q150 410 148 462" hx={148} hy={466} w={14} />
      {arms === "phone"
        ? (<><Phone x={392} y={250} r={14} s={0.62} accent={accent} trend={trend} /><Limb d="M324 350 Q380 340 380 280" hx={380} hy={276} w={14} /></>)
        : <Limb d="M324 350 Q350 410 352 462" hx={352} hy={466} w={14} />}
      <path d="M178 330 Q250 318 322 330 L344 498 Q250 516 156 498 Z" fill={ANT.shirt} {...L} />
      <path d="M214 332 Q250 346 286 332" {...LN} strokeWidth={4} />
      <path d="M250 346 L250 420" stroke={INK} strokeWidth={3} opacity={0.2} />
      <ellipse cx={250} cy={470} rx={64} ry={48} fill={ANT.dark} {...L} />
      <path d="M222 438 Q214 470 222 502 M278 438 Q286 470 278 502" {...LN} strokeWidth={4} opacity={0.45} />
      <g transform={slump ? "translate(0 26)" : undefined}>
        <ellipse cx={250} cy={228} rx={124} ry={114} fill={ANT.skin} {...L} />
        <path d="M128 232 C 118 140 180 96 250 96 C 320 96 382 140 372 232 C 360 288 320 306 250 306 C 180 306 140 288 128 232 Z" fill={ANT.hair} {...L} />
        <path d="M190 150 Q206 132 222 150 M240 128 Q256 110 272 128 M290 156 Q306 138 322 156 M206 214 Q222 196 238 214 M262 214 Q278 196 294 214" {...LN} strokeWidth={4} opacity={0.55} />
      </g>
      {slump && <path d="M110 120 L110 190 M140 100 L140 170 M360 100 L360 170 M390 120 L390 190" stroke="#5B6B8C" strokeWidth={5} strokeLinecap="round" opacity={0.5} />}
      {extra}
    </g>
  );
}

export function Kim({ pose, accent, trend = "down" }) {
  switch (pose) {
    case "bed_shock":
      return (
        <g>
          <path d="M70 160 Q60 108 130 104 L370 104 Q440 108 430 160 L430 286 Q440 334 370 334 L130 334 Q60 334 70 286 Z" fill="#fff" {...L} />
          <path d="M100 300 Q120 312 140 300 M360 300 Q380 312 400 300" {...LN} strokeWidth={4} opacity={0.3} />
          <Antennae type="up" />
          <Head />
          <path d="M184 206 L224 198 M276 198 L316 206" {...LN} strokeWidth={6} />
          <KimEyes type="wide" />
          <KimCheeks />
          <KimMouth type="shock" />
          <path d="M92 150 L68 165 L92 178 L66 194 M408 150 L432 165 L408 178 L434 194" {...LN} strokeWidth={6} />
          <path d="M10 352 C 120 330 380 330 490 352 L500 560 L0 560 Z" fill="#FFE3A3" {...L} />
          <path d="M24 430 C 160 410 340 410 476 430 M22 500 C 160 482 340 482 478 500" fill="none" stroke="#FFBFA0" strokeWidth={16} strokeLinecap="round" />
          <path d="M60 382 Q250 362 440 382" {...LN} strokeWidth={4} opacity={0.3} />
          <Phone x={250} y={394} r={-6} accent={accent} trend="down" />
          <circle cx={196} cy={404} r={18} fill={ANT.skin} {...L} />
          <circle cx={304} cy={392} r={18} fill={ANT.skin} {...L} />
          <Sweat x={376} y={176} />
        </g>
      );
    case "happy":
      return (
        <g>
          <KimBody accent={accent} />
          <Limb d="M184 356 Q128 300 112 228" hx={110} hy={222} />
          <Phone x={398} y={166} r={12} s={0.85} accent={accent} trend="up" />
          <Limb d="M316 356 Q372 300 388 228" hx={390} hy={222} />
          <Antennae type="up" />
          <Head />
          <KimEyes type="happy" />
          <KimCheeks />
          <KimMouth type="grin" />
          <Sparkle x={60} y={120} />
          <Sparkle x={460} y={310} s={0.8} />
          <Sparkle x={58} y={330} s={0.6} fill="#FF8FA3" />
          <Sparkle x={300} y={50} s={0.55} fill="#8EC5FF" />
        </g>
      );
    case "crying":
      return (
        <g>
          <ellipse cx={250} cy={546} rx={225} ry={20} fill="#BFE6FF" {...L} strokeWidth={4} />
          <KimBody accent={accent} />
          <Limb d="M184 360 Q160 410 150 462" hx={148} hy={466} />
          <Limb d="M316 360 Q340 410 350 462" hx={352} hy={466} />
          <Antennae type="droop" />
          <Head />
          <path d="M180 222 Q200 212 226 204 M274 204 Q300 212 320 222" {...LN} strokeWidth={6} />
          <KimEyes type="cry" />
          <KimCheeks />
          {["M196 258 C 168 300 148 380 134 528", "M304 258 C 332 300 352 380 366 528"].map((d, i) => (
            <g key={i}>
              <path d={d} fill="none" stroke={INK} strokeWidth={34} strokeLinecap="round" />
              <path d={d} fill="none" stroke="#8FD0FF" strokeWidth={24} strokeLinecap="round" />
              <path d={d} fill="none" stroke="#DDF2FF" strokeWidth={7} strokeLinecap="round" strokeDasharray="30 26" />
            </g>
          ))}
          <KimMouth type="wail" />
          {[[96, 512], [118, 488], [404, 488], [384, 512]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={7} fill="#8FD0FF" stroke={INK} strokeWidth={3} />
          ))}
        </g>
      );
    case "subway_blank":
      return (
        <g>
          <path d="M20 14 L480 14" stroke={INK} strokeWidth={24} strokeLinecap="round" />
          <path d="M20 14 L480 14" stroke="#B4BCCB" strokeWidth={14} strokeLinecap="round" />
          <path d="M420 18 L420 68" stroke={INK} strokeWidth={14} strokeLinecap="round" />
          <path d="M420 18 L420 68" stroke="#D5DBE6" strokeWidth={6} strokeLinecap="round" />
          <circle cx={420} cy={96} r={27} fill="none" stroke={INK} strokeWidth={15} />
          <circle cx={420} cy={96} r={27} fill="none" stroke="#F2F4F8" strokeWidth={6} />
          <g transform="rotate(-3 250 540)">
            <KimBody accent={accent} />
            <Limb d="M184 360 Q168 410 162 460" hx={160} hy={464} />
            <Limb d="M318 352 Q402 292 420 130" hx={420} hy={124} />
            <Antennae type="droop" />
            <Head />
            <path d="M215 150 L215 178 M240 146 L240 182 M265 146 L265 182 M290 150 L290 178" stroke="#7F94B8" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
            <KimEyes type="blank" />
            <KimMouth type="flat" />
          </g>
          <path d="M196 134 Q168 118 150 106" {...LN} strokeWidth={4} strokeDasharray="6 10" opacity={0.6} />
          <g transform="translate(104 66) rotate(-14)">
            <path d="M-36 12 C -36 -34 36 -34 36 12 L36 42 Q27 32 18 42 Q9 52 0 42 Q-9 32 -18 42 Q-27 52 -36 42 Z" fill="#fff" opacity={0.95} {...L} strokeWidth={4} />
            <circle cx={-11} cy={2} r={4.5} fill={INK} />
            <circle cx={11} cy={2} r={4.5} fill={INK} />
            <ellipse cx={0} cy={18} rx={5} ry={6} fill={INK} />
          </g>
        </g>
      );
    case "pray":
      return (
        <g>
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => {
            const r = (a * Math.PI) / 180;
            return <path key={a} d={`M${(250 + Math.cos(r) * 150).toFixed(1)} ${(228 + Math.sin(r) * 140).toFixed(1)} L${(250 + Math.cos(r) * 215).toFixed(1)} ${(228 + Math.sin(r) * 200).toFixed(1)}`} stroke="#FFD86B" strokeWidth={12} strokeLinecap="round" opacity={0.7} />;
          })}
          <KimBody accent={accent} />
          <Limb d="M184 358 Q194 410 236 394" hx={238} hy={388} />
          <Limb d="M316 358 Q306 410 264 394" hx={262} hy={388} />
          <ellipse cx={250} cy={368} rx={17} ry={34} fill={ANT.skin} {...L} />
          <path d="M250 340 L250 398" stroke={INK} strokeWidth={3} />
          <Antennae type="normal" />
          <Head />
          <path d="M180 216 Q200 206 226 210 M274 210 Q300 206 320 216" {...LN} strokeWidth={6} />
          <KimEyes type="cry" />
          <KimCheeks />
          <KimMouth type="flat" />
          <Sweat x={372} y={180} s={0.8} />
          <Sparkle x={70} y={110} s={0.7} />
          <Sparkle x={440} y={90} s={0.6} />
        </g>
      );
    case "angry":
      return (
        <g>
          <KimBody accent={accent} />
          <Limb d="M184 356 Q118 336 128 270" hx={130} hy={262} w={22} />
          <Limb d="M316 356 Q382 336 372 270" hx={370} hy={262} w={22} />
          <Antennae type="up" />
          <Head />
          <ellipse cx={250} cy={262} rx={104} ry={66} fill="#FF6B6B" opacity={0.16} />
          <path d="M178 212 L226 232 M322 212 L274 232" {...LN} strokeWidth={9} />
          <KimEyes type="dots" />
          <KimMouth type="teeth" />
          <path transform="translate(342 150)" d="M-15 -4 Q-4 -4 -4 -15 M4 -15 Q4 -4 15 -4 M15 4 Q4 4 4 15 M-4 15 Q-4 4 -15 4" fill="none" stroke="#E53935" strokeWidth={7} strokeLinecap="round" />
          <Puff x={86} y={150} s={0.9} />
          <Puff x={424} y={176} s={0.75} />
          <Puff x={60} y={96} s={0.55} />
        </g>
      );
    case "empty_wallet":
      return (
        <g>
          <KimBody accent={accent} />
          <Limb d="M184 360 Q166 410 160 460" hx={158} hy={464} />
          <g transform="translate(446 196) rotate(162)">
            <rect x={-50} y={-34} width={100} height={68} rx={10} fill="#C08A58" {...L} />
            <path d="M-50 -10 L50 -10" stroke={INK} strokeWidth={4} />
            <rect x={-42} y={-30} width={84} height={14} rx={4} fill="#5A3B26" />
            <circle cx={30} cy={12} r={7} fill="#E8C9A0" stroke={INK} strokeWidth={3} />
          </g>
          <Limb d="M316 356 Q392 330 416 238" hx={418} hy={232} />
          <g transform="translate(452 310) rotate(-12)">
            <ellipse cx={-12} cy={0} rx={14} ry={10} fill="#D8D3CC" stroke={INK} strokeWidth={3} />
            <ellipse cx={12} cy={0} rx={14} ry={10} fill="#D8D3CC" stroke={INK} strokeWidth={3} />
            <ellipse cx={0} cy={2} rx={4} ry={11} fill="#8A7F76" stroke={INK} strokeWidth={3} />
          </g>
          <path d="M438 240 Q456 262 450 290" fill="none" stroke={INK} strokeWidth={3} strokeDasharray="4 8" opacity={0.5} />
          {[[424, 266], [480, 262], [478, 352], [420, 350]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.5} fill="#B9AFA6" />)}
          <Antennae type="droop" />
          <Head />
          <path d="M180 218 Q200 208 226 204 M274 204 Q300 208 320 218" {...LN} strokeWidth={6} />
          <KimEyes type="teary" />
          <KimCheeks />
          <KimMouth type="wavy" />
        </g>
      );
    case "office_peek":
      return (
        <g>
          <KimBody accent={accent} />
          <Limb d="M184 360 Q204 404 262 394" hx={268} hy={392} />
          <Limb d="M316 360 Q344 396 330 392" hx={330} hy={390} />
          <Antennae type="normal" />
          <Head />
          <KimEyes type="side" />
          <KimCheeks />
          <KimMouth type="flat" />
          <path d="M146 236 L120 230 M146 252 L118 254" {...LN} strokeWidth={4} opacity={0.6} />
          <Sweat x={378} y={188} />
          <rect x={-8} y={268} width={136} height={104} rx={10} fill="#4A4658" {...L} />
          <rect x={4} y={280} width={112} height={80} rx={4} fill="#F4FBF4" />
          <path d="M4 300 L116 300 M4 320 L116 320 M4 340 L116 340 M40 280 L40 360 M78 280 L78 360" stroke="#7FBF8E" strokeWidth={3} />
          <path d="M60 372 L60 400 M34 402 L86 402" stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <rect x={0} y={400} width={500} height={24} rx={6} fill="#D9A86C" {...L} />
          <rect x={24} y={424} width={452} height={136} fill="#EBC28C" {...L} />
          <path d="M60 470 L200 470 M300 470 L440 470" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.35} />
          <g transform="translate(300 362) rotate(-10) scale(0.62)">
            <rect x={-48} y={-80} width={96} height={160} rx={16} fill="#3E3B48" {...L} strokeWidth={8} />
            <rect x={-38} y={-66} width={76} height={132} rx={9} fill="#F2FBFF" />
            <ChartLine trend={trend} x={-26} y={-38} w={52} h={74} color={accent} sw={9} />
          </g>
          <circle cx={268} cy={394} r={17} fill={ANT.skin} {...L} />
          <circle cx={330} cy={388} r={17} fill={ANT.skin} {...L} />
          <g transform="translate(440 372)">
            <path d="M-22 -24 L22 -24 L18 26 L-18 26 Z" fill="#fff" {...L} />
            <path d="M22 -12 Q40 -10 38 6 Q36 18 20 16" fill="none" stroke={INK} strokeWidth={5} />
          </g>
        </g>
      );
    case "fire_buy":
      return (
        <g>
          <path d="M250 30 C 300 110 380 84 362 176 C 442 160 466 262 424 330 C 484 344 474 452 414 506 L 86 506 C 26 452 16 344 76 330 C 34 262 58 160 138 176 C 120 84 200 110 250 30 Z" fill="#FFB347" {...L} strokeWidth={4} />
          <path d="M250 110 C 286 170 344 160 330 230 C 392 230 400 320 370 370 C 410 390 400 460 360 490 L 140 490 C 100 460 90 390 130 370 C 100 320 108 230 170 230 C 156 160 214 170 250 110 Z" fill="#FFE08A" />
          <KimBody accent={accent} />
          <g transform="translate(424 470)">
            <rect x={-44} y={0} width={88} height={72} rx={10} fill="#9AA3B5" {...L} />
            <ellipse cx={0} cy={0} rx={44} ry={16} fill="#6F7788" {...L} />
            <path d="M-34 -2 C -34 -34 34 -34 34 -2 Z" fill="#E53935" {...L} />
            <ellipse cx={-12} cy={-20} rx={8} ry={4} fill="#fff" opacity={0.7} />
          </g>
          <Limb d="M316 360 Q384 376 412 432" hx={414} hy={438} w={22} />
          <path d="M374 446 L352 452 M378 470 L356 482 M470 430 L490 420" {...LN} strokeWidth={5} />
          <Limb d="M184 356 Q126 316 126 238" hx={126} hy={228} w={22} />
          <Antennae type="up" />
          <Head />
          <path d="M128 196 Q250 156 372 196" fill="none" stroke={INK} strokeWidth={32} strokeLinecap="round" />
          <path d="M128 196 Q250 156 372 196" fill="none" stroke={accent} strokeWidth={22} strokeLinecap="round" />
          <path d="M366 194 L420 226 M366 194 L414 166" fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
          <path d="M366 194 L420 226 M366 194 L414 166" fill="none" stroke={accent} strokeWidth={13} strokeLinecap="round" />
          <path d="M180 222 L226 236 M320 222 L274 236" {...LN} strokeWidth={8} />
          <KimEyes type="fire" />
          <KimMouth type="fierce" />
        </g>
      );
    case "group_chat":
      return (
        <g>
          <KimBody accent={accent} />
          <Limb d="M184 360 Q150 400 176 440" hx={180} hy={442} />
          <Phone x={436} y={150} r={16} s={0.78} accent={accent} trend="up" />
          <Limb d="M316 356 Q404 320 418 214" hx={420} hy={208} />
          <Antennae type="up" />
          <Head />
          <KimEyes type="happy" />
          <KimCheeks />
          <KimMouth type="grin" />
          {[[60, 90, "#FFE07A"], [100, 190, "#FFFFFF"], [450, 60, "#FFFFFF"]].map(([x, y, f], k) => (
            <g key={k} transform={`translate(${x} ${y})`}>
              <rect x={-38} y={-24} width={76} height={48} rx={16} fill={f} {...L} strokeWidth={4} />
              <path d="M-14 22 L-22 38 L0 24" fill={f} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              <circle cx={-16} cy={0} r={5} fill={INK} /><circle cx={0} cy={0} r={5} fill={INK} /><circle cx={16} cy={0} r={5} fill={INK} />
            </g>
          ))}
          <Sparkle x={300} y={60} s={0.6} />
        </g>
      );
    case "lunch":
      return (
        <g>
          <KimBody accent={accent} />
          <Limb d="M184 360 Q190 420 214 432" hx={218} hy={432} />
          <Limb d="M316 360 Q340 330 300 290" hx={296} hy={286} />
          <Antennae type="normal" />
          <Head />
          <KimEyes type="side" />
          <KimCheeks />
          <KimMouth type="o" />
          <path d="M286 280 L236 340 M300 284 L248 344" stroke="#C98D4E" strokeWidth={6} strokeLinecap="round" />
          <path d="M252 310 Q244 340 256 370 Q248 395 262 420 M266 312 Q258 345 270 372 Q262 398 276 420" fill="none" stroke="#F5D27A" strokeWidth={7} strokeLinecap="round" />
          <path d="M160 410 L340 410 Q336 490 250 496 Q164 490 160 410 Z" fill="#FFFFFF" {...L} />
          <path d="M166 432 L334 432" stroke={accent} strokeWidth={8} />
          <ellipse cx={250} cy={410} rx={90} ry={16} fill="#E8A04A" {...L} strokeWidth={4} />
          <path d="M200 396 q-10 -20 0 -40 M240 392 q-10 -20 0 -40" fill="none" stroke="#C7CFDC" strokeWidth={5} strokeLinecap="round" />
          <g transform="translate(90 330) rotate(-12) scale(0.55)"><Phone x={0} y={0} accent={accent} trend={trend} /></g>
        </g>
      );
    case "card_bill":
      return (
        <g>
          <KimBody accent={accent} />
          <path d="M215 360 L285 360 L292 548 L280 536 L268 548 L256 536 L244 548 L232 536 L220 548 L208 536 Z" fill="#FFFFFF" {...L} />
          {[392, 416, 440, 464, 488, 512].map((y) => <path key={y} d={`M226 ${y} L274 ${y}`} stroke={INK} strokeWidth={3} opacity={0.35} />)}
          <path d="M226 500 L274 500" stroke="#E53935" strokeWidth={5} />
          <Limb d="M184 360 Q190 380 214 368" hx={216} hy={366} />
          <Limb d="M316 360 Q310 380 286 368" hx={284} hy={366} />
          <Antennae type="droop" />
          <Head />
          <path d="M184 206 L224 198 M276 198 L316 206" {...LN} strokeWidth={6} />
          <KimEyes type="wide" />
          <KimMouth type="wavy" />
          <Sweat x={372} y={180} />
          <Sweat x={128} y={220} s={0.7} />
          <path d="M100 330 L76 322 M104 360 L78 362 M400 330 L424 322 M396 360 L422 362" {...LN} strokeWidth={4} opacity={0.6} />
        </g>
      );
    case "shrug":
      return (
        <g>
          <KimBody accent={accent} />
          <Limb d="M182 360 Q120 390 112 330" hx={112} hy={322} />
          <Limb d="M318 360 Q380 390 388 330" hx={388} hy={322} />
          <path d="M150 300 l-14 -12 M350 300 l14 -12" {...LN} strokeWidth={4} opacity={0.6} />
          <Antennae type="droop" />
          <Head />
          <path d="M182 214 Q200 206 224 212 M276 212 Q300 206 318 214" {...LN} strokeWidth={6} />
          <KimEyes type="cry" />
          <KimCheeks />
          <KimMouth type="smile" />
          <Sweat x={370} y={190} s={0.8} />
        </g>
      );
    case "nervous":
      return (
        <g>
          <KimBody accent={accent} />
          <Limb d="M184 360 Q176 410 172 456" hx={172} hy={460} />
          <Limb d="M316 360 Q324 410 328 456" hx={328} hy={460} />
          <Antennae type="bent" />
          <Head />
          <path d="M182 210 Q200 198 224 204 M276 204 Q300 198 318 210" {...LN} strokeWidth={6} />
          <KimEyes type="wide" />
          <KimMouth type="teeth" />
          <Sweat x={376} y={176} />
          <Sweat x={128} y={200} s={0.8} />
          <Sweat x={350} y={300} s={0.6} />
          <path d="M96 230 q-10 10 0 20 q10 10 0 20 M404 230 q10 10 0 20 q-10 10 0 20" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
        </g>
      );
    case "blanket_hide":
      return (
        <g>
          <Head />
          <KimEyes type="up" />
          <ellipse cx={250} cy={262} rx={80} ry={16} fill="#BFF0FF" opacity={0.5} />
          <path d="M110 214 C 110 90 390 90 390 214 Q250 196 110 214 Z" fill="#B8D8F2" {...L} />
          <path d="M160 150 q20 -10 40 0 M260 130 q20 -10 40 0" fill="none" stroke="#8DB6DA" strokeWidth={6} strokeLinecap="round" />
          <path d="M214 118 C 206 80 196 60 186 40 M286 118 C 294 80 304 60 314 40" {...LN} />
          <circle cx={184} cy={36} r={13} fill={ANT.dark} {...L} strokeWidth={4} />
          <circle cx={316} cy={36} r={13} fill={ANT.dark} {...L} strokeWidth={4} />
          <path d="M60 300 C 60 270 150 266 250 270 C 350 266 440 270 440 300 L470 556 L30 556 Z" fill="#B8D8F2" {...L} />
          <path d="M80 380 C 180 360 320 360 420 380 M70 470 C 180 450 320 450 430 470" fill="none" stroke="#8DB6DA" strokeWidth={10} strokeLinecap="round" />
          <Sweat x={400} y={250} s={0.8} />
        </g>
      );
    case "side": return <KimSide eye="dot" mouth="flat" arm="down" accent={accent} trend={trend} />;
    case "side_phone": return <KimSide eye="dot" mouth="flat" arm="phone" accent={accent} trend={trend} />;
    case "side_talk": return <KimSide eye="dot" mouth="open" arm="point" accent={accent} trend={trend} />;
    case "side_happy": return <KimSide eye="happy" mouth="smile" arm="fist" ant="up" accent={accent} trend={trend} extra={<Sparkle x={420} y={120} s={0.8} />} />;
    case "side_shock": return <KimSide eye="wide" mouth="open" arm="down" ant="up" accent={accent} trend={trend} extra={<><Sweat x={196} y={150} s={0.8} /><path d="M400 170 L430 150 M410 210 L446 206" {...LN} strokeWidth={6} /></>} />;
    case "side_sad": return <KimSide eye="teary" mouth="wail" arm="down" ant="droop" accent={accent} trend={trend} />;
    case "side_scratch": return <KimSide eye="dot" mouth="flat" arm="scratch" accent={accent} trend={trend} extra={<QMark x={420} y={110} s={0.8} color={accent} />} />;
    case "back": return <KimBack arms="down" ant="normal" accent={accent} trend={trend} />;
    case "back_slump": return <KimBack arms="down" ant="droop" slump accent={accent} trend={trend} />;
    case "back_phone": return <KimBack arms="phone" ant="normal" accent={accent} trend={trend} />;
    default: // question
      return (
        <g>
          <KimBody accent={accent} />
          <Limb d="M316 360 Q340 410 350 462" hx={352} hy={466} />
          <g transform="rotate(-10 250 330)">
            <Antennae type="bent" />
            <Head />
            <path d="M182 210 Q200 200 224 206 M276 196 Q298 182 320 190" {...LN} strokeWidth={6} />
            <KimEyes type="up" />
            <KimCheeks />
            <KimMouth type="o" />
          </g>
          <Limb d="M184 356 Q140 336 196 318" hx={204} hy={318} />
          <QMark x={420} y={92} s={1.3} r={12} color={accent} />
          <QMark x={474} y={196} s={0.8} r={18} color={accent} />
          <QMark x={70} y={110} s={0.7} r={-16} color={accent} />
        </g>
      );
  }
}

export const OWL_POSES = [
  ["explain", "차분한 설명 (지시봉)"],
  ["coffee", "피곤한 커피 타임"],
  ["shock", "눈 튀어나온 충격"],
  ["celebrate", "폭죽 · 별눈 축하"],
  ["sigh", "한숨 + 땀방울"],
  ["chart", "차트판 브리핑"],
  ["news", "안경 쓰고 신문 정독"],
  ["sleepy", "수면모자 꾸벅꾸벅"],
  ["wink", "윙크 · 체크 자신감"],
  ["dizzy", "롤러코스터 어지러움"],
  ["deadpan", "팔짱 끼고 무표정 (츤데레)"],
  ["facepalm", "날개로 이마 짚기"],
  ["yawn", "기지개 하품"],
  ["laptop", "노트북 앞 밤샘"],
  ["umbrella", "우산 쓰고 비 맞기"],
  ["pat", "토닥토닥 위로"],
  ["side", "옆모습 · 기본"],
  ["side_talk", "옆모습 · 말하며 가리키기"],
  ["side_happy", "옆모습 · 웃음"],
  ["side_shock", "옆모습 · 깜짝"],
  ["side_sad", "옆모습 · 시무룩 눈물"],
  ["side_tired", "옆모습 · 졸림"],
  ["back", "뒷모습 · 기본"],
  ["back_wave", "뒷모습 · 날개 흔들기"],
  ["back_slump", "뒷모습 · 축 처짐"],
];
export const KIM_POSES = [
  ["bed_shock", "이불 속 폰 보고 충격"],
  ["happy", "계좌 보고 환호"],
  ["crying", "폭포수 오열"],
  ["subway_blank", "지하철 영혼 탈출"],
  ["question", "물음표 갸웃"],
  ["pray", "두 손 모아 존버 기도"],
  ["angry", "분노 · 김 폴폴"],
  ["empty_wallet", "텅장 지갑 털기"],
  ["office_peek", "회사에서 몰래 차트"],
  ["fire_buy", "눈에 불꽃 풀매수 버튼"],
  ["group_chat", "단톡방 계좌 자랑"],
  ["lunch", "점심 라면 먹으며 차트"],
  ["card_bill", "길어진 카드 명세서"],
  ["shrug", "어깨 으쓱 체념"],
  ["nervous", "식은땀 억지웃음"],
  ["blanket_hide", "이불 뒤집어쓰고 숨기"],
  ["side", "옆모습 · 기본"],
  ["side_phone", "옆모습 · 휴대폰 들여다보기"],
  ["side_talk", "옆모습 · 말하며 가리키기"],
  ["side_happy", "옆모습 · 주먹 쥐고 환호"],
  ["side_shock", "옆모습 · 깜짝"],
  ["side_sad", "옆모습 · 엉엉"],
  ["side_scratch", "옆모습 · 머리 긁적"],
  ["back", "뒷모습 · 기본"],
  ["back_slump", "뒷모습 · 축 처짐"],
  ["back_phone", "뒷모습 · 휴대폰 보기"],
];
