---
name: Self-Building Labs
source: https://self-building-labs.github.io/
extracted: live-page
viewport: 1920x1080
colors:
  surface: '#ffffff'
  surface-dim: '#f2f5f8'
  surface-container: '#101722'
  on-surface: '#172335'
  on-surface-variant: '#536175'
  outline: '#dce3eb'
  surface-tint: '#235bd5'
  primary: '#e4ecfd'
  on-primary: '#10234b'
  secondary: '#235bd5'
  background: '#ffffff'
  on-background: '#172335'
  inverse-surface: '#101722'
typography:
  display-lg:
    fontFamily: Manrope
    fontSize: 78px
    fontWeight: '800'
    lineHeight: 81.12px
    letterSpacing: -3.12px
  headline-md:
    fontFamily: Manrope
    fontSize: 44px
    fontWeight: '700'
    lineHeight: 50.6px
    letterSpacing: -1.32px
  body-base:
    fontFamily: DM Sans
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 30.6px
    letterSpacing: '0'
rounded:
  sm: 4px
  DEFAULT: 4px
  md: 4px
  lg: 0px
spacing:
  unit: 8px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 20px
  xl: 32px
  section: 72px
---

# Design System: Self-Building Labs

Extracted from the live homepage, one desktop viewport, not from source. The interactive 3D laboratory set was not in this first screen. Hover, focus, breakpoints, and status colors were not observed.

## 1. Visual Theme & Atmosphere

The page opens as a dark navy stage and then becomes a white paper document. On the stage, a heavy geometric title sits left, the word "Labs" in a clear blue, and a wide film of a robotic laboratory sits right. Below the fold line, the background is white and the type turns to a dense ink. It feels like a journal article that has been given one cinematic still.

Whitespace in the lower page is generous. The hero is denser: title, one sentence, one light button, a row of author names, and the film. Neutrals are cool. The navy is blue-black, the paper is white, the hairline is a pale blue-grey. The only saturated color is the title blue.

The film is the domain spectacle: a glass-walled lab cell, robot arms, colored vials, and a caption "Check candidate motions" with a playback bar. That is a recorded laboratory set, not a measured WebGL scene. Camera, materials, and interaction parameters are unknown from this capture.

Favicon: `https://self-building-labs.github.io/site-assets/favicon-7e87171cba26bfc777c8.svg`. No Open Graph image was present.

## 2. Color Palette & Roles

### Primary Foundation

