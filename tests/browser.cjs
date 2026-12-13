const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const base = process.env.TEST_ORIGIN || 'http://127.0.0.1:3000';

async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 850 } });
    const errors = [];
    page.setDefaultTimeout(10_000);
    page.on('pageerror', e => errors.push(e.message));
    // Keep CI independent of image hosts, fonts and external integrations.
    await page.route('**/*', route => {
      const origin = new URL(route.request().url()).origin;
      return origin === base ? route.continue() : route.abort();
    });
    const health = await page.request.get(base + '/api/health');
    assert.equal(health.status(), 200);
    assert.equal((await health.json()).status, 'ok');
    await page.goto(base);
    const pause = page.getByRole('button', { name: 'PAUSE SIM', exact: true });
    await pause.click();
    const resume = page.getByRole('button', { name: 'RUN SIM', exact: true });
    await resume.waitFor();
    const speed = page.locator('select').filter({ has: page.locator('option[value="0.4"]') }).first();
    await speed.selectOption('0.4');
    assert.equal(await speed.inputValue(), '0.4');
    await resume.click();
    await pause.waitFor();
    assert.deepEqual(errors, []);
    console.log('Browser check passed');
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
