import { drawImage, toJpeg } from './imageCanvas';
import { browserImageTools, type DecodedImage } from './uploadPipeline';

/** JPEG quality is searched between these. Below the lowest, small print on a certificate starts to smear. */
const MIN_QUALITY = 0.5;
const MAX_QUALITY = 0.92;
/** The search stops when the quality is known this precisely. */
const QUALITY_STEP = 0.03;
/** Sizes tried in turn, as a share of the original, when quality alone is not enough. */
const SCALES = [1, 0.85, 0.7, 0.6, 0.5, 0.4, 0.3] as const;
/** A scan is never shrunk below this long side, so an A4 page keeps roughly 85 dots per inch. */
const MIN_LONG_SIDE_PX = 1000;

/** Encodes the image at a quality and scale. */
export type EncodeAt = (quality: number, scale: number) => Promise<Blob>;

/** The best version that fits, or the smallest one that is still readable when none does. */
export type FitResult = { ok: true; blob: Blob; quality: number; scale: number } | { ok: false; smallest: number };

/** Binary search for the highest quality whose file is at most `target` bytes; `lowest` already fits. */
async function bestQuality(encode: EncodeAt, scale: number, target: number, lowest: Blob): Promise<FitResult> {
  let best = { ok: true as const, blob: lowest, quality: MIN_QUALITY, scale };
  let low = MIN_QUALITY;
  let high = MAX_QUALITY;
  while (high - low > QUALITY_STEP) {
    const quality = (low + high) / 2;
    const blob = await encode(quality, scale);
    if (blob.size <= target) {
      best = { ok: true, blob, quality, scale };
      low = quality;
    } else high = quality;
  }
  return best;
}

/**
 * Finds the largest, sharpest version of an image that fits in `target` bytes: quality first, then size.
 * Gives up instead of returning something too small to read.
 */
export async function searchSize(encode: EncodeAt, longSide: number, target: number): Promise<FitResult> {
  let smallest = Infinity;
  for (const scale of SCALES) {
    if (scale < 1 && longSide * scale < MIN_LONG_SIDE_PX) break;
    const lowest = await encode(MIN_QUALITY, scale);
    if (lowest.size <= target) return bestQuality(encode, scale, target, lowest);
    smallest = Math.min(smallest, lowest.size);
  }
  return { ok: false, smallest };
}

/** Makes an image file fit in `target` bytes, on the device. The file is only read, never changed. */
export async function fitImage(
  file: File,
  target: number,
  decode: (file: File) => Promise<DecodedImage> = browserImageTools.decode,
): Promise<FitResult> {
  const image = await decode(file);
  try {
    const encode: EncodeAt = (quality, scale) => toJpeg(drawImage(image, scale), quality);
    return await searchSize(encode, Math.max(image.width, image.height), target);
  } finally {
    image.close();
  }
}
