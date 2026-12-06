// =============================================================
// data/tiles.js — floor types. Each lists sprite variants (picked
// at random per cell) and whether you can walk on it.
// To add a floor: draw tile sprites (src/art/tiles.js or a PNG)
// and add an entry here.
// =============================================================

export const TILES = {
  grass:    { sprites: ['tile_grass_a', 'tile_grass_b', 'tile_grass_c'], walk: true, outdoor: true },
  dirt:     { sprites: ['tile_dirt_a', 'tile_dirt_b'], walk: true, outdoor: true },
  brick:    { sprites: ['tile_brick_a', 'tile_brick_b'], walk: true, outdoor: true },
  sand:     { sprites: ['tile_sand'], walk: true, outdoor: true },
  ghat:     { sprites: ['tile_ghat'], walk: true, outdoor: true },
  water:    { sprites: ['tile_water_a', 'tile_water_b'], walk: false, outdoor: true },
  redfloor: { sprites: ['tile_redfloor_a', 'tile_redfloor_b'], walk: true },
  wood:     { sprites: ['tile_wood_a', 'tile_wood_b'], walk: true },
  tiled:    { sprites: ['tile_tile_a'], walk: true },
  // Walls are drawn automatically: a "face" if open floor is below, else a "top".
  wall:     { sprites: ['wall_face', 'wall_face_b'], top: 'wall_top', walk: false, wall: true },
  void:     { sprites: [], walk: false },
};

/** Pick a stable sprite variant for a cell. */
export function tileSprite(tileId, x, y, variant) {
  const t = TILES[tileId];
  if (!t || !t.sprites.length) return null;
  if (variant) {
    const v = t.sprites.find((s) => s.endsWith('_' + variant));
    if (v) return v;
  }
  const h = ((x * 73856093) ^ (y * 19349663)) >>> 0;
  // favour the first variant so floors don't look noisy
  const i = h % 10 < 6 ? 0 : 1 + (h % (t.sprites.length - 1 || 1));
  return t.sprites[Math.min(i, t.sprites.length - 1)];
}
