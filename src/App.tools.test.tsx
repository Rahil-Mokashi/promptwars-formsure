import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PDFDocument } from 'pdf-lib';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { configureAxe } from 'vitest-axe';
import { App } from './App';
import { encryptedPdf } from './test/files';

const axe = configureAxe({ rules: { 'color-contrast': { enabled: false } } });
const saved: { name: string; blob: Blob }[] = [];
vi.mock('./services/download', () => ({
  downloadBlob: (blob: Blob, name: string) => {
    saved.push({ name, blob });
  },
}));

beforeAll(() => {
  (globalThis as { __REDUCE_MOTION__?: boolean }).__REDUCE_MOTION__ = true;
});
beforeEach(() => {
  saved.length = 0;
});

async function realPdf(name: string): Promise<File> {
  const doc = await PDFDocument.create();
  doc.addPage();
  return new File([new Uint8Array(await doc.save())], name, { type: 'application/pdf' });
}

async function toUpload(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: /start my check/i }));
  await user.click(await screen.findByRole('button', { name: /continue to upload/i }));
  await screen.findByLabelText('Full name');
}

describe('merge tool', () => {
  it('merges two files from the income slot, reorders them, downloads the PDF and puts it in the slot', async () => {
    const user = userEvent.setup();
    render(<App />);
    await toUpload(user);
    await user.click(screen.getByRole('button', { name: 'Merge two files here' }));
    const dialog = await screen.findByRole('dialog', { name: 'Merge into one PDF' });
    const merge = within(dialog).getByRole('button', { name: 'Merge' });
    expect(merge).toBeDisabled();
    await user.upload(within(dialog).getByLabelText(/Add files/), [
      await realPdf('ncl.pdf'),
      await realPdf('income.pdf'),
    ]);
    await user.click(within(dialog).getByRole('button', { name: 'Move income.pdf up' }));
    expect(within(dialog).getAllByRole('listitem')[0]).toHaveTextContent('income.pdf');
    expect(await axe(dialog)).toHaveNoViolations();
    await user.click(merge);
    expect(await within(dialog).findByText('Merged: 2 pages.')).toBeInTheDocument();
    expect(within(dialog).getByText(/Merging can break a certificate’s digital signature/)).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Download' }));
    expect(saved.map((s) => s.name)).toEqual(['income-and-non-creamy-layer.pdf']);
    await user.click(within(dialog).getByRole('button', { name: 'Use in this slot' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(await screen.findByText('income-and-non-creamy-layer.pdf')).toBeInTheDocument();
  });

  it('says which file cannot be merged, and removing it clears the message', async () => {
    const user = userEvent.setup();
    render(<App />);
    await toUpload(user);
    await user.click(screen.getByRole('button', { name: 'Merge two files here' }));
    const dialog = await screen.findByRole('dialog');
    await user.upload(within(dialog).getByLabelText(/Add files/), [await realPdf('a.pdf'), encryptedPdf('locked.pdf')]);
    await user.click(within(dialog).getByRole('button', { name: 'Merge' }));
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('locked.pdf: the PDF is password-protected');
    await user.click(within(dialog).getByRole('button', { name: 'Remove locked.pdf' }));
    expect(within(dialog).queryByRole('alert')).toBeNull();
  });

  it('opens from the "one PDF" issue; the sample applicant can only download the result', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('button', { name: /try sample applicant/i }));
    await user.click(await screen.findByRole('button', { name: /continue to upload/i }));
    await user.click(await screen.findByRole('button', { name: /run formsure check/i }));
    await user.click(await screen.findByRole('button', { name: /see readiness report/i }));
    await user.click(await screen.findByRole('button', { name: 'Merge two files here' }));
    const dialog = await screen.findByRole('dialog');
    await user.upload(within(dialog).getByLabelText(/Add files/), [await realPdf('a.pdf'), await realPdf('b.pdf')]);
    await user.click(within(dialog).getByRole('button', { name: 'Merge' }));
    await within(dialog).findByText('Merged: 2 pages.');
    expect(within(dialog).queryByRole('button', { name: 'Use in this slot' })).toBeNull();
  });
});

describe('fit-to-size tool', () => {
  const sizes = (bytes: number) =>
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (callback, type, quality) {
      const header = type === 'image/jpeg' ? [0xff, 0xd8, 0xff, 0xe0] : [0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10];
      const body = new Uint8Array(Math.round(bytes * (quality ?? 1)));
      callback(new Blob([new Uint8Array(header), body], { type: type ?? 'image/png' }));
    });
  const bigPng = () =>
    new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0, 0, 0, 0])], 'mark.png', {
      type: 'image/png',
    });

  it('is offered for a large image, makes it fit and replaces the slot’s file without encoding it again', async () => {
    const spy = sizes(400 * 1024);
    const user = userEvent.setup();
    render(<App />);
    await toUpload(user);
    await user.upload(screen.getByLabelText(/Previous year marksheet/), bigPng());
    await user.click(await screen.findByRole('button', { name: 'Fit to size' }));
    const dialog = await screen.findByRole('dialog');
    expect(await axe(dialog)).toHaveNoViolations();
    await user.click(within(dialog).getByRole('button', { name: 'Fit to size' }));
    expect(await within(dialog).findByText(/^From \d+ KB to 2\d\d KB\.$/)).toBeInTheDocument();
    const calls = spy.mock.calls.length;
    await user.click(within(dialog).getByRole('button', { name: 'Download' }));
    await user.click(within(dialog).getByRole('button', { name: 'Use in this slot' }));
    expect(await screen.findByText('mark-small.jpg')).toBeInTheDocument();
    expect(spy.mock.calls.length).toBe(calls);
    expect(saved.map((s) => s.name)).toEqual(['mark-small.jpg']);
    spy.mockRestore();
  });

  it('says so when the image cannot be made that small', async () => {
    const spy = sizes(900 * 1024);
    const user = userEvent.setup();
    render(<App />);
    await toUpload(user);
    await user.upload(screen.getByLabelText(/Previous year marksheet/), bigPng());
    await user.click(await screen.findByRole('button', { name: 'Fit to size' }));
    const dialog = await screen.findByRole('dialog');
    await user.selectOptions(within(dialog).getByLabelText('Largest size allowed'), '100');
    await user.click(within(dialog).getByRole('button', { name: 'Fit to size' }));
    await waitFor(() => {
      expect(within(dialog).getByRole('alert')).toHaveTextContent(/cannot be made that small and stay readable/);
    });
    spy.mockRestore();
  });
});
