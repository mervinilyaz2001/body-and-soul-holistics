#!/usr/bin/env node
/* Bundles the site into one self-contained HTML file (fonts, styles, scripts
   and the 3D scene inlined), handy for sending the concept as one attachment.
   Usage: npm run preview   ->   preview/body-and-soul-preview.html          */
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const b64 = (p) => fs.readFileSync(path.join(root, p)).toString("base64");
const safe = (js) => js.replace(/<\/script/gi, "<\\/script");

const css = read("css/styles.css").replace(/url\("\.\.\/assets\/fonts\/([^"]+)"\)/g, (_, f) => `url("data:font/woff2;base64,${b64("assets/fonts/" + f)}")`);
let html = read("index.html");
const swap = (from, to) => {
  if (!html.includes(from)) throw new Error("Not found in index.html: " + from);
  html = html.replace(from, () => to);
};
html = html.replace(/<link rel="preload"[^>]+>\n/g, "");
swap('<link rel="stylesheet" href="css/styles.css?v=3">', `<style>\n${css}\n</style>`);
swap('<script src="js/config.js?v=3"></script>', `<script>\n${safe(read("js/config.js"))}\n</script>`);
swap('<script src="js/main.js?v=3"></script>', `<script>\n${safe(read("js/main.js"))}\n</script>`);
swap('<script src="js/scene.js?v=3" defer></script>', `<script>\n${safe(read("js/scene.js"))}\n</script>`);
swap('<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">', `<link rel="icon" href="data:image/svg+xml;base64,${b64("assets/favicon.svg")}" type="image/svg+xml">`);
swap('<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">\n', "");
swap('src="assets/tracy-stenson.jpg"', `src="data:image/jpeg;base64,${b64("assets/tracy-stenson.jpg")}"`);

fs.mkdirSync(path.join(root, "preview"), { recursive: true });
const out = path.join(root, "preview", "body-and-soul-preview.html");
fs.writeFileSync(out, html);
console.log("Wrote " + path.relative(root, out) + " (" + Math.round(fs.statSync(out).size / 1024) + " KB)");
