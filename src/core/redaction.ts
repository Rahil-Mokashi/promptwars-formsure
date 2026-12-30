/** A rectangle as fractions (0 to 1) of an image's width and height, so it fits any size the image is drawn at. */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Smallest side of a cover, as a fraction of the image. */
export const MIN_SIDE = 0.02;

const between = (value: number, low: number, high: number): number => Math.min(high, Math.max(low, value));

/** Keeps a box inside the image and at least {@link MIN_SIDE} wide and tall. */
export function clampBox({ x, y, w, h }: Box): Box {
  const width = between(w, MIN_SIDE, 1);
  const height = between(h, MIN_SIDE, 1);
  return { x: between(x, 0, 1 - width), y: between(y, 0, 1 - height), w: width, h: height };
}

/** The box moved by a distance; it stops at the edges and keeps its size. */
export const moveBox = (box: Box, dx: number, dy: number): Box => clampBox({ ...box, x: box.x + dx, y: box.y + dy });

/** The box with its bottom-right corner moved; it stops at the edges. */
export const resizeBox = (box: Box, dx: number, dy: number): Box =>
  clampBox({ ...box, w: Math.min(box.w + dx, 1 - box.x), h: Math.min(box.h + dy, 1 - box.y) });

/** The box between two corners, dragged in any direction. */
export const boxBetween = (ax: number, ay: number, bx: number, by: number): Box => ({
  x: Math.min(ax, bx),
  y: Math.min(ay, by),
  w: Math.abs(ax - bx),
  h: Math.abs(ay - by),
});

/** The whole pixels a box covers, rounded outwards so no edge pixel shows. */
export function pixelRect(box: Box, width: number, height: number): { x: number; y: number; w: number; h: number } {
  const x = Math.floor(box.x * width);
  const y = Math.floor(box.y * height);
  return { x, y, w: Math.ceil((box.x + box.w) * width) - x, h: Math.ceil((box.y + box.h) * height) - y };
}

/** A grey image: one brightness (0 to 255) per pixel, row by row. */
export interface GreyImage {
  data: ArrayLike<number>;
  width: number;
  height: number;
}

/** Brightness of each pixel of RGBA data. */
export function toGrey(rgba: ArrayLike<number>, width: number, height: number): GreyImage {
  const data = new Uint8Array(width * height);
  for (let i = 0; i < data.length; i++)
    data[i] = 0.299 * (rgba[i * 4] ?? 0) + 0.587 * (rgba[i * 4 + 1] ?? 0) + 0.114 * (rgba[i * 4 + 2] ?? 0);
  return { data, width, height };
}

/**
 * Summed-area table: entry (x, y) holds the sum of every value above and to the left of it. The sum of any rectangle
 * is then four look-ups, however large the rectangle is.
 */
export class SummedArea {
  private readonly table: Float64Array;
  private readonly stride: number;

  constructor(width: number, height: number, valueAt: (x: number, y: number) => number) {
    this.stride = width + 1;
    this.table = new Float64Array(this.stride * (height + 1));
    for (let y = 0; y < height; y++) {
      let row = 0;
      for (let x = 0; x < width; x++) {
        row += valueAt(x, y);
        this.table[(y + 1) * this.stride + x + 1] = this.at(x + 1, y) + row;
      }
    }
  }

  private at(x: number, y: number): number {
    return this.table[y * this.stride + x] ?? 0;
  }

  /** Sum of the values in the rectangle. */
  sum(x: number, y: number, w: number, h: number): number {
    return this.at(x + w, y + h) - this.at(x, y + h) - this.at(x + w, y) + this.at(x, y);
  }
}

/** Sides of the square windows tried, as fractions of the image's shorter side. */
const WINDOW_SIDES = [0.15, 0.2, 0.26, 0.33, 0.42, 0.52] as const;
/** The window moves by this fraction of its own side. */
const WINDOW_STEP = 0.125;
/** A brightness jump of at least this much between neighbours counts as an edge. */
const EDGE_JUMP = 40;
/**
 * A QR-like window has at least this share of edge pixels in both directions. Text on the repository's fictional scans
 * stays below 0.21; simulated dense codes pasted on one of them were above 0.24. A sparse code can be missed.
 */
const MIN_DENSITY = 0.23;
/** Larger windows win a near tie, so the whole code is covered rather than its densest part. */
const SIZE_WEIGHT = 0.35;
/** The suggestion is widened by this share of its side on every side. */
const MARGIN = 0.06;

/**
 * Suggests the square region that looks most like a QR code: many black-white changes both across and down.
 * This is only a hint for a person to confirm. It can miss a code and it can point at something else.
 * @returns null when nothing is dense enough, for example on a blank or text-only page
 */
export function suggestQrRegion({ data, width, height }: GreyImage): Box | null {
  const at = (x: number, y: number): number => data[y * width + x] ?? 0;
  const edge = (a: number, b: number): number => (Math.abs(a - b) >= EDGE_JUMP ? 1 : 0);
  const across = new SummedArea(width, height, (x, y) => (x + 1 < width ? edge(at(x, y), at(x + 1, y)) : 0));
  const down = new SummedArea(width, height, (x, y) => (y + 1 < height ? edge(at(x, y), at(x, y + 1)) : 0));

  let best: { x: number; y: number; side: number; score: number } | null = null;
  for (const share of WINDOW_SIDES) {
    const side = Math.round(Math.min(width, height) * share);
    const step = Math.max(1, Math.round(side * WINDOW_STEP));
    for (let y = 0; y + side <= height; y += step)
      for (let x = 0; x + side <= width; x += step) {
        const density = Math.min(across.sum(x, y, side, side), down.sum(x, y, side, side)) / (side * side);
        const score = density * share ** SIZE_WEIGHT;
        if (density >= MIN_DENSITY && score > (best?.score ?? 0)) best = { x, y, side, score };
      }
  }
  if (!best) return null;
  const pad = best.side * MARGIN;
  const size = best.side + 2 * pad;
  return clampBox({ x: (best.x - pad) / width, y: (best.y - pad) / height, w: size / width, h: size / height });
}
