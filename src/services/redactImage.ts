import { REENCODE_QUALITY } from '../core/constants';
import { downscaleFactor } from '../core/fileValidation';
import { maskAadhaar } from '../core/mask';
import { pixelRect, suggestQrRegion, toGrey, type Box } from '../core/redaction';
import { drawImage, toJpeg } from './imageCanvas';
import { browserImageTools, type DecodedImage } from './uploadPipeline';

/** Long side of the picture shown in the editor, and of the copy searched for a QR code. */
const EDITOR_SIDE_PX = 1200;
const SEARCH_SIDE_PX = 700;

const scaleTo = (image: DecodedImage, side: number): number => Math.min(1, side / Math.max(image.width, image.height));

/** The picture to draw covers on, and a region that may be the QR code. */
export interface EditorImage {
  canvas: HTMLCanvasElement;
  suggestion: Box | null;
}

/** Prepares an image for the editor. Everything stays in memory on the device. */
export async function openForRedaction(file: File): Promise<EditorImage> {
  const image = await browserImageTools.decode(file);
  try {
    const small = drawImage(image, scaleTo(image, SEARCH_SIDE_PX));
    const pixels = small.getContext('2d')?.getImageData(0, 0, small.width, small.height);
    return {
      canvas: drawImage(image, scaleTo(image, EDITOR_SIDE_PX)),
      suggestion: pixels ? suggestQrRegion(toGrey(pixels.data, small.width, small.height)) : null,
    };
  } finally {
    image.close();
  }
}

/**
 * Paints solid black over every box and encodes the picture again as a new JPEG. The covered pixels do not exist in
 * the new file, so they cannot be recovered from it, and neither can the original's metadata.
 */
export async function burnBoxes(file: File, boxes: readonly Box[]): Promise<File> {
  const image = await browserImageTools.decode(file);
  try {
    const canvas = drawImage(image, downscaleFactor(image.width, image.height), (context, width, height) => {
      context.fillStyle = '#000';
      for (const box of boxes) {
        const { x, y, w, h } = pixelRect(box, width, height);
        context.fillRect(x, y, w, h);
      }
    });
    const name = `${maskAadhaar(file.name).replace(/\.[^.]+$/, '')}-covered.jpg`;
    return new File([await toJpeg(canvas, REENCODE_QUALITY)], name, { type: 'image/jpeg' });
  } finally {
    image.close();
  }
}
