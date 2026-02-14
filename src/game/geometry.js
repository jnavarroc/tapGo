/**
 * TapGo — Geometry module
 *
 * Helper functions for generating 3D-style polygon shapes.
 * Used as reference for the WebView canvas rendering.
 */

/**
 * Generate vertices for a 3D-looking prism (isometric view).
 * Returns array of {x, y} points for the front face, top face, right side.
 */
export function prism3D(x, y, w, h, depth = 8) {
  return {
    front: [
      {x, y},
      {x: x + w, y},
      {x: x + w, y: y + h},
      {x, y: y + h},
    ],
    top: [
      {x, y},
      {x: x + depth, y: y - depth},
      {x: x + w + depth, y: y - depth},
      {x: x + w, y},
    ],
    side: [
      {x: x + w, y},
      {x: x + w + depth, y: y - depth},
      {x: x + w + depth, y: y + h - depth},
      {x: x + w, y: y + h},
    ],
  };
}

/**
 * Generate vertices for a pyramid shape.
 */
export function pyramid3D(x, y, baseW, h) {
  return {
    front: [
      {x: x + baseW / 2, y},
      {x: x + baseW, y: y + h},
      {x, y: y + h},
    ],
    side: [
      {x: x + baseW / 2, y},
      {x: x + baseW, y: y + h},
      {x: x + baseW / 2, y: y + h * 0.6},
    ],
  };
}

/**
 * Generate points for a low-poly sphere (octagon approximation).
 */
export function lowPolySphere(cx, cy, r, sides = 8) {
  const points = [];
  for (let i = 0; i < sides; i++) {
    const angle = (i / sides) * Math.PI * 2;
    points.push({
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
    });
  }
  return points;
}
