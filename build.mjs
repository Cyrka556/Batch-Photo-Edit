// Bundles the app into a single self-contained index.html (JS inlined),
// alongside the PWA files. Run: npm install && npm run build  → ./dist
// With --artifact it builds the claude.ai version instead (no PWA files, no key
// settings; AI and saving go through the platform)  → ./dist-artifact
import { build } from "esbuild";
import { mkdirSync, readFileSync, writeFileSync, cpSync, rmSync } from "node:fs";

const artifact = process.argv.includes("--artifact");
const outDir = artifact ? "dist-artifact" : "dist";

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const result = await build({
  entryPoints: ["src/main.jsx"],
  bundle: true,
  minify: true,
  write: false,
  format: "iife",
  target: ["safari15", "chrome100", "firefox100"],
  jsx: "automatic",
  loader: { ".jsx": "jsx" },
  define: {
    // the app checks whether this exists, so leave it out for the artifact
    ...(artifact ? {} : { __STANDALONE__: "true" }),
    "process.env.NODE_ENV": '"production"',
  },
});

// Escape any literal closing-script sequences so the inline <script> can't terminate early
const js = result.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const version = Date.now().toString(36);

const pwaHead = `<meta name="theme-color" content="#151412">
<link rel="manifest" href="./manifest.webmanifest">
<link rel="icon" href="./icons/icon-192.png">
<link rel="apple-touch-icon" href="./icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Latent">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
`;

// Description claude.ai uses to find the artifact in search
const artifactHead = `<meta name="claude:search" content="Latent is a photo developer and raw photo editor in the style of Lightroom. Open raw or ordinary photos, adjust light, colour and sharpness with sliders, apply looks, crop, rotate and export. Claude can develop a frame, suggest a crop, or cull and edit a whole batch. Dark screen with a filmstrip, a large preview and an amber-accented control panel.">
`;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1${artifact ? "" : ", viewport-fit=cover"}">
<title>Latent</title>
<meta name="description" content="Non-destructive AI photo developer">
${artifact ? artifactHead : pwaHead}<style>html,body{margin:0;background:#151412}#root{min-height:100vh}</style>
</head>
<body>
<div id="root"></div>
<script>${js}</script>
</body>
</html>`;

writeFileSync(`${outDir}/index.html`, html);
const size = `${(html.length / 1024).toFixed(0)} KB`;
if (artifact) {
  console.log(`built ${outDir}/index.html (${size})`);
} else {
  cpSync("public", outDir, { recursive: true });
  // stamp the service worker so every deploy invalidates the old cache
  const sw = readFileSync("public/sw.js", "utf8").replace("__VERSION__", version);
  writeFileSync(`${outDir}/sw.js`, sw);
  console.log(`built ${outDir}/index.html (${size}), cache v${version}`);
}
