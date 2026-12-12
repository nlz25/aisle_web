---
name: Science's Last Exam
source: https://sciences-last-exam.org/
extracted: live-page
viewport: 1920x1080
colors:
  surface: '#0a0a0b'
  surface-dim: '#0e0f16'
  surface-bright: '#1a1c2e'
  surface-container-lowest: '#0a0a0b'
  surface-container-low: '#101012'
  surface-container: '#151518'
  surface-container-high: '#151515'
  surface-container-highest: '#1b1d28'
  on-surface: '#f0eee8'
  on-surface-variant: '#a6a59f'
  outline: '#2a2a2a'
  outline-variant: '#2a2a2a'
  surface-tint: '#9ba7ff'
  primary: '#0d0e14'
  on-primary: '#ffffff'
  secondary: '#9ba7ff'
  secondary-container: '#1b1d28'
  on-secondary-container: '#aab4ff'
  tertiary: '#d29c52'
  on-tertiary: '#0a0a0b'
  background: '#0a0a0b'
  on-background: '#f0eee8'
  plate: '#e9e8e3'
  plate-bright: '#ffffff'
typography:
  display-lg:
    fontFamily: Newsreader
    fontSize: 137.6px
    fontWeight: '400'
    lineHeight: 129.344px
    letterSpacing: -4.816px
  headline-md:
    fontFamily: Newsreader
    fontSize: 52px
    fontWeight: '400'
    lineHeight: 54.6px
    letterSpacing: -1.04px
  body-base:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 25.6px
    letterSpacing: '0'
rounded:
  sm: 14px
  DEFAULT: 50px
  lg: 22px
spacing:
  unit: 8px
  xs: 8px
  sm: 10px
  md: 16px
  lg: 28px
  xl: 64px
  header: 88px
---

# Design System: Science's Last Exam

Extracted from the live homepage, one desktop viewport, not from source. Hover, focus, breakpoints, and status colors were not observed. JetBrains Mono is named in the page tokens; no mono size was measured, so it is not in the frontmatter.

## 1. Visual Theme & Atmosphere

A night sky used as a product homepage. The ground is a warm near-black, the type is a warm ivory, and the title is a huge literary serif. One word of that title is set in italic periwinkle, the only cool light in the words. Beneath the sentence, a particle infinity glows, and the bottom of the viewport is a lit dome of cells, like a planet or a tissue sample seen from orbit. A small glass card names the current domain.

The page is sparse in the upper half and pictorial in the lower half. Spacing around the title is wide. The header is a floating pill, not a full-width bar. Color temperature is mixed on purpose: ivory and gold read warm, periwinkle and the cell dome read cool. The feeling is an observatory that also publishes a benchmark.

Favicon: `https://sciences-last-exam.org/assets/favicon.svg?v=20261101-1`. No Open Graph image was present. Token `--shadow` is `0 0 0`, so the system asks for no drop shadow.

## 2. Color Palette & Roles

### Primary Foundation

