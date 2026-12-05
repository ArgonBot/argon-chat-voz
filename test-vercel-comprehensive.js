const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push({ text: msg.text(), type: 'console' });
  });
  page.on('pageerror', err => errors.push({ text: err.message, type: 'pageerror' }));

  // Test Vercel
  await page.goto('https://argon-chat-voz.vercel.app', { waitUntil: 'networkidle', timeout: 30000 });

  // 1. Check all ARIA landmarks
  const landmarks = [
    'header[role="banner"]',
    'aside[role="complementary"][aria-label="Sesiones"]',
    'main#chatArea',
    'footer[role="contentinfo"]',
  ];
  for (const sel of landmarks) {
    const el = await page.$(sel);
    if (!el) console.log('MISSING:', sel);
    else console.log('OK:', sel);
  }

  // 2. Check buttons have proper attributes
  const btnHablar = await page.$('#btnHablar');
  console.log('btnHablar type:', await btnHablar.getAttribute('type'));
  console.log('btnHablar aria-label:', await btnHablar.getAttribute('aria-label'));

  const btnEnviar = await page.$('#btnEnviar');
  console.log('btnEnviar type:', await btnEnviar.getAttribute('type'));
  console.log('btnEnviar disabled initially:', await btnEnviar.getAttribute('disabled'));

  // 3. Test theme toggle
  const temaBefore = await page.evaluate(() => document.documentElement.getAttribute('data-tema'));
  await page.click('#btnTema');
  await page.waitForTimeout(300);
  const temaAfter = await page.evaluate(() => document.documentElement.getAttribute('data-tema'));
  console.log('Theme toggle:', temaBefore, '->', temaAfter);

  // 4. Test sidebar
  await page.click('#btnHistorial');
  await page.waitForTimeout(300);
  const sidebarOpen = await page.evaluate(() => document.querySelector('aside[aria-label="Sesiones"]').classList.contains('abierto'));
  console.log('Sidebar opens:', sidebarOpen);

  // 5. Test send message
  await page.fill('#texto', 'Hola ARGON, prueba completa');
  await page.click('#btnEnviar');
  await page.waitForFunction(() => {
    const chat = document.querySelector('[role="log"]');
    return chat && chat.querySelector('.msg.robot') !== null;
  }, { timeout: 15000 });
  await page.waitForFunction(() => {
    const el = document.querySelector('[role="log"] .msg.robot .cuerpo');
    return el && el.textContent.trim().length > 10;
  }, { timeout: 20000 });
  const robotMsg = await page.evaluate(() => {
    const el = document.querySelector('[role="log"] .msg.robot .cuerpo');
    return el ? el.textContent.trim().length : 0;
  });
  console.log('Robot response length:', robotMsg);

  // 6. Test repeat button
  await page.click('#btnRepetir');
  await page.waitForTimeout(1000);
  console.log('Repeat button clicked');

  // 7. Test TTS controls
  const rangeVelocidad = await page.$('#rangeVelocidad');
  console.log('rangeVelocidad value:', await rangeVelocidad.getAttribute('value'));
  console.log('rangeVelocidad aria-valuetext:', await rangeVelocidad.getAttribute('aria-valuetext'));

  const rangeVolumen = await page.$('#rangeVolumen');
  console.log('rangeVolumen value:', await rangeVolumen.getAttribute('value'));
  console.log('rangeVolumen aria-valuetext:', await rangeVolumen.getAttribute('aria-valuetext'));

  const selectVoz = await page.$('#selectVoz');
  console.log('selectVoz options count:', await selectVoz.evaluate(el => el.options.length));
  console.log('selectVoz aria-label:', await selectVoz.getAttribute('aria-label'));

  // 8. Check localStorage keys
  const storageKeys = await page.evaluate(() => {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      keys.push(localStorage.key(i));
    }
    return keys;
  });
  console.log('localStorage keys:', storageKeys);

  // 9. Check no hardcoded colors in CSS for critical text
  const horaColors = await page.evaluate(() => {
    const userHora = document.querySelector('.msg.usuario .hora');
    const robotHora = document.querySelector('.msg.robot .hora');
    return {
      userHora: userHora ? window.getComputedStyle(userHora).color : 'none',
      robotHora: robotHora ? window.getComputedStyle(robotHora).color : 'none'
    };
  });
  console.log('Hora colors:', horaColors);

  // 10. Check contrast for estado badges
  const estadoColors = await page.evaluate(() => {
    const estado = document.querySelector('#estado');
    return {
      color: window.getComputedStyle(estado).color,
      background: window.getComputedStyle(estado).backgroundColor
    };
  });
  console.log('Estado colors:', estadoColors);

  // 11. Check transcripción elements
  const transcripcion = await page.$('#transcripcion');
  console.log('Transcripción element exists:', !!transcripcion);
  const pista = await page.$('.transcripcion .pista');
  console.log('Pista element exists:', !!pista);

  // 12. Check modal exists
  const modal = await page.$('#modalConfirmar');
  console.log('Modal exists:', !!modal);

  // 13. Check welcome message
  const bienvenida = await page.$('#mensajeBienvenida');
  console.log('Bienvenida element exists:', !!bienvenida);
  console.log('Bienvenida visible:', await bienvenida.evaluate(el => el.style.display));

  console.log('\n=== ERRORS ===');
  console.log(JSON.stringify(errors, null, 2));

  await browser.close();
})();