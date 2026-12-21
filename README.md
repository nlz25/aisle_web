# AISLE — AI Scientists' Last Exam

[aisle.science](https://aisle.science/) presents the experimental evaluation of AI scientists. The site is English only, with an interactive research network, experimental films, fixed-cohort leaderboards and task protocols.

## Develop

The production build uses Python **3.12+** and Node **22+**. It publishes [edition A](design/explorations/editions/a/) from `main` and prepares the 3D replay without an npm install.

```sh
make check     # build, validate links/data/media, check JavaScript
make serve     # serve dist/ at http://127.0.0.1:4173
```

If your default Python is older, use `make check PYTHON=/path/to/python3.12` (and the same for `make serve`).

The archived entrance uses an optional counter on a separate local Worker. See [Portal click counter](docs/counter.md) for startup instructions. Local preview clicks do not affect the production total.

The checked-in globe bundle needs no npm install for ordinary builds or deployment.
To regenerate it after changing dependencies:

```sh
cd scripts/globe-vendor
npm ci --ignore-scripts
npm run build
```

Commit the lockfile, generated `public/assets/vendor/globe.gl.js` and dependency
licenses together. See [architecture and performance](docs/architecture.md) for
the entrance's loading and rendering budgets.

## Project structure

```text
src/
  sitegen/
    pages/          # home, leaderboard, tasks and Contribute workspaces
    components/     # layout, portal, map, result tables, institutions
    context.py      # build paths, study data and HTML escaping
  styles/           # base components, dark theme, entrance, research network
  scripts/          # navigation, view loading, portal, globe, research, map
public/             # files copied into the deployed website
  assets/           # optimized artwork, fonts, logos, map, films
  CNAME             # aisle.science
  favicon.ico
  favicon.png
  apple-touch-icon.png
data/               # study scores and research-network metadata
scripts/            # build, validation and optional asset tools
services/           # Cloudflare Workers for the counter and Contribute API
design/             # public page templates, originals, previews and archives
docs/               # architecture, content and media provenance
.github/workflows/  # validation, Pages deployment and Contribute Worker deployment
dist/               # generated output; ignored by Git
```

Edit the [public pages](design/explorations/editions/a/), [contribution workspaces](src/sitegen/pages/contribute.py), `public/` or `data/` as appropriate. The build regenerates `dist/` from these sources. Only `dist/` is deployed to GitHub Pages.

Keep only current browser assets in `public/`. Optional asset tools use explicit
recipes in `scripts/optimize_assets.py`; archived originals are not regenerated
into the website. Map intermediates and standalone hand-part SVG previews live
in `design/generated/`. See [editing content](docs/content-guide.md) for regeneration.

After changing [the tab logo](design/explorations/editions/a/assets/brand/aisle-night-icon.svg),
run `node scripts/render_icons.cjs` with `@resvg/resvg-js@2.6.2` and `png-to-ico@2.1.8`
installed. Commit the generated PNG and ICO files with the SVG.

## Contribute

Have an experiment in mind? [Join AISLE on Slack](https://aisle.science/index.html#join)
and send **Xu Huang** a direct message. Briefly describe your background
and your initial experiment idea. The AISLE team will help you refine it.

Once you have access to **your team's private task repository**, clone it and
create a branch. Follow its `CONTRIBUTING.md` to develop and check your task.
Push your branch and open a pull request against **`main` in that same private
repository**. This applies to every task. Keep task files out of the website
and template repositories.

See the [task contribution guide](docs/contribute.md#submit-a-task) for what
to include in your pull request. The [public Contribute page](https://aisle.science/contribute.html)
also links to Slack.

## Publication

A push or merge to `main` runs [Build and deploy AISLE](.github/workflows/pages.yml)
to build, validate, and publish the public site to GitHub Pages at
`aisle.science`. Pull requests run the build and validation checks.

Maintainers can follow the [workspace and API guide](docs/contribute.md#for-workspace-maintainers)
to configure and test the service. To publish workspace or API changes, run
[Deploy Contribute API](.github/workflows/contribute.yml) manually from `main`
after merging. It builds the workspace assets for the standalone Worker,
applies D1 migrations, and deploys the Worker.

## Documentation

- [Architecture and performance](docs/architecture.md)
- [Editing content](docs/content-guide.md)
- [Score provenance](docs/data-provenance.md)
- [Research films](docs/network-media.md)
- [Entrance artwork](docs/portal-art.md)
- [Portal click counter](docs/counter.md)
- [Task contributions](docs/contribute.md) and [workspace maintenance](docs/contribute.md#for-workspace-maintainers)
- [Roadmap](docs/roadmap.md)

Scores describe an evaluated research cohort, not a live ranking of current models. The research network's four regions and supplied films do not describe coverage of the scored benchmark. Original logos and laboratory footage retain their respective owners' rights.
