import React from "react";
import { createRoot } from "react-dom/client";
import { themeFor, SlideSVG, buildSlides, cardsFromJson } from "./cut.jsx";
const d = window.TODAY;
const q = new URLSearchParams(location.search);
const i = +(q.get("i") || 0);
const layer = q.get("layer") || "full";
if (layer !== "full") document.documentElement.style.background = document.body.style.background = "transparent";
const theme = themeFor(d.theme, d.market);
const slides = buildSlides(d.cuts, cardsFromJson(d.cards));
window.SLIDE_COUNT = slides.length;
createRoot(document.getElementById("root")).render(
  <SlideSVG id={`s-${i}`} slide={slides[i]} theme={theme} ticker={d.ticker} idx={i} total={slides.length} asof={d.asof} layer={layer} />
);
