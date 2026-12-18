# AISLE edition A

Open [index.html](index.html) directly, or serve this directory as a static site.
Keep the assets folder beside the pages for the introduction, research films and interactive replay.
This preview is independent of the production build.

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
