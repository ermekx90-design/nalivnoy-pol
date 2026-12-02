// Рисует PNG-иконки приложения из src/icon.svg (нужен Playwright с Chromium).
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const svg = fs.readFileSync(path.join(__dirname, 'src/icon.svg'), 'utf8');
  const browser = await chromium.launch();
  for (const size of [180, 192, 512]) {
    const page = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
    await page.setContent(`<html><body style="margin:0">${svg.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
    await page.screenshot({ path: path.join(__dirname, 'docs', `icon-${size}.png`), omitBackground: false });
    await page.close();
  }
  await browser.close();
})();
