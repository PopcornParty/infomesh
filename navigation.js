export const LAYER_DEPTH = Object.freeze({
  SUBCATEGORY: 5.2,
  WEBSITE: 4.4,
  PAGE: 3.5,
  SECTION: 2.7,
  PARAGRAPH: 2.0
});

export const ENTER_DISTANCE = Object.freeze({
  CATEGORY: 9,
  SUBCATEGORY: 2.4,
  WEBSITE: 2.5,
  PAGE: 2.1,
  SECTION: 1.7,
  PARAGRAPH: 1.25
});

export function galaxyPosition(index) {
  const lane = Math.floor(index / 5);
  const arm = index % 5;
  const angle = arm * Math.PI * 2 / 5 + lane * 0.78 + (index % 2) * 0.12;
  const radius = 180 + lane * 190 + arm * 12;
  return [
    Math.cos(angle) * radius,
    (lane % 3 - 1) * 18,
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
