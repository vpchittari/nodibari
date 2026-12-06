# Art guide

Every sprite is drawn in code as SVG (`src/art/*.js`). You can replace any
sprite with your own PNG later without touching code — see
"Using your own sprites" at the bottom.

## Style

- **Semi-realistic storybook / painterly vector**, like premium casual
  adventure games. Not pixel art, not flat clip-art.
- **View:** 3/4 top-down. The camera looks down at about 45° from the south,
  so objects show their top surface *and* their front face.
- **Light** comes from the top-left. Highlights top-left, shade bottom-right.
- **Shading:** soft linear/radial gradients, 2–3 tones per surface, a few
  highlight and texture strokes (wood grain, plaster cracks, leaf veins).
- **Outlines:** thin (1–1.5 px), a darker shade of the fill or `P.ink`.
  Never pure black.
- **Palette:** warm, humid monsoon Bengal, around 1896 — terracotta, ochre,
  lime-plaster cream, red-oxide floors, green louvred shutters, deep leafy
  greens, river green-brown water, brass and gold accents. Use `P` from
  `lib.js` as a base and `shade()` for variations.
- **Ground shadow:** standing objects get `shadow(cx, cy, rx, ry)` under them.

## Sizes and anchors

- One map cell is **64 × 64** logical px. Art is rasterised at 2× for retina.
- An art entry looks like:

```js
obj_crates: { w: 64, h: 88, draw: () => svg(64, 88, body, defs) },
```

- **Objects** (`obj_*`, `bld_*`, `deco_*`, `chr_*`, `tree_*`, `bound_*`):
  the bottom-centre of the image sits on the bottom-centre of the object's
  footprint on the map (anchor 0.5, 1). So the base of the object should be
  near the bottom of the canvas (leave ~4–10 px for the shadow). Tall things
  extend upward. A 2×1 footprint is ~128 px wide; art may overflow sideways by
  a few px.
- **Flat floor objects** (dust, puddles, rugs) use a 64 × 64 canvas with the
  content inside the cell.
- **Tiles** (`tile_*`, `wall_*`) are exactly 64 × 64, drawn from the top-left,
  and must tile seamlessly (no strong features crossing edges).
- **Icons** (`item_*`) are 64 × 64, centred, with a small soft drop shadow,
  readable at 32 px.
- **Portraits** (`portrait_*`) are 160 × 160 busts.

## Technical rules

- Gradient ids only need to be unique inside one SVG (each sprite is its own
  image).
- Keep each sprite under ~300 SVG elements. Prefer paths, ellipses, rects,
  gradients and opacity. Avoid filters (blur) except where essential.
- Escape `&` in text. No external images or fonts.

## Using your own sprites

1. Save a PNG (transparent background) in `assets/sprites/`, e.g.
   `assets/sprites/obj_crates.png`. Draw it at 2× or 3× the logical size for
   sharpness (a 64 × 88 sprite → 128 × 176 or 192 × 264 PNG).
2. Add one line to `src/assets/manifest.js`:

```js
obj_crates: 'assets/sprites/obj_crates.png',
```

That's it. The game shows your PNG at the same on-screen size as the SVG it
replaces. To show it at a different size use
`obj_crates: { path: 'assets/sprites/obj_crates.png', w: 64, h: 100 }`.

Open `tools/sprites.html` to see every sprite key and preview.

## 3D models (Kenney etc.)

You can also make sprites from free 3D models — see `docs/KENNEY_3D.md` and
`tools/render-3d.html`.
