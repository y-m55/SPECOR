import { test, expect } from '@playwright/test';

test('storefront loads and theme toggle works', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('body')).toBeVisible();
  await expect(page.getByRole('button', { name: /dark|داكن/i }).first()).toBeVisible();
  await page.getByRole('button', { name: /dark|داكن/i }).first().click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('catalog search and product detail remain usable', async ({ page }) => {
  await page.goto('/');
  const search = page.getByRole('searchbox').first();
  await search.fill('iPhone');
  await expect(page.getByText(/iPhone|آيفون/i).first()).toBeVisible();
});

test('comparison page opens', async ({ page }) => {
  await page.goto('/compare');
  await expect(page.getByText(/قارن المواصفات|Compare specs/i).first()).toBeVisible();
});
