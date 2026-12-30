import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

test.use({ reducedMotion: 'reduce' });

/** A made-up card, 1200 × 750 px: a random QR-like square at (840, 300, 280, 280) and a made-up number. */
const fictionalCard = (page: Page): Promise<number[]> =>
  page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 750;
    const c = canvas.getContext('2d')!;
    c.fillStyle = '#fff';
    c.fillRect(0, 0, 1200, 750);
    c.fillStyle = '#111';
    c.font = '40px sans-serif';
    c.fillText('SAMPLE. Fictional card, not an Aadhaar', 60, 90);
    c.fillText('Aarav Sunil Patil', 60, 260);
    c.fillText('0000 0000 0000', 420, 660);
    let seed = 7;
    for (let y = 0; y < 70; y++)
      for (let x = 0; x < 70; x++) {
        seed = (seed * 1103515245 + 12345) % 2147483648;
        if (seed > 1073741824) c.fillRect(840 + x * 4, 300 + y * 4, 4, 4);
      }
    const blob = await new Promise<Blob>((done) => canvas.toBlob((b) => done(b!), 'image/png'));
    return Array.from(new Uint8Array(await blob.arrayBuffer()));
  });

test('covers are burned into the pixels on the device, by keyboard and by accepting the suggested region', async ({
  page,
}) => {
  // Keep the last picture the page encodes, so its pixels can be read back.
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (done, ...rest) {
      original.call(
        this,
        (blob) => {
          (window as unknown as { lastBlob: Blob | null }).lastBlob = blob;
          done(blob);
        },
        ...rest,
      );
    };
  });
  await page.goto('/');
  await page.getByRole('button', { name: /start my check/i }).click();
  await page.getByRole('button', { name: /continue to upload/i }).click();
  const card = Buffer.from(await fictionalCard(page));
  const sent: string[] = [];
  page.on('request', (r) => {
    if (r.method() !== 'GET') sent.push(r.url());
  });
  await page.getByLabel(/Aadhaar card/).setInputFiles({ name: 'card.png', mimeType: 'image/png', buffer: card });

  const dialog = page.getByRole('dialog', { name: 'Cover your Aadhaar number' });
  await expect(dialog.getByText(/This may be the QR code/)).toBeVisible();
  await dialog.getByRole('button', { name: 'Cover this area' }).click();
  await dialog.getByRole('button', { name: 'Add a cover' }).focus();
  await page.keyboard.press('Enter');
  const cover = dialog.getByRole('button', { name: /^Cover 2/ });
  await cover.focus();
  for (let i = 0; i < 15; i++) await page.keyboard.press('ArrowDown'); // 65 % down to 80 %
  await expect(cover).toHaveAccessibleName(/30% from left, 80% from top, 40% wide, 10% high/);
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
  await dialog.getByRole('button', { name: 'Use the covered image' }).click();
  await expect(page.getByText('card-covered.jpg')).toBeVisible();

  const brightest = await page.evaluate(async () => {
    const bitmap = await createImageBitmap((window as unknown as { lastBlob: Blob }).lastBlob);
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const c = canvas.getContext('2d')!;
    c.drawImage(bitmap, 0, 0);
    const max = (x: number, y: number, w: number, h: number) =>
      c.getImageData(x, y, w, h).data.reduce((top, value, i) => (i % 4 === 3 ? top : Math.max(top, value)), 0);
    // A few pixels inside each cover: JPEG may blur its very edge. The last value is the uncovered name.
    return { qr: max(850, 310, 260, 260), number: max(368, 608, 464, 60), name: max(60, 220, 300, 50) };
  });
  expect(brightest.qr).toBeLessThan(12);
  expect(brightest.number).toBeLessThan(12);
  expect(brightest.name).toBeGreaterThan(240);
  expect(sent).toEqual([]);
});
