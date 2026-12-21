# Editing the AISLE website

## Source of truth

The [edition A directory](../design/explorations/editions/a/) contains the public pages and their browser assets.

| Content | Edit |
| --- | --- |
| Home, M51 comparison and Slack invitation | `index.html`, `whirlpool.js`, `whirlpool.css` |
| Public contribution dialog | `contribute.js`, `contribute.css` and the proposal markup on each page |
| Leaderboard | `leaderboard.html`, `rankings.js`, `data/experiment-scores.json`, `data/results.json` |
| Lab replay | `tasks.html` and the [shared replay sources](../design/explorations/editions/shared/) |
| Research network and films | `network.html`, `network.js`, `data/network.json` |
| Team and institutions | `team.html`, `field.css`, `institutions.css` and the homepage strip |
| Contributor and administrator workspaces | [Workspace templates](../src/sitegen/pages/contribute.py) and [shared layout](../src/sitegen/components/layout.py) |

The site is English only. The published leaderboard snapshot must match the score records. Five of the nine models have complete wet scores. All nine have dry scores.

## Task invitations

Keep the [homepage invitation](https://aisle.science/index.html#join) and
[Contribute page](https://aisle.science/contribute.html) in sync. Both should
invite visitors to join Slack and message **Xu Huang** with their background
and a rough experiment idea. Check that both **Join Slack** buttons use the
same invitation. For submission instructions, refer to the
[private repository pull request process](contribute.md#submit-a-task).

## Typography

The public pages share Times New Roman and heading sizes through `type.css`.
The separate workspaces retain the fonts from `public/assets/fonts/`.

### Earlier entrance fonts

Source Serif 4 comes from [Adobe's open-source family](https://github.com/adobe-fonts/source-serif),
delivered as the [Google Fonts v15 Latin WOFF2](https://fonts.gstatic.com/s/sourceserif4/v15/vEFI2_tTDB4M7-auWDN0ahZJW1gb8tc.woff2).
Its license is copied from [Google Fonts](https://github.com/google/fonts/blob/main/ofl/sourceserif4/OFL.txt).
The site serves this file locally; visitors do not request fonts from Google.

## Workflow

1. Edit source files or data, then run `make check` with Python 3.12+.
2. Run `make serve` and inspect the changed pages at desktop and mobile widths.
3. For score changes, check cohort/category ordering and model detail panels.
4. For network changes, check locations, institution identity and film playback.
5. Commit the source changes and push to `main`. The Pages workflow builds and deploys `dist/`.

Do not commit generated `dist/` files. Add current browser assets to
`public/assets/`, originals to `design/originals/`, and record their provenance.
Keep authoring intermediates and standalone previews in `design/generated/`;
everything under `public/` is copied into the deployed site.

After installing `requirements-dev.txt`, optional asset regeneration uses:

```sh
python scripts/optimize_assets.py    # current image recipes, DM Sans, map-night input
python scripts/build_map.py          # map SVGs from current textures and map-night input
python scripts/build_hand_assets.py  # current hand atlas, standalone SVGs and offline preview
python scripts/build_night_tiles.py  # night imagery pyramid from the preserved 8K source
```

`optimize_assets.py` lists the supported source files explicitly. Add or remove
recipes when changing delivery assets; archived fonts, artwork and institutions
are excluded. Source Serif 4, the brand SVG, fallback
posters, films and license files are preserved directly rather than recreated
by that script. Retired font licenses remain with their originals.

The entrance title remains a single line with a straight apostrophe. Branding stays at the left edge and navigation at the right. Category colors in `src/sitegen/components/results.py` and `src/scripts/research.js` must agree; bar lengths must always represent the underlying scores.

## Visual references

Borrowed patterns are recorded in `.stitch/DESIGN.md` under References. Per-site extractions live in `design/references/`. Self-Building Labs supplies the laboratory exhibit. GDPx supplies leaderboard structure. Science's Last Exam supplies night editorial patterns. The teardown repository is a desired 3D capability, not a captured design system. The typography and editing rules above still describe the pages as they ship.
