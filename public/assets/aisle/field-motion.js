// One inspection lens for the plates, film cover and photographic banner.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

// Encode the radial offset once. The lens enlarges the centre, with no shift at the rim.
function installOptics() {
  const size = 192;
  const map = document.createElement('canvas');
  map.width = map.height = size;
  const context = map.getContext('2d');
  if (!context) return;
  const pixels = context.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const x = (i % size + .5) / size * 2 - 1;
    const y = (Math.floor(i / size) + .5) / size * 2 - 1;
    const falloff = Math.max(0, 1 - x * x - y * y);
    pixels.data[4 * i] = 127.5 - 255 * x * falloff;
    pixels.data[4 * i + 1] = 127.5 - 255 * y * falloff;
    pixels.data[4 * i + 3] = 255;
  }
  context.putImageData(pixels, 0, 0);
  document.body.insertAdjacentHTML('beforeend', `
    <svg width="0" height="0" aria-hidden="true" style="position:absolute">
      <filter id="field-optics" primitiveUnits="objectBoundingBox" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feImage href="${map.toDataURL()}" x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="offsets"/>
        <feDisplacementMap in="SourceGraphic" in2="offsets" xChannelSelector="R" yChannelSelector="G" scale=".28"/>
      </filter>
    </svg>`);
}
installOptics();

// Embedded SVGs can retain their initial media state even after the OS setting changes.
function syncMotion() {
  for (const image of document.querySelectorAll('.field-view img, #hero-inline-video')) {
    const key = image.tagName === 'VIDEO' ? 'poster' : 'src';
    const src = image[key].split('#')[0];
    if (src.endsWith('.svg')) image[key] = src + (reduced.matches ? '#still' : '');
  }
}

function inspect(surface, source, label) {
  const lens = document.createElement('span');
  lens.className = 'field-lens';
  lens.setAttribute('aria-hidden', 'true');
  if (source) {
    const glass = document.createElement('span');
    glass.className = 'field-glass';
    const zoom = document.createElement('img');
    zoom.alt = '';
    zoom.src = source;
    glass.append(zoom);
    lens.append(glass);
    // Match the crop of the underlying artwork at every breakpoint.
    new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      zoom.style.width = width + 'px';
      zoom.style.height = height + 'px';
    }).observe(surface);
  }
  surface.classList.add('field-view');
  surface.append(lens);

  let x = .5, y = .5;
  let pinned = false;
  function position(left, top) {
    x = Math.max(0, Math.min(1, left));
    y = Math.max(0, Math.min(1, top));
    lens.style.setProperty('--x', x * 100 + '%');
    lens.style.setProperty('--y', y * 100 + '%');
    surface.classList.add('inspecting');
  }
  function track(event) {
    const box = surface.getBoundingClientRect();
    position((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
  }
  function release() {
    pinned = false;
    surface.classList.remove('inspecting');
    if (label) surface.setAttribute('aria-pressed', 'false');
  }

  surface.addEventListener('pointermove', event => {
    if (pinned) return;
    if (event.target.closest('.map-pin')) return release();
    track(event);
  });
  surface.addEventListener('pointerleave', () => { if (!pinned) release(); });
  surface.addEventListener('pointercancel', release);
  surface.addEventListener('blur', release);
  if (!label) return;

  surface.setAttribute('aria-label', label + '. Use arrow keys to move the lens, Escape to close.');
  surface.setAttribute('aria-pressed', 'false');
  surface.addEventListener('focus', () => {
    if (surface.matches(':focus-visible')) position(.5, .5);
  });
  surface.addEventListener('click', event => {
    if (pinned) return release();
    if (event.detail) track(event);
    else position(x, y);
    pinned = true;
    surface.setAttribute('aria-pressed', 'true');
  });
  surface.addEventListener('keydown', event => {
    if (event.key === 'Escape') release();
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (!step) return;
    event.preventDefault();
    position(x + step[0] * .07, y + step[1] * .07);
  });
}

const labels = {
  ranking: 'Magnify planetary orbits',
  phases: 'Magnify lunar phases',
  trajectory: 'Magnify the solar diagram'
};
for (const image of document.querySelectorAll('.page-engraving, .lab-banner > img')) {
  const lab = image.parentElement.classList.contains('lab-banner');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = lab ? 'lab-view' : 'page-engraving';
  image.classList.remove('page-engraving');
  image.replaceWith(button);
  button.append(image);
  inspect(button, image.src, lab ? 'Magnify laboratory photograph' : labels[image.src.split('/').pop().split('.')[0]]);
}
const cover = document.getElementById('hero-cover');
if (cover) inspect(cover, document.getElementById('hero-inline-video').poster);
const map = document.querySelector('.map-plate');
if (map) inspect(map);
syncMotion();
reduced.addEventListener('change', syncMotion);
