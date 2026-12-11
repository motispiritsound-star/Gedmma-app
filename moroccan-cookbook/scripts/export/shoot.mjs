/**
 * Renders one HTML file to PDF and PNG at an exact physical size.
 * Used by covers.py; kept separate because Playwright lives in Node here.
 *   node scripts/export/shoot.mjs <html> <outdir> <name> <width-mm> <height-mm>
 */
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const [, , htmlPath, outDir, name, wmm, hmm] = process.argv;
if (!htmlPath) { console.error('usage: shoot.mjs <html> <outdir> <name> <w-mm> <h-mm>'); process.exit(2); }
await mkdir(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 1800 },
                                     deviceScaleFactor: 2 });
const errs = [];
page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
page.on('pageerror', e => errs.push(String(e)));
await page.goto('file://' + path.resolve(htmlPath), { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);

await page.pdf({ path: path.join(outDir, `${name}.pdf`), width: `${wmm}mm`,
                 height: `${hmm}mm`, printBackground: true,
                 margin: { top: 0, right: 0, bottom: 0, left: 0 } });
const el = page.locator('.cover').first();
await (await el.count() ? el : page.locator('body'))
  .screenshot({ path: path.join(outDir, `${name}.png`) });
await browser.close();
console.log(`  ${name}  ${wmm}x${hmm} mm  consoleErrors=${errs.length}`);
if (errs.length) { for (const e of errs.slice(0, 5)) console.error('    ' + e); process.exit(1); }
