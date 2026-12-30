import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';

const FIXTURES = 'fixtures/documents';

test.use({ reducedMotion: 'reduce' });

async function toUpload(page: Page): Promise<void> {
  await page.goto('/');
  await page.getByRole('button', { name: /start my check/i }).click();
  await page.getByRole('button', { name: /continue to upload/i }).click();
  await expect(page.getByLabel('Full name')).toBeVisible();
}

test('merges an image and a PDF on the device, without a network request, and downloads the result', async ({
  page,
}) => {
  await toUpload(page);
  await page.getByRole('button', { name: 'Merge two files here' }).click();
  const dialog = page.getByRole('dialog', { name: 'Merge into one PDF' });
  await dialog
    .getByLabel(/Add files/)
    .setInputFiles([
      `${FIXTURES}/with-3-errors/03_income_certificate_OLD_no_NCL.png`,
      `${FIXTURES}/fixed/03_income_certificate_NEW_with_NCL.pdf`,
    ]);
  await page.waitForLoadState('networkidle'); // the PDF library is fetched when the dialog opens

  const requests: string[] = [];
  page.on('request', (r) => {
    if (!r.url().startsWith('blob:')) requests.push(r.url());
  });
  await dialog.getByRole('button', { name: 'Merge', exact: true }).click();
  await expect(dialog.getByText(/^Merged: \d+ pages\.$/)).toBeVisible();
  const download = page.waitForEvent('download');
  await dialog.getByRole('button', { name: 'Download' }).click();
  const merged = await PDFDocument.load(readFileSync(await (await download).path()));
  const source = await PDFDocument.load(readFileSync(`${FIXTURES}/fixed/03_income_certificate_NEW_with_NCL.pdf`));
  expect(merged.getPageCount()).toBe(source.getPageCount() + 1);
  expect(requests).toEqual([]);
});

test('makes a large scan fit the chosen size and keeps it readable in size', async ({ page }) => {
  await toUpload(page);
  await page.getByLabel(/OBC caste certificate/).setInputFiles(`${FIXTURES}/with-3-errors/01_aadhaar.png`); // the largest fictional scan
  await page.getByRole('button', { name: 'Fit to size' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Largest size allowed').selectOption('100');
  await dialog.getByRole('button', { name: 'Fit to size' }).click();
  const download = page.waitForEvent('download');
  await dialog.getByRole('button', { name: 'Download' }).click();
  const bytes = readFileSync(await (await download).path());
  expect(bytes.length).toBeLessThanOrEqual(100 * 1024);
  expect([bytes[0], bytes[1]]).toEqual([0xff, 0xd8]); // a JPEG
});
