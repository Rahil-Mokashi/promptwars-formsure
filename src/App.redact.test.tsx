import { act, configure, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureAxe } from 'vitest-axe';
import { App } from './App';
import type { GenerateRequest } from './services/extraction';
import { MARKSHEET_JSON, pdfFile, pngFile } from './test/files';
import { must } from './test/must';
import { clickRun } from './test/ui';

const axe = configureAxe({ rules: { 'color-contrast': { enabled: false } } });
const hoisted = vi.hoisted(() => ({ generate: vi.fn<(req: GenerateRequest) => Promise<string>>() }));
vi.mock('./services/firebase', () => ({
  createFirebaseGenerate: () => hoisted.generate,
  isLiveReadingAvailable: () => true,
}));

const JPEG = [0xff, 0xd8, 0xff, 0xe0];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const ORIGINAL = 'ORIGINAL PIXELS 1234 5678 9012';
let blackRects: number[][] = [];

/** A stand-in canvas whose output says whether black boxes were painted on it. */
function fakeCanvas() {
  const painted = new WeakSet<HTMLCanvasElement>();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (this: HTMLCanvasElement) {
    const context = {
      fillStyle: '',
      drawImage: () => undefined,
      getImageData: (_x: number, _y: number, w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
      fillRect: (...rect: number[]) => {
        if (context.fillStyle !== '#000') return;
        painted.add(this);
        blackRects.push(rect);
      },
    };
    return context as unknown as null;
  });
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (this: HTMLCanvasElement, done, type) {
    const body = new TextEncoder().encode(painted.has(this) ? 'COVERED PIXELS' : ORIGINAL);
    done(new Blob([new Uint8Array(type === 'image/jpeg' ? JPEG : PNG), body], { type: type ?? 'image/png' }));
  });
}

beforeAll(() => {
  (globalThis as { __REDUCE_MOTION__?: boolean }).__REDUCE_MOTION__ = true;
  configure({ asyncUtilTimeout: 5000 });
});
beforeEach(() => {
  blackRects = [];
  fakeCanvas();
  hoisted.generate.mockReset();
  hoisted.generate.mockResolvedValue(MARKSHEET_JSON);
});
afterEach(() => vi.restoreAllMocks());

/** Goes to the upload screen, fills the form and picks an Aadhaar photo. Returns the editor. */
async function openEditor(user: ReturnType<typeof userEvent.setup>): Promise<HTMLElement> {
  await user.click(screen.getByRole('button', { name: /start my check/i }));
  await user.click(await screen.findByRole('button', { name: /continue to upload/i }));
  await user.type(await screen.findByLabelText('Full name'), 'Aarav Sunil Patil');
  await user.type(screen.getByLabelText('Date of birth'), '2006-03-14');
  await user.upload(screen.getByLabelText(/Aadhaar card/), pngFile('1234 5678 9012.png'));
  const dialog = await screen.findByRole('dialog', { name: 'Cover your Aadhaar number' });
  await within(dialog).findByRole('button', { name: 'Add a cover' });
  return dialog;
}

describe('covering the Aadhaar number', () => {
  it('sends only the covered image to Gemini, never the original', async () => {
    const user = userEvent.setup();
    render(<App />);
    const dialog = await openEditor(user);
    const use = within(dialog).getByRole('button', { name: 'Use the covered image' });
    expect(use).toBeDisabled();
    await user.click(within(dialog).getByRole('button', { name: 'Add a cover' }));
    await user.click(use);
    expect(await screen.findByText('XXXX XXXX 9012-covered.jpg')).toBeInTheDocument();
    expect(blackRects).toEqual([[30, 65, 40, 10]]); // of the 100 × 100 px stand-in image

    await clickRun(user);
    await screen.findByRole('button', { name: /see readiness report/i });
    expect(hoisted.generate).toHaveBeenCalledOnce();
    const request = must(hoisted.generate.mock.calls[0])[0];
    expect(request.mimeType).toBe('image/jpeg');
    expect(atob(request.data)).toContain('COVERED PIXELS');
    expect(atob(request.data)).not.toContain('ORIGINAL');
  });

  it('keeps nothing when the editor is closed, or when the page is left', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openEditor(user);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByText('Uploaded')).toBeNull();
    expect(screen.getByRole('button', { name: /run formsure check/i })).toBeDisabled();

    await user.upload(screen.getByLabelText(/Aadhaar card/), pngFile('b.png'));
    await screen.findByRole('dialog');
    act(() => {
      window.dispatchEvent(new Event('pagehide'));
    });
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });
    expect(screen.queryByText('Uploaded')).toBeNull();
  });

  it('works with the keyboard alone and passes axe', async () => {
    const user = userEvent.setup();
    render(<App />);
    const dialog = await openEditor(user);
    within(dialog).getByRole('button', { name: 'Add a cover' }).focus();
    await user.keyboard('{Enter}');
    const cover = within(dialog).getByRole('button', { name: /^Cover 1: 30% from left, 65% from top/ });
    cover.focus();
    await user.keyboard('{ArrowLeft}{ArrowUp}{Shift>}{ArrowRight}{ArrowDown}{/Shift}');
    expect(cover).toHaveAccessibleName('Cover 1: 29% from left, 64% from top, 41% wide, 11% high');
    expect(cover).toHaveAccessibleDescription(/arrow keys move it/);
    expect(await axe(dialog)).toHaveNoViolations();
    await user.keyboard('{Delete}');
    expect(within(dialog).queryByRole('button', { name: /^Cover 1/ })).toBeNull();
  });

  it('draws, moves and resizes covers with a pointer, and ignores a tap', async () => {
    const user = userEvent.setup();
    render(<App />);
    const dialog = await openEditor(user);
    const stage = within(dialog).getByRole('group', { name: 'Your image with its covers' });
    stage.setPointerCapture = () => undefined;
    stage.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100 }) as DOMRect;
    const drag = (target: Element, from: [number, number], to: [number, number]) => {
      fireEvent.pointerDown(target, { clientX: from[0], clientY: from[1] });
      fireEvent.pointerMove(stage, { clientX: to[0], clientY: to[1] });
      fireEvent.pointerUp(stage);
    };
    drag(stage, [40, 40], [10, 20]);
    const cover = within(dialog).getByRole('button', { name: /^Cover 1/ });
    expect(cover).toHaveAccessibleName('Cover 1: 10% from left, 20% from top, 30% wide, 20% high');
    drag(cover, [15, 25], [25, 25]);
    expect(cover).toHaveAccessibleName('Cover 1: 20% from left, 20% from top, 30% wide, 20% high');
    drag(must(cover.querySelector('.coverhandle')), [50, 40], [60, 60]);
    expect(cover).toHaveAccessibleName('Cover 1: 20% from left, 20% from top, 40% wide, 40% high');
    drag(stage, [80, 80], [80, 80]);
    expect(within(dialog).getAllByRole('button', { name: /^Cover \d/ })).toHaveLength(1);
  });

  it('says plainly that a PDF cannot be covered', async () => {
    const user = userEvent.setup();
    render(<App />);
    await openEditor(user);
    await user.keyboard('{Escape}');
    await user.upload(screen.getByLabelText(/Aadhaar card/), pdfFile('a.pdf'));
    expect(await screen.findByText(/This PDF is sent as it is/)).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
