import { type Page, expect, test } from '@playwright/test';

const KINGS_ONLY = '4k3/8/8/8/8/8/8/4K3 w - - 0 1';

const pieces = (page: Page, code: string) => page.locator(`.board [data-piece="${code}"]`);

test('the board shows 64 squares with the starting position', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.board-square')).toHaveCount(64);
  await expect(pieces(page, 'wk')).toHaveCount(1);
  await expect(pieces(page, 'wp')).toHaveCount(8);
});

test('a valid FEN replaces the board with that position', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Posizione (FEN)').fill(KINGS_ONLY);
  await expect(page.getByRole('status')).toHaveText('Posizione valida.');
  await expect(pieces(page, 'wk')).toHaveCount(1);
  await expect(pieces(page, 'bk')).toHaveCount(1);
  await expect(pieces(page, 'wp')).toHaveCount(0);
});

test('an invalid FEN shows the reason and keeps the last valid board', async ({ page }) => {
  await page.goto('/');
  const field = page.getByLabel('Posizione (FEN)');
  await field.fill(KINGS_ONLY);
  await field.fill('not a fen');
  await expect(page.getByRole('status')).toHaveText('Il testo non è una posizione FEN valida.');
  await expect(pieces(page, 'wk')).toHaveCount(1);
  await expect(pieces(page, 'bk')).toHaveCount(1);
  await expect(pieces(page, 'wp')).toHaveCount(0);
});

test('an empty field is invalid and keeps the board', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Posizione (FEN)').fill('');
  await expect(page.getByRole('status')).toHaveText('Il testo non è una posizione FEN valida.');
  await expect(pieces(page, 'wp')).toHaveCount(8);
});

test('spaces around and between the fields are accepted', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Posizione (FEN)').fill('  4k3/8/8/8/8/8/8/4K3  w - - 0 1 ');
  await expect(page.getByRole('status')).toHaveText('Posizione valida.');
  await expect(pieces(page, 'wp')).toHaveCount(0);
});

test('several reasons are shown together', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Posizione (FEN)').fill('8/8/8/8/8/8/8/P7 w - - 0 1');
  await expect(page.getByRole('status')).toHaveText(
    'Ci deve essere esattamente un re per colore. ' +
      'Un pedone non può stare sulla prima o sull’ottava traversa.',
  );
});

test('the side not to move in check is reported', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Posizione (FEN)').fill('4k2R/8/8/8/8/8/8/4K3 w - - 0 1');
  await expect(page.getByRole('status')).toHaveText(
    'Il lato che non muove non può essere sotto scacco.',
  );
});

test('the english page shows the board texts in english', async ({ page }) => {
  await page.goto('/en/');
  const field = page.getByLabel('Position (FEN)');
  await field.fill('not a fen');
  await expect(page.getByRole('status')).toHaveText('The text is not a valid FEN position.');
  await field.fill(KINGS_ONLY);
  await expect(page.getByRole('status')).toHaveText('Valid position.');
});

test('every square keeps the same size, also on empty ranks', async ({ page }) => {
  await page.goto('/');
  const sizes = await page.locator('.board-square').evaluateAll((elements) =>
    elements.map((element) => {
      const { width, height } = element.getBoundingClientRect();
      return { width, height };
    }),
  );
  const first = sizes[0]?.width ?? 0;
  for (const { width, height } of sizes) {
    expect(Math.abs(width - first)).toBeLessThan(1);
    expect(Math.abs(height - first)).toBeLessThan(1);
  }
});

test('the colour of a piece does not depend on the colour of its square', async ({ page }) => {
  await page.goto('/');
  const colorsOf = (color: 'w' | 'b') =>
    page
      .locator(`.board [data-piece^="${color}"]`)
      .evaluateAll((elements) => [
        ...new Set(elements.map((element) => getComputedStyle(element).color)),
      ]);
  const white = await colorsOf('w');
  const black = await colorsOf('b');
  expect(white).toHaveLength(1);
  expect(black).toHaveLength(1);
  expect(white[0]).not.toBe(black[0]);
});

test.describe('on a 390 px phone', () => {
  test.use({ viewport: { width: 390, height: 800 } });

  for (const path of ['/', '/en/']) {
    test(`the board fits without horizontal scroll at ${path}`, async ({ page }) => {
      await page.goto(path);
      const board = page.locator('.board');
      await board.scrollIntoViewIfNeeded();
      const box = await board.boundingBox();
      expect(box).not.toBeNull();
      expect((box?.x ?? -1) >= 0).toBe(true);
      expect((box?.x ?? 0) + (box?.width ?? 0) <= 390).toBe(true);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBe(0);
    });
  }
});
