"""BenchFlow-4 home: the copperplate hero replaces the globe entrance."""


def entrance():
    return '''<section class="bf4-hero" id="bf4-hero" aria-labelledby="portal-title">
      <div class="bf4-hero-grid">
        <div>
          <p class="bf4-kicker"><img src="assets/brand/aisle-orbital-static.svg" alt="" width="16" height="16">AISLE · Global Scientific Benchmark</p>
          <h1 id="portal-title">AI Scientists' Last Exam</h1>
          <p class="bf4-lede">AISLE benchmarks AI scientists through real wet-lab experiments and simulations.</p>
          <div class="bf4-actions">
            <button type="button" id="hero-watch-btn" class="bf4-pill">▷ Watch video</button>
            <a class="bf4-pill bf4-pill-ghost" href="https://arxiv.org/abs/2612.09490" target="_blank" rel="noopener noreferrer">See paper ↗</a>
          </div>
          <blockquote cite="https://www.gutenberg.org/files/30775/30775-h/30775-h.htm">
            <p>“We must trust to nothing but facts: These are presented to us by Nature, and cannot deceive. We ought, in every instance, to submit our reasoning to the test of experiment, and never to search for truth but by the natural road of experiment and observation.”</p>
          </blockquote>
          <p class="bf4-cite"><a href="https://www.gutenberg.org/files/30775/30775-h/30775-h.htm">— Antoine Lavoisier · 1790</a></p>
        </div>
        <div class="bf4-player">
          <video id="hero-inline-video" controls playsinline preload="metadata" poster="assets/benchflow/bf3_alchemy_hero.jpg">
            <source src="assets/experiments/aisle-intro.mp4?v=5520858942d6" type="video/mp4">
          </video>
          <div class="bf4-player-caption">
            <div>
              <span>Inline Experiment Film · Nature as the Verifier</span>
              <p>Play directly on the home page or enter the global network below.</p>
            </div>
            <a href="#network">Enter #network ↓</a>
          </div>
        </div>
      </div>
    </section>
    <section class="bf4-banner" aria-labelledby="bf4-banner-title">
      <img src="assets/benchflow/bf3_alchemy_banner.jpg" alt="Dark copperplate intaglio of alchemical charts and a lunar landscape">
      <div class="bf4-banner-copy">
        <p class="bf4-kicker">Nature as the Verifier</p>
        <h2 id="bf4-banner-title">Real wet-lab verification across four continents</h2>
        <p>Every model trajectory is tested against physical instruments, sealed labels, and reproducible laboratory protocols.</p>
        <a class="bf4-pill" href="#network">Explore Global Network ↓</a>
      </div>
    </section>'''
