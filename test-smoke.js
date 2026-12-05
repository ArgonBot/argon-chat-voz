/**
 * Smoke test para argon-chat-voz - versión con más detalles de error
 */
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  const errors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      const text = msg.text();
      const location = msg.location();
      errors.push({ text, location, type: 'console' });
    }
  });
  page.on('pageerror', err => {
    errors.push({ text: err.message, stack: err.stack, type: 'pageerror' });
  });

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
      console.log(`   ${errors.length} error(es):`);
      errors.forEach((e, i) => {
        console.log(`   ${i+1}. [${e.type}] ${e.text}`);
        if (e.location) console.log(`      en ${e.location.url}:${e.location.lineNumber}:${e.location.columnNumber}`);
        if (e.stack) console.log(`      Stack: ${e.stack.split('\n').slice(0,3).join('\n      ')}`);
      });
    }
    process.exit(1);
  }
})();