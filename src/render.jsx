import React from "react";
import { createRoot } from "react-dom/client";
import { THEMES, CutSVG } from "./cut.jsx";
const d = window.TODAY;
const i = +(new URLSearchParams(location.search).get("i") || 0);
const theme = THEMES[d.theme] || THEMES.flat;
createRoot(document.getElementById("root")).render(
  <CutSVG id={`cut-${i}`} cut={d.cuts[i]} theme={theme} ticker={d.ticker} idx={i} total={d.cuts.length} asof={d.asof} />
);
