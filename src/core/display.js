// =============================================================
// core/display.js — sharp rendering on retina screens (Mac, iPad).
// The canvas is drawn at devicePixelRatio and shrunk with CSS;
// cameras zoom by the same ratio so 1 world px = 1 CSS px.
// =============================================================

export function dpr() {
  return Math.min(window.devicePixelRatio || 1, 2);
}

export function viewSize() {
  return { w: window.innerWidth, h: window.innerHeight };
}

/** Phaser scale config for a crisp full-window canvas. */
export function scaleConfig() {
  const { w, h } = viewSize();
  return {
    mode: Phaser.Scale.NONE,
    width: Math.round(w * dpr()),
    height: Math.round(h * dpr()),
    zoom: 1 / dpr(),
  };
}

/** Keep the canvas matching the window. */
export function watchResize(game) {
  const fit = () => {
    const { w, h } = viewSize();
    game.scale.resize(Math.round(w * dpr()), Math.round(h * dpr()));
    game.scale.setZoom(1 / dpr());
  };
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', () => setTimeout(fit, 300));
}
