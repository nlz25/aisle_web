# Task catalogue

The Tasks page embeds the catalogue in `public/task-cards/`. It contains eight task detail pages and a cross-task 3D replay (card 01), workflow maps, and interactive scenes. Card/list browsing, search, and deep links work in the embedded and standalone catalogue.

The homepage and both catalogues show Task 01. The standalone catalogue uses `publishedNumbers` in `public/task-cards/app.js`. The build redirects the archived zinc electrolyte detail page to Tasks and excludes its experiment assets.

The zinc-ion electrolyte digital twin is archived. Its browser replay reads the public device events from one 12-round run and renders the layout-3 workcell with the Three.js runtime already bundled for Task 04. The [asset and run notes](../public/task-cards/assets/zinc/provenance.html) document the source, time compression, and geometry credits. The catalogue opens the task overview without loading the 3D scene.

### Task 01 · Closed-Loop Experimentation with AI Agents

The 2026-12-13 17:49 AISLE-Web package contains 58 runs across six tasks. The site retains 50 runs (32 measured, 18 simulated) for the nine models in `data/results.json` and the BO-EI and BO-LCB baselines. It includes 525 measurements, 451 measurement summaries and seven final pKa submissions. The 72 baseline measurements and two drift measurements without submitted explanations retain their empty annotation slots.

| File | SHA-256 |
| --- | --- |
| AISLE-Web/aisle-embed.html (9,695,290 bytes) | `f058b010a71292c42ece0a3d2d1226f4abe0c44f1fe90d7d6e43e40fa396be5f` |
| AISLE-Web/trajectories.csv | `f85c67decc075e3e3f74dd8a49658b7d5b418806c051e2dad84a2dbda98f13df` |
| public/task-cards/replay/aisle-embed.html | `6dc61eae6f441b6b28caa726fdc28fa5eecb81e8eb8c4ab685854d19fc552b5d` |

The Pump camera follows the SC-ST1000LC and its moving carriage. The six pump solids use the original STEP dimensions. The 320 mm GF40 vertical stage and approximately 80 mm top motor are estimates from photos. The parked height is 310 mm. Use `replay/aisle-embed.html?view=pump&panel=0` for a close-up or enable Auto camera to resume regular views. This update keeps the site's compressed run and annotation payloads byte-for-byte unchanged.

On import, decode the gzip/base64 JSON in `#run` and `#annotations`. Match each run to `annotations[task][model]` and the corresponding CSV row. Preserve round order, including retries and empty entries. For pKa the last annotation belongs to the final submission. Filter both payloads to the same task/model pairs. List evaluated models first, followed by BO-EI and BO-LCB where available (including the `ph_` variants). Keep the BO labels hyphenated. The site embeds only the 3D player, so omit the fallback reference to the separate decisions.html file.

Check counts in `app.js`, `assets/task-graphs.js` and `lab-replay.html`. Refresh the replay version in the detail page links and iframe. The direct link `replay/aisle-embed.html?review=waste&panel=0` opens tip disposal paused at the start of the 0.1× sequence.

The interface is imported from the [published AISLE Tasks page](https://yangsen-hub-dot.github.io/AISLE/tasks.html), source commit `ddc2e305e2a49bbff712457a348cb482213e5346`. Asset provenance is recorded in `public/task-cards/SOURCE.json`. The seven workflow videos are unchanged. The removed Task01 poster and the catalogue's lower-left Protocols link remain removed; optional cover previews no longer block catalogue startup.

The host repository keeps its existing navigation, homepage, leaderboard, and scientific protocol text, including the Dry/Wet score definitions. Existing protocol anchors remain available from the task details. Proposed tasks retain their proposed status.

## Edit and preview

Edit catalogue content in `public/task-cards/app.js`, chapter definitions in `public/task-cards/assets/task-graphs.js`, and page styling in the adjacent CSS files. The Tasks wrapper lives in `src/sitegen/pages/tasks.py`. Its iframe sizing and anchor handling are in the Tasks branch of `src/scripts/main.js`; shell styles are limited to `.tasks-page`.

Build with `python -X utf8 scripts/build_site.py`, then serve `dist/` over HTTP. Video chapter seeking requires a static server with byte-range support, for example:

```sh
npx --yes http-server@14.1.1 dist -a 127.0.0.1 -p 4173 -c-1
```

Visit http://127.0.0.1:4173/tasks.html. No deployment configuration is changed by this import. Preserve the font and icon licenses and `public/task-cards/assets/LICENSE-three.txt` when redistributing the assets; the latter covers the bundled and inline Three.js runtimes.
