import { expect, test } from '@playwright/test';

test.describe('Crown & Citadel — Thin Browser Smoke Suite (Phase 8.7)', () => {
  test('boots Title Screen with zero uncaught page errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Crown & Citadel/i })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('opens Campaign Realm Map, War Room, and War Academy cleanly', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');

    // 1. Open War Room modal & verify Quick Playlists + Citadel Defense render
    await page.getByRole('button', { name: /War Room/i }).click();
    await expect(page.getByText(/Siege Night/i)).toBeVisible();
    await expect(page.getByText(/Citadel Defense/i)).toBeVisible();
    await page.getByRole('button', { name: /Close/i }).click();

    // 2. Open War Academy modal & verify Trial I renders
    await page.getByRole('button', { name: /War Academy/i }).click();
    await expect(page.getByText(/Trial I/i)).toBeVisible();
    await page.getByRole('button', { name: /Close/i }).click();

    // 3. Enter Campaign Realm Map
    await page.getByRole('button', { name: /Campaign/i }).click();
    await expect(page.locator('.realm-shell')).toBeVisible();

    expect(errors).toEqual([]);
  });
});
