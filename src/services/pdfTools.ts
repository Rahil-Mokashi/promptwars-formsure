import type { PDFDocument } from 'pdf-lib';
import { REENCODE_QUALITY } from '../core/constants';
import { downscaleFactor, inspectPdf, validateUpload } from '../core/fileValidation';
import { drawImage, toJpeg } from './imageCanvas';
import { browserImageTools, readAllBytes, type DecodedImage } from './uploadPipeline';

/** An A4 page in PDF points, and the white margin around an image placed on it. */
const A4 = { short: 595.28, long: 841.89 } as const;
const MARGIN = 24;

/** Why a file cannot be merged. The words shown for each are interface text. */
type MergeProblem = 'type' | 'damaged' | 'locked' | 'unreadable';

/** The merged PDF, or the first file that could not be used. */
export type MergeResult = { ok: true; file: File; pages: number } | { ok: false; index: number; problem: MergeProblem };

/** An image as JPEG bytes with its size in pixels. */
interface JpegImage {
  bytes: Uint8Array;
  width: number;
  height: number;
}

/** Loads pdf-lib. It is only downloaded when someone opens the merge tool. */
export const loadPdfLib = (): Promise<typeof import('pdf-lib')> => import('pdf-lib');

/** Decodes any accepted image upright (the browser applies the camera's rotation) and re-encodes it without metadata. */
async function imageToJpeg(
  file: File,
  decode: (file: File) => Promise<DecodedImage> = browserImageTools.decode,
): Promise<JpegImage> {
  const image = await decode(file);
  try {
    const canvas = drawImage(image, downscaleFactor(image.width, image.height));
    const bytes = await readAllBytes(await toJpeg(canvas, REENCODE_QUALITY));
    return { bytes, width: canvas.width, height: canvas.height };
  } finally {
    image.close();
  }
}

/** Puts an image on its own A4 page, turned to suit it, as large as the margins allow. */
async function addImagePage(target: PDFDocument, image: JpegImage): Promise<void> {
  const picture = await target.embedJpg(image.bytes);
  const [width, height] = image.width > image.height ? [A4.long, A4.short] : [A4.short, A4.long];
  const scale = Math.min((width - 2 * MARGIN) / image.width, (height - 2 * MARGIN) / image.height);
  const [w, h] = [image.width * scale, image.height * scale];
  target.addPage([width, height]).drawImage(picture, { x: (width - w) / 2, y: (height - h) / 2, width: w, height: h });
}

/** Copies every page of one file to the end of `target`. Returns the problem when the file cannot be used. */
async function append(
  target: PDFDocument,
  file: File,
  toJpegImage: (file: File) => Promise<JpegImage>,
): Promise<MergeProblem | null> {
  if (await validateUpload(file)) return 'type';
  try {
    if (file.type !== 'application/pdf') {
      await addImagePage(target, await toJpegImage(file));
      return null;
    }
    const bytes = await readAllBytes(file);
    const { truncated, encrypted } = inspectPdf(bytes);
    if (truncated) return 'damaged';
    if (encrypted) return 'locked';
    const { PDFDocument } = await loadPdfLib();
    const source = await PDFDocument.load(bytes);
    for (const page of await target.copyPages(source, source.getPageIndices())) target.addPage(page);
    return null;
  } catch {
    return 'unreadable';
  }
}

/**
 * Merges PDFs and images into one PDF, in the given order, entirely in the browser.
 * PDF pages are copied as they are, not recompressed. A digital signature does not survive, so keep the originals.
 */
export async function mergeToPdf(
  files: readonly File[],
  fileName: string,
  toJpegImage: (file: File) => Promise<JpegImage> = imageToJpeg,
): Promise<MergeResult> {
  const { PDFDocument } = await loadPdfLib();
  const target = await PDFDocument.create();
  for (const [index, file] of files.entries()) {
    const problem = await append(target, file, toJpegImage);
    if (problem) return { ok: false, index, problem };
  }
  const pages = target.getPageCount();
  // Plain objects, so the page count can be read back by the same upload check every file goes through.
  const bytes = await target.save({ useObjectStreams: false });
  return { ok: true, pages, file: new File([new Uint8Array(bytes)], fileName, { type: 'application/pdf' }) };
}
