/**
 * Smoke test para argon-chat-voz.
 * Verifica elementos estáticos e interacciones con botones (Tema, Historial, Enviar, Repetir).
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

  // Tema: alternar y verificar que data-tema cambie
  try {
    const temaAntes = await page.evaluate(() => document.documentElement.getAttribute('data-tema'));
    await page.click('#btnTema');
    await page.waitForTimeout(300);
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

  // Historial: abrir sidebar
  try {
    await page.click('#btnHistorial');
    await page.waitForTimeout(300);
    const abierto = await page.evaluate(() => document.querySelector('aside[aria-label="Sesiones"]').classList.contains('abierto'));
    if (abierto) {
      console.log('  ✅ btnHistorial: sidebar se abrió');
      passed++;
    } else {
      console.log('  ❌ btnHistorial: sidebar no se abrió');
    }
  } catch (e) {
    console.log(`  ❌ btnHistorial: ${e.message}`);
  }

  // Enviar: escribir mensaje y verificar respuesta de ARGON
  try {
    await page.fill('#texto', 'Hola ARGON, prueba de humo');
    await page.click('#btnEnviar');
    // Esperar a que aparezca un mensaje de robot (respuesta) o un aviso de error
    await page.waitForFunction(() => {
      const chat = document.querySelector('[role="log"]');
      return chat && chat.querySelector('.msg.robot') !== null;
    }, { timeout: 15000 });
    // Esperar a que la escritura progresiva termine y el .cuerpo tenga contenido sustancial
    await page.waitForFunction(() => {
      const el = document.querySelector('[role="log"] .msg.robot .cuerpo');
      return el && el.textContent.trim().length > 10;
    }, { timeout: 20000 });
    const robotMsg = await page.evaluate(() => {
      const el = document.querySelector('[role="log"] .msg.robot .cuerpo');
      return el ? el.textContent.trim().length : 0;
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
    await page.waitForTimeout(1000);
    // No hay forma sencilla de verificar TTS en headless; solo verificar que no hubo error de consola crítico nuevo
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
    process.exit(1);
  }
})();
