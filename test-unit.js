/**
 * Tests unitarios para funciones puras de argon-chat-voz
 * Ejecutar: node test-unit.js
 * No requiere navegador ni DOM real (usa funciones puras replicadas aquí).
 */

// --- Funciones puras replicadas de index.html para testing ---

function escaparHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function numeroPalabras(n) {
  if (n === 0) return 'cero';
  const unidades = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
  const especiales = ['diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve'];
  const decenas = ['', '', 'veinte', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
  const centenas = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];

  if (n < 10) return unidades[n];
  if (n < 20) return especiales[n - 10];
  if (n < 30) {
    if (n === 20) return 'veinte';
    return 'veinti' + unidades[n - 20];
  }
  if (n < 100) {
    const d = Math.floor(n / 10);
    const u = n % 10;
    return decenas[d] + (u ? ' y ' + unidades[u] : '');
  }
  if (n === 100) return 'cien';
  if (n < 1000) {
    const c = Math.floor(n / 100);
    const resto = n % 100;
    return centenas[c] + (resto ? ' ' + numeroPalabras(resto) : '');
  }
  return String(n);
}

function fechaHablada(fecha) {
  const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const dia = fecha.getDate();
  const mes = meses[fecha.getMonth()];
  const anio = fecha.getFullYear();
  return `${dia} de ${mes} de ${anio}`;
}

// respuestaSimulada simplificada (depende de Math.random, mockeable)
function respuestaSimulada(mensaje, historial) {
  const respuestas = [
    'Entendido, señor. Procedo según sus indicaciones.',
    'Queda anotado. ¿Hay algo más en lo que pueda asistirle?',
    'Muy bien. Lo tendré en cuenta para futuras referencias.',
    'Por supuesto. A sus órdenes.',
    'Correcto. Continuamos cuando usted lo desee.',
    'Entendido. ¿Desea que prepare algo al respecto?',
    'Muy bien, señor. Quedo a la espera de sus próximas instrucciones.',
    'De acuerdo. Lo registraré en el historial de la sesión.',
    'Perfecto. ¿Algo más en lo que pueda servirle?',
    'Entendido. A su disposición para lo que necesite.'
  ];
  // Selección determinista basada en hash del mensaje para tests
  let hash = 0;
  for (let i = 0; i < mensaje.length; i++) {
    hash = ((hash << 5) - hash) + mensaje.charCodeAt(i);
    hash |= 0;
  }
  return respuestas[Math.abs(hash) % respuestas.length];
}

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

console.log('\n🧪 TESTS UNITARIOS — argon-chat-voz\n');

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
assertEqual(numeroPalabras(1000), '1000', '>=1000 devuelve string numérico');

// --- Tests fechaHablada ---
console.log('\n📅 fechaHablada:');
assertEqual(fechaHablada(new Date(2026, 0, 1)), '1 de enero de 2026', '1 enero');
assertEqual(fechaHablada(new Date(2026, 11, 31)), '31 de diciembre de 2026', '31 diciembre');
assertEqual(fechaHablada(new Date(2026, 5, 15)), '15 de junio de 2026', '15 junio');
assertEqual(fechaHablada(new Date(2000, 1, 29)), '29 de febrero de 2000', '29 febrero año bisiesto');

// --- Tests respuestaSimulada (determinista por hash) ---
console.log('\n🤖 respuestaSimulada:');
const r1 = respuestaSimulada('Hola', []);
assertEqual(typeof r1, 'string', 'devuelve string');
assertEqual(r1.length > 0, true, 'no vacío');
assertEqual(respuestaSimulada('Hola', []), respuestaSimulada('Hola', []), 'determinista para mismo input');
assertEqual(respuestaSimulada('Hola', []), respuestaSimulada('Hola', ['prev']), 'ignora historial en selección');
// Diferentes mensajes -> posiblemente diferente respuesta (probabilístico)
const respuestas = new Set();
for (let i = 0; i < 50; i++) {
  respuestas.add(respuestaSimulada(`Mensaje ${i}`, []));
}
assertEqual(respuestas.size > 1, true, 'genera variedad de respuestas');

// --- Resumen ---
console.log('\n========================================');
console.log(`Resultado: ${passed} passed, ${failed} failed`);
console.log('========================================\n');

if (failed > 0) {
  process.exit(1);
}