- **Paper White (#ffffff)** — Body background. The computed page is light even though the hero band is dark.
- **Mist Surface (#f2f5f8)** — Token `--surface`. A cool grey wash. Where it is applied on this view was not isolated.
- **Night Navy (#101722)** — The dark band sampled as the main section fill.
- **Hairline (#dce3eb)** — Token `--line`.

### Accent & Interactive

- **Pale Action (#e4ecfd)** — Measured button fill.
- **Action Ink (#10234b)** — Measured button text.
- **Lab Blue (#235bd5)** — Token `--blue`. The second word of the title. This is the brand accent.
- The first measured link color is **#172335**, the same as body ink. A separate link hue was not observed.

### Typography & Text Hierarchy

- **Deep Ink (#172335)** — Body, headings, and links. Token `--ink`.
- **Slate Mute (#536175)** — Token `--muted`. Secondary copy.
- Text on the navy band reads light in the screenshot. That light heading color was not a separate computed `h1` color; the measured `h1` color is Deep Ink. Treat the light-on-navy pairing as seen in the screenshot and untokenized.

### Functional States

No success, warning, or error color was defined in the custom properties or visible in this viewport. Unknown.

## 3. Typography Rules

### Hierarchy & Weights

- **Manrope** for display. Geometric, tight, very heavy. Measured `h1`: 78px, weight 800, line-height 81.12px (almost solid), tracking −3.12px. Measured `h2`: 44px, weight 700, line-height 50.6px, tracking −1.32px.
- **DM Sans** for body and the fallback behind Manrope. Measured body: 18px, weight 400, line-height 30.6px (about 1.7), tracking normal. Arial is the next fallback.
- The title is a poster. The body is a paper. That size jump, 78px to 18px, is the hierarchy.

### Spacing Principles

8px is the smallest step that recurs. 10, 12, 14, 16, and 20px also recur, and 20px is the most common sample. Section pads of 64, 72, 80, and 88px appear. 3px and 4px show up rarely and read as borders or the button radius, not the page grid. Heading tracking is strongly negative. Body tracking is normal. Body leading is loose.

## 4. Component Stylings

### Buttons

The measured control is Pale Action (`#e4ecfd`) with Action Ink (`#10234b`), radius 4px, padding 0. A 4px radius is a slightly rounded corner, not a pill. Zero padding means this sampled control is not a padded text button; the visible "Explore the laboratories" control in the screenshot is a light filled button with horizontal padding that was not this measurement. Hover and transition timing are unknown.

### Cards & bands

The sampled "card" is the hero band: background `#101722`, radius 0, padding 72px 320px 38px. Those numbers describe a full-bleed dark region with a large side inset, not an interior card padding system. Corner radius of real cards was not separately observed. Shadow was not observed. The lower page is flat white with hairline rules (`#dce3eb`).

### Navigation

Horizontal bar on the navy: a small cube mark and wordmark at the left, text links at the right (Concept, Experiments, Explore, Results). Weight and active style were not measured. Mobile behavior is unknown.

### Inputs & Forms

Not on this view.

### Laboratory media

The right half of the hero is a 16:9 film of a physical-looking lab cell. Playback chrome (time, a short caption) is part of the component. This is the interactive exhibit as far as the first viewport shows it. A live 3D camera, orbit control, material set, and lighting rig were not in the computed style and are unknown.

## 5. Layout Principles

### Grid & Structure

The hero is a two-column split: copy on the left, film on the right, inside the navy band. The next section, partly visible, is also two columns: a large serif-less headline left, a narrow text column right. Max content width was not in the custom properties. The hero's sampled side padding is 320px at this 1920px viewport, which is the inset to the content, not a token to copy blindly onto smaller screens.

### Whitespace Strategy

Unit 8px, with 20px as the everyday gap and 72–88px as the section pad. The white page below the hero is airy. Edge padding on the white region was not isolated from the hero inset.

### Alignment & Visual Balance

Hero type is left aligned. The film balances it. The title's blue second line is the accent weight. Author names form a dense left block under the button; two small document actions sit at the right of that row.

### Responsive Behavior & Touch

Unknown. Do not infer a breakpoint from the 320px hero inset.

## 6. Design System Notes for Stitch Generation

### Language to Use

Navy stage over a white paper, heavy geometric title, one blue word, light squared button, a laboratory film as the exhibit, then a journal-like two-column article.

### Color References

- Paper White `#ffffff` — page
- Night Navy `#101722` — hero band
- Deep Ink `#172335` — text
- Slate Mute `#536175` — secondary text
- Lab Blue `#235bd5` — title accent
- Pale Action `#e4ecfd` with Action Ink `#10234b` — measured button
- Hairline `#dce3eb`

### Component Prompts

- "A navy hero, left-aligned. Huge Manrope title, the second line in lab blue. One sentence in DM Sans. A slightly rounded pale button. To the right, a wide film of a glass laboratory with robot arms."
- "Below, a white page. A 44px ink headline on the left, a muted paragraph on the right, separated by a pale hairline."

### Incremental Iteration

Keep the 3D or film exhibit as one object beside the title, not a background. Do not add a second accent beside Lab Blue. Button radius stays near 4px until a real control is remeasured. Interactive camera behavior is still unknown.

### Delivery note

Values come from a locally rendered homepage and its screenshot. The 3D set the project wants to borrow was not in this viewport, so no 3D tokens are claimed.
