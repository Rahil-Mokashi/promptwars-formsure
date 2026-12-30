import { PDFDocument } from 'pdf-lib';
import { describe, expect, it, vi } from 'vitest';
import { inspectPdf } from '../core/fileValidation';
import { encryptedPdf, jpegFile, pngFile, truncatedPdf } from '../test/files';
import { must } from '../test/must';
import { mergeToPdf } from './pdfTools';
import { prepareUpload, readAllBytes } from './uploadPipeline';

/** A real one-colour 1 × 1 JPEG, so pdf-lib has something to embed. */
const JPEG_1PX =
  '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';
const jpegBytes = Uint8Array.from(atob(JPEG_1PX), (c) => c.charCodeAt(0));
const fakeJpeg = (width: number, height: number) => () => Promise.resolve({ bytes: jpegBytes, width, height });

/** A PDF whose pages have the given widths, so their order can be read back. */
async function pdfWithWidths(name: string, ...widths: number[]): Promise<File> {
  const doc = await PDFDocument.create();
  for (const w of widths) doc.addPage([w, 400]);
  return new File([new Uint8Array(await doc.save())], name, { type: 'application/pdf' });
}
const widthsOf = async (file: File): Promise<number[]> =>
  (await PDFDocument.load(await readAllBytes(file))).getPages().map((p) => Math.round(p.getWidth()));

describe('mergeToPdf', () => {
  it('keeps every page, in the order the files are given', async () => {
    const [income, ncl] = [await pdfWithWidths('income.pdf', 301, 302), await pdfWithWidths('ncl.pdf', 303)];
    const forward = await mergeToPdf([income, ncl], 'out.pdf');
    expect(forward).toMatchObject({ ok: true, pages: 3 });
    if (forward.ok) expect(await widthsOf(forward.file)).toEqual([301, 302, 303]);
    const reversed = await mergeToPdf([ncl, income], 'out.pdf');
    if (reversed.ok) expect(await widthsOf(reversed.file)).toEqual([303, 301, 302]);
  });

  it('puts an image on an A4 page turned to suit it', async () => {
    const upright = await mergeToPdf([jpegFile()], 'out.pdf', fakeJpeg(1000, 1400));
    const wide = await mergeToPdf([pngFile()], 'out.pdf', fakeJpeg(1400, 1000));
    expect(upright.ok && (await widthsOf(upright.file))).toEqual([595]);
    expect(wide.ok && (await widthsOf(wide.file))).toEqual([842]);
  });

  it('produces a file that passes the normal upload checks, with a page count they can read', async () => {
    const merged = await mergeToPdf([await pdfWithWidths('a.pdf', 300), await pdfWithWidths('b.pdf', 300)], 'out.pdf');
    if (!merged.ok) throw new Error('merge failed');
    expect(inspectPdf(await readAllBytes(merged.file))).toEqual({ truncated: false, encrypted: false, pages: 2 });
    expect((await prepareUpload(merged.file)).file).toBe(merged.file);
  });

  it('names the file that cannot be used and why', async () => {
    const good = await pdfWithWidths('a.pdf', 300);
    const cases = [
      [encryptedPdf(), 'locked'],
      [truncatedPdf(), 'damaged'],
      [new File(['x'], 'a.txt', { type: 'text/plain' }), 'type'],
    ] as const;
    for (const [bad, problem] of cases)
      expect(await mergeToPdf([good, bad], 'out.pdf')).toEqual({ ok: false, index: 1, problem });
    const broken = vi.fn(() => Promise.reject(new Error('no decoder')));
    expect(await mergeToPdf([pngFile()], 'out.pdf', broken)).toEqual({ ok: false, index: 0, problem: 'unreadable' });
  });

  it('merges without any network request', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    await mergeToPdf([must(await pdfWithWidths('a.pdf', 300)), await pdfWithWidths('b.pdf', 300)], 'out.pdf');
    expect(fetchSpy).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});
