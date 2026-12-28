import { test, expect } from '@playwright/test';

const BASE = process.env.GARIMA_BASE_URL || 'http://127.0.0.1:3001';
const TINY_PNG_BUFFER = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=',
  'base64',
);

test.describe('Project GARIMA E2E Verification', () => {
  test('all consolidated pages load cleanly with zero console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    const routes = [
      ['/', 'Project GARIMA'],
      ['/timeline', 'Events & Planned Activities'],
      ['/team', 'Investigators & Research Team'],
      ['/architecture', 'Technology & Research'],
      ['/resources', 'Gallery & Research Resources'],
      ['/contact', 'Contact Project GARIMA'],
      ['/platform', 'How the GARIMA Platform Works'],
    ];

    for (const [route, heading] of routes) {
      await page.goto(`${BASE}${route}`);
      await expect(page.locator('h1')).toContainText(heading);
    }

    expect(errors).toEqual([]);
  });

  test('Technology hub covers Research, Modules, Methodology, Institutions, and Ethics via instant tabs', async ({ page }) => {
    await page.goto(`${BASE}/architecture`);
    await page.getByRole('tab', { name: 'Research' }).click();
    await expect(page.getByText('Prior Published Pilot Study')).toBeVisible();
    await page.getByRole('tab', { name: 'Modules' }).click();
    await expect(page.getByRole('heading', { name: 'The Label Game' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'The Helping Hand' })).toBeVisible();
    await page.getByRole('tab', { name: 'Methodology' }).click();
    await expect(page.getByText('Sample Size Estimation')).toBeVisible();
    await page.getByRole('tab', { name: 'Institutions' }).click();
    await expect(page.getByRole('heading', { name: 'SMVMCH' })).toBeVisible();
    await page.getByRole('tab', { name: 'Ethics & Safety' }).click();
    await expect(page.getByText('Informed Consent & Student Safeguards')).toBeVisible();
  });

  test('platform workflow explains sign-in and roles without sandbox login or demo passwords', async ({ page }) => {
    await page.goto(`${BASE}/platform`);
    await expect(page.getByText('How Sign-In Works')).toBeVisible();
    await expect(page.getByText('Sandbox Demo Accounts')).toHaveCount(0);
    await page.getByRole('button', { name: 'Teacher / Facilitator' }).click();
    await expect(page.getByText('Never sees PHQ-9 / GAD-7 / Y-PSC numerical scores')).toBeVisible();
  });

  test('gallery has no flow diagrams and supports real photo upload, description, lightbox, and removal', async ({ page }) => {
    await page.goto(`${BASE}/resources`);
    await expect(page.getByText('Human-Centred Journey')).toHaveCount(0);
    await page.getByRole('button', { name: 'Add Photo' }).click();
    await page.locator('input[type="file"]').setInputFiles({
      name: 'school-visit.png',
      mimeType: 'image/png',
      buffer: TINY_PNG_BUFFER,
    });
    await page.getByLabel('Photo Title *').fill('E2E School Inquiry Visit');
    await page.getByLabel('School / Location (optional)').fill('Villupuram Block');
    await page.getByLabel(/Description \*/).fill('Initial meeting with school leadership regarding Project GARIMA.');
    await page.getByRole('button', { name: 'Save to Gallery' }).click();

    await expect(page.getByRole('heading', { name: 'E2E School Inquiry Visit' })).toBeVisible();
    await page.getByRole('button', { name: 'View' }).first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('button', { name: 'Close lightbox' }).click();

    page.once('dialog', (d) => d.accept());
    await page.getByRole('button', { name: 'Delete E2E School Inquiry Visit' }).click();
    await expect(page.getByRole('heading', { name: 'E2E School Inquiry Visit' })).toHaveCount(0);
  });

  test('responsive mobile viewport renders simplified mobile menu', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE}/`);
    await expect(page.getByRole('button', { name: 'Toggle navigation menu' })).toBeVisible();
    await page.getByRole('button', { name: 'Toggle navigation menu' }).click();
    await expect(page.getByRole('link', { name: 'Technology & Research Hub' }).first()).toBeVisible();
  });
});
