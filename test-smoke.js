/**
 * Smoke test para argon-chat-voz.
 * Verifica elementos estáticos e interacciones con botones (Tema, Historial, Enviar, Repetir).
 * Usa esperas condicionales en lugar de timeouts fijos.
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

  // ─── Elementos estáticos ───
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

  console.log('\n📋 Verificando elementos estáticos...');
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

  // ─── Interacciones ───
  console.log('\n🖱️  Probando interacciones...');

  // Tema: alternar y verificar que data-tema cambie (espera condicional)
  try {
    const temaAntes = await page.evaluate(() => document.documentElement.getAttribute('data-tema'));
    await page.click('#btnTema');
    await page.waitForFunction(temaAntes => document.documentElement.getAttribute('data-tema') !== temaAntes, temaAntes, { timeout: 5000 });
    const temaDespues = await page.evaluate(() => document.documentElement.getAttribute('data-tema'));
    if (temaDespues !== temaAntes) {
      console.log(`  ✅ btnTema: tema cambió ${temaAntes} -> ${temaDespues}`);
      passed++;
    } else {
      console.log(`  ❌ btnTema: tema no cambió (sigue ${temaDespues})`);
    }
  } catch (e) {
    console.log(`  ❌ btnTema: ${e.message}`);
  }

  // Historial: abrir sidebar (espera condicional)
  try {
    await page.click('#btnHistorial');
    await page.waitForFunction(() => document.querySelector('aside[aria-label="Sesiones"]').classList.contains('abierto'), { timeout: 5000 });
    console.log('  ✅ btnHistorial: sidebar se abrió');
    passed++;
  } catch (e) {
    console.log(`  ❌ btnHistorial: ${e.message}`);
  }

  // Enviar: escribir mensaje y verificar respuesta de ARGON
  try {
    await page.fill('#texto', 'Hola ARGON, prueba de humo');
    await page.click('#btnEnviar');
    // Esperar a que aparezca un mensaje de robot
    await page.waitForFunction(() => {
      const chat = document.querySelector('[role="log"]');
      return chat && chat.querySelector('.msg.robot') !== null;
    }, { timeout: 15000 });
    // Esperar a que el cuerpo del último mensaje robot tenga contenido sustancial (>10 chars)
    await page.waitForFunction(() => {
      const chat = document.querySelector('[role="log"]');
      const robotMsgs = chat ? chat.querySelectorAll('.msg.robot') : [];
      if (robotMsgs.length === 0) return false;
      const cuerpo = robotMsgs[robotMsgs.length - 1].querySelector('.cuerpo');
      return cuerpo && cuerpo.textContent.trim().length > 10;
    }, { timeout: 30000 });
    const robotMsg = await page.evaluate(() => {
      const chat = document.querySelector('[role="log"]');
      const robotMsgs = chat ? chat.querySelectorAll('.msg.robot') : [];
      if (robotMsgs.length === 0) return 0;
      const cuerpo = robotMsgs[robotMsgs.length - 1].querySelector('.cuerpo');
      return cuerpo ? cuerpo.textContent.trim().length : 0;
    });
    if (robotMsg > 10) {
      console.log(`  ✅ btnEnviar: respuesta de ARGON recibida (${robotMsg} caracteres)`);
      passed++;
    } else {
      console.log(`  ❌ btnEnviar: respuesta demasiado corta (${robotMsg} caracteres)`);
    }
  } catch (e) {
    console.log(`  ❌ btnEnviar: ${e.message}`);
  }

  // Repetir: hacer clic (debe hablar o mostrar aviso sin romper)
  try {
    await page.click('#btnRepetir');
    await page.waitForFunction(() => true, { timeout: 1000 });
    console.log('  ✅ btnRepetir: clic ejecutado sin excepción');
    passed++;
  } catch (e) {
    console.log(`  ❌ btnRepetir: ${e.message}`);
  }

  // ─── Resumen ───
  console.log('\n' + '='.repeat(50));
  const total = checks.length + 4; // 12 estáticos + 4 interacciones
  if (errors.length === 0 && passed === total) {
    console.log('🎉 SMOKE TEST PASSED');
    console.log(`   ${passed}/${total} verificaciones OK`);
    console.log('   0 errores de consola');
    await browser.close();
    process.exit(0);
  } else {
    console.log('❌ SMOKE TEST FAILED');
    console.log(`   ${passed}/${total} verificaciones OK`);
    if (errors.length) {
      console.log(`   ${errors.length} error(es) de consola:`);
      errors.forEach((e, i) => {
        console.log(`   ${i+1}. [${e.type}] ${e.text}`);
      });
    }
    await browser.close();
    process.exit(1);
  }
})();