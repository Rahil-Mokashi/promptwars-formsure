import type { DecodedImage } from './uploadPipeline';

/** Extra drawing on top of the image, in canvas pixels, before it is encoded. */
export type Paint = (context: CanvasRenderingContext2D, width: number, height: number) => void;

/** Draws an image on a white page at `scale`. White, because JPEG has no transparency and would turn it black. */
export function drawImage(image: DecodedImage, scale: number, paint?: Paint): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('canvas is not available');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image.source as CanvasImageSource, 0, 0, canvas.width, canvas.height);
  paint?.(context, canvas.width, canvas.height);
  return canvas;
}

/** Encodes a canvas as JPEG. The result carries no metadata from the original file. */
export const toJpeg = (canvas: HTMLCanvasElement, quality: number): Promise<Blob> =>
  new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('encoding failed'));
      },
      'image/jpeg',
      quality,
    );
  });
