"""Build the English static site into dist/ (Python 3.12+, standard library)."""

import argparse
import hashlib
import json
import os
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))
from sitegen.context import DIST, PUBLIC
from sitegen.components.layout import shell
from sitegen.components.hand import HAND_ATLAS
from sitegen.components.experiment_board import leaderboard_explorer
from sitegen.pages.home import home, task_categories
from sitegen.components.ui import specs
from sitegen.pages.leaderboard import leaderboard
from sitegen.pages.tasks import tasks
from sitegen.pages.contribute import contribute, contributor, contribute_admin, workspace_moved

DESCRIPTION = "AISLE (AI Scientists' Last Exam) benchmarks AI scientists through real wet-lab experiments and simulations. Explore tasks, scores and the leaderboard."
PAGE_DESCRIPTIONS = {
    "leaderboard.html": "Compare AI scientists on AISLE's wet- and dry-experiment leaderboards, covering optimization, safety, robustness and multimodal reasoning.",
    "tasks.html": "Replay AISLE laboratory experiments and explore how AI agents use measurements to plan their next steps.",
    "contribute.html": "Contribute experiments and connect your laboratory to AISLE, the AI Scientists' Last Exam benchmark for scientific agents.",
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
    ] + sorted(
        (PUBLIC / "assets/globe/base").glob("*.webp")
    )
    return hashlib.sha256(b"".join(p.read_bytes() for p in sources)).hexdigest()[:12]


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
        "favicon.png", "apple-touch-icon.png", "assets/brand/aisle-orbital.svg",
        "assets/brand/aisle-orbital-static.svg", "assets/brand/slack.svg",
        "assets/fonts/source-serif-4-latin-variable.woff2", "assets/fonts/dancing-script.woff2",
        "assets/fonts/sourceserif4-OFL.txt", "assets/fonts/OFL-DancingScript.txt",
    ):
        target = WORKSPACE_OUTPUT / path
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(PUBLIC / path, target)
    site_prefix = "https://aisle.science/"
    for filename, title, content in (
        ("contributor.html", "Contributor workspace", contributor(site_prefix)),
        ("contribute-admin.html", "Contribution review", contribute_admin()),
    ):
        (WORKSPACE_OUTPUT / filename).write_text(
            shell(filename, title, DESCRIPTION, content, version, site_prefix=site_prefix, origin=origin),
            encoding="utf-8",
        )
    print(f"Built two contribution workspace pages into {WORKSPACE_OUTPUT}.")


def publish_benchflow(dist, workspace_prefix):
    """Replace the generated brochure pages with the current BenchFlow-4 screens."""
    source = ROOT / "design/benchflow-4/screens/benchflow-4"
    names = {
        "Home.html": "index.html",
        "Leaderboard.html": "leaderboard.html",
        "Tasks.html": "tasks.html",
        "Contribute.html": "contribute.html",
    }
    for folder in (ROOT / "public/assets/benchflow", dist / "assets/benchflow"):
        folder.mkdir(parents=True, exist_ok=True)
        for image in (ROOT / "design/benchflow-4/images").glob("bf3_*.jpg"):
            shutil.copy2(image, folder / image.name)
    for src_name, dest_name in names.items():
        text = (source / src_name).read_text(encoding="utf-8")
        if "<!-- task-families -->" in text:
            families = "".join(
                f'<details class="border-t border-rule-grey py-3"><summary class="cursor-pointer">{name} · {heading}</summary>'
                f'<p class="my-2">{summary}</p><p>{environment}</p>{specs(rows)}</details>'
                for _, name, heading, summary, environment, rows in task_categories()
            )
            text = text.replace("<!-- task-families -->", f'<div class="mb-6">{families}</div>')
        # The standalone design previews have fallback content. Publish live score tables.
        if "<!-- ranking:start -->" in text:
            before, rest = text.split("<!-- ranking:start -->")
            _, after = rest.split("<!-- ranking:end -->")
            text = before + leaderboard_explorer() + after
            text = re.sub(r"<!-- preview:start -->.*?<!-- preview:end -->", "", text, flags=re.S)
            text = text.replace("</body>", '<script type="module" src="assets/js/research.js"></script>\n</body>')
        text = text.replace('href="contributor.html', f'href="{workspace_prefix}contributor.html')
        text = text.replace("../../dist/assets/", "assets/")
        text = text.replace("../../images/", "assets/benchflow/")
        text = text.replace("../../task-cards/", "task-cards/")
        text = text.replace('href="Home.html#', 'href="index.html#')
        text = text.replace('href="Home.html"', 'href="index.html"')
        text = text.replace('href="Leaderboard.html"', 'href="leaderboard.html"')
        text = text.replace('href="Tasks.html"', 'href="tasks.html"')
        text = text.replace('href="Contribute.html"', 'href="contribute.html"')
        text = text.replace(
            "https://github.com/MasterAI-EAM/ai-scientists-last-exam",
            "https://github.com/ZiChenWang114514/ai-scientists-last-exam",
        )
        (dist / dest_name).write_text(text, encoding="utf-8")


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
    pages = [
        ("index.html", "AI Scientists' Last Exam", home),
        ("leaderboard.html", "Experimental results", leaderboard),
        ("tasks.html", "Tasks", tasks),
        ("contribute.html", "Contribute an experiment", lambda: contribute(workspace_prefix)),
        ("contributor.html", "Contributor workspace", contributor),
        ("contribute-admin.html", "Contribution review", contribute_admin),
    ]
    for filename, title, render in pages:
        if origin and filename in {"contributor.html", "contribute-admin.html"}:
            content = workspace_moved(workspace_prefix + filename)
        else:
            content = render()
        (DIST / filename).write_text(
            shell(filename, title, PAGE_DESCRIPTIONS.get(filename, DESCRIPTION), content, version), encoding="utf-8"
        )
    publish_benchflow(DIST, workspace_prefix)
    public_urls = ["https://aisle.science/", "https://aisle.science/leaderboard.html", "https://aisle.science/tasks.html", "https://aisle.science/contribute.html"]
    (DIST / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{url}</loc></url>\n' for url in public_urls) + '</urlset>\n')
    (DIST / "robots.txt").write_text("User-agent: *\nAllow: /\n\nSitemap: https://aisle.science/sitemap.xml\n")
    (DIST / "build.json").write_text(
        json.dumps({"asset_version": version, "pages": len(pages)}) + "\n"
    )
    print(f"Built {len(pages)} English pages into {DIST}; assets {version}.")


if __name__ == "__main__":
    main()
