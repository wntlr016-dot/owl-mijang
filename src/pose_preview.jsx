import React from "react";
import { createRoot } from "react-dom/client";
import { Owl, Kim } from "./chars.jsx";
// render/pose.html?who=owl&pose=deadpan&trend=down&accent=%231E88E5
const q = new URLSearchParams(location.search);
const who = q.get("who") || "owl", pose = q.get("pose") || "explain";
const trend = q.get("trend") || "down", accent = q.get("accent") || "#1E88E5";
createRoot(document.getElementById("root")).render(
  <svg viewBox="-80 -60 660 680" width="600" height="618" xmlns="http://www.w3.org/2000/svg">
    <rect x="-80" y="-60" width="660" height="680" fill="#fff" />
    <rect x="0" y="0" width="500" height="560" fill="none" stroke="#ddd" strokeDasharray="8 8" />
    {who === "owl" ? <Owl pose={pose} accent={accent} trend={trend} /> : <Kim pose={pose} accent={accent} trend={trend} />}
  </svg>
);
