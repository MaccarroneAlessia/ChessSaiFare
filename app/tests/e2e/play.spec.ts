import { type Page, expect, test } from '@playwright/test';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const square = (page: Page, name: string) => page.locator(`.board [data-square="${name}"]`);
const piece = (page: Page, name: string) => square(page, name).locator('[data-piece]');
const moves = (page: Page) => page.locator('.play-moves li');

async function move(page: Page, from: string, to: string) {
  await square(page, from).click();
  await square(page, to).click();
}

test('a move is answered by the engine and can be taken back', async ({ page }) => {
  await page.goto('/gioca');
  await square(page, 'e2').click();
  await expect(square(page, 'e4')).toHaveClass(/target/);
  await square(page, 'e4').click();
  await expect(piece(page, 'e4')).toHaveCount(1);
  await expect(moves(page)).toHaveCount(2, { timeout: 30_000 });
  await expect(page.getByRole('status')).toHaveText('Tocca a te.');
  await button(page, 'Annulla mossa').click();
  await expect(moves(page)).toHaveCount(0);
  await expect(piece(page, 'e2')).toHaveCount(1);
});

test('playing black, the engine opens', async ({ page }) => {
  await page.goto('/gioca');
  await button(page, 'Col nero').click();
  await expect(moves(page)).toHaveCount(1, { timeout: 30_000 });
});

test('a pawn reaching the last rank asks for the piece', async ({ page }) => {
  await page.goto(`/gioca?fen=${encodeURIComponent('8/P6k/8/8/8/8/7K/8 w - - 0 1')}`);
  await move(page, 'a7', 'a8');
  await button(page, 'cavallo bianco').click();
  await expect(moves(page).first()).toContainText('a8=C');
});

test('the editor position can be played', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('textbox').fill('6k1/5ppp/8/8/8/8/8/R6K w - - 0 1');
  await page.getByRole('link', { name: 'Gioca da qui contro il bot' }).click();
  await move(page, 'a1', 'a8');
  await expect(page.getByRole('status')).toHaveText('Scacco matto: hai vinto!');
});

test('an invalid position in the address starts a normal game', async ({ page }) => {
  await page.goto('/gioca?fen=ciao');
  await expect(page.getByText('La posizione richiesta non è valida')).toBeVisible();
  await expect(piece(page, 'e2')).toHaveCount(1);
});

test('an engine that cannot load shows a message and a retry', async ({ page }) => {
  await page.route('**/engine/*.js', (route) => route.abort());
  await page.goto('/gioca');
  await move(page, 'e2', 'e4');
  await expect(page.getByRole('status')).toHaveText('Il bot non risponde.', { timeout: 40_000 });
  await expect(button(page, 'Riprova')).toBeVisible();
});

test('the english page plays too', async ({ page }) => {
  await page.goto('/en/play');
  await move(page, 'e2', 'e4');
  await expect(moves(page)).toHaveCount(2, { timeout: 30_000 });
});

test('the game fits a 390 px phone without horizontal scroll', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/gioca');
  await expect(square(page, 'e2')).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
});
