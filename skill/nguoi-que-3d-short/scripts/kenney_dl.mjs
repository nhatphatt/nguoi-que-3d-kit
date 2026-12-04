// Tải các bộ mô hình CC0 của Kenney: mở trang, bấm Download -> "Continue without donating", bắt file tải về.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
const CHROME = process.env.CHROME || path.join(process.env.LOCALAPPDATA, 'ms-playwright', 'chromium-1248', 'chrome-win64', 'chrome.exe');
const OUT = process.env.KENNEY_OUT || 'assets/kenney';
const browser = await chromium.launch({ executablePath: CHROME });
const ctx = await browser.newContext({ acceptDownloads: true });
for (const slug of process.argv.slice(2)) {
  const page = await ctx.newPage();
  try {
    await page.goto(`https://kenney.nl/assets/${slug}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.click('a[href="#inline-download"]', { timeout: 15000 }).catch(() => {});
    const dl = page.waitForEvent('download', { timeout: 60000 });
    const cont = page.getByText(/without donating/i).first();
    if (await cont.count()) await cont.click(); else await page.click('a[href*=".zip"]');
    const d = await dl; const f = `${OUT}/${slug}.zip`; await d.saveAs(f); console.log('OK', slug, d.url(), fs.statSync(f).size);
  } catch (e) { console.log('FAIL', slug, e.message.split('\n')[0]); }
  await page.close();
}
await browser.close();
