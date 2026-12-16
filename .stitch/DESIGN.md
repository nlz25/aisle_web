---
version: alpha
name: AISLE
description: Graphite observatory for AI Scientists' Last Exam. Dark night-sea surfaces, a single serif, and a restrained champagne accent.
colors:
  primary: "#9ec2ff"
  paper: "#0a0f14"
  surface: "#11181e"
  card: "#10181f"
  ink: "#ecefef"
  muted: "#9aa9b7"
  nav: "#a7b0b9"
  gold: "#d2b58b"
  quote: "#f3e5ce"
  steel: "#b7cbdc"
  mist: "#92adcc"
  line: "#c9d6e51a"
  accent: "#9ec2ff"
  focus: "#a0b9ff"
typography:
  display:
    fontFamily: Source Serif 4
    fontSize: 4.5rem
    fontWeight: "600"
    lineHeight: "1.05"
  h1:
    fontFamily: Source Serif 4
    fontSize: 32px
    fontWeight: "600"
    lineHeight: "1.2"
  body:
    fontFamily: Source Serif 4
    fontSize: 16px
    fontWeight: "400"
    lineHeight: "1.65"
  label:
    fontFamily: Source Serif 4
    fontSize: 14px
    fontWeight: "400"
    lineHeight: "1.6"
  script:
    fontFamily: Dancing Script
    fontSize: 32px
    fontWeight: "400"
    lineHeight: "1.35"
rounded:
  sm: 4px
  md: 8px
  lg: 16px
spacing:
  xs: 8px
  sm: 16px
  md: 24px
  lg: 48px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.paper}"
    rounded: "{rounded.md}"
    padding: 12px
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
---

## Overview

AISLE is a night observatory for a scientific exam, not a product dashboard. The field is graphite and near-black, `#0a0f14`, with the Earth and a robot hand as the only spectacle. Type does the hierarchy. One serif, Source Serif 4, carries titles, body, tables, and labels. Champagne gold is rare and structural. Interface chrome stays quiet so scores, tasks, and protocols read as evidence.

## Colors

The live theme in `src/styles/theme.css` replaces the light tokens in `base.css`. Use the dark set.

