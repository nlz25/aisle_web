"""Shared page chrome and metadata."""

import json
from ..context import DATA, esc
from .hand import HAND_ATLAS

GITHUB_URL = "https://github.com/MasterAI-EAM/ai-scientists-last-exam"

SLACK_URL = "https://join.slack.com/t/teamaisle/shared_invite/zt-4jflu8jwl-3ENRrTJ5ULf~qSuoJeCpNw"

CONTRIBUTE_PAGES = {"contribute.html", "contributor.html", "contribute-admin.html"}


def site_icons(version):
    return f'''<link rel="icon" type="image/png" sizes="64x64" href="favicon.png?v={version}">
  <link rel="icon" type="image/svg+xml" sizes="any" href="assets/brand/aisle-night-icon.svg?v={version}">
  <link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png?v={version}">'''


def header(page, site_prefix="", version=""):
    items = [
        ("index.html", "Home"),
        ("leaderboard.html", "Leaderboard"),
        ("tasks.html", "Tasks"),
        ("contribute.html", "Contribute"),
        ("team.html", "Team"),
    ]
    nav = "".join(
        f'<a href="{site_prefix}{url}"{chr(32) + "aria-current=page" if url == page else ""}>{label}</a>'
        for url, label in items
    )
    nav += f'''<a class="nav-social" href="{GITHUB_URL}" target="_blank" rel="noopener noreferrer" aria-label="AISLE on GitHub (opens in a new tab)" title="GitHub"><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .297a12 12 0 0 0-3.793 23.385c.6.111.82-.261.82-.577v-2.234c-3.338.726-4.043-1.416-4.043-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.835 2.807 1.305 3.492.998.108-.776.419-1.305.762-1.605-2.665-.303-5.467-1.334-5.467-5.931 0-1.31.469-2.381 1.236-3.221-.124-.303-.536-1.524.117-3.176 0 0 1.008-.323 3.301 1.23a11.52 11.52 0 0 1 6.006 0c2.291-1.553 3.297-1.23 3.297-1.23.655 1.652.243 2.873.119 3.176.769.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.625-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.216.694.825.576A12.001 12.001 0 0 0 12 .297Z"/></svg><span class="nav-social-label">GitHub</span></a>'''
    return f'''<a class="skip" href="#main">Skip to content</a>
    <header class="site-header"><div class="wrap header-inner">
      <a class="brand" aria-label="AISLE – AI Scientists' Last Exam" href="{site_prefix}index.html"><img class="brand-logo" src="assets/brand/aisle-orbital.svg?v={version}" alt="" width="80" height="60"><span>AISLE</span></a>
      <nav class="nav-links" id="main-navigation" aria-label="Main navigation">{nav}</nav>
      <a class="workspace-slack" href="{SLACK_URL}" target="_blank" rel="noopener noreferrer" aria-label="Join AISLE on Slack" title="Join AISLE on Slack"><svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><use href="assets/brand/slack.svg#mark"/></svg></a>
      <div class="nav-side">
      <button class="menu-toggle" aria-controls="main-navigation" aria-expanded="false">Menu +</button></div>
    </div></header>'''


def footer(site_prefix=""):
    return f"""<footer class="site-footer"><div class="wrap footer-top">
      <a href="{site_prefix}index.html" class="wordmark">© 2026 AISLE</a>
      <div class="footer-links"><a href="{site_prefix}leaderboard.html">Leaderboard</a><a href="{site_prefix}tasks.html">Tasks</a><a href="{GITHUB_URL}" target="_blank" rel="noopener noreferrer">GitHub ↗</a></div>
    </div></footer>"""


def results_data():
    payload = json.dumps(DATA, ensure_ascii=False).replace("<", "\\u003c")
    return f'<script type="application/json" id="results-data">{payload}</script>'


def shell(page, title, description, body, version, *, site_prefix="", origin="https://aisle.science"):
    url = f"{origin}/" if page == "index.html" else f"{origin}/{page}"
    seo_title = "AISLE: AI Scientists' Last Exam" if page == "index.html" else f"{title} | AISLE"
    structured = json.dumps({"@context": "https://schema.org", "@type": "WebSite", "@id": f"{origin}/#website", "url": f"{origin}/", "name": "AISLE", "alternateName": "AI Scientists' Last Exam", "description": description, "inLanguage": "en"}, ensure_ascii=False).replace("<", "\\u003c")
    structured_tag = f'<script type="application/ld+json">{structured}</script>' if page == "index.html" else ""
    verification_tag = '<meta name="google-site-verification" content="7Q22RGHAvYI1m9YTd2rTAtm0PcXIdzB_50YtmOpXiWQ">' if page == "index.html" else ""
    portal = page == "index.html"
    contribute_page = page in CONTRIBUTE_PAGES
    workspace = contribute_page and page != "contribute.html"
    site_script = "navigation.js" if workspace else "main.js"
    body_class = ' class="contribute-page"' if contribute_page else (
        ' class="tasks-page"' if page == "tasks.html" else ""
    )
    contribute_style = f'<link rel="stylesheet" href="assets/css/contribute.css?v={version}">' if contribute_page else ""
    workspace_head = (
        '<meta name="robots" content="noindex,nofollow">'
        '<meta name="referrer" content="no-referrer">'
        '<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; '
        "script-src 'self'; frame-src 'none'; connect-src 'self'; "
        "style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'none'\">"
        f'<script type="module" src="assets/js/contribute.js?v={version}"></script>'
        if workspace else ""
    )
    portal_style = (
        f'<link rel="stylesheet" href="assets/css/portal.css?v={version}"><link rel="stylesheet" href="assets/css/network.css?v={version}">'
        if portal
        else ""
    )
    preload = '<link rel="preload" href="assets/fonts/source-serif-4-latin-variable.woff2" as="font" type="font/woff2" crossorigin>'
    if portal:
        preload = f'<link rel="preload" href="assets/hand-rig/{HAND_ATLAS}" as="image" type="image/webp" fetchpriority="high">\n  ' + preload
    return f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  {workspace_head}
  {verification_tag}
  <title>{esc(seo_title)}</title>
  <meta name="description" content="{esc(description)}">
  <meta name="theme-color" content="#10131a">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="AISLE">
  {structured_tag}
  <meta property="og:title" content="{esc(seo_title)}">
  <meta property="og:description" content="{esc(description)}">
  <meta property="og:url" content="{url}">
  <meta name="twitter:card" content="summary">
  {site_icons(version)}
  <link rel="canonical" href="{url}">
  {preload}
  <link rel="stylesheet" href="assets/css/site.css?v={version}">
  {portal_style}
  {contribute_style}
  <script type="module" src="assets/js/{site_script}?v={version}"></script>
</head>
<body{body_class}>{header(page, site_prefix, version)}{body}{results_data() if page in {"index.html", "leaderboard.html"} else ""}{footer(site_prefix)}</body>
</html>'''
