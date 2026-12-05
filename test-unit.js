/**
 * Tests unitarios para funciones puras de argon-chat-voz
 * Ejecutar: node test-unit.js
 * Prueba las funciones REALES de producción desde funciones-puras.js
 */

const { escaparHTML, numeroPalabras, fechaHablada, horaHablada, RESPUESTAS_ARGON, respuestaSimulada } = require('./funciones-puras.js');

// --- Test runner simple ---

let passed = 0;
let failed = 0;

function assertEqual(actual, expected, testName) {
  if (JSON.stringify(actual) === JSON.stringify(expected)) {
    console.log(`  ✅ ${testName}`);
    passed++;
  } else {
    console.log(`  ❌ ${testName}`);
    console.log(`     Expected: ${JSON.stringify(expected)}`);
    console.log(`     Actual:   ${JSON.stringify(actual)}`);
    failed++;
  }
}

function assertThrows(fn, testName) {
  try {
    fn();
    console.log(`  ❌ ${testName} (should have thrown)`);
    failed++;
  } catch (e) {
    console.log(`  ✅ ${testName}`);
    passed++;
  }
}

console.log('\n🧪 TESTS UNITARIOS — argon-chat-voz (código real de producción)\n');

// --- Tests escaparHTML ---
console.log('📝 escaparHTML:');
assertEqual(escaparHTML('<script>alert(1)</script>'), '&lt;script&gt;alert(1)&lt;/script&gt;', 'escapa <script>');
assertEqual(escaparHTML('"comillas" & \'apóstrofes\''), '&quot;comillas&quot; &amp; &#039;apóstrofes&#039;', 'escapa comillas y ampersand');
assertEqual(escaparHTML('texto normal'), 'texto normal', 'texto sin cambios');
assertEqual(escaparHTML(''), '', 'string vacío');
assertEqual(escaparHTML(123), '123', 'número convertido a string');
assertEqual(escaparHTML(null), 'null', 'null convertido a string');
assertEqual(escaparHTML(undefined), 'undefined', 'undefined convertido a string');

// --- Tests numeroPalabras ---
console.log('\n🔢 numeroPalabras:');
assertEqual(numeroPalabras(0), 'cero', 'cero');
assertEqual(numeroPalabras(1), 'uno', 'uno');
assertEqual(numeroPalabras(5), 'cinco', 'cinco');
assertEqual(numeroPalabras(10), 'diez', 'diez');
assertEqual(numeroPalabras(11), 'once', 'once');
assertEqual(numeroPalabras(15), 'quince', 'quince');
assertEqual(numeroPalabras(20), 'veinte', 'veinte');
assertEqual(numeroPalabras(21), 'veintiuno', 'veintiuno');
assertEqual(numeroPalabras(25), 'veinticinco', 'veinticinco');
assertEqual(numeroPalabras(30), 'treinta', 'treinta');
assertEqual(numeroPalabras(31), 'treinta y uno', 'treinta y uno');
assertEqual(numeroPalabras(99), 'noventa y nueve', 'noventa y nueve');
assertEqual(numeroPalabras(100), 'cien', 'cien');
assertEqual(numeroPalabras(101), 'ciento uno', 'ciento uno');
assertEqual(numeroPalabras(115), 'ciento quince', 'ciento quince');
assertEqual(numeroPalabras(200), 'doscientos', 'doscientos');
assertEqual(numeroPalabras(999), 'novecientos noventa y nueve', 'novecientos noventa y nueve');
assertEqual(numeroPalabras(1000), 'mil', 'mil');
assertEqual(numeroPalabras(1001), 'mil uno', 'mil uno');
assertEqual(numeroPalabras(1999), 'mil novecientos noventa y nueve', 'mil novecientos noventa y nueve');
assertEqual(numeroPalabras(2000), 'dos mil', 'dos mil');
assertEqual(numeroPalabras(2026), 'dos mil veintiséis', 'dos mil veintiséis');
assertEqual(numeroPalabras(100000), 'cien mil', 'cien mil');

// --- Tests fechaHablada ---
console.log('\n📅 fechaHablada:');
// Usar fechas fijas para tests deterministas
const f1 = new Date(2026, 0, 1);   // 1 enero 2026 = jueves
assertEqual(fechaHablada(f1), 'jueves primero de enero de dos mil veintiséis', '1 enero 2026');

const f2 = new Date(2026, 11, 31); // 31 diciembre 2026 = jueves
assertEqual(fechaHablada(f2), 'jueves treinta y uno de diciembre de dos mil veintiséis', '31 diciembre 2026');

const f3 = new Date(2026, 5, 15);  // 15 junio 2026 = lunes
assertEqual(fechaHablada(f3), 'lunes quince de junio de dos mil veintiséis', '15 junio 2026');

const f4 = new Date(2000, 1, 29);  // 29 febrero 2000 = martes (año bisiesto)
assertEqual(fechaHablada(f4), 'martes veintinueve de febrero de dos mil', '29 febrero 2000 bisiesto');

