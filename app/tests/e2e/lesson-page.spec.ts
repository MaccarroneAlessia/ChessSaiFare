import { type Page, expect, test } from '@playwright/test';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const piece = (page: Page, square: string) =>
  page.locator(`.board [data-square="${square}"] [data-piece]`);

test('a lesson opens from the list and shows its introduction', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Partita Italiana' }).click();
  await expect(page).toHaveURL(/\/lezioni\/italiana$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Partita Italiana');
  await expect(page.getByText('Benvenuto. Oggi studiamo la Partita Italiana')).toBeVisible();
  await expect(button(page, 'Indietro')).toBeDisabled();
});

test('next and back move the pieces and change the comment', async ({ page }) => {
  await page.goto('/lezioni/italiana');
  await button(page, 'Avanti').click();
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('1. e4');
  await expect(piece(page, 'e4')).toHaveCount(1);
  await expect(piece(page, 'e2')).toHaveCount(0);
  await expect(page.locator('.board-square.last')).toHaveCount(2);
  await button(page, 'Indietro').click();
  await expect(piece(page, 'e2')).toHaveCount(1);
});

test('a move in the list jumps to its position, and the arrow keys walk', async ({ page }) => {
  await page.goto('/lezioni/italiana');
  await button(page, '2. Cf3').click();
  await expect(piece(page, 'f3')).toHaveCount(1);
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('2… Cc6');
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('2. Cf3');
});

test('end and start reach both ends of the lesson', async ({ page }) => {
  await page.goto('/lezioni/italiana');
  await button(page, 'Fine').click();
  await expect(button(page, 'Avanti')).toBeDisabled();
  await button(page, 'Inizio').click();
  await expect(page.getByRole('heading', { level: 2 })).toHaveCount(0);
});

test('an unknown lesson is not found', async ({ page }) => {
  const response = await page.goto('/lezioni/non-esiste');
  expect(response?.status()).toBeGreaterThanOrEqual(400);
});

test('the english list does not link to the italian lessons', async ({ page }) => {
  await page.goto('/en/');
  await expect(page.locator('.lesson-card a')).toHaveCount(0);
});

test('a lesson fits a 390 px phone without horizontal scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/lezioni/italiana');
  await button(page, 'Fine').click();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});
