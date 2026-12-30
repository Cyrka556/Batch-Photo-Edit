# Latent

Non-destructive AI photo developer — manual develop mode plus an automatic
cull → develop → crop → save workflow for large batches (CR2/CR3/NEF/ARW/DNG,
JPEG, PNG, WebP). Runs entirely in the browser; installable as a PWA.


## Your API key

The AI features (Develop this frame, Suggest crop, Auto batch) call Anthropic
directly from the browser using **your** key:

1. Open the app and tap **⚙** (or the "Add key" banner).
2. Paste your key and press **Save**, then **Test key**.

The key is stored in that browser's localStorage and sent only to
`api.anthropic.com`. It is not in the source, the build, or the hosted files,
so sharing the URL does not share your key. Anyone else opening the app can
edit photos manually but needs their own key for the AI features.

Things to know:
- Enter it once **per device and per browser**. On iOS, an app installed to the
  Home Screen has storage separate from Safari, so enter the key again inside
  the installed app.
- Use a dedicated key with a monthly spend limit (Anthropic Console). A key in
  browser storage is exposed to malicious extensions or page-script injection,
  so cap the blast radius.
- Clearing site data removes the key (just re-enter it).

## Choosing a model

Pick the AI model in the Develop panel, on the Auto batch page or in Settings.
It applies straight away and is remembered in that browser.

| Model | Good for | Rough cost per 100 photos |
|---|---|---|
| Haiku 5.5 (default) | Whole shoots and big batches | 5¢ |
| Sonnet 5.6 | Smaller sets, trickier light | $1 |
| Opus 5.6 | Single frames that matter | $2 |

Costs are estimates from Anthropic's list prices on 30 December 2026, not
measured. Your Anthropic Console shows the real spend. "Other model ID…" takes
any model your key can use, for example when one of these is retired. The list
is `MODELS` in `src/App.jsx`.

## Local development / manual build

    npm install
    npm run build     # writes ./dist (index.html + PWA files)

Serve `dist/` from any static host (HTTPS needed for install/offline, and for
choosing an output folder in batch mode on Chrome/Edge).

## Claude artifact build

    npm run build:artifact     # writes ./dist-artifact/index.html

The same app, for publishing as a Claude artifact. It needs no API key: AI calls
use the artifact's `sample` capability (with images) and saving uses
`downloads`, so the artifact must declare both. Batch runs always produce a zip
there, because artifacts can't open a folder picker.

## Source layout

- `src/App.jsx` — the whole app. `__STANDALONE__` is defined only in the
  self-hosted build; without it the key/settings UI is hidden and AI and saving
  go through claude.ai.
- `src/main.jsx` — mounts the app and, when self-hosted, registers the service worker.
- `public/` — manifest, service worker, icons.
- `build.mjs` — esbuild bundle, inlined into a single `index.html`, for either target.
