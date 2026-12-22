const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright-core');

const root = path.resolve(__dirname, '../..');
const output = path.join(root, 'docs', 'skillo-ui-and-sparks-reference.pdf');
const chrome = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

async function main() {
  const browser = await chromium.launch({ executablePath: chrome, headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 850 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const response = await page.goto('http://127.0.0.1:5173/design/site-ui-reference/', { waitUntil: 'networkidle' });
    if (!response?.ok()) throw new Error('Start the Vite dev server at http://127.0.0.1:5173 first.');
    await page.waitForFunction(() => document.querySelectorAll('.spark-card svg').length === 201);
    await page.evaluate(() => document.fonts.ready);
    const pages = await page.locator('.pdf-page').count();
    if (pages !== 19 || errors.length) throw new Error(`Expected 19 pages and no browser errors; got ${pages} pages and ${errors.join('; ')}`);
    await page.pdf({ path: output, format: 'A4', landscape: true, printBackground: true, preferCSSPageSize: true });
    console.log(`${output} (${fs.statSync(output).size} bytes, ${pages} pages, 201 Sparks)`);
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
