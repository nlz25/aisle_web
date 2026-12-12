---
name: BenchFlow
source: https://www.benchflow.ai/
extracted: live-page
viewport: 1920x1080
colors:
  surface: '#000000'
  surface-dim: '#0e0e0e'
  surface-bright: '#1e1e1e'
  surface-container-lowest: '#000000'
  surface-container-low: '#0e0e0e'
  surface-container: '#141414'
  surface-container-high: '#1e1e1e'
  surface-container-highest: '#333333'
  on-surface: '#ededed'
  on-surface-variant: '#a6a6a6'
  outline: '#4d4d4d'
  outline-variant: '#333333'
  surface-tint: '#00bfff'
  primary: '#ffffff'
  on-primary: '#000000'
  primary-container: '#141414'
  on-primary-container: '#ededed'
  secondary: '#00bfff'
  on-secondary: '#231f20'
  secondary-container: '#002535'
  on-secondary-container: '#ceedff'
  tertiary: '#017aa5'
  on-tertiary: '#231f20'
  tertiary-container: '#00384e'
  on-tertiary-container: '#a0deff'
  background: '#000000'
  on-background: '#ededed'
  surface-variant: '#1e1e1e'
  paper: '#ededed'
  ink: '#231f20'
typography:
  display-lg:
    fontFamily: BF Serif Display
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 38px
    letterSpacing: -0.48px
  headline-md:
    fontFamily: BF Serif Head
    fontSize: 32px
    fontWeight: '400'
    lineHeight: 38px
    letterSpacing: -0.32px
  body-serif:
    fontFamily: BF Serif Text
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: '0'
  body-base:
    fontFamily: BF Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: '0'
  label-caps:
    fontFamily: BF Sans
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
    letterSpacing: '0'
rounded:
  sm: 0px
  DEFAULT: 0px
  md: 0px
  lg: 0px
  xl: 0px
spacing:
  unit: 8px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  gutter: 16px
  margin-desktop: 16px
---

# Design System: BenchFlow

Extracted from the live homepage, one desktop viewport, not from source. Hover, focus, breakpoints, and any larger display size that is not the first `h1` were not observed.

## 1. Visual Theme & Atmosphere

BenchFlow is a black gallery wall for a single scientific plate. The field is pure black. One square engraving sits in the center, an old stippled chart titled as a specimen, and a single deep-sky blue is printed into that drawing like an instrument mark. Under it, a short serif sentence carries the whole product claim. Nothing else competes.

The mood is editorial and certain: a research institute's poster, not a dashboard. Density is very low. The plate is the spectacle. Interface chrome is a thin header — a small wordmark, two text links, and one white pill — then a large empty margin. Warmth is absent. Neutrals run from black through a cool grey ramp to an off-white plate (`#ededed`). The blue is cold and electric.

Brand assets observed: favicon at `https://www.benchflow.ai/favicon.png`. No Open Graph image was present. The plate itself is the logo-scale image.

## 2. Color Palette & Roles

### Primary Foundation

