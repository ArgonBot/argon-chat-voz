// ============================================================================
// funciones-puras.js — Funciones puras de argon-chat-voz
//
// Este archivo contiene las funciones puras del proyecto extraídas de
// index.html (5 funciones + el objeto RESPUESTAS_ARGON) para poder
// ser probadas directamente desde test-unit.js sin navegador ni DOM.
// ============================================================================

// --- escaparHTML: versión pura de string (sin dependencia de DOM) ---
// Equivalente a: const div = document.createElement('div'); div.textContent = str; return div.innerHTML;
function escaparHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// --- numeroPalabras: convierte un número en palabras en español ---
function numeroPalabras(n) {
  const basicos = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve', 'treinta', 'treinta y uno'];
  if (n <= 31) return basicos[n];
  if (n < 100) {
    const d = Math.floor(n / 10);
    const u = n % 10;
    const decenas = ['', '', 'veinte', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
    if (d === 2 && u > 0) return ['veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'][u - 1];
    return u === 0 ? decenas[d] : decenas[d] + ' y ' + basicos[u];
  }
  if (n < 1000) {
    const c = Math.floor(n / 100);
    const r = n % 100;
    const centenas = ['', 'cien', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
    if (c === 1) return r === 0 ? 'cien' : 'ciento ' + numeroPalabras(r);
    const base = centenas[c];
    return r === 0 ? base : base + ' ' + numeroPalabras(r);
  }
  if (n < 2000) {
    const r = n % 1000;
    return r === 0 ? 'mil' : 'mil ' + numeroPalabras(r);
  }
  const m = Math.floor(n / 1000);
  const r = n % 1000;
  const miles = m === 1 ? 'mil' : numeroPalabras(m) + ' mil';
  if (r === 0) return miles;
  return miles + ' ' + numeroPalabras(r);
}

// --- fechaHablada: fecha actual hablada en español ---
function fechaHablada(fecha = null) {
  const f = fecha || new Date();
  const dias = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const dia = dias[f.getDay()];
  const num = f.getDate();
  const mes = meses[f.getMonth()];
  const anio = f.getFullYear();
  const diaNum = num === 1 ? 'primero' : numeroPalabras(num);
  return dia + ' ' + diaNum + ' de ' + mes + ' de ' + numeroPalabras(anio);
}

// --- horaHablada: hora actual hablada en español ---
function horaHablada(fecha = null) {
  const f = fecha || new Date();
  let h = f.getHours();
  const m = f.getMinutes();
  let hHablada = h;
  let periodo;
  if (h === 0) { hHablada = 12; periodo = 'de la madrugada'; }
  else if (h === 12) { hHablada = 12; periodo = 'del mediodía'; }
  else {
    if (h > 12) hHablada = h - 12;
    periodo = h < 12 ? 'de la mañana' : h < 20 ? 'de la tarde' : 'de la noche';
  }
  const numeros = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve', 'treinta', 'treinta y uno', 'treinta y dos', 'treinta y tres', 'treinta y cuatro', 'treinta y cinco', 'treinta y seis', 'treinta y siete', 'treinta y ocho', 'treinta y nueve', 'cuarenta', 'cuarenta y uno', 'cuarenta y dos', 'cuarenta y tres', 'cuarenta y cuatro', 'cuarenta y cinco', 'cuarenta y seis', 'cuarenta y siete', 'cuarenta y ocho', 'cuarenta y nueve', 'cincuenta', 'cincuenta y uno', 'cincuenta y dos', 'cincuenta y tres', 'cincuenta y cuatro', 'cincuenta y cinco', 'cincuenta y seis', 'cincuenta y siete', 'cincuenta y ocho', 'cincuenta y nueve'];
  let minTexto;
  if (m === 0) minTexto = 'en punto';
  else if (m === 15) minTexto = 'y cuarto';
  else if (m === 30) minTexto = 'y media';
  else if (m === 45) minTexto = 'menos cuarto';
  else minTexto = m === 1 ? 'y un' : 'y ' + numeroPalabras(m);
  const horaStr = hHablada === 1 ? 'la una' : 'las ' + numeroPalabras(hHablada);
  return 'Son ' + horaStr + ' ' + minTexto + ' ' + periodo;
}

// --- RESPUESTAS_ARGON: plantillas del simulador de ARGON ---
const RESPUESTAS_ARGON = {
  saludo: [
    'Buenos días. Soy ARGON, su mayordomo digital. ¿En qué puedo servirle hoy?',
    'Buenas tardes. Quedo a su disposición para lo que necesite.',
    'Buenas noches, señor. ¿Desea algo antes de retirarse?'
  ],
  quien: [
    'Soy ARGON, su mayordomo digital. Estoy aquí para atenderle por voz o por escrito.',
    'Soy ARGON. Mi único cometido es servirle con cortesía y eficiencia.'
  ],
  bien: [
    'Muy bien, gracias por preguntar. ¿Y usted, cómo está?',
    'Todo en orden. Quedo atento a sus indicaciones.'
  ],
  hora: [
    '{hora}'
  ],
  fecha: [
    'Hoy es {fecha}, señor.',
    'Estamos a {fecha}.'
  ],
  ayuda: [
    'Puedo conversar con usted, responder dudas y hablar por voz. Dígame qué necesita.',
    'Estoy a su servicio. Sólo tiene que decírmelo.'
  ],
  gracias: [
    'A usted. Quedo atento a lo que necesite.',
    'Es un placer servirle.'
  ],
  adios: [
    'Que tenga un buen día, señor. Quedo a su servicio.',
    'Hasta entonces. Quedo atento.'
  ],
  default: [
    'Entendido. Lo atiendo de inmediato.',
    'Recibido. Quedo a la espera de sus instrucciones.',
    'Bien. ¿Hay algo más en lo que pueda ayudarle?'
  ]
};

// --- respuestaSimulada: simula una respuesta de ARGON ---
function respuestaSimulada(mensaje, historial) {
  const m = mensaje.toLowerCase();
  let categoria = 'default';
  if (/(hola|buenas|buen d[íi]a|buenas tardes|buenas noches)/.test(m)) categoria = 'saludo';
  else if (/(qui[eé]n eres|soy argon|mayordomo|quien es usted)/.test(m)) categoria = 'quien';
  else if (/(cómo está|como esta|est[eá]s bien|todo bien)/.test(m)) categoria = 'bien';
  else if (/(hora|qué hora|que hora|reloj|son las)/.test(m)) categoria = 'hora';
  else if (/(fecha|qué día|que día|qué fecha|que fecha|hoy|día de hoy|dia de hoy)/.test(m)) categoria = 'fecha';
  else if (/(ayuda|qué puede|que puede|servir|funciona)/.test(m)) categoria = 'ayuda';
  else if (/(gracias|thank|se lo agradece)/.test(m)) categoria = 'gracias';
  else if (/(adiós|adios|hasta|luego|nos vemos|chao)/.test(m)) categoria = 'adios';

  let contextoPrevio = '';
  if (historial && historial.length > 0) {
    const previosUsuario = historial.filter(h => h.rol === 'usuario');
    if (previosUsuario.length > 0) {
      const ultimoPrevio = previosUsuario[previosUsuario.length - 1].texto.toLowerCase();
      if (/(eso|esto|aquello|lo que|lo mencionado|antes|dijiste|mencionaste|de eso|de esto)/.test(m) && ultimoPrevio) {
        contextoPrevio = 'Como le comentaba antes, ';
      }
    }
  }

  let plantilla = RESPUESTAS_ARGON[categoria][Math.floor(Math.random() * RESPUESTAS_ARGON[categoria].length)];
  if (categoria === 'hora') plantilla = plantilla.replace('{hora}', horaHablada());
  if (categoria === 'fecha') plantilla = plantilla.replace('{fecha}', fechaHablada());
  return contextoPrevio + plantilla;
}

// Exportar para uso en Node (test-unit.js) y en el navegador (index.html)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { escaparHTML, numeroPalabras, fechaHablada, horaHablada, RESPUESTAS_ARGON, respuestaSimulada };
}

// En el navegador, exponer en window para que index.html las use sin import
if (typeof window !== 'undefined') {
  window.escaparHTML = escaparHTML;
  window.numeroPalabras = numeroPalabras;
  window.fechaHablada = fechaHablada;
  window.horaHablada = horaHablada;
  window.RESPUESTAS_ARGON = RESPUESTAS_ARGON;
  window.respuestaSimulada = respuestaSimulada;
}
