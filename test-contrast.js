const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto('https://argon-chat-voz.vercel.app', { waitUntil: 'networkidle', timeout: 30000 });
  
  // Check color contrasts - dark theme first
  const checks = [
    { name: 'texto principal (oscuro)', selector: 'body', prop: 'color' },
    { name: 'fondo (oscuro)', selector: 'body', prop: 'background-color' },
    { name: 'btnEnviar texto', selector: '#btnEnviar', prop: 'color' },
    { name: 'btnEnviar fondo', selector: '#btnEnviar', prop: 'background-color' },
    { name: 'textarea texto', selector: '#texto', prop: 'color' },
    { name: 'textarea fondo', selector: '#texto', prop: 'background-color' },
    { name: 'transcripcion texto', selector: '.transcripcion', prop: 'color' },
    { name: 'transcripcion fondo', selector: '.transcripcion', prop: 'background-color' },
    { name: 'estado inactivo texto', selector: '#estado', prop: 'color' },
    { name: 'estado inactivo fondo', selector: '#estado', prop: 'background-color' },
    { name: 'hora usuario', selector: '.msg.usuario .hora', prop: 'color' },
    { name: 'hora robot', selector: '.msg.robot .hora', prop: 'color' },
    { name: 'pista transcripcion', selector: '.transcripcion .pista', prop: 'color' },
  ];
  
  for (const c of checks) {
    const val = await page.evaluate(({selector, prop}) => {
      const el = document.querySelector(selector);
      return el ? window.getComputedStyle(el)[prop] : 'none';
    }, { selector: c.selector, prop: c.prop });
    console.log(c.name + ':', val);
  }
  
  // Switch to light theme and check
  await page.click('#btnTema');
  await page.waitForTimeout(300);
  
  console.log('\n--- LIGHT THEME ---');
  for (const c of checks) {
    const val = await page.evaluate(({selector, prop}) => {
      const el = document.querySelector(selector);
      return el ? window.getComputedStyle(el)[prop] : 'none';
    }, { selector: c.selector, prop: c.prop });
    console.log(c.name + ':', val);
  }
  
  await browser.close();
})();