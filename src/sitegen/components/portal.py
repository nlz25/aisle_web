"""Progressively enhanced entrance; all research content stays server-rendered."""

import json
import os

from ..context import ROOT, esc
from .quotation import experiment_quotation
from .hand import articulated_hand


def entrance():
    endpoint = os.environ.get(
        "AISLE_COUNTER_ENDPOINT",
        json.loads((ROOT / "data/counter.json").read_text())["endpoint"],
    )
    return f"""<section class="portal" id="entrance" aria-labelledby="portal-title">
      <div class="portal-atmosphere" aria-hidden="true"></div>
      <div class="portal-stars" aria-hidden="true"></div>
      <div class="portal-grain network-grain" aria-hidden="true"></div>
      <div class="portal-heading wrap">
        <h1 id="portal-title">AI Scientists' <span class="portal-title-ending">Last Exam</span></h1>
        <p class="portal-description">AISLE benchmarks AI scientists through real wet-lab experiments and simulations.</p>
        <div class="portal-actions">
          <button class="watch-aisle" type="button" aria-haspopup="dialog" aria-controls="aisle-film"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5 13 8 4 13.5Z" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>Watch AISLE</button>
          <a href="https://arxiv.org/abs/2612.09490" target="_blank" rel="noopener noreferrer" aria-label="Read Paper on arXiv (opens in a new tab)">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M3 1.5h6l4 4v9H3z M9 1.5v4h4 M6 8.5h4 M6 11.5h3"/>
            </svg>Read Paper
          </a>
        </div>
        {experiment_quotation()}
      </div>
        <div class="portal-globe" data-texture="assets/globe/base/earth-surface.webp" data-texture-hd="assets/globe/earth-surface-hd.webp" data-detail-base="assets/globe/base/earth-detail.webp" data-land-mask="assets/globe/earth-land-mask.webp" data-night="assets/globe/night-tiles/base.webp" data-night-tiles="assets/globe/night-tiles/manifest.json" data-detail="assets/globe/earth-detail-hd.webp">
          <div class="portal-globe-fallback" aria-hidden="true"></div>
          <noscript><picture class="portal-globe-static" aria-hidden="true"><source media="(max-width:500px)" srcset="assets/globe/earth-poster-mobile.webp"><img src="assets/globe/earth-poster.webp" alt="" width="1440" height="821"></picture></noscript>
          <div class="portal-globe-view"></div>
        </div>
      <div class="portal-scene">
        <div class="portal-limb-glow" aria-hidden="true"></div>
        <div class="portal-globe-sun" aria-hidden="true"></div>
        <div class="portal-lens-flare" aria-hidden="true"><span class="portal-lens-ghosts"></span></div>
        <div class="portal-arm" aria-hidden="true"><div class="portal-hand">{articulated_hand()}</div></div>
        <a class="portal-enter" href="#network" aria-label="Explore the global research network">
          <span class="portal-enter-bloom" aria-hidden="true"></span>
          <span class="portal-enter-halo" aria-hidden="true"></span>
          <span class="portal-enter-ring" aria-hidden="true"></span>
          <span class="portal-enter-ring portal-enter-ring-inner" aria-hidden="true"></span>
          <span class="portal-enter-core" aria-hidden="true"><span class="portal-nucleus"></span></span>
          <span class="portal-count" data-endpoint="{esc(endpoint)}" role="status" title="Total portal clicks" hidden></span>
          <span class="portal-tagline">Nature as the Verifier</span>
        </a>
      </div>
      <dialog id="aisle-film" class="aisle-film" aria-labelledby="aisle-film-title">
        <div class="aisle-film-head"><h2 id="aisle-film-title">Watch AISLE</h2><button type="button" class="aisle-film-close" aria-label="Close video">×</button></div>
        <video controls playsinline preload="none" data-src="assets/experiments/aisle-intro.mp4" aria-label="AISLE introduction video"></video>
      </dialog>
    </section>"""
