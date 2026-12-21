"""Check static links, interactive bindings and scientific score invariants."""

import gzip
import hashlib
import json
import re
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

REPO = Path(__file__).resolve().parents[1]
ROOT = REPO / "dist"
errors = []
SITE = "https://aisle.science/"
# IDs and scripts needed to mount each public page, independent of cache keys.
SURFACES = {
    "index.html": ("sky-art", "whirlpool.js"),
    "leaderboard.html": ("rankings", "rankings.js"),
    "tasks.html": ("tasks", "instrument.js"),
    "network.html": ("network", "network.js"),
    "team.html": ("team", "team.js"),
}


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(convert_charrefs=True)
        self.path, self.ids, self.refs, self.controls, self.profiles = (
            path,
            set(),
            [],
            [],
            [],
        )
        self.films = []
        self.icons = set()
        self.scripts = set()
        self.canonical = []
        self.noindex = False
        self.html_lang = None
        self.feed(path.read_text())

    def handle_starttag(self, tag, values):
        a = dict(values)
        if "data-film" in a:
            video = urlsplit(a.get("data-src", "")).path
            self.films.append((a["data-film"], a["data-region"], a["data-name"], a["data-description"], video))
        if tag == "script" and a.get("src"):
            self.scripts.add(urlsplit(a["src"]).path)
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical.append(a["href"])
        if tag == "link" and a.get("rel") in {"icon", "apple-touch-icon"}:
            self.icons.add((a["rel"], urlsplit(a["href"]).path))
        if tag == "meta" and a.get("name") == "robots" and "noindex" in a.get("content", ""):
            self.noindex = True
        if tag == "html":
            self.html_lang = a.get("lang")
        if "id" in a:
            if a["id"] in self.ids:
                errors.append(f"{self.path}: duplicate id {a['id']}")
            self.ids.add(a["id"])
        for key in [
            "href",
            "src",
            "poster",
            "data-src",
            "data-hd",
            "data-replay",
            "data-texture",
            "data-texture-hd",
            "data-night-tiles",
            "data-detail",
            "data-detail-base",
            "data-land-mask",
            "data-clouds",
            "data-night",
            "data-atlas",
        ]:
            if a.get(key):
                self.refs.append(a[key])
        for key in ["aria-controls", "data-sort-board", "data-status"]:
            if a.get(key):
                self.controls.append(a[key])
        if a.get("data-profile"):
            self.profiles.append((a["data-profile"], a["data-cohort"]))
        if tag == "img" and "alt" not in a:
            errors.append(f"{self.path}: image missing alt")


pages = {p.resolve(): Page(p) for p in ROOT.glob("*.html")}
data = json.loads((REPO / "data/results.json").read_text())
models = {m["id"]: m for m in data["models"]}
public_urls = set()
proposal_js = (ROOT / "contribute.js").read_text()

expected_icons = {
    ("icon", "favicon.png"),
    ("icon", "assets/brand/aisle-night-icon.svg"),
    ("apple-touch-icon", "apple-touch-icon.png"),
}
ico = ROOT / "favicon.ico"
if not ico.is_file() or not ico.read_bytes().startswith(b"\x00\x00\x01\x00"):
    errors.append("Missing or invalid default favicon.ico")

