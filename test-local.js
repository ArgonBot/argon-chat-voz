const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push({ text: msg.text(), type: 'console' });
  });
  page.on('pageerror', err => errors.push({ text: err.message, type: 'pageerror' }));
  await page.goto('http://localhost:8080', { waitUntil: 'networkidle', timeout: 30000 });
  console.log('Errors:', JSON.stringify(errors, null, 2));
  await browser.close();
})();