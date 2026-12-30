import { describe, expect, it, vi } from 'vitest';
import { jpegFile } from '../test/files';
import { fitImage, searchSize, type EncodeAt } from './fitToSize';

/** An encoder whose file size grows with quality and with the area. */
const encoder = (fullSize: number) =>
  vi.fn<EncodeAt>((quality, scale) =>
    Promise.resolve(new Blob([new Uint8Array(Math.round(fullSize * quality * scale * scale))])),
  );

describe('searchSize', () => {
  it('converges on a quality close to the best that fits, without shrinking the image', async () => {
    const result = await searchSize(encoder(1000), 2000, 700);
    expect(result).toMatchObject({ ok: true, scale: 1 });
    if (result.ok) {
      expect(result.blob.size).toBeLessThanOrEqual(700);
      expect(result.quality).toBeGreaterThan(0.66);
    }
  });
  it('shrinks the image only when the lowest quality is still too big', async () => {
    const result = await searchSize(encoder(1000), 2000, 300);
    expect(result).toMatchObject({ ok: true, scale: 0.7 });
  });
  it('gives up instead of going below a readable size, and says how small it could get', async () => {
    const encode = encoder(1000);
    expect(await searchSize(encode, 1200, 100)).toEqual({ ok: false, smallest: 361 }); // 0.5 × 0.85²
    expect(encode).toHaveBeenCalledTimes(2);
  });
  it('tries a small image at full size only', async () => {
    expect(await searchSize(encoder(1000), 600, 100)).toEqual({ ok: false, smallest: 500 });
  });
});

it('fitImage frees the decoded image, also when it fails', async () => {
  const close = vi.fn();
  const image = { width: 10, height: 10, close, source: {} };
  await fitImage(jpegFile(), 1000, () => Promise.resolve(image));
  expect(close).toHaveBeenCalledOnce();
});