for path, page in pages.items():
    if page.icons != expected_icons:
        errors.append(f"{path.name}: inconsistent browser or touch icons")
    if page.html_lang not in {"en"}:
        errors.append(f"{path}: invalid language")
    for ref in page.refs:
        u = urlsplit(ref)
        if u.scheme or u.netloc:
            continue
        target = (path.parent / unquote(u.path).lstrip("/")).resolve() if u.path else path
        if target.is_dir():
            target /= "index.html"
        if not target.is_relative_to(ROOT) or not target.is_file():
            errors.append(f"{path.name}: missing resource {ref}")
        if (
            u.fragment
            and target in pages
            and unquote(u.fragment) not in pages[target].ids
        ):
            # The legacy contribution URL opens a dialog via the hash handler.
            if (target.name == "team.html" and u.fragment == "contribute"
                    and "#contribute" in proposal_js and "proposal" in pages[target].ids):
                continue
            errors.append(f"{path.name}: missing anchor {ref}")
        if ".csv" in ref.lower():
            errors.append(f"{path.name}: CSV link is outside requested scope")
    for control in page.controls:
        if control not in page.ids:
            errors.append(f"{path.name}: missing interactive target {control}")
    for model_id, cohort in page.profiles:
        if model_id not in models or models[model_id].get(cohort) is None:
            errors.append(f"{path.name}: invalid model profile {model_id}/{cohort}")
    if path.name in SURFACES:
        mount, script = SURFACES[path.name]
        if not {mount, "proposal"} <= page.ids or not {script, "contribute.js", "edition.js"} <= page.scripts:
            errors.append(f"{path.name}: missing page or contribution dialog bindings")
        if not SURFACES.keys() <= set(page.refs) or "proposal" not in page.controls:
            errors.append(f"{path.name}: incomplete main navigation")
        canonical = SITE if path.name == "index.html" else SITE + path.name
        public_urls.add(canonical)
        if page.canonical != [canonical] or page.noindex:
            errors.append(f"{path.name}: missing canonical URL or unexpected noindex")

if {node.text for node in ET.parse(ROOT / "sitemap.xml").iterfind(".//{*}loc")} != public_urls:
    errors.append("Sitemap must list the five public AISLE pages")
if (ROOT / "CNAME").read_text().strip() != urlsplit(SITE).hostname:
    errors.append("Unexpected Pages domain")
# The legacy site and edition A have different films at the same path.
intro = "assets/experiments/aisle-intro.mp4"
with (ROOT / intro).open("rb") as film:
    version = hashlib.file_digest(film, "sha256").hexdigest()[:12]
if f"{intro}?v={version}" not in pages[ROOT / "index.html"].refs:
    errors.append("Homepage video does not match the published version")
redirect = pages[ROOT / "contribute.html"]
if not redirect.noindex or "team.html#contribute" not in redirect.refs:
    errors.append("Expected contribute.html to lead to the Team proposal dialog")

# The current Lab 01 catalogue is embedded in the interactive Tasks script.
instrument = (ROOT / "instrument.js").read_text()
encoded, _ = json.JSONDecoder().raw_decode(instrument.split("const runs=JSON.parse(", 1)[1])
runs = json.loads(encoded)
tasks = {
    "color_matching", "color_matching_spectrum", "color_matching_drift",
    "color_matching_safety", "ph_color_matching", "pka_estimation",
}
if {r["task"] for r in runs} != tasks or len(runs) != 50:
    errors.append("Lab 01 must contain all six tasks and 50 replays")
if len({(r["task"], r["model"]) for r in runs}) != len(runs) or not all(r["rounds"] for r in runs):
    errors.append("Duplicate or empty task replay")
viewer = "workcell.js?v=" + hashlib.sha256((ROOT / "workcell.js").read_bytes()).hexdigest()[:12]
if viewer not in instrument or viewer not in pages[ROOT / "tasks.html"].refs:
    errors.append("Task replay and preload must reference the published 3D viewer")
if any("zinc-electrolyte" in path.read_text() for path in pages) or "zinc-electrolyte" in instrument:
    errors.append("Archived zinc task must stay out of the public catalogue")
detail = (ROOT / "task-cards/lab-replay.html").read_text()
if "Task 01 · Experiment replay" not in detail or not (ROOT / "task-cards/replay/aisle-embed.html").is_file():
    errors.append("Missing Task 01 detail or its legacy 3D replay")
for path in ROOT.rglob("*.html"):
    if "benchflow" in path.read_text().lower():
        errors.append(f"Design reference in published HTML: {path}")

# A renders the two modes and five categories dynamically from the score snapshot.
rankings = (ROOT / "rankings.js").read_text()
table = rankings.split("const models =", 1)[1].split(";", 1)[0]
rows = json.loads(re.sub(r",\s*\]", "]", table))
scores = json.loads((REPO / "data/experiment-scores.json").read_text())["models"]
if [row["id"] for row in rows] != list(models) or {row["id"]: row["scores"] for row in rows} != scores:
    errors.append("Published leaderboard differs from model or experiment score records")