- **Night Paper (#0a0a0b)** — Body background and token `--paper`. Also `--on-ink`.
- **Sky Deep (#0e0f16)**, **Sky Mid (#121320)**, **Sky Lift (#1a1c2e)** — Tokens `--sky-3`, `--sky-2`, `--sky-1`. The hero's blue-black atmosphere.
- **Sheet (#151518)** — Token `--sheet`. Dark plate.
- **Code Well (#101012)** — Token `--code-bg`.
- **Plate Dark (#151515)** — Token `--plate-dark`.
- **Warm Plate (#e9e8e3)** — Token `--plate`.
- **Measured card fill (#ffffff)** — The sampled section background. A light plate, 22px radius. The hero card in the screenshot is dark glass; its exact fill was not the sampled section. Token `--glass` is `color-mix(in srgb, #151518 66%, transparent)`, not a flat hex.

### Accent & Interactive

- **Measured button fill (#0d0e14)** with **white ink (#ffffff)** — The only computed button. It sits almost on the page color. Mapped as primary because it is the measured control, likely the header "Sign in" pill.
- **Periwinkle (#9ba7ff)** — Token `--accent`. The italic word in the title. **Accent Ink (#aab4ff)** is `--accent-ink`. **Glow (#5d6bd6)** is `--glow`. **Accent Wash (#1b1d28)** is `--accent-wash`.
- **Gold Thread (#d29c52)** — Tokens `--thread` and `--mark`. **Copper (#e59f62)** is `--cap-wl`.
- The first link color is **#f0eee8**, the same as body ink. Links are not a separate hue in that sample.

Domain tag colors, not status colors: **Cap Water (#73b6ce)**, **Cap Science (#7da8ce)**, **Cap Head (#a9aed8)**, **Cap Ep (#87a3e2)**, **Cap Guide (#9aaccb)**.

### Typography & Text Hierarchy

- **Ivory (#f0eee8)** — Token `--ink`. Headings and body.
- **Muted Stone (#a6a59f)** — Token `--muted`.
- **Faint (#77766f)** — Token `--faint`.
- **Rule (#2a2a2a)** — Token `--rule`.

### Functional States

No success, error, warning, or info color was named. The cap colors are category tags. Status colors are unknown.

## 3. Typography Rules

### Hierarchy & Weights

- **Newsreader** for display, with Iowan Old Style, Palatino Linotype, and Georgia behind it. An old-style serif at editorial weight 400, not a bold grotesque. Measured `h1`: 137.6px, line-height 129.344px (tighter than the size), tracking −4.816px, color ivory. Measured `h2`: 52px, line-height 54.6px, tracking −1.04px, weight 400.
- **Inter** for the interface. Body: 16px, weight 400, line-height 25.6px (1.6), tracking normal. Token sizes: `--fs-xs` 0.8125rem (13px), `--fs-s` 0.875rem, `--fs-m` 1rem, `--fs-l` 1.1875rem, `--fs-xl` 1.625rem, `--fs-2xl` 2.5rem. Which component uses which step was not mapped element by element.
- **JetBrains Mono** is token `--mono`. No mono sample was measured, so no mono size, weight, or tracking is claimed.

Italic is doing the accent work inside the serif title. The screenshot shows "Last Exam" in italic periwinkle against a roman ivory "Science's".

### Spacing Principles

Samples include 1px, 2px, 3px, 6px, 8px, 10px, and 16px. The 1px values are hairlines, not the space system. The padding step that recurs is 8px, with 10px even more frequent and 16px close behind. Larger rhythm shows up as 28px, 64px, 86.4px, and 129.6px. Header height token `--head-h` is 88px. Heading tracking is tight because the display size is enormous. Body tracking is normal. Body leading is comfortable.

## 4. Component Stylings

### Buttons

Pill-shaped. Measured radius 50px, padding 12px 22px 12px 12px (the extra left inset fits an icon). Fill `#0d0e14`, type `#ffffff`. Hover, focus, and timing were not observed. Token `--radius` is 14px, which is the system's general corner, not this pill.

### Cards & plates

Sampled card: white `#ffffff`, radius 22px, padding 28px 34px 0. That is a light sheet with a generously rounded corner and padding only on the top and sides. The hero domain card in the screenshot is a dark translucent plate over the dome, with a small gold index ("81 / 69"), a serif label, and a one-line description. Its blur, border, and exact fill were not computed. `--shadow: 0 0 0` says the intended elevation is flat. `--glass` documents a 66% sheet over transparency for the cases that do float.

### Navigation

A centered pill, not a full-bleed bar. Wordmark on the left of the pill, text links, a small theme icon, and the sign-in pill on the right. Type is Inter, sentence case in the screenshot. Active and mobile behavior were not observed. Header token height is 88px.

### Inputs & Forms

Not in this view.

### Domain carousel

A news chip (small label plus one line) sits above the title. The bottom card pages through scientific domains with a dot slider. One domain is on stage at a time. The particle infinity and the cell dome are the pictorial layer; they are not a 3D product camera. Transition timing is unknown.

## 5. Layout Principles

### Grid & Structure

The hero is a single centered column. Max width was not in the custom properties. The dome is full-bleed along the bottom. The header floats in the top margin.

### Whitespace Strategy

Unit 8px, with 10px and 16px as sibling steps. The title's surrounding air is the large vertical samples (about 86px to 130px). Edge padding of the page was not isolated. Card padding 28px by 34px is the interior inset that was measured.

### Alignment & Visual Balance

The title, deck, infinity mark, and domain card are centered. The header pill is centered as an object. Visual weight sits in the serif and in the glowing dome, not in chrome.

### Responsive Behavior & Touch

Unknown.

## 6. Design System Notes for Stitch Generation

### Language to Use

Night paper, warm ivory serif at poster size, one italic periwinkle word, floating pill navigation, a single glowing diagram, a dark glass domain card over a lit dome, no drop shadow.

### Color References

- Night Paper `#0a0a0b`
- Ivory `#f0eee8`
- Periwinkle `#9ba7ff`
- Gold Thread `#d29c52`
- Sheet `#151518`
- Warm Plate `#e9e8e3`
- Button fill `#0d0e14` with white type

### Component Prompts

- "A near-black page. A floating pill header in Inter. A huge Newsreader title, the last words in italic periwinkle. Two lines of ivory deck. Below, a faint particle loop, then the top of a violet cell dome."
- "A dark glass card centered on the dome: a small gold index, a serif domain name, one muted line, and a slim pager. Corners near 22px. No drop shadow."

### Incremental Iteration

Keep one accent word, not a rainbow. Gold is a thread, used in indexes and rules. Do not turn the periwinkle into a filled button; the measured button is the dark pill.

### Delivery note

Values come from a locally rendered homepage and its screenshot. The light sampled card and the dark hero card are both recorded because they disagree; do not collapse them into one fill.
