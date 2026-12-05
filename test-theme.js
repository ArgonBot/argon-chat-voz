const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto('https://argon-chat-voz.vercel.app', { waitUntil: 'networkidle', timeout: 30000 });
  
  // Check initial theme
  const temaInicial = await page.evaluate(() => document.documentElement.getAttribute('data-tema'));
  console.log('Tema inicial:', temaInicial);
  
  // Check btnEnviar styles
  const btnStyles = await page.evaluate(() => {
    const btn = document.querySelector('#btnEnviar');
    const style = window.getComputedStyle(btn);
    return {
      background: style.background,
      backgroundColor: style.backgroundColor,
      color: style.color,
      borderColor: style.borderColor,
    };
  });
  console.log('btnEnviar initial:', btnStyles);
  
  // Toggle theme
  await page.click('#btnTema');
  await page.waitForTimeout(300);
  
  const temaDespues = await page.evaluate(() => document.documentElement.getAttribute('data-tema'));
  console.log('Tema después de toggle:', temaDespues);
  
  const btnStyles2 = await page.evaluate(() => {
    const btn = document.querySelector('#btnEnviar');
    const style = window.getComputedStyle(btn);
    return {
      background: style.background,
      backgroundColor: style.backgroundColor,
      color: style.color,
      borderColor: style.borderColor,
    };
  });
  console.log('btnEnviar after toggle:', btnStyles2);
  
  // Check CSS variables
  const vars = await page.evaluate(() => {
    const style = getComputedStyle(document.documentElement);
    return {
      '--surface-2': style.getPropertyValue('--surface-2').trim(),
      '--text': style.getPropertyValue('--text').trim(),
      '--border': style.getPropertyValue('--border').trim(),
      '--bg': style.getPropertyValue('--bg').trim(),
    };
  });
  console.log('CSS vars:', vars);
  
  await browser.close();
})();