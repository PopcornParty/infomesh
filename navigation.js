export const LAYER_DEPTH = Object.freeze({
  SUBCATEGORY: 7,
  WEBSITE: 5,
  PAGE: 3.4,
  SECTION: 2.3,
  PARAGRAPH: 1.5
});

export const ENTER_DISTANCE = Object.freeze({
  CATEGORY: 13,
  SUBCATEGORY: 8,
  WEBSITE: 6,
  PAGE: 4.2,
  SECTION: 3,
  PARAGRAPH: 2.2
});

export function galaxyPosition(index) {
  // Category regions form a compact navigable ring. Background stars never
  // represent destinations; these positions are occupied by named 3D panels.
  const lane = Math.floor(index / 8);
  const slot = index % 8;
  const angle = slot * Math.PI * 2 / 8 + lane * 0.34;
  const radius = 34 + lane * 13;
  return [
    Math.cos(angle) * radius,
    Math.sin((index + 1) * 0.7) * 5,
    Math.sin(angle) * radius
  ];
}
export function childOffset(kind, index, count) {
  const depth = LAYER_DEPTH[kind] ?? 2.0;
  if (index <= 0 || count <= 1) return { depth, right: 0, up: 0 };
  const angle = (index - 1) * 2.399963229728653;
  const radius = Math.min(5.8, 1.15 + Math.sqrt(index) * 0.62);
  return {
    depth,
    right: Math.cos(angle) * radius,
    up: Math.sin(angle) * radius
  };
}

export function isZoomReady(distance, kind) {
  const threshold = ENTER_DISTANCE[kind] ?? 0;
  return Number.isFinite(distance) && threshold > 0 && distance < threshold;
}

export function navigationDirection(cameraPosition, targetPosition) {
  const dx = targetPosition.x - cameraPosition.x;
  const dy = targetPosition.y - cameraPosition.y;
  const dz = targetPosition.z - cameraPosition.z;
  const length = Math.hypot(dx, dy, dz) || 1;
  return [dx / length, dy / length, dz / length];
}
