---
name: GDPx
source: https://gdpx.semianalysis.com/
extracted: live-page
viewport: 1920x1080
colors:
  surface: '#06060c'
  surface-dim: '#06060c'
  surface-container-lowest: '#09090f'
  surface-container-low: '#0d0d13'
  surface-container: '#0d0d13'
  surface-container-high: '#131319'
  surface-container-highest: '#18181e'
  on-surface: '#e8e4dd'
  on-surface-variant: '#969696'
  outline: '#3d3d3d'
  outline-variant: '#5e5e5e'
  surface-tint: '#f7b041'
  primary: '#f7b041'
  primary-container: '#18181d'
  on-primary-container: '#e8e4dd'
  secondary: '#2ead8e'
  tertiary: '#e06347'
  background: '#06060c'
  on-background: '#e8e4dd'
  cobalt: '#0b86d1'
typography:
  headline-md:
    fontFamily: Outfit
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.5px
  body-base:
    fontFamily: Outfit
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: '0'
rounded:
  sm: 4px
  DEFAULT: 4px
  md: 6px
  lg: 8px
  xl: 16px
spacing:
  unit: 4px
  xs: 4px
  sm: 6px
  md: 10px
  lg: 24px
  xl: 32px
  section: 40px
---

# Design System: GDPx

Extracted from the live homepage, one desktop viewport, not from source. There is no `h1` in the document. The amber call to action is a link, so the computed button is a smaller dark control. Hover was not exercised. Breakpoints and status colors were not observed. JetBrains Mono is named and not measured, so it is not in the frontmatter. The type scale tokens (`--text-5xl` 3rem through `--text-xs` 0.75rem) are recorded in the typography section and not copied into the frontmatter, because those steps were not the measured `h2` or body.

## 1. Visual Theme & Atmosphere

GDPx is a dark instrument panel for a leaderboard. The ground is a blue-black, just off pure black. Type is a warm ivory in a geometric sans. The first screen spends its upper third on a compact hero — wordmark, one sentence, an amber button, three big counts — and then gives the rest of the viewport to a ranked table. Score bars are the color. Teal, coral, amber, and blue each belong to a row, not to a brand system of statuses.

Density is high once the table starts, and airy only in the hero's right-hand numbers. Corners are sharp or barely rounded. Hairlines divide the header, the partner strip, and the table. The mood is a research terminal: SemiAnalysis orange as the one brand heat, everything else in service of the numbers.

Logo: `https://gdpx.semianalysis.com/favicon.ico?favicon.0w_i-nrizfkj9.ico`. Open Graph image: `https://gdpx.semianalysis.com/opengraph-image.png?opengraph-image.2l-cpfj117n69.png`.

## 2. Color Palette & Roles

### Primary Foundation