for row in rows:
    if not (ROOT / "assets/logos" / (row["logo"] + ".webp")).is_file():
        errors.append(f"Missing leaderboard logo for {row['id']}")

if len(models) != 9:
    errors.append("Current cohort must have nine models")
if sum(m["wet"] is not None for m in models.values()) != 5:
    errors.append("Complete wet cohort must have five models")
if sum(m["dry"] is not None for m in models.values()) != 9:
    errors.append("Complete dry cohort must have nine models")
for m in models.values():
    for key in ["optimization", "safety", "robustness", "multimodal", "wet", "dry"]:
        if m[key] is not None and not 0 <= m[key] <= 100:
            errors.append(f"Invalid score: {m['id']}/{key}")
    if m["wet"] is not None and abs(m["wet"]-(m["optimization"]+m["robustness"]+m["multimodal"])/3)>1e-8:
        errors.append(f"Wet aggregate mismatch: {m['id']}")

network = json.loads((REPO / "data/network.json").read_text())
institutions = {item["id"]: item for item in network["institutions"]}
countries = {country["id"]: country for country in network["countries"]}
if len(institutions) != len(network["institutions"]):
    errors.append("Duplicate network institution id")
if len(countries) != len(network["countries"]):
    errors.append("Duplicate network country id")
expected_films = [
    (item["video"], item["country"], item["topic"], item["description"], f'assets/experiments/{item["video"]}.mp4')
    for item in institutions.values() if item.get("video")
]
if sorted(pages[ROOT / "network.html"].films) != sorted(expected_films):
    errors.append("Published film catalogue differs from the research network records")
members = []
for country in countries.values():
    if not (-60 <= country["lat"] <= 85 and -180 <= country["lon"] <= 180):
        errors.append(f"Invalid map coordinates: {country['id']}")
    for institution_id in country["institutions"]:
        members.append(institution_id)
        if (
            institution_id not in institutions
            or institutions[institution_id]["country"] != country["id"]
        ):
            errors.append(
                f"Network membership mismatch: {institution_id}/{country['id']}"
            )
if sorted(members) != sorted(institutions):
    errors.append("Each institution must occur in exactly one country group")
for item in institutions.values():
    assets = ["institutions/" + item["logo"]] if item.get("logo") else []
    if item.get("video"):
        assets += [
            "experiments/" + item["video"] + suffix for suffix in [".mp4", ".webp"]
        ]
        for field in ["topic", "description", "duration"]:
            if not item.get(field):
                errors.append(f"Missing film metadata: {item['id']}/{field}")
    for asset in assets:
        if not (ROOT / "assets" / asset).is_file():
            errors.append(f"Missing network asset: {asset}")

for path in [
    *ROOT.glob("*.html"),
    *ROOT.glob("*.js"),
    *(ROOT / "assets/js").glob("*.js"),
    REPO / "data/network.json",
]:
    source = path.read_text()
    if re.search(r"(app\.notion\.com|/Users/|gh[op]_[A-Za-z0-9]{20})", source):
        errors.append(f"{path}: internal source detail in public page")

# Validate the new deployment boundary and references in compiled CSS / modules.
expected_pages = set(SURFACES) | {"contribute.html", "contributor.html", "contribute-admin.html"}
if {path.name for path in pages} != expected_pages or (ROOT / "zh").exists():
    errors.append("Expected five public pages, contribution redirect and both workspaces")
for path in [*ROOT.glob("*.css"), *ROOT.glob("*.js"),
             *(ROOT / "assets/css").glob("*.css"), *(ROOT / "assets/js").glob("*.js")]:
    content = path.read_text()
    refs = (
        re.findall(r"url\(([^)]+)\)", content)
        if path.suffix == ".css"
        else re.findall(r"(?:import\s*\(?\s*)['\"]([^'\"]+)['\"]", content)
    )
    for ref in refs:
        ref = ref.strip("'\" ")
        if ref.startswith("#") or urlsplit(ref).scheme:
            continue
        if not (path.parent / urlsplit(ref).path).is_file():
            errors.append(f"{path}: missing asset {ref}")
