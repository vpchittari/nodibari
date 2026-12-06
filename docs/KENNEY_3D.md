# Using Kenney (or any) 3D models

The Nabanna festival uses free [Kenney](https://kenney.nl) 3D packs (CC0, free for
any use). The game is 2D, so each 3D model is **rendered once into a PNG** from the
game's camera angle. Those PNGs are what the game shows.

```
tools/models/<pack>/*.glb       the 3D models used (copied from the Kenney zips)
tools/kenney-sprites.js         which model(s) make which sprite, and how big
tools/render3d.js               the renderer (three.js, open source)
tools/render-3d.html            the tool page
assets/kenney/*.png             the rendered sprites
src/assets/manifest-kenney.js   list of those sprites (loaded by the game)
```

## Make one sprite from a model (no coding)

1. Start the game server (see README), open `http://localhost:8123/tools/render-3d.html`.
2. Under **Your own model**, choose a `.glb` file (Kenney zips: `Models/GLB format`;
   Nature Kit: `Models/GLTF format`).
3. Pick the size: *width* or *height* in pixels (one map cell is 64), or
   *inventory icon*. Use **Turn** if it faces the wrong way.
4. **Render**, then **Download PNG**. Put the file in `assets/kenney/`.
5. Copy the line shown under the picture into `src/assets/manifest-kenney.js`.
6. Use the key (e.g. `kn_my_object`) as an object's `sprite` in a chapter's
   `content.js` (or `src/data/objects.js`).

## Combine several models into one sprite

Edit `tools/kenney-sprites.js`. Each sprite is a list of parts:

```js
kn_veg_crate: { width: 52, parts: [
  part('survival', 'box-open'),
  part('food', 'pumpkin-basic', { pos: [0, 0.42, 0], scale: 2 }),
] },
```

- `pos: [x, y, z]` in map cells (x right, y up, z towards the camera)
- `rot` (degrees, turn around), `rotX`/`rotZ` (tip over), `scale`
- `tint: '#ffd9a8'` multiplies the colour; `color: '#e9c46a'` replaces it
- `anim: 'idle'` poses Kenney characters
- whole-sprite options: `width` / `height` / `icon: true`, `turn`, `shadow: false`

Different Kenney packs use different sizes. `PACK_SCALE` in `tools/render3d.js`
evens them out so 1 unit ≈ 1 map cell. For a new pack, add its folder name there.

To check how specs look, open the tool page and press **Render previews**.
To write the PNGs for all of them at once, run (needs Node.js; one-time setup
`npm i -D playwright` then `npx playwright install chromium`):

```bash
node tools/render-all.cjs
```

Or just ask me to re-render — send me the changed `tools/kenney-sprites.js`.

## Adding another Kenney pack

1. Unzip it; copy the `.glb` files you need (and the `Textures` folder next to
   them, if there is one) to `tools/models/<short-name>/`.
2. Add `<short-name>: <scale>` to `PACK_SCALE` (try a model, compare with a
   nature-kit tree or box, and adjust).
3. Add specs to `tools/kenney-sprites.js` and render.
