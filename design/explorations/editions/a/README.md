# AISLE edition A

Open [index.html](index.html) directly, or serve this directory as a static site.
Keep the assets folder beside the pages for the introduction, research films and interactive replay.
The production build publishes these pages from `main` to [aisle.science](https://aisle.science/). Run `make check` from the repository root to test the production output before pushing.

## M51 cover

The dark homepage uses the [1845 drawing](https://www.lindahall.org/about/news/scientist-of-the-day/william-parsons/) attributed to William Parsons, 3rd Earl of Rosse (Birr Castle Archives, L-binder, p. 561).
The [2005 Hubble photograph](https://esahubble.org/images/heic0506a/) by NASA, ESA, S. Beckwith (STScI) and the Hubble Heritage Team (STScI/AURA) appears from the left up to the fold in the manuscript.
Drag the divider or use the arrow keys to compare the two views. Home and End reveal either image. The cover aligns the two nuclei by rotation, translation and uniform scaling. The source viewer retains the original framing and orientation.

Click the handwritten note at the lower right to open [the original manuscript](index.html#original). Click the scan to zoom in or fit it to the viewer.
See [the archival study, figure 2](https://www.research-collection.ethz.ch/server/api/core/bitstreams/881a3116-ba1b-46a0-8997-d3631c7f03d6/content#page=10) for further context.
The [1280 × 888 screen JPEG](https://cdn.esahubble.org/archives/images/screen/heic0506a.jpg) appears while the [4000 × 2776 publication JPEG](https://cdn.esahubble.org/archives/images/publicationjpg/heic0506a.jpg) loads. Both are included locally and in the offline preview. The smaller Orca share loads the publication JPEG from ESA.
Keep the files in `assets/astronomy` unchanged. The crop and tonal adjustments apply only to the cover.
Edition A uses the dark palette throughout.

## Team illustration

The Team heading uses an eight-second motion study based on
[Jean-Pierre Luminet's 1978 black hole drawing](https://blogs.futura-sciences.com/e-luminet/2018/03/07/45-years-black-hole-imaging-1-early-work-1972-1988/).
The [animation](assets/astronomy/luminet-1978.mp4) moves the drawing's ink dots along projected orbits at an illustrative speed.
The MP4 is a web encode of `luminet-dark.mp4`. The matching WebP remains visible when reduced motion is preferred or autoplay is unavailable.
The catalogue records the artwork and animation for local study only. Public reuse permission is unconfirmed.

## Rebuild and verify

Run these commands from the repository root with Node.js 22.

```sh
cd design/explorations/editions
node shared/model/build.cjs
node shared/build.cjs a
node portable.cjs a
node check-navigation.cjs a
```

The replay uses the published model and run archive in `public/task-cards/replay`.
The English reasoning records are in `shared/reasoning.en.json`.
Edit the shared task components before regenerating `instrument.js` and `workcell.js`.

The optional single-file export, `AISLE-A-preview.html`, embeds the homepage video.
The six research films stream from the site in that export.

## Share edition A through Orca

Run `node portable.cjs --share` from `design/explorations/editions` with FFmpeg
on the PATH. This builds `AISLE-A-share.html` and checks the 10 MiB upload limit.
It leaves the original video and the offline export intact.

Share the generated file. The source page `a/index.html` needs the rest of its
directory, and Orca only uploads one file. To keep an existing URL, put a copy
of the export at the path originally shared in Orca, then choose **Update shared
content** in the desktop app. Keep that copy separate from the source tree.

The five pages, home video and task cards are embedded. The 3D view downloads
the public replay archive from aisle.science and verifies the run and geometry
data against the local build. The six research films also need network access.
After an update, check the public link, open a marked well on the home page
and verify that the matching round, 3D model and operation log appear.
