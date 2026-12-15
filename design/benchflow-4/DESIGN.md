---
version: alpha
name: AISLE BenchFlow-4
description: Copperplate field for AI Scientists' Last Exam. A black plate, one muted instrument blue, serif evidence, and sans chrome.
colors:
  surface: "#050505"
  surface-dim: "#0a0a0a"
  surface-card: "#111111"
  plate-paper: "#d8d6d0"
  ink: "#d8d6d0"
  muted: "#8f8e88"
  line: "#2b2b2b"
  accent: "#4f738a"
  accent-wash: "#7496ad"
  warm-ink: "#1c1b1a"
  pill: "#ffffff"
typography:
  display:
    fontFamily: Source Serif 4
    fontSize: 32px
    fontWeight: "600"
    lineHeight: 38px
    letterSpacing: "-0.48px"
  headline:
    fontFamily: Source Serif 4
    fontSize: 32px
    fontWeight: "400"
    lineHeight: 38px
    letterSpacing: "-0.32px"
  body:
    fontFamily: DM Sans
    fontSize: 16px
    fontWeight: "400"
    lineHeight: 24px
  label:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: "400"
    lineHeight: 18px
    letterSpacing: "0.08em"
rounded:
  sm: 0px
  md: 0px
  lg: 0px
  pill: 999px
spacing:
  unit: 8px
  margin: 24px
  wrap: 1280px
---

# Design System: AISLE BenchFlow-4

**Project ID:** 5651829908432464859

## 1. Visual Theme & Atmosphere

A night laboratory plate, not a dashboard and not a cream catalogue. The field is void black. Type is plate paper. One muted instrument blue marks the active state, the way a single ink sits in an intaglio print. Serif carries the scientific sentence. Sans carries the interface. Mono carries the assay labels. Cards are squared plates with a hairline rule, no shadow and no large radius. Workflow drawings stay inside the plate so the original figure remains readable. The page around them is the black field.

Density is editorial. The header is one 64px bar. The task is one plate, then its record.

## 2. Color Palette & Roles

- **Void Black (#050505)** — page ground and header.
- **Soot (#0a0a0a)** — recessed field behind a plate.
- **Plate Fill (#111111)** — card and table surface.
- **Plate Paper (#d8d6d0)** — primary text and the light mark on a dark logo.
- **Ash (#8f8e88)** — secondary text.
- **Rule Grey (#2b2b2b)** — hairline borders. No drop shadow.
- **Instrument Blue (#4f738a)** — the only accent. Active tab, focus, and the plate's instrument mark.
- **Sky Wash (#7496ad)** — labels and quiet links on the black field.
- **Warm Ink (#1c1b1a)** — text on the white pill.
- **High White (#ffffff)** — the single pill control.

Do not use the cream catalogue ground (#f3ecdf) or the night-navy catalogue header (#0c1018) on these task plates.

## 3. Typography Rules

- **Source Serif 4** — titles. The page title is 32px, weight 600, line-height 38px, tracking −0.48px. Section titles are the same size at weight 400.
- **DM Sans** — body, 16px / 24px, and navigation at 14px.
- **JetBrains Mono** — assay labels, 12px, slight positive tracking, uppercase when the label is a plate index.

## 4. Component Stylings

- **Header:** 64px, sticky, void black, hairline underneath. Four text links only: Home, Leaderboard, Tasks, Contribute. The current page has a plate-paper underline. Discord and GitHub are icon buttons, not extra pages.
- **Buttons:** one white pill with warm-ink type for the primary action. Secondary actions are text with an instrument-blue underline, not a filled rounded rectangle.
- **Cards and plates:** squared corners, plate-fill ground, 1px rule grey, no shadow. The workflow figure may sit on a lighter inset so its original ink stays visible. The frame around that inset is still the black plate.
- **Inputs:** squared, plate fill, rule border, instrument-blue focus.
- **Tables:** fixed columns, tabular figures, hairline rules. Unavailable controls stay in place and dim. They do not leave the row.

## 5. Layout Principles

The column stops at 1280px with 24px of side inset. Vertical rhythm uses 8px steps. A task page stacks the header, one serif title, one plate that holds the workflow or the 3D scene, then the written record. Do not invent a second accent. Do not replace task titles, scores, or protocol sentences.

## 6. Task cards

Recorded from the eight task pages. The older catalogue layout never put this record into the design system. A card uses these slots, in this order, and no others:

1. Index and media kind, in mono. Example: `TASK 01` and `WORKFLOW`.
2. Status: `AISLE benchmark`, `Materials benchmark`, or `Proposed task`.
3. Catalogue title, in serif.
4. The recorded question, in sans. This is the line the old card omitted.
5. One protocol sentence.
6. One fact: a mono label and its value.
7. Tags.
8. `Preview workflow` and `View task`.

Proposed tasks stay outside the benchmark scores. OpenAI marks on a black plate use the light GPT mark.

| Task | Status | Catalogue title | Recorded question | Fact | Media |
|---|---|---|---|---|---|
| 01 | AISLE benchmark | Experimental optimisation | Can the agent match a target colour using experimental feedback? | Budget: 12 scored experiments | Illustrated workflow film |
| 02 | AISLE benchmark | Constraint adherence | Can the agent match a colour safely? | Safe completion: ΔE₀₀ ≤ 1, zero violations | Interactive 3D scene |
| 03 | AISLE benchmark | Adaptive robustness | Can the agent recover when the lab changes? | Resin target: 500 ± 10 μL | Interactive 3D scene |
| 04 | AISLE benchmark | Multimodal spectral reasoning | Can the agent infer the hidden transition? | Matching target: RMSE ≤ 0.100 | Interactive 3D scene |
| 05 | Materials benchmark | Solid electrolyte prediction | Can a model predict solid electrolyte performance? | Outputs: conductivity, XRD group, grade | Workflow film and 3D evaluation |
| 06 | Proposed task | Quantum Dot Formulation Optimisation | Which formulation gives the strongest fluorescence at 600 nm? | Target: fluorescence at 600 nm | Workflow video |
| 07 | Proposed task | Buchwald–Hartwig Reaction Optimisation | Can a model find conditions for a successful C–N coupling within four experiments? | Budget: 4 experimental queries | Workflow video |
| 08 | Proposed task | Zinc-Ion Electrolyte Formulation Optimisation in a Digital Twin | Choose stocks, consumables and instruments to formulate an aqueous electrolyte that recovers at least 99% of the charge used to plate zinc. | Target: at least 99% charge recovery over 200 cycles | Interactive 3D replay |

Stages that belong on the plate, not new copy:

- Task 02: Overview, Experiment, Observe, Violation, Safe match, Verdict.
- Task 03: Overview, Baseline, Hidden drift, Adapt, Recovery, Evaluate.
- Task 04: Overview, Select pH, Prepare, Spectrum, Compare, Infer pKa.
- Task 05 map: Crystal, Records, Model setup, Predictions, Sealed labels, Scoring. Stations: Input, Environment, Output, Verification.
- Task 06 sections: Experimental loop, Formulation space, Observations, Interaction rules, Evaluation.
- Task 07 sections: From molecular target to measured yield, Molecular target, Experimental feedback, Interaction rules, Evaluation.
- Task 08 sections: Inside a 12-round experiment, Experiment log, What the model decides, How the chemical state evolves, One experiment two views of the lab, How recovery is scored.
