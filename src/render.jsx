import React from "react";
import { createRoot } from "react-dom/client";
import { THEMES, SlideSVG, buildSlides, cardsFromJson } from "./cut.jsx";
const d = window.TODAY;
const i = +(new URLSearchParams(location.search).get("i") || 0);
const theme = THEMES[d.theme] || THEMES.flat;
const slides = buildSlides(d.cuts, cardsFromJson(d.cards));
window.SLIDE_COUNT = slides.length;
createRoot(document.getElementById("root")).render(
  <SlideSVG id={`s-${i}`} slide={slides[i]} theme={theme} ticker={d.ticker} idx={i} total={slides.length} asof={d.asof} />
);