- **Ink Black (#06060c)** — Body background. Tokens `--background` and `--color-ink`.
- **Tile (#09090f)** — Token `--tile`.
- **Card (#0d0d13)** — Token `--card`, and the sampled card fill.
- **Card Hover (#131319)** — Token `--card-hover`. Defined, not exercised.
- **Muted (#18181e)** — Token `--muted`.
- **Control (#18181d)** — The computed button fill.

### Accent & Interactive

- **Amber (#f7b041)** — Tokens `--amber` and `--amber-text`. The "Read the blog" control in the screenshot. This is the primary call to action. Its text color was not computed, because that control is not the element the style probe selected. Do not invent the ink on the amber.
- **Teal (#2ead8e)**, **Coral (#e06347)**, **Cobalt (#0b86d1)** — Score-bar hues in the leaderboard, matching tokens `--teal`, `--coral`, `--cobalt`. They distinguish rows. They are not labeled success, danger, or info.
- **Measured button** — Fill `#18181d`, text `#e8e4dd`, radius 4px, padding 2px 6px. A compact control (a menu or icon button), not the amber CTA.
- The first link color is **#e8e4dd**, the same as body text.

Token `--border` and `--edge-mid` resolve to `#ffffff`. The screenshot shows hairline dividers, not solid white rules. Opacity of those lines was not measured, so do not paint borders as opaque white.

### Typography & Text Hierarchy

- **Ivory (#e8e4dd)** — Token `--foreground`. Primary text.
- **Metal (#969696)** — Tokens `--metal` and `--muted-foreground`. Secondary labels under the big counts.
- **Subtle (#5e5e5e)** — Token `--subtle`.
- **Grid (#3d3d3d)** — Token `--grid`.

### Functional States

No success, warning, or error token was present. Amber, teal, coral, and cobalt are data colors. Status colors are unknown.

## 3. Typography Rules

### Hierarchy & Weights

- **Outfit** for everything measured, with Aptos in the stack. A geometric sans with a slightly wide, technical tone. No heading level 1 exists. The first `h2` is 20px, weight 600, line-height 28px, tracking −0.5px, color ivory. Body is 16px, weight 400, line-height 24px, tracking normal.
- Token scale, not all of it seen on a measured element: `--text-5xl` 3rem with line-height 1, `--text-4xl` 2.25rem, `--text-3xl` 1.875rem, `--text-2xl` 1.5rem, `--text-xl` 1.25rem, `--text-lg` 1.125rem, `--text-base` 1rem, `--text-sm` 0.875rem, `--text-xs` 0.75rem. The hero counts in the screenshot sit at the large end of this scale. Their exact computed size was not the `h1`/`h2` probe.
- Tracking tokens: tight −0.025em, wide 0.025em, wider 0.05em. The `h2` tracking of −0.5px is the tight setting at 20px.
- Weight tokens: 300, 400, 500, 600, 700.
- **JetBrains Mono** is `--font-mono`. No mono element was measured, so no mono size is claimed. The 16px mono line in the frontmatter is the body size repeated only as a family record; ignore it as a measurement.

### Spacing Principles

Token `--spacing` is 0.25rem (4px). That is the unit. Samples also recur at 6px, 10px, 24px, and 40px, with 32px present. Leading tokens include snug 1.375, tight 1.25, and relaxed 1.625. The measured body uses 24px on 16px, the normal 1.5.

## 4. Component Stylings

### Buttons

Two different controls:

- The amber CTA is the primary action in the screenshot. Radius and padding of that amber control were not computed.
- The probed button is small and dark: `#18181d` fill, ivory type, 4px radius, padding 2px 6px. That radius matches token `--radius-sm` (0.25rem).

Other radii in tokens: `--radius-md` 0.375rem (6px), `--radius-lg` 0.5rem (8px), `--radius-2xl` 1rem (16px). The leaderboard frame in the screenshot is barely rounded, with a thin warm edge. Which radius token it uses was not measured.

Transition tokens, not exercised: duration `--default-transition-duration` 150ms, easing `cubic-bezier(.4, 0, .2, 1)`, plus `--ease-out`. Hover fill `#131319` is named and was not triggered.

### Cards & the leaderboard

Sampled card: background `#0d0d13`, radius 0, padding 0 4px. Sharp, nearly flush. The leaderboard is the real container: a panel of rows with a rank, a model name, a horizontal score bar, a percent, a dollar cost, and an output-token count. Row bars use teal, coral, and amber. Header cells are small and muted. Shadow token `--shadow-sm` is a 1px by 3px black shadow at about 10% opacity. The page in the screenshot reads flat, separated by hairlines.

### Navigation

A horizontal bar: GDPx wordmark and "by semianalysis" at the left, text links (Leaderboard, Domains, Rollouts) and a small icon at the right. A hairline under the bar. Active state and mobile behavior were not observed.

### Inputs & Forms

The leaderboard has three compact dropdowns (Metric, Domain, Models). Their border, focus ring, and menu were not opened. Treat input styling as unknown beyond the small dark control's 4px radius.

### Partner strip

A full-width row under the hero: a short collaboration line, then partner marks with a tiny category label under each. It is a proof strip, not a card grid.

No 3D scene is on this page.

## 5. Layout Principles

### Grid & Structure

Container tokens: `--container-2xl` 42rem, `--container-3xl` 48rem, `--container-4xl` 56rem, `--container-6xl` 72rem, `--container-7xl` 80rem. The leaderboard uses the wide end. The hero is a horizontal split: copy and actions on the left, three statistics on the right. The table is one grid with a score column that flexes.

### Whitespace Strategy

4px unit. Hero padding in the sample reaches 40px and 32px. The table is tight: 4px, 6px, and 10px. Section gaps and page margin at a phone width were not measured.

### Alignment & Visual Balance

Hero text is left aligned. The three counts are right aligned as a group. Table text is left, scores run along a common bar track, and the money and token columns sit on the right. The amber button is the only warm mass above the table.

### Responsive Behavior & Touch

Unknown. The dropdown padding of 2px 6px is too small to treat as a touch target rule.

## 6. Design System Notes for Stitch Generation

### Language to Use

Blue-black terminal, warm ivory geometric sans, one amber action, a wide leaderboard, categorical score bars, hairline rules, sharp corners, mono available for figures.

### Color References

- Ink Black `#06060c` — ground
- Card `#0d0d13` — panels
- Ivory `#e8e4dd` — text
- Metal `#969696` — labels
- Amber `#f7b041` — primary action
- Teal `#2ead8e`, Coral `#e06347`, Cobalt `#0b86d1` — data bars

### Component Prompts

- "A near-black hero. Large Outfit wordmark, a short ivory sentence, an amber button, and three big counts with tiny metal labels. A hairline, then a row of partner marks."
- "A leaderboard panel. Rows with a rank, a model, a thin colored score bar, a percent, a cost, and a token count. Corners sharp. Labels in a smaller muted sans."

### Incremental Iteration

Keep amber as the only brand action. Let teal, coral, and cobalt stay inside the chart. Do not round the table into a card grid. The ink color on the amber button still needs a measurement before it is specified.

### Delivery note

Values come from a locally rendered homepage and its screenshot. The probed button and the amber call to action are recorded as different controls.