- **Void Black (#000000)** — Page background, body surface, and the measured section fill. The ground is not a near-black; it is black.
- **Soot (#0e0e0e)** — Deepest raised grey, token `--bf-grey-950`.
- **Fill Charcoal (#141414)** — Code and key fill, token `--bf-fill` / `--bf-grey-900`.
- **Guide Grey (#1e1e1e)** — Next surface step, token `--fill-2` / `--guide`.
- **Graphite (#333333)** — Higher grey, token `--bf-grey-800`.
- **Plate Paper (#ededed)** — The engraving's paper and the main text color. Token `--paper` and `--bf-text`.
- **Warm Ink (#231f20)** — Ink used on the plate and on blue, token `--bf-ink`. Slightly warm, not neutral black.

### Accent & Interactive

- **Deep Sky (#00bfff)** — The only chromatic accent. Tokens `--bf-blue`, `--link`, `--bf-focus`, `--ok`, and `--info` all resolve here. In the screenshot it is the stippled band on the small sphere.
- **Sky Wash (#6aceff)** — Lighter blue, token `--bf-blue-300` / code keyword.
- **Sky Mist (#a0deff)** and **Sky Tint (#ceedff)** — Paler chart and container blues.
- **Instrument Teal (#017aa5)** — Deeper blue, token `--acc` / `--bf-blue-600`.
- **Blue Well (#002535)** — Darkest blue container, token `--bf-blue-950`.
- The first measured link color is **#000000**. That is the white pill's ink, not the blue link token. Nav link color in the header was not separately measured.

### Typography & Text Hierarchy

- **Plate Paper (#ededed)** — Primary text on black.
- **High White (#ffffff)** — Token `--bf-text-hi`.
- **Ash (#a6a6a6)** — Secondary text, token `--fg-2`.
- **Fog (#8f8f8f)** — Tertiary text and chart mute, token `--bf-grey-500`.
- **Mid Grey (#666666)** and **Slate (#4d4d4d)** — Deeper mute steps.

### Functional States

A distinct success green, warning amber, or error red was not observed. `--ok` and `--info` are Deep Sky (#00bfff). `--err` and `--warn` are Plate Paper (#ededed), the same value as body text. Treat status color as unknown beyond that reuse.

## 3. Typography Rules

### Hierarchy & Weights

Four custom families, with Georgia, Arial, and ui-monospace as fallbacks.

- **BF Serif Display** — The measured `h1`: 32px, weight 600, line-height 38px, tracking −0.48px, color `#ededed`. A high-contrast serif used as the sentence under the plate. Token `--ttl` is a smaller setting of the same family, 600 24px/30px, and was not the first heading.
- **BF Serif Head** — The measured `h2`: 32px, weight 400, line-height 38px, tracking −0.32px. Same size as the display heading, lighter weight.
- **BF Serif Text** — Reading face. Token `--body` is 600 16px/26px. The body element itself is not this face.
- **BF Sans** — Interface face on the body element: 16px, weight 400, line-height 24px, tracking normal. Labels use token `--lbl`: 500 13px/18px.
- **BF Mono** — Code, token `--mono`. Sizes for code were not measured on this view.

The serif does the voice. The sans does the chrome. Tracking on the headings is slightly tight, not a poster-scale negative. Body leading is an even 1.5 on the sans and a bit more open (26px) on the serif token.

### Spacing Principles

The recurring space step is 8px. 12px, 16px, 20px, 24px, and 32px also recur. Token `--m` is 16px. A 128px block and a 56px block appear once each; those read as section rhythm, not the base unit. Letter-spacing stays near zero on labels. Heading tracking is a fraction of a pixel negative.

## 4. Component Stylings

### Buttons

No `button` element was measured, so radius, padding, and hover timing are unknown. The screenshot shows one header control, "Talk to us," as a white pill with dark type. Fill and ink match primary white (`#ffffff`) and the measured link color (`#000000`). Pill radius was seen and not computed. Do not invent a pixel radius for it.

### Cards & Plates

The measured section/card is flat: background `#000000`, radius 0, padding 0. The page does not use a rounded card grid. The domain object is the engraving: a square scientific plate on the black field, paper `#ededed`, one Deep Sky mark inside the drawing. Shadow tokens exist for keys (`--bf-shadow`: a 1px white hairline at about 14.5% plus a black drop of 8px blur and 24px offset at 60%). The hero itself reads flat. Whether that shadow is on the plate was not measured.

### Navigation

A single horizontal bar. Wordmark at the left, two text links in the center, the white pill and three small icon buttons at the right. Link type is the sans, not uppercase in the screenshot. Active state, mobile collapse, and hover were not observed.

### Inputs & Forms

Not present in this view. Focus token `--bf-focus` is Deep Sky (#00bfff). Focus ring geometry was not observed.

### Domain plate

One centered specimen image, then one serif headline, then two lines of smaller supporting type. That stack is the product. Code colors, if reused later, are already tokenized: background `#141414`, keyword `#6aceff`, string `#00bfff`, comment `#8f8f8f`.

Motion timing was not in the custom properties, and no transition was exercised. Treat motion as unknown. No 3D scene was on this page.

## 5. Layout Principles

### Grid & Structure

Token `--wrap` caps the page at 1280px with a 16px inset on each side: `min(calc(100% - 32px), 1280px)`. Token `--col` caps a reading column at 600px with the same 16px viewport inset. The screenshot confirms a centered column: plate, headline, and deck aligned on one axis. Column count elsewhere was not measured.

### Whitespace Strategy

Base unit 8px. Page margin observed at desktop is 16px via the wrap token. Vertical gaps in the sample include 8, 12, 24, 32, 56, and 128. The hero's emptiness is the layout. Section margin as a single rule was not isolated.

### Alignment & Visual Balance

Everything in the hero is centered. The plate is the visual mass; the sentence is secondary; the header is a hairline of chrome. There is no split column on this view.

### Responsive Behavior & Touch

Breakpoints, mobile padding, and touch-target size were not observed. Do not infer them from the desktop wrap formula.

## 6. Design System Notes for Stitch Generation

### Language to Use

Black gallery, one scientific engraving, one deep-sky instrument mark, serif sentence, sans chrome, white pill, large empty margin, no card grid.

### Color References

- Void Black `#000000` — ground
- Plate Paper `#ededed` — text and engraving paper
- Warm Ink `#231f20` — ink on paper or on blue
- Fill Charcoal `#141414` — raised fill
- Deep Sky `#00bfff` — the only accent
- White `#ffffff` — primary pill

### Component Prompts

- "A black page with a thin header: small sans wordmark, two quiet text links, and one white pill at the right. Center a square stippled scientific engraving with a single deep-sky blue arc. Under it, a 32px serif sentence and a two-line sans deck."
- "A code block on charcoal `#141414` with off-white text, deep-sky strings, and a pale sky keyword, no rounded corners."

### Incremental Iteration

Keep the field black and the accent singular. Add a second color only for a real status that this page did not have. Do not round the plate. The pill's radius is still unmeasured; match the screenshot's capsule rather than a 4px system.

### Delivery note

Values come from a locally rendered homepage and its screenshot. Unobserved hover, focus, breakpoint, and status colors are marked unknown above.
