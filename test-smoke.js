/**
 * Smoke test para argon-chat-voz
 * Carga la página, verifica que no hay errores de consola y que los elementos principales existen.
 * Ejecutar: node test-smoke.js
 * Requiere: npm i -g playwright (o npx playwright)
 */
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', err => errors.push(err.message));

  const url = 'https://argon-chat-voz.vercel.app';
  console.log(`🔍 Cargando ${url}...`);
  await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });

  // Verificar elementos principales
  const checks = [
    { name: 'header[role="banner"]', selector: 'header[role="banner"]' },
    { name: 'aside[role="complementary"][aria-label="Sesiones"]', selector: 'aside[role="complementary"][aria-label="Sesiones"]' },
    { name: 'main#chatArea', selector: 'main#chatArea' },
    { name: 'footer[role="contentinfo"]', selector: 'footer[role="contentinfo"]' },
    { name: 'btnHablar (micrófono)', selector: '#btnHablar' },
    { name: 'textarea #texto', selector: '#texto' },
    { name: 'btnEnviar', selector: '#btnEnviar' },
    { name: 'btnTema (toggle)', selector: '#btnTema' },
    { name: 'btnHistorial (☰)', selector: '#btnHistorial' },
    { name: 'TTS controls (selectVoz)', selector: '#selectVoz' },
    { name: 'chat log (role="log")', selector: '[role="log"]' },
    { name: 'estado (aria-live)', selector: '#estado' },
  ];

  console.log('\n📋 Verificando elementos...');
  let passed = 0;
  for (const c of checks) {
    const el = await page.$(c.selector);
    if (el) {
      console.log(`  ✅ ${c.name}`);
      passed++;
    } else {
      console.log(`  ❌ ${c.name} (selector: ${c.selector})`);
    }
  }

  // Verificar botones con type="button"
  const buttons = await page.$$eval('button', btns =>
    btns.map(b => ({ id: b.id, type: b.type, disabled: b.disabled }))
  );
  console.log('\n🔘 Botones encontrados:', buttons.length);
  buttons.forEach(b => {
    const t = b.type || '(vacío)';
    console.log(`  - #${b.id || 'sin-id'} type="${t}"${b.disabled ? ' [disabled]' : ''}`);
  });

  // Resumen
  console.log('\n' + '='.repeat(50));
  if (errors.length === 0 && passed === checks.length) {
    console.log('🎉 SMOKE TEST PASSED');
    console.log(`   ${passed}/${checks.length} elementos encontrados`);
    console.log('   0 errores de consola');
    process.exit(0);
  } else {
    console.log('❌ SMOKE TEST FAILED');
    console.log(`   ${passed}/${checks.length} elementos encontrados`);
    if (errors.length) {
      console.log(`   ${errors.length} error(es) de consola:`);
      errors.forEach(e => console.log('   -', e));
    }
    process.exit(1);
  }
})();