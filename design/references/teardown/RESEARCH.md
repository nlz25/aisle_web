# Teardown research

Repo: https://github.com/elvarofficial/teardown  
Clone: `/Users/zeena/GitHub/teardown` (already present; not recloned)  
HEAD: `a91262ac1109051e014662d42ecb0b7bc1f113b1` (`README: show the robotic bee, scorpion and octopus`)  
Branch: `main`, up to date with `origin/main`, working tree clean before setup. `node_modules/` and `teardown-out/` are gitignored.

This is a Claude Code skill that builds interactive machine simulators as one offline HTML page. It is not a web app with a dev server. The bee, scorpion, and octopus in the README are preview GIFs in `docs/` only. Their source is not in the repo. The runnable 3D scenes are the V8, the Cessna 337 landing gear, and the Strandbeest.

## How to run

Node.js 20+ (checked: Node v24.14.0, npm 11.21.3). From the clone:

```
npm install
npx playwright install chromium
node sims/build.mjs v8-live
```

`npm run setup` is `npm install && npx playwright install chromium`. Playwright is for `sims/capture.mjs` (frame capture to mp4). The live page does not need it. Film audio also needs `ffmpeg` and Python 3; those were not exercised.

Output: `/Users/zeena/GitHub/teardown/teardown-out/dist/v8-live.html` (806 KB). Open that file, or any static server rooted at `teardown-out/dist`. Same command with `cessna-live` or `strandbeest-live`, or no argument to build all six entries (three live pages and three film pages).

## Setup result

Success.

- `npm install` added 8 packages, 0 vulnerabilities. npm warned that the esbuild postinstall script was not in `allowScripts`. The following build still ran esbuild and wrote the HTML.
- `npx playwright install chromium` exited 0 (browsers already in `~/Library/Caches/ms-playwright`).
- `node sims/build.mjs v8-live` wrote the 806 KB page in 89 ms.
- A temporary `python3 -m http.server 8765` in `teardown-out/dist` served `http://[::1]:8765/v8-live.html` with HTTP 200 and `Content-Length: 825413`. IPv4 `127.0.0.1:8765` was already taken by another local Python process (401 "access pass"), so that check used IPv6. The temporary server was stopped. The project does not run a dev server.

## Stack

| Piece | What it is |
|---|---|
| Language | Vanilla JS (ESM). No React, no r3f, no Babylon. |
| 3D | `three` **0.186.1**, imported as `three` and `three/addons/...` |
| Bundler | `esbuild` 0.28.1 via `sims/build.mjs` (one HTML file, three.js and fonts inlined, `.glb` loader is base64 if a sim imports one) |
| Package manager | npm (`package-lock.json`) |
| Fonts | `@fontsource-variable/inter` 5.3.0, `@fontsource/jetbrains-mono` 5.3.0, inlined as data-URI `@font-face` |
| Capture only | `playwright` 1.58.2, `ffmpeg`, Python 3 (`sfx/`, `run_sfx.py`) |

`package.json` license field is `MIT`. `private: true`.

## 3D architecture

Each machine is three folders: `<name>-shared` (model), `<name>-live` (page you drive), `<name>-film` (recorded tour). Geometry is built in code from real dimensions. The three examples do not load `.glb` or texture files. `build.mjs` can externalize or swap `.glb` files, but nothing in this repo imports one.

Shared kit (`sims/kit/`):

- `runtime.js` — `runSim()`. Used by the **film** entries. `render(t)` must be a pure function of time. Capture mode exposes `window.SIM.render(t)`.
- `stage3d.js` — generic renderer, scene, camera, bloom (`UnrealBloomPass`). The three example machines do **not** import this. They each have their own `stage.js`.
- `hud.js`, `director.js`, `warm.js`, `util.js`, `style.css`.

Live pages mount a canvas `#gl` inside `#app`, lay out a fixed **1600×900** stage, and CSS-scale it to the window.

### V8 (first documented example)

Entry: `sims/v8-live/main.js` → `sims/v8-shared/live.js` `runLive()`.

| File | Role |
|---|---|
| `sims/v8-shared/kin.js` | Crank math, firing order, pressure. No three.js. |
| `sims/v8-shared/engine.js` | Procedural meshes (`ExtrudeGeometry`, `TubeGeometry`, and so on). `update(th, ops)` poses the engine. |
| `sims/v8-shared/stage.js` | `createV8Stage`. Pale studio, PMREM environment, VSM shadows, GTAO, clipping cutaway. |
| `sims/v8-shared/console.js` | DOM overlay, charts, buttons. |
| `sims/v8-shared/film.js` | Tour script, `VIEW_FN` cameras, `runSim` for the film build. |
| `sims/v8-shared/live.js` | Real-time loop, input, quality tiers, auto tour. |
| `sims/kit/warm.js` | Compiles composer shaders before the first frame. |

