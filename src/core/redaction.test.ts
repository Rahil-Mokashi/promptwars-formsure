import { describe, expect, it } from 'vitest';
import {
  MIN_SIDE,
  SummedArea,
  boxBetween,
  clampBox,
  moveBox,
  pixelRect,
  resizeBox,
  suggestQrRegion,
  toGrey,
  type GreyImage,
} from './redaction';

const W = 300;
const H = 200;
/** A white page; `ink` says which pixels are black. */
const page = (ink: (x: number, y: number) => boolean): GreyImage => ({
  width: W,
  height: H,
  data: Uint8Array.from({ length: W * H }, (_, i) => (ink(i % W, Math.floor(i / W)) ? 0 : 255)),
});
/** Pseudo-random modules of 2 × 2 pixels in a square, like a QR code. */
const qr = (left: number, top: number, side: number) => (x: number, y: number) => {
  if (x < left || y < top || x >= left + side || y >= top + side) return false;
  const [mx, my] = [Math.floor((x - left) / 2), Math.floor((y - top) / 2)];
  return Math.abs(Math.sin(mx * 12.9898 + my * 78.233) * 43758.5453) % 1 < 0.5;
};

describe('SummedArea', () => {
  it('gives the sum of any rectangle, including edges and an empty one', () => {
    const table = new SummedArea(4, 3, (x, y) => y * 4 + x); // 0 … 11
    expect(table.sum(0, 0, 4, 3)).toBe(66);
    expect(table.sum(1, 1, 2, 2)).toBe(5 + 6 + 9 + 10);
    expect(table.sum(3, 2, 1, 1)).toBe(11);
    expect(table.sum(2, 2, 0, 0)).toBe(0);
  });
});

describe('suggestQrRegion', () => {
  it('finds the window that holds the code', () => {
    const box = suggestQrRegion(page(qr(200, 60, 66)));
    expect(box).not.toBeNull();
    if (!box) return;
    const centre = [(box.x + box.w / 2) * W, (box.y + box.h / 2) * H];
    expect(Math.abs((centre[0] ?? 0) - 233)).toBeLessThan(15);
    expect(Math.abs((centre[1] ?? 0) - 93)).toBeLessThan(15);
  });
  it('suggests nothing on lines of text-like marks', () => {
    expect(suggestQrRegion(page((x, y) => y % 14 < 7 && x % 6 < 2))).toBeNull();
  });
  it('suggests nothing on a blank page, a plain photo area or ruled lines', () => {
    expect(suggestQrRegion(page(() => false))).toBeNull();
    expect(suggestQrRegion(page((x, y) => x > 50 && x < 120 && y > 50 && y < 120))).toBeNull();
    expect(suggestQrRegion(page((_x, y) => y % 6 === 0))).toBeNull(); // changes down the page only
  });
});

describe('boxes', () => {
  const box = { x: 0.4, y: 0.4, w: 0.2, h: 0.2 };
  it('move and resize stop at the edges', () => {
    expect(moveBox(box, 5, -5)).toEqual({ x: 0.8, y: 0, w: 0.2, h: 0.2 });
    expect(resizeBox(box, 5, 5)).toMatchObject({ x: 0.4, y: 0.4, w: 0.6, h: 0.6 });
    expect(resizeBox(box, -5, -5)).toMatchObject({ w: MIN_SIDE, h: MIN_SIDE });
    expect(clampBox({ x: -1, y: 2, w: 3, h: 0 })).toEqual({ x: 0, y: 1 - MIN_SIDE, w: 1, h: MIN_SIDE });
  });
  it('can be drawn from any corner', () => {
    expect(boxBetween(0.5, 0.5, 0.25, 0.75)).toEqual({ x: 0.25, y: 0.5, w: 0.25, h: 0.25 });
  });
  it('cover whole pixels, rounded outwards', () => {
    expect(pixelRect({ x: 0.105, y: 0.105, w: 0.1, h: 0.1 }, 100, 100)).toEqual({ x: 10, y: 10, w: 11, h: 11 });
  });
});

it('toGrey turns RGBA into one brightness per pixel', () => {
  expect(Array.from(toGrey([0, 0, 0, 255, 255, 255, 255, 255], 2, 1).data)).toEqual([0, 255]);
});
