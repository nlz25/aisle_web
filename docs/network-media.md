# Research network and experiment media

The research map groups experiment films by region and displays their subjects. The Asia pin represents the region. Benchmark statistics and scores come from `data/results.json`.

## Supplied footage

Asia is selected initially. The map retains its full available width. Cards float near the selected pin while avoiding pins and labels; Asia and Oceania prefer positions toward the right edge when space permits. Selecting a location scrolls an offscreen card into view. Placement updates when the region, film direction or viewport changes. Clicking the map background clears the selection and hides the card and connector; selecting a regional pin or navigation button opens it again. On narrow screens the section reserves room for the card while preserving the map's aspect ratio. The section heading remains available to screen readers; the visible heading and return-to-entrance link are omitted.

| Institution or region | Supplied file | Website copy | Subject indicated by the supplied material |
| --- | --- | --- | --- |
| EPFL | EPFL-/Buchwald–Hartwig交叉偶联反应.mp4 | `public/assets/experiments/epfl-buchwald-hartwig.mp4` | Buchwald–Hartwig cross-coupling |
| University of Toronto | CdS-MPA quantum dots.mov | `public/assets/experiments/uoft-cds-mpa.mp4` | CdS-MPA quantum dots |
| Asia | Colour-matching film | `public/assets/experiments/colour-matching.mp4` | Colour matching |
| BEARS | Bears素材.mp4 | `public/assets/experiments/bears.mp4` | Colour matching and resin transfer |
| Asia | Heat-treatment film | `public/assets/experiments/copper-alloy-heat-treatment.mp4` | Copper-alloy heat treatment |
| UNSW Sydney | UNSW素材.mp4 | `public/assets/experiments/unsw.mp4` | Coloured photovoltaics |

The source package’s named institution folders establish these associations. H.264/AAC copies preserve the supplied sequences and are optimized for web playback at up to 960 px width and 24 fps. The posters are frames from the corresponding recordings (15 seconds for BEARS; 2 seconds for the others), not generated equipment images. Original recordings are not modified.

The six viewing copies are loaded on demand. The initial page only requests the map and selected poster; videos use `preload="none"` and receive a source after an explicit visitor click. Closing or pressing Escape pauses and unloads the video and restores focus to its opener.

## Updating a location

1. Update the existing institution strip in `data/institutions.json` if needed.
2. Add the research record to `data/network.json`, including its location and media metadata. Institution branding stays in the separate institution strip.
3. Add the research record ID to exactly one location group. Pins use representative coordinates; multiple films are selected by research direction within the card.
4. Include `video`, `topic`, `description` and `duration` only when corresponding supplied media exists; leave the location’s `institutions` list empty when its video is pending. Store the matching `.mp4` and `.webp` in `public/assets/experiments/`.
5. Build and validate with the commands in the README.

GreenDynamics remains in the Industry strip. Its map location is not inferred from its name; add it to the appropriate country group once that location is confirmed.

The map combines Natural Earth land polygons with a graphite relief rendering of the existing Earth surface, elevation and historical night imagery, using the projection and attribution documented in `design/originals/map/README.md`. The warm city lights are geographic texture and do not represent research coverage. Decorative meteors travel between randomly selected peer regions, with either direction equally likely. Every 320–820 ms, one or two staggered transfers can launch without waiting for earlier transfers to finish. There are at most four active transfers with the current four regions, with an overall limit of five as regions are added; the same pair is never drawn twice simultaneously. A faint connection arc accompanies each moving head and fading tail, then disappears with the transfer; idle pairs have no connections. These animations do not represent measured traffic, infrastructure or a claim about a specific pair of institutions. The displayed network counts are derived from the metadata.



The EPFL film retains its original portrait aspect ratio. Its poster uses a frame at 2 seconds with dark side padding to fit the landscape preview without cropping the experiment.
