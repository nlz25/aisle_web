/* Load each view's enhancements only when that view is needed. */
import './navigation.js?v=__ASSET_VERSION__';

const hero = document.getElementById('bf4-hero');
const entrance = document.getElementById('entrance');
if (hero) {
  const video = document.getElementById('hero-inline-video');
  const watch = document.getElementById('hero-watch-btn');
  if (watch && video) {
    const label = playing => { watch.textContent = playing ? 'Ⅱ Pause video' : '▷ Watch video'; };
    watch.addEventListener('click', () => {
      if (video.paused) video.play().catch(() => {});
      else video.pause();
    });
    video.addEventListener('play', () => label(true));
    video.addEventListener('pause', () => label(false));
  }
  await Promise.all([
    import('./research.js?v=__ASSET_VERSION__'),
    import('./network.js?v=__ASSET_VERSION__')
  ]).catch(error => console.warn('Research enhancements unavailable', error));
} else if (entrance) {
  await import('./watch.js?v=__ASSET_VERSION__');
  await import('./portal.js?v=__ASSET_VERSION__');
  const { loadHandRig } = await import('./portal-hand.js?v=__ASSET_VERSION__');
  let research;
  const loadResearch = () => {
    if (!entrance.hidden || research) return;
    research = Promise.all([
      import('./research.js?v=__ASSET_VERSION__'),
      import('./network.js?v=__ASSET_VERSION__')
    ]).catch(error => {
      research = null;
      console.warn('Research enhancements unavailable', error);
    });
  };
  document.addEventListener('aisle:viewchange', loadResearch);
  loadResearch();

  // Defer WebGL work without waiting for either hand image to download.
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const connection = navigator.connection;
  const globeElement = entrance.querySelector('.portal-globe');
  let globe;
  const loadGlobe = () => {
    if (globe) return;
    if (reduced.matches || connection?.saveData) {
      globeElement.dataset.globeState = 'static';
      return;
    }
    if (entrance.hidden) return;
    globeElement.dataset.globeState = 'loading';
    globe = import('./globe.js?v=__ASSET_VERSION__').catch(error => {
      globe = null;
      globeElement.dataset.globeState = 'fallback';
      console.warn('Using static Earth artwork', error);
    });
  };
  const scheduleGlobe = () => {
    if ('requestIdleCallback' in window) requestIdleCallback(loadGlobe, {
      timeout: 2000
    });
    else setTimeout(loadGlobe, 600);
  };
  // The static image paints without JS; articulation reuses that decoded image.
  void loadHandRig(entrance);
  scheduleGlobe();
  document.addEventListener('aisle:viewchange', scheduleGlobe);
  reduced.addEventListener('change', scheduleGlobe);
} else if (document.getElementById('results-data')) {
  await import('./research.js?v=__ASSET_VERSION__');
} else {
  const catalogueFrame = document.getElementById('task-catalogue-frame');
  if (catalogueFrame) {
    let observer;
    let pendingAnchor = location.hash;
    const catalogueAnchors = new Set(['#featured-case', '#task-library', '#task-colour', '#task-constraints', '#task-robustness', '#task-spectral', '#task-solid', '#task-quantum-dot', '#task-buchwald-hartwig', '#task-zinc-electrolyte', '#task-lab-replay']);
    const scrollToCatalogueAnchor = () => {
      if (!catalogueAnchors.has(pendingAnchor)) return;
      const catalogueDocument = catalogueFrame.contentDocument;
      if (!catalogueDocument || !catalogueFrame.contentWindow) return;
      const target = catalogueDocument.getElementById(pendingAnchor.slice(1));
      if (!target) return;
      if (!target.getClientRects().length) {
        catalogueDocument.dispatchEvent(new catalogueFrame.contentWindow.CustomEvent('catalog-reveal-task'));
      }
      if (!target.getClientRects().length) return;
      const catalogue = catalogueDocument.getElementById('app');
      const contentHeight = catalogue ? Math.ceil(catalogue.getBoundingClientRect().height) : 0;
      if (contentHeight > 0) catalogueFrame.style.height = `${contentHeight}px`;
      // The frame starts shorter than its document, so scrollIntoView cannot
      // move the card into the parent viewport until the frame is fully sized.
      if (contentHeight <= 0 || catalogueFrame.getBoundingClientRect().height + 1 < contentHeight) return;
      target.scrollIntoView({ block: 'start' });
      const margin = Number.parseFloat(catalogueFrame.contentWindow.getComputedStyle(target).scrollMarginTop) || 0;
      const top = window.scrollY + catalogueFrame.getBoundingClientRect().top + target.getBoundingClientRect().top - margin;
      window.scrollTo({ top: Math.max(0, top), left: window.scrollX });
      const visibleTop = catalogueFrame.getBoundingClientRect().top + target.getBoundingClientRect().top;
      if (visibleTop < window.innerHeight && visibleTop + target.getBoundingClientRect().height > 0) pendingAnchor = '';
    };
    const fitCatalogue = () => {
      observer?.disconnect();
      const catalogue = catalogueFrame.contentDocument?.getElementById('app');
      if (!catalogue?.firstElementChild) return;
      observer = new ResizeObserver(() => {
        const height = Math.ceil(catalogue.getBoundingClientRect().height);
        if (height > 0) catalogueFrame.style.height = `${height}px`;
        scrollToCatalogueAnchor();
      });
      observer.observe(catalogue);
    };
    const scrollWhenCatalogueReady = () => {
      fitCatalogue();
      scrollToCatalogueAnchor();
      if (catalogueAnchors.has(pendingAnchor)) requestAnimationFrame(scrollToCatalogueAnchor);
    };
    window.addEventListener('hashchange', () => {
      pendingAnchor = location.hash;
      if (!catalogueFrame.getClientRects().length) {
        catalogueFrame.contentDocument?.querySelectorAll('video').forEach(video => video.pause());
      }
      scrollWhenCatalogueReady();
    });
    // A #task-* hash can arrive before the frame document exists. Load retries the scroll.
    catalogueFrame.addEventListener('load', scrollWhenCatalogueReady);
    scrollWhenCatalogueReady();
  }
}