- **Paper (#0a0f14):** Page floor and header glass.
- **Surface (#11181e):** Raised panels and the header's solid fallback.
- **Card (#10181f):** Leaderboard and data boards.
- **Ink (#ecefef):** Headlines and current navigation.
- **Muted (#9aa9b7):** Secondary copy and notes.
- **Nav (#a7b0b9):** Resting navigation links.
- **Gold (#d2b58b):** Champagne hairlines, including team dividers.
- **Quote (#f3e5ce):** Emphasized quotation and lead names.
- **Steel (#b7cbdc):** Cool grey used for quiet figures.
- **Mist (#92adcc):** Secondary cool accent.
- **Line (#c9d6e51a):** Hairline borders at low opacity.
- **Accent (#9ec2ff):** Contribute actions and pressed chart controls.
- **Focus (#a0b9ff):** Keyboard focus ring.

Selection is `#86a5ff` at about 27% opacity. Do not introduce a second brand hue.

## Typography

Source Serif 4 is the only UI face. Fallbacks are Georgia, Songti SC, then serif. Numbers use lining, tabular figures.

- **Display:** Hero title, large serif, tight leading, weight 600.
- **Heading:** Section titles at `clamp(28px, 3vw, 32px)`, weight 600.
- **Body:** 16px, line-height 1.65, color ink on paper.
- **Label:** 14px muted text under tables and notes.
- **Script:** Dancing Script only for the Lavoisier attribution, 24–32px, color `#a4afc0`.

## Layout

Desktop captures are a 1280px viewport. Header is 78px, with horizontal padding from 20px to 60px. Research sections use a 48px gutter and a 48px gap between blocks, tightening to 32px, then 20px, then 16px on narrower screens. A 4px base grid covers the in-between steps: 8, 12, 16, 24, 48. Page content is a single column. The leaderboard is a full-width table. Tasks split into a narrow map and a wide case panel.

## Elevation & Depth

Depth comes from surface steps, not drop shadows. Paper `#0a0f14`, surface `#11181e`, card `#10181f`. The header is paper at about 92% opacity with a 16px backdrop blur. Cards use a 1px line at low opacity (`#b9c9d524`) and no shadow. Model logos are the exception: a white tile, 7px radius, and a 2px by 10px shadow at 13% black.

## Shapes

Corners stay small. Score bars are 3px, logo tiles 7px, buttons and inputs 6–8px, data boards 16px. Do not use full pills except where a control is already a small segmented button, such as the Overall score filter.

## Components

- **Header:** 78px graphite bar, orbital mark, serif wordmark, text links. The current page is ink with a `#c4cdd3` underline.
- **Buttons:** Contribute primary is accent `#9ec2ff` with dark text, about 8px radius. Secondary actions are quiet text links.
- **Leaderboard:** Card surface, tabular serif scores, segmented bars in teal and violet sitting on a dark track. Row hover is `#a6c7ff` at 8% opacity.
- **Task case:** Featured-case label in small caps, a large serif question, then the interactive map. Keep the map as the exhibit, not a generic card grid.
- **Quotation:** Serif quote, gold emphasis on the reasoning clause, Dancing Script signature aligned right.

## Do's and Don'ts

Do keep the page dark, editorial, and sparse. Do let the globe and the hand be the only large images on Home. Do set scores in tabular serif figures.

Do not switch this system to the light paper tokens in `base.css`. Do not add a mint-and-peach playground palette. Do not use 1px solid bright borders to separate sections. Shipped interface text stays in Source Serif 4. A later screen pass may use a type pairing — serif for the sentence, sans for the chrome — without adding a second brand hue.

## References

Borrowed on 12 Dec 2026 from one local desktop render each (1920×1080). These notes say what to take. They do not replace the palette or the type above. Full extractions:

- `design/references/scientific-gallery/DESIGN.md` — primary visual and product reference
- `design/references/self-building-labs/DESIGN.md` — laboratory exhibit
- `design/references/sciences-last-exam/DESIGN.md` — sibling benchmark, night editorial
- `design/references/gdpx/DESIGN.md` — leaderboard instrument

`elvarofficial/teardown` has no design document here. The GitHub page is a repository index, not a designed site, and the README publishes no demo URL. What it describes is still the 3D capability we want later: one machine in the center, panels of real numbers around it, a control that opens the part doing the work, and an idle tour when nobody is touching it. Integration waits. Do not treat GitHub's own chrome as a visual source.

### Scientific gallery — primary

A black gallery. One scientific plate, one deep-sky mark, then a short serif sentence. Chrome is a thin header and a white pill. This is the reference to borrow first.

Measured tokens to keep in reach:

- Ground `#000000`. Text and plate paper `#ededed`. Warm ink `#231f20`. Raised fill `#141414`. Next step `#1e1e1e`.
- The only accent is Deep Sky `#00bfff`. Paler sky `#6aceff`. Deeper instrument blue `#017aa5`.
- The primary control is white `#ffffff` with black ink. Radius of that pill was seen and not measured.
- Faces: BF Serif Display and BF Serif Head for the sentence, BF Serif Text for reading, BF Sans for chrome, BF Mono for code. Measured display heading is 32px, weight 600, line-height 38px, tracking −0.48px. Body sans is 16px / 24px.
- Layout: wrap `min(100% - 32px, 1280px)`, reading column max 600px, 16px page inset, 8px space unit. Cards on the hero are square-cornered and flat.
- Motion and 3D were not on the page. Status red, amber, and green were not distinct: ok and info reuse Deep Sky, error and warning reuse the text color.

Borrow the restraint: one plate, one accent, serif voice, sans chrome, empty margin. Do not import the custom font files; map the roles onto faces AISLE already has until a type pass says otherwise.

### Self-Building Labs — interactive exhibit

The first viewport is a navy stage (`#101722`) over a white paper (`#ffffff`). Manrope display at 78px, weight 800, tracking −3.12px. DM Sans body at 18px / 30.6px. Lab Blue `#235bd5` is a single word in the title. The measured button is `#e4ecfd` on `#10234b`, radius 4px. Hairline `#dce3eb`. Mute `#536175`. Ink `#172335`.

The exhibit is a film of a glass laboratory with robot arms, set beside the title, with a playback caption. A live orbit camera was not in this viewport, so no 3D material or lighting token is claimed. What to borrow is the placement: one laboratory set, sharing the first screen with the title, not a background texture. The interactive 3D set itself is still the desired behavior when that view is captured.

### Science's Last Exam — sibling patterns

Closest to the shipped AISLE night page. Night paper `#0a0a0b`, ivory `#f0eee8`, Newsreader at poster size (measured h1 137.6px, tracking −4.816px), Inter for chrome, periwinkle `#9ba7ff` on one italic word, gold thread `#d29c52`. Header is a floating pill, 88px token height. The measured button is a dark pill, `#0d0e14`, white type, 50px radius. A sampled light plate is white at 22px radius; the hero card over the dome is dark glass (`--glass` is sheet `#151518` at 66%). Shadow token is none.

Borrow the pill header, the single italic accent word, and the one domain card over a pictorial field. Do not replace AISLE's globe and hand with the particle infinity or the cell dome.

### GDPx — leaderboard patterns

Use this on the score surface only. Ink `#06060c`, card `#0d0d13`, ivory `#e8e4dd`, metal labels `#969696`. Outfit throughout. Amber `#f7b041` is the only brand action; its ink color was not measured. Score bars use teal `#2ead8e`, coral `#e06347`, and cobalt `#0b86d1` as data hues, not status. Spacing unit is 4px. The probed control radius is 4px. Containers run out to 80rem. The table is the product: rank, model, bar, percent, cost, tokens.

Borrow the table's information order and the habit of one warm action. Do not restyle the entrance with this terminal, and do not bring the four bar hues onto editorial pages.

### Teardown — 3D capability, not a captured site

No DESIGN.md was written for teardown. There is no public page to render, and GitHub's own chrome is not the design. `design/references/teardown/RESEARCH.md` is the separate setup note. The simulators it describes (a V8, a Cessna landing gear, a Strandbeest) are offline HTML: a machine in the center of a fixed stage, numeric panels around it, a cutaway control, and an idle tour after a pause. That is the 3D behavior to borrow later. Until that view is designed into AISLE, the entrance stays the two-dimensional hand rig. Type and color from those simulators are not part of this design system yet.