Renderer: `WebGLRenderer`, `antialias: false`, `preserveDrawingBuffer: true`, `NeutralToneMapping`, `SRGBColorSpace`, `localClippingEnabled`. Camera: `PerspectiveCamera(26, 16/9, 0.02, 60)`. Post: `EffectComposer` + `RenderPass` + `GTAOPass` + `OutputPass`. Quality tiers drop MSAA, AO, shadow-map size, and pixel ratio. Coarse pointers or a short viewport start on the lowest tier.

Camera is not `OrbitControls`. A view is `{tx, ty, tz, az, el, d, sx, sy}`: look-at target, azimuth, elevation, distance, and a `setViewOffset` screen shift. `VIEW_FN` in `film.js` names `open`, `hero`, `cyl`, `valley`, `side`, `front`. Drag on the canvas adds azimuth (`0.3°` per CSS px) and elevation (clamped −20..60). Wheel scales distance (`off.k` 0.45..2.2). Buttons set view, cutaway (`glass` / `section` / `solid`), and overlays. Keys: `1`–`5` views, space pause, `h` hide overlay, arrows step the crank or RPM. With no input for 25 s the page plays `film.js`'s script and draws a fake cursor. Any pointer or key takes over. First painted frame sets `window.SIM_SHOWN` and dispatches `simframe` (the skill's hook for swapping a poster).

### Other machines

Same split. Cessna: `sims/cessna-shared/{gear,flight,stage,console,live,film}.js`, one stroke 0..1 driving the landing gear. Strandbeest: `sims/strandbeest-shared/{jansen,beast,stage,console,live,film}.js`, wind integrated into a crank, linkage solved by circle intersection. Live entries are `sims/cessna-live/main.js` and `sims/strandbeest-live/main.js`.

## License

`LICENSE` is MIT.

- Copyright (c) 2026 elvarofficial
- Copyright (c) 2026 whaleyxbt

Keep that notice in copies or substantial portions. README credits [whaleyxbt/claude-motion](https://github.com/whaleyxbt/claude-motion) (MIT) for the runtime, capture, sound, and review rules. Recorded samples in `sfx/samples/` are CC0 (see `sfx/samples/SOURCES.md`). The live 3D page does not use those samples.

## Later integration into aisle_web

Do not merge this into `src/scripts/globe.js`. The globe vendor (`scripts/globe-vendor`) pins `three` **0.183.2** via `globe.gl`. Task-card scenes vendor their own `three.module.js` under `public/task-cards/assets/interactive/`. Teardown needs **0.186.1** and `three/addons` (`EffectComposer`, `GTAOPass`, `RenderPass`, `OutputPass`). A second WebGL canvas on the same page is fine if it keeps its own three copy. Sharing the globe bundle is not.

Smallest embed (recommended first):

1. In the teardown clone, `node sims/build.mjs v8-live` (or `cessna-live` / `strandbeest-live`).
2. Copy only `teardown-out/dist/<name>.html` into something like `public/teardown/<name>.html`. No `public/` assets: geometry and fonts are inside the file. MIT notice has to travel with it (`legalComments: 'none'` strips comments from the bundle, so keep `LICENSE` beside the file).
3. Host it in an iframe from the aisle page that should show it. `src/scripts/main.js` already sizes an iframe (`#task-catalogue-frame`). This page is a fixed 1600×900 stage scaled inside its own document, so the iframe needs a real viewport height, not the catalogue's content-height trick.

Source embed, if the sim should be rebuilt inside this repo:

- Copy `sims/kit/`, `sims/<machine>-shared/`, `sims/<machine>-live/`, `sims/build.mjs`, and `paths.mjs`.
- Build-time deps only: `three@0.186.1`, `esbuild`, `@fontsource-variable/inter`, `@fontsource/jetbrains-mono`. A small script next to `scripts/globe-vendor/` can run the same esbuild HTML bundle.
- Leave out `playwright`, `sims/capture.mjs`, `sfx/`, `run_sfx.py`, `wave.mjs`, `sheet.mjs`, and the `-film` folders unless a video is required.
- Call `runLive()` from the copied `*-live/main.js`, or iframe the built HTML. `runLive` expects `document.getElementById('app')` and writes a full-window scaled stage. It is not a React component and it does not take a container size other than the window (`dataset.top` on `body` is the only inset).

## Next step

Choose which machine aisle should show. The README robots are not in the source; the built visual to embed is `v8-live`, `cessna-live`, or `strandbeest-live`. Copy that one HTML file into `public/` and iframe it, with the MIT license text beside it. Do that as a separate change. This note does not add the visual to the site.
