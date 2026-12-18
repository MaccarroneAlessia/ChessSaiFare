import { type Page, expect, test } from '@playwright/test';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const field = (page: Page) => page.getByLabel('Posizione (FEN)');

test('a position can be built from an empty board', async ({ page }) => {
  await page.goto('/');
  await button(page, 'Svuota').click();
  await expect(page.getByRole('status')).toHaveText('Ci deve essere esattamente un re per colore.');
  await button(page, 're bianco').click();
  await button(page, 'e1: vuota').click();
  await button(page, 're nero').click();
  await button(page, 'e8: vuota').click();
  await expect(page.getByRole('status')).toHaveText('Posizione valida.');
  await expect(field(page)).toHaveValue('4k3/8/8/8/8/8/8/4K3 w - - 0 1');
});

test('a tap removes a piece, undo brings it back and redo removes it again', async ({ page }) => {
  await page.goto('/');
  await expect(button(page, 'Annulla')).toBeDisabled();
  await button(page, 'e2: pedone bianco').click();
  await expect(button(page, 'e2: vuota')).toBeVisible();
  await button(page, 'Annulla').click();
  await expect(button(page, 'e2: pedone bianco')).toBeVisible();
  await button(page, 'Ripeti').click();
  await expect(button(page, 'e2: vuota')).toBeVisible();
});

test('a selected piece replaces another one, and removes its own kind', async ({ page }) => {
  await page.goto('/');
  await button(page, 'cavallo nero').click();
  await button(page, 'd1: donna bianca').click();
  await expect(button(page, 'd1: cavallo nero')).toBeVisible();
  await button(page, 'd1: cavallo nero').click();
  await expect(button(page, 'd1: vuota')).toBeVisible();
});

test('the side to move goes into the FEN', async ({ page }) => {
  await page.goto('/');
  await button(page, 'Muove il nero').click();
  await expect(button(page, 'Muove il nero')).toHaveAttribute('aria-pressed', 'true');
  await expect(field(page)).toHaveValue(/ b KQkq - 0 1$/);
});

test('the board works with the keyboard and has one tab stop', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.board-square[tabindex="0"]')).toHaveCount(1);
  await expect(button(page, 'a8: torre nera')).toBeEnabled();
  await button(page, 'a8: torre nera').focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowRight');
  await expect(button(page, 'b7: pedone nero')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(button(page, 'b7: vuota')).toBeFocused();
});

test('the FEN can be copied', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  await button(page, 'Copia FEN').click();
  await expect(page.getByText('FEN copiata.')).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toBe(await field(page).inputValue());
});

test('the english editor works on a 390 px phone without horizontal scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/en/');
  await button(page, 'Clear board').click();
  await button(page, 'white knight').click();
  await button(page, 'c3: empty').click();
  await expect(button(page, 'c3: white knight')).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});
