# Wireframe pass: method and references

This pass records the current AISLE interface in grayscale wireframes. It does not pick a new visual design.

## Style reference

The wireframes follow the role of the **Balsamiq** UI library in its **Presentation** look: straight boxes, almost no texture, structure instead of brand.

- Product: [Balsamiq](https://balsamiq.com/)
- Presentation look, versus Draft and Sketch: [project properties](https://balsamiq.com/support/creating-and-editing/editor-overview/project-properties/)
- Why a clean wireframe stays white, black, and gray: [Polished wireframes](https://balsamiq.com/blog/polished-wireframes/)
- Basic controls the frames echo (bar, button, table, image placeholder): [drawing basic UI elements](https://balsamiq.com/support/creating-and-editing/ui-elements/drawing-basic-ui-elements/)

The frames do not include Balsamiq Sans, Balsamiq icons, or Balsamiq artwork. Type is a system sans. Boxes are original.

Two other widely used kits, not used as the style:

- Figma plugin “Wireframe”, the largest Figma wireframing plugin by install count: [community listing](https://www.figma.com/community/plugin/742764242781786818/wireframe). Its set mixes grayscale and colorful blocks, so it is only a checklist of common controls.
- Method’s Paper Wireframe Kit, used by more than 20,000 designers according to Figma’s low-fidelity article: [kit](https://www.figma.com/community/file/1075811850250564922/paper-wireframe-kit), [article](https://www.figma.com/resource-library/low-fidelity-prototyping/). Paper texture would add the kind of noise this pass is removing.

Working palette for these frames: paper `#FFFFFF`, band `#F4F4F4`, placeholder `#E8E8E8`, stroke `#BDBDBD`, ink `#222222`, secondary `#6B6B6B`. One accent, `#9A3412`, is reserved for notes outside the page column. Radius is 2px. Strokes are 1px. No shadow, gradient, or brand color.

## Method

Google’s Design Sprint is the later method for choosing and testing a new interface, not for tracing the one that exists.

- Five-day sprint (Jake Knapp and John Zeratsky, GV): [gv.com/sprint](https://www.gv.com/sprint/). Monday maps the problem. Tuesday sketches. Wednesday decides. Thursday builds a façade. Friday tests it.
- Six-phase kit: [Understand, Define, Sketch, Decide, Prototype, Validate](https://designsprintkit.withgoogle.com/methodology).

Only a thin Monday / Understand belongs in this pass: a shared picture of the current site. Sketch, Decide, Prototype, and Validate wait until the redesign brief exists. These wireframes are not the Thursday prototype.

The step that matches “capture, then strip” is an interface inventory (Brad Frost):

- [Interface inventory](https://bradfrost.com/blog/post/interface-inventory/)
- [How to conduct one](https://bradfrost.com/blog/post/conducting-an-interface-inventory/)

Screenshot the live UI, group repeated treatments, and redraw each group once. That is what the four wireframe screens do.

## Where the frames live

Stitch project `5651829908432464859`, canvas id `wireframes`. The `default` canvas keeps the desktop capture of the current site.
