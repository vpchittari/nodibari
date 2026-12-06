// =============================================================
// assets/sprites.js — one place to look up any sprite, whether it
// is built-in SVG art or your own image file.
//
//   spriteInfo('obj_crates') -> { w, h, url, isFile }
//   spriteUrl('item_coin')   -> an <img> src (used by the HTML UI)
//   loadTextures(scene)      -> puts every sprite into Phaser
// =============================================================

import { ART } from '../art/index.js';
import { SPRITE_OVERRIDES } from './manifest.js';
import { SETTINGS } from '../config/settings.js';

const urlCache = new Map();

function override(key) {
  const o = SPRITE_OVERRIDES[key];
  if (!o) return null;
  return typeof o === 'string' ? { path: o } : o;
}

/** Placeholder art for missing sprites so the game never crashes. */
function missingSvg(key) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64"><rect x="4" y="4" width="56" height="56" rx="8" fill="#d0379a" opacity="0.8"/><text x="32" y="40" font-size="26" text-anchor="middle" fill="#fff" font-family="sans-serif">?</text></svg>`;
}

export function hasSprite(key) {
  return !!(ART[key] || SPRITE_OVERRIDES[key]);
}

/** Logical size (1 cell = 64) and anchor of a sprite. */
export function spriteInfo(key) {
  const art = ART[key];
  const o = override(key);
  return {
    w: o?.w ?? art?.w ?? 64,
    h: o?.h ?? art?.h ?? 64,
    ax: art?.ax ?? 0.5,
    ay: art?.ay ?? 1,
    isFile: !!o,
  };
}

/** SVG source for a built-in sprite (or the placeholder). */
export function spriteSvg(key) {
  const art = ART[key];
  if (!art) return missingSvg(key);
  try {
    return art.draw();
  } catch (e) {
    console.error('Art failed for', key, e);
    return missingSvg(key);
  }
}

/** An image URL usable in <img src> — for the HTML UI. */
export function spriteUrl(key) {
  if (urlCache.has(key)) return urlCache.get(key);
  const o = override(key);
  const url = o ? o.path : 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(spriteSvg(key));
  urlCache.set(key, url);
  return url;
}

/** Rasterise an SVG string into an <img> at `scale`. */
function svgToImage(svgText, w, h, scale) {
  // set the pixel size we want the browser to rasterise at
  const sized = svgText.replace(/<svg([^>]*?)\swidth="[^"]*"\s+height="[^"]*"/, `<svg$1 width="${Math.round(w * scale)}" height="${Math.round(h * scale)}"`);
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sized);
  });
}

/**
 * Load every sprite into Phaser's texture manager.
 * File sprites go through Phaser's loader; SVG sprites are rasterised.
 * Textures are stored at `artResolution` x logical size; sprites are
 * then scaled down by the same amount (see world/sprites.js).
 */
export async function loadTextures(scene, onProgress = () => {}) {
  const res = SETTINGS.artResolution;
  const keys = new Set([...Object.keys(ART), ...Object.keys(SPRITE_OVERRIDES)]);
  const fileKeys = [...keys].filter((k) => override(k));
  const svgKeys = [...keys].filter((k) => !override(k));
  let done = 0;
  const total = keys.size;

  // 1. your own image files
  if (fileKeys.length) {
    await new Promise((resolve) => {
      fileKeys.forEach((k) => scene.load.image(k, override(k).path));
      scene.load.once('complete', resolve);
      scene.load.on('loaderror', (f) => console.warn('Could not load sprite file', f.src));
      scene.load.start();
    });
    done += fileKeys.length;
    onProgress(done / total);
  }

  // 2. built-in SVG art (in small batches so the loading bar moves)
  const batch = 12;
  for (let i = 0; i < svgKeys.length; i += batch) {
    await Promise.all(svgKeys.slice(i, i + batch).map(async (k) => {
      const { w, h } = spriteInfo(k);
      const img = await svgToImage(spriteSvg(k), w, h, res);
      if (img && !scene.textures.exists(k)) scene.textures.addImage(k, img);
      done++;
    }));
    onProgress(done / total);
  }

  // placeholder for unknown keys
  if (!scene.textures.exists('__missing')) {
    const img = await svgToImage(missingSvg('?'), 64, 64, res);
    scene.textures.addImage('__missing', img);
  }
}

/** Scale factor to show a texture at its logical size. */
export function textureScale(scene, key) {
  const info = spriteInfo(key);
  const tex = scene.textures.get(scene.textures.exists(key) ? key : '__missing');
  const src = tex.getSourceImage();
  return { sx: info.w / src.width, sy: info.h / src.height };
}
