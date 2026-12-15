# Global Research Network plate — closed

Closed 2026-12-15. The design work is complete. The original brief below is archived for reference and its editing instructions are no longer active.

The open work is tracked in the [Backend Engineering handoff](BACKEND-HANDOFF.md).

## Archived design brief

You are redesigning one section. Do the design yourself. Do not commit. Do not add files other than edits to `Home.html`.

The previous pass failed because this handoff left out the original requirements and treated the references as optional mood. They are the spec. Follow them.

## File

`design/benchflow-4/screens/benchflow-4/Home.html`

Touch only the network plate: CSS for `.map-plate`, `.blend-globe`, `.globe-map`, `.globe-wire`, `.globe-field`, `.orbit`, `.meridian-spin`, `.map-arcs`, `.flow`, `.node-dot`, and the HTML inside `.map-plate`.

Do not change the header, hero, film cards, inspector copy, tasks page, or `scripts/build_site.py`. Asia stays BEARS and Central South University. Do not add Suzhou National Laboratory.

## Main requirements (user, in order)

These are the requirements. Do not replace them with a quieter interpretation.

1. Visual style of the cyber-defense globe, in our colors. User: “use visual style like this image, keep our color theme.”
   Reference file: `design/benchflow-4/references/network-cyber-defense.png`
   Take from it: a round wireframe globe, a field of nodes on the sphere, and curved routes with bright packets traveling between nodes. The globe should read as a live network, not an empty diagram.
   Leave out: the side HUD panels, the red/white alarm chrome, the corner brackets, the square background grid, and the red color.

2. Show the world map inside that wireframe. User: “show the world map.” Then: “the wire frame style is good, I mean the blend globe style.”
   Continents stay visible inside the round wireframe. Image: `../../dist/assets/map/world.svg`. Do not use `world-lights.svg`.

3. Dots and data flow like the cyber reference. User: “and the cool dots and data flow like the reference.”
   Nodes sit on the land. Routes are curves, not straight chords. A short packet travels each route.

4. Orbital background like the Pinterest pin, in our colors. User: “add something in the globe background [https://au.pinterest.com/pin/939141328553772554/] need to let the lines alive move. let the globe lines round. the circles move.”
   Reference file: `design/benchflow-4/references/network-orbits.jpg`
   Pin: https://au.pinterest.com/pin/939141328553772554/
   Take from it: several thin concentric circles behind the globe, small circles riding those rings, lines that feel alive because they move.
   Leave out: the gold ink, the poster title, the geometry diagrams, the staff lines, and the sacred-geometry layout. This is a background for the globe, not a poster.

5. Globe latitude and longitude are round ellipses and they rotate. Orbit circles rotate, at different speeds, some reversed. Data-flow packets move along the routes.
   `@media (prefers-reduced-motion: reduce)` sets `animation: none` on orbits, meridians, and flow.

6. Too much chrome was the problem, not the references. User: “too complex, redesign.”
   The failed plate stacked a square grid, four corner brackets, six overlapping routes, and about thirty dots, and the routes looked like straight chords.
   Drop the square grid and the corner brackets. Keep the reference language: blended wireframe globe, node dots, curved traveling packets, and moving orbit rings. Aim for one clear globe, not a dashboard.

## Color theme (do not copy the reference colors)

- Void black `#050505`
- Plate paper `#d8d6d0` for node dots and traveling packets
- Slate `#7496ad` for orbits, meridians, and route strokes
- Border `#4f738a` for the globe rim and pin borders
- No gold, no red, no neon cyan, no glow filters, no `mix-blend-mode` that washes the continents out

## Pins and data (do not change)

Four `button.map-pin` elements, `data-pin` exactly `North America`, `Europe`, `Asia`, `Oceania`.
Labels: `UofT · NA`, `EPFL · EU`, `Asia · 02`, `UNSW · OC`.
Do not rename `.map-pin` or `data-pin`. Region-filter JavaScript queries `.map-pin`.

## Done when

- The plate matches the two reference files in structure: wireframe globe with the world map inside, node dots, curved data-flow packets, and moving concentric orbits with riding dots.
- Colors are the site palette above.
- Square grid and corner brackets are gone.
- No Suzhou, no new files, no commit.