for name in ["src", "scripts", "data", "design", ".github"]:
    if (ROOT / name).exists():
        errors.append(f"Source directory leaked into deployment: {name}")
for path in ROOT.glob("*.html"):
    if 'hreflang="zh' in path.read_text() or re.search(
        r"[\u4e00-\u9fff]", path.read_text()
    ):
        errors.append(f"Chinese content remains in {path.name}")
# Keep the entrance art and globe textures within a documented transfer budget.
portal_bytes = sum(p.stat().st_size for p in (ROOT / "assets/portal").glob("*.webp"))
if portal_bytes > 1_000_000:
    errors.append(f"Portal media exceeds 1 MB: {portal_bytes}")
# The optional articulated hand shares a single transparent atlas across all
# rigid parts. The static hand reuses this atlas; the original is an error fallback.
hand_atlas = ROOT / "assets/hand-rig/hand-v4.webp"
if not hand_atlas.is_file() or hand_atlas.stat().st_size > 350_000:
    errors.append("Missing articulated-hand atlas or atlas exceeds 350 KB")
# Globe.gl is optional and loaded after the entrance artwork. Keep its local
# dependency bundle bounded; ordinary Python builds never need npm or a CDN.
vendor = ROOT / "assets/vendor/globe.gl.js"
if not vendor.is_file() or not (vendor.parent / "globe.LICENSES.txt").is_file():
    errors.append("Missing local Globe.gl bundle or dependency licenses")
elif len(gzip.compress(vendor.read_bytes(), compresslevel=6)) > 600_000:
    errors.append("Globe.gl bundle exceeds 600 KB gzip")
hd_bytes = sum(p.stat().st_size for p in (ROOT / "assets/globe").glob("*.webp"))
if hd_bytes > 2_000_000:
    errors.append(f"Optional desktop Earth media exceeds 2 MB: {hd_bytes}")
base_maps = list((ROOT / "assets/globe/base").glob("*.webp"))
if len(base_maps) != 2 or sum(p.stat().st_size for p in base_maps) > 350_000:
    errors.append("Missing coherent initial Earth maps or maps exceed 350 KB")
tile_root = ROOT / "assets/globe/night-tiles"
try:
    manifest = json.loads((tile_root / "manifest.json").read_text())
    if manifest["tileSize"] != 512 or manifest["gutter"] != 8 or not re.fullmatch(r"[a-f0-9]{12}", manifest["version"]):
        errors.append("Invalid night tile pyramid configuration")
    base_bytes = (tile_root / "base.webp").stat().st_size
    if base_bytes != manifest["base"]["bytes"] or base_bytes > 40_000:
        errors.append("Global night base exceeds its 40 KB budget or manifest size")
    if [level["level"] for level in manifest["levels"]] != [1, 2, 3]:
        errors.append("Night tile pyramid must contain 2K, 4K and 8K levels")
    for level in manifest["levels"]:
        columns, rows = 2 ** (level["level"] + 1), 2 ** level["level"]
        paths = [tile_root / manifest["version"] / str(level["level"]) / str(x) / f"{y}.webp" for x in range(columns) for y in range(rows)]
        if (columns, rows) != (level["columns"], level["rows"]) or sum(p.stat().st_size for p in paths) != level["bytes"]:
            errors.append(f"Incomplete night tile level {level['level']}")
    if sum(level["bytes"] for level in manifest["levels"]) > 4_000_000:
        errors.append("Complete night tile pyramid exceeds 4 MB")
except (OSError, ValueError, KeyError, TypeError):
    errors.append("Missing or corrupt night tile pyramid")
if errors:
    raise SystemExit("\n".join(errors))
print(
    f"PASS: {len(pages)} pages; links, bindings, cohort scores, {len(countries)} map locations and {len(institutions)} institution/media records."
)
