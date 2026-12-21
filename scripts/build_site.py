"""Build the English static site into dist/ with Python 3.12+ and Node 22+."""

import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))
from sitegen.context import DIST, PUBLIC, esc
from sitegen.components.layout import shell, site_icons
from sitegen.components.hand import HAND_ATLAS
from sitegen.pages.contribute import contributor, contribute_admin, workspace_moved

EDITION = ROOT / "design/explorations/editions/a"
SITE = "https://aisle.science/"
DESCRIPTION = "We introduce AI Scientists' Last Exam (AISLE), a benchmark that takes AI agents beyond the digital world and into the physical world of scientific experimentation."
PAGE_DESCRIPTIONS = {
    "index.html": DESCRIPTION,
    "leaderboard.html": "Compare AI scientists on AISLE's wet- and dry-experiment leaderboards, covering optimization, safety, robustness and multimodal reasoning.",
    "tasks.html": "Replay AISLE laboratory experiments and explore how AI agents use measurements to plan their next steps.",
    "network.html": "Explore AISLE's global research network and watch experiments in automated laboratories.",
    "team.html": "Meet the researchers behind AISLE and propose a new experiment for AI scientists.",
}
WORKSPACE_OUTPUT = ROOT / "services/contribute/.wrangler/workspace"


def workspace_origin():
    value = os.environ.get("CONTRIBUTE_WORKSPACE_ORIGIN", "").strip()
    if value and not re.fullmatch(r"https://aisle-contribute\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.workers\.dev", value):
        raise ValueError("CONTRIBUTE_WORKSPACE_ORIGIN must be the HTTPS workers.dev origin of aisle-contribute")
    return value


def asset_version():
    sources = sorted((ROOT / "src").rglob("*.css")) + sorted(
        (ROOT / "src").rglob("*.js")
    ) + sorted((PUBLIC / "assets/vendor").glob("*.js")) + [
        PUBLIC / "assets/globe/night-tiles/manifest.json",
        PUBLIC / "assets/globe/earth-land-mask.webp",
        PUBLIC / "assets/hand-rig" / HAND_ATLAS,
        PUBLIC / "assets/brand/aisle-orbital.svg",
        PUBLIC / "assets/brand/aisle-orbital-static.svg",
        PUBLIC / "assets/brand/slack.svg",
        PUBLIC / "favicon.png",
        PUBLIC / "apple-touch-icon.png",
        EDITION / "assets/brand/aisle-night-icon.svg",
    ] + sorted(
        (PUBLIC / "assets/globe/base").glob("*.webp")
    )
    sources += sorted(p for p in EDITION.iterdir() if p.suffix in {".css", ".js"} or p.name in PAGE_DESCRIPTIONS)
    sources += [EDITION / "contribute.html", ROOT / "scripts/prepare_replay.cjs"]
    digest = hashlib.sha256()
    for source in sources:
        digest.update(source.read_bytes())
    return digest.hexdigest()[:12]


def write_site_assets(target, version, *, workspace_only=False):
    css = target / "assets/css"
    js = target / "assets/js"
    css.mkdir(parents=True)
    js.mkdir(parents=True)
    (css / "site.css").write_text(
        "\n".join(
            (ROOT / "src/styles" / p).read_text(encoding="utf-8") for p in ["base.css", "theme.css"]
        ),
        encoding="utf-8",
    )
    shutil.copy2(ROOT / "src/styles/contribute.css", css / "contribute.css")
    if workspace_only:
        scripts = [ROOT / "src/scripts" / name for name in ("navigation.js", "contribute.js")]
    else:
        shutil.copy2(ROOT / "src/styles/portal.css", css / "portal.css")
        shutil.copy2(ROOT / "src/styles/network.css", css / "network.css")
        scripts = (ROOT / "src/scripts").glob("*.js")
    for source in scripts:
        (js / source.name).write_text(
            source.read_text(encoding="utf-8-sig").replace("__ASSET_VERSION__", version),
            encoding="utf-8",
        )


def build_worker_assets(origin, version):
    if not origin:
        raise ValueError("Set CONTRIBUTE_WORKSPACE_ORIGIN before building Worker assets")
    if not WORKSPACE_OUTPUT.resolve().is_relative_to(ROOT):
        raise ValueError("Worker assets must be built inside the repository")
    if WORKSPACE_OUTPUT.exists():
        shutil.rmtree(WORKSPACE_OUTPUT)
    write_site_assets(WORKSPACE_OUTPUT, version, workspace_only=True)
    for path in (
        "favicon.ico", "favicon.png", "apple-touch-icon.png", "assets/brand/aisle-orbital.svg",
        "assets/brand/aisle-favicon.png", "assets/brand/slack.svg",
        "assets/fonts/dm-sans-500.woff2",
        "assets/fonts/source-serif-4-latin-variable.woff2", "assets/fonts/dancing-script.woff2",
        "assets/fonts/sourceserif4-OFL.txt", "assets/fonts/OFL-DancingScript.txt",
    ):
        target = WORKSPACE_OUTPUT / path
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(PUBLIC / path, target)
    shutil.copy2(EDITION / "assets/brand/aisle-night-icon.svg", WORKSPACE_OUTPUT / "assets/brand")
    site_prefix = SITE
    for filename, title, content in (
        ("contributor.html", "Contributor workspace", contributor(site_prefix)),
        ("contribute-admin.html", "Contribution review", contribute_admin()),
    ):
        (WORKSPACE_OUTPUT / filename).write_text(
            shell(filename, title, DESCRIPTION, content, version, site_prefix=site_prefix, origin=origin),
            encoding="utf-8",
        )
    print(f"Built two contribution workspace pages into {WORKSPACE_OUTPUT}.")