// --- Tests horaHablada ---
console.log('\n🕐 horaHablada:');
const h1 = new Date(2026, 0, 1, 0, 0);   // 00:00
assertEqual(horaHablada(h1), 'Son las doce en punto de la madrugada', '00:00');

const h2 = new Date(2026, 0, 1, 12, 0);  // 12:00
assertEqual(horaHablada(h2), 'Son las doce en punto del mediodía', '12:00');

const h3 = new Date(2026, 0, 1, 6, 0);   // 06:00
assertEqual(horaHablada(h3), 'Son las seis en punto de la mañana', '06:00');

const h4 = new Date(2026, 0, 1, 15, 0);  // 15:00
assertEqual(horaHablada(h4), 'Son las tres en punto de la tarde', '15:00');

const h5 = new Date(2026, 0, 1, 21, 0);  // 21:00
assertEqual(horaHablada(h5), 'Son las nueve en punto de la noche', '21:00');

const h6 = new Date(2026, 0, 1, 13, 15); // 13:15 → "la una" (femenino)
assertEqual(horaHablada(h6), 'Son la una y cuarto de la tarde', '13:15');

const h7 = new Date(2026, 0, 1, 13, 30); // 13:30
assertEqual(horaHablada(h7), 'Son la una y media de la tarde', '13:30');

const h8 = new Date(2026, 0, 1, 13, 45); // 13:45
  assertEqual(horaHablada(h8), 'Son la una menos cuarto de la tarde', '13:45');

  const h9 = new Date(2026, 0, 1, 13, 1);  // 13:01 → "Son la una y un de la tarde"
  assertEqual(horaHablada(h9), 'Son la una y un de la tarde', '13:01 (minuto=1)');

  // --- Tests respuestaSimulada ---
console.log('\n🤖 respuestaSimulada:');
const r1 = respuestaSimulada('Hola', []);
assertEqual(typeof r1, 'string', 'devuelve string');
assertEqual(r1.length > 0, true, 'no vacío');

// Verificar que las respuestas están dentro de las opciones válidas de cada categoría
const opcionesSaludo = RESPUESTAS_ARGON.saludo;
const rSaludo = respuestaSimulada('hola', []);
assertEqual(opcionesSaludo.includes(rSaludo), true, 'saludo → respuesta válida');

const opcionesQuien = RESPUESTAS_ARGON.quien;
const rQuien = respuestaSimulada('quién eres', []);
assertEqual(opcionesQuien.includes(rQuien), true, 'quién → respuesta válida');

const opcionesBien = RESPUESTAS_ARGON.bien;
const rBien = respuestaSimulada('cómo estás', []);
assertEqual(opcionesBien.includes(rBien), true, 'bien → respuesta válida');

const rHora = respuestaSimulada('qué hora es', []);
assertEqual(rHora.startsWith('Son la') || rHora.startsWith('Son las'), true, 'hora → empieza con Son la/las');

const rFecha = respuestaSimulada('qué fecha es hoy', []);
assertEqual(rFecha.startsWith('Hoy es') || rFecha.startsWith('Estamos a'), true, 'fecha → empieza con Hoy es o Estamos a');

const opcionesAyuda = RESPUESTAS_ARGON.ayuda;
const rAyuda = respuestaSimulada('ayuda', []);
assertEqual(opcionesAyuda.includes(rAyuda), true, 'ayuda → respuesta válida');

const opcionesGracias = RESPUESTAS_ARGON.gracias;
const rGracias = respuestaSimulada('gracias', []);
assertEqual(opcionesGracias.includes(rGracias), true, 'gracias → respuesta válida');

const opcionesAdios = RESPUESTAS_ARGON.adios;
const rAdios = respuestaSimulada('adiós', []);
assertEqual(opcionesAdios.includes(rAdios), true, 'adios → respuesta válida');

// Verificar determinismo: mismo input produce una respuesta válida del array correspondiente
assertEqual(respuestaSimulada('hola', []) !== '', true, 'hola no vacío');
assertEqual(respuestaSimulada('gracias', []) !== '', true, 'gracias no vacío');

// Verificar que RESPUESTAS_ARGON está exportado y tiene todas las categorías
console.log('\n📋 RESPUESTAS_ARGON:');
assertEqual(typeof RESPUESTAS_ARGON, 'object', 'es objeto');
assertEqual(Object.keys(RESPUESTAS_ARGON).length, 9, 'tiene 9 categorías');
assertEqual(Array.isArray(RESPUESTAS_ARGON.saludo), true, 'saludo es array');
assertEqual(RESPUESTAS_ARGON.saludo.length, 3, 'saludo tiene 3 opciones');

// --- Resumen ---
console.log('\n========================================');
console.log(`Resultado: ${passed} passed, ${failed} failed`);
console.log('========================================\n');

if (failed > 0) {
  process.exit(1);
}