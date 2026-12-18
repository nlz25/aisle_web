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