def public_url(name):
    return SITE if name == "index.html" else SITE + name


def publish_aisle_pages(dist, version):
    """Publish only the A edition routes and their browser assets."""
    shutil.copytree(EDITION / "assets", dist / "assets", dirs_exist_ok=True, ignore=shutil.ignore_patterns(".*"))
    shutil.copy2(EDITION / "LICENSES.txt", dist / "LICENSES.txt")
    for pattern in ("*.css", "*.js"):
        for path in EDITION.glob(pattern):
            shutil.copy2(path, dist / path.name)
    subprocess.run(["node", ROOT / "scripts/prepare_replay.cjs", dist], check=True)

    # Version the final bytes, including the optimized replay, across all pages.
    versions = {
        p.name: hashlib.sha256(p.read_bytes()).hexdigest()[:12]
        for p in dist.iterdir() if p.suffix in {".css", ".js"}
    }

    def read_page(name):
        # Standalone edition previews only have the SVG. Published pages also
        # have the root PNG and touch icons, with versioned URLs for caches.
        text = (EDITION / name).read_text(encoding="utf-8")
        return text.replace(
            '<link rel="icon" type="image/svg+xml" sizes="any" href="assets/brand/aisle-night-icon.svg">',
            site_icons(version),
        )

    for name, description in PAGE_DESCRIPTIONS.items():
        text = read_page(name)
        head = f'<link rel="canonical" href="{public_url(name)}">'
        if '<meta name="description"' not in text:
            head += f'\n<meta name="description" content="{esc(description)}">'
        text = text.replace('<img src="assets/institutions/', '<img loading="lazy" fetchpriority="low" src="assets/institutions/')
        if name == "tasks.html":
            head += '\n<link rel="preload" as="script" fetchpriority="low" href="workcell.js">'
        text = text.replace("</head>", head + "\n</head>")
        text = re.sub(
            r'((?:src|href)=")([a-z-]+\.(?:js|css))"',
            lambda match: f'{match[1]}{match[2]}?v={versions[match[2]]}"',
            text,
        )
        (dist / name).write_text(text, encoding="utf-8")

    # The old standalone URL opens the same proposal dialog as the navigation.
    redirect = read_page("contribute.html")
    redirect = redirect.replace("</head>", '<meta name="robots" content="noindex">\n</head>')
    (dist / "contribute.html").write_text(redirect, encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--worker-assets", action="store_true", help="Build the standalone contribution workspace")
    options = parser.parse_args()
    origin = workspace_origin()
    version = asset_version()
    if options.worker_assets:
        build_worker_assets(origin, version)
        return

    if DIST.exists():
        shutil.rmtree(DIST)
    # Keep the archived experiment in source control and send old bookmarks to Tasks.
    shutil.copytree(PUBLIC, DIST, ignore=shutil.ignore_patterns("zinc-electrolyte.html", "zinc"))
    (DIST / "task-cards/zinc-electrolyte.html").write_text(
        '<!doctype html><html lang="en"><meta charset="utf-8"><title>Scientific Tasks — AISLE</title>'
        '<meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=../tasks.html">'
        '<a href="../tasks.html">View AISLE tasks</a></html>',
        encoding="utf-8",
    )
    write_site_assets(DIST, version)
    workspace_prefix = origin + "/" if origin else ""
    workspaces = [
        ("contributor.html", "Contributor workspace", contributor),
        ("contribute-admin.html", "Contribution review", contribute_admin),
    ]
    for filename, title, render in workspaces:
        if origin:
            content = workspace_moved(workspace_prefix + filename)
        else:
            content = render()
        (DIST / filename).write_text(
            shell(filename, title, DESCRIPTION, content, version), encoding="utf-8"
        )
    publish_aisle_pages(DIST, version)
    public_urls = [public_url(name) for name in PAGE_DESCRIPTIONS]
    page_count = len(public_urls) + len(workspaces) + 1  # contribute.html redirect
    (DIST / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{url}</loc></url>\n' for url in public_urls) + '</urlset>\n')
    (DIST / "robots.txt").write_text("User-agent: *\nAllow: /\n\nSitemap: https://aisle.science/sitemap.xml\n")
    (DIST / "build.json").write_text(
        json.dumps({"asset_version": version, "pages": page_count}) + "\n"
    )
    print(f"Built {page_count} English pages into {DIST}; assets {version}.")


if __name__ == "__main__":
    main()
