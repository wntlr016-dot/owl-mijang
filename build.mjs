// npm i react@18.3.1 react-dom@18.3.1 esbuild@0.24.0 && node build.mjs
import { build } from "esbuild";
import fs from "fs";
const opt = { bundle: true, minify: true, format: "iife", write: false, jsx: "transform", define: { "process.env.NODE_ENV": '"production"' }, target: "es2019", legalComments: "none" };
const app = await build({ ...opt, entryPoints: ["src/app.jsx"] });
fs.writeFileSync("studio/index.html", fs.readFileSync("src/template.html", "utf8").replace("/*BUNDLE*/", () => app.outputFiles[0].text.replace(/<\/script/gi, "<\\/script")));
const r = await build({ ...opt, entryPoints: ["src/render.jsx"] });
fs.writeFileSync("render/render.js", r.outputFiles[0].text);
const pv = await build({ ...opt, entryPoints: ["src/pose_preview.jsx"] });
fs.writeFileSync("render/pose.js", pv.outputFiles[0].text);
console.log("built studio/index.html, render/render.js, render/pose.js");
