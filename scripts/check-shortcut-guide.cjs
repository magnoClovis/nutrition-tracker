'use strict';
// Serve the real entry points from disk in a fresh browser context. Never use a Firebase account.
const { chromium, devices, expect } = require('@playwright/test');
const path = require('node:path');
const fs = require('node:fs');
const origin = 'https://shortcut.invalid';

async function check(browser, vite) {
  const root = path.resolve(__dirname, '..', vite ? 'dist' : '.');
  const page = await browser.newPage({...devices['iPhone 13'], reducedMotion:'reduce'});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    const file = path.resolve(root, url.pathname === '/' ?
      (vite ? 'index.html' : 'tests/fixtures/index.legacy.html') : url.pathname.slice(1));
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) return route.fulfill({status:404});
    return route.fulfill({path:file});
  });
  const action = id => page.locator('[data-shortcut-action="' + id + '"]');
  const guide = page.locator('[data-shortcut-guide]');
  const email = page.locator('input[type=email]');
  try {
    await page.goto(origin + '/?mode=verifyEmail&oobCode=fixture');
    await expect(email).toBeVisible();
    await expect(guide).toHaveCount(0);
    await expect(action('open')).toHaveCount(0);
    await page.goto(origin + '/');
    await expect(guide).toBeVisible();
    await expect.poll(() => page.evaluate(() => localStorage.getItem('trofia.shortcutGuide.seen'))).toBe('1');
    await expect(email).toHaveCount(0);
    await action('all').click();
    await action('back').click();
    await action('skip').click();
    await expect(email).toBeVisible();
    await page.reload();
    await expect(email).toBeVisible();
    await email.fill('test@example.invalid');
    for (const id of ['safari','chrome','firefox','edge','opera']) {
      await action('open').click();
      await action('change').click();
      await action(id).click();
      if (id === 'edge' || id === 'opera') await expect(action('copy')).toBeVisible();
      for (let i=1; i < (id === 'safari' ? 5 : 4); i++) await action('next').click();
      await action('done').click();
      await expect(email).toHaveValue('test@example.invalid');
    }
    await expect(errors).toEqual([]);
    await page.evaluate(() => localStorage.removeItem('trofia.shortcutGuide.seen'));
    await page.addInitScript(() => Object.defineProperty(navigator, 'standalone', {value:true}));
    await page.reload();
    await expect(email).toBeVisible();
    await expect(action('open')).toHaveCount(0);
    console.log(vite ? 'Vite' : 'Legacy', 'shortcut: protected link, skip, reload, five paths and preserved form OK');
  } finally { await page.close(); }
}

(async () => {
  const browser = await chromium.launch();
  try {
    await check(browser, false);
    await check(browser, true);
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
