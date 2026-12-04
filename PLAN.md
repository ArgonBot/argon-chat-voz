# PLAN — argon-chat-voz

## Objetivo
Página web de chat por voz (voice-to-voice con transcripción) con la personalidad de ARGON (mayordomo digital del señor). Un solo archivo `index.html` autocontenido, vanilla HTML/CSS/JS, sin build step. Versión demo funcional sin API externa (simulador coherente de ARGON), con bloque comentado y listo para cambiar a API real (OpenAI/Anthropic) descomentando una línea y poniendo la key.

## Pasos
1. Escribir `index.html` (HTML semántico + CSS embebido + JS embebido).
2. Verificar sintaxis/estructura del archivo localmente (node + servir con curl).
3. Revisar cada requisito: reconocimiento de voz con errores, transcripción en tiempo real, TTS con queue y controles, historial en localStorage, dark mode, accesibilidad, responsive.
4. Corregir defectos de la revisión 3: `*/` huérfano (SyntaxError), `obtenerRespuesta` duplicado, entidades HTML en respuestas del simulador, bienvenida no reproducida/oculta, orden de inicialización TTS, fallback de idioma en `not-allowed`, estado "pensando" congelado sin TTS, `horaHablada` incorrecto, accesibilidad TTS (role/aria-checked/aria-valuenow).
5. Corregir defectos de la revisión 4: highlight.js URL (`lib/index.min.js`), bienvenida reinsertada en el DOM, btnTema caracteres literales, entidades limpiadas en configurarVozTTS y comentarios, horaHablada minutos en palabras, text node vacío eliminado.
6. Corregir defectos de la revisión 5: markdown real (`formatearRobot` sin escapar antes de `marked`; `escribirProgreso` renderiza HTML al completar), estado 'pensando' siempre vuelve a 'inactivo' incluso sin TTS, `horaHablada` horas en palabras (doce no 12), toast no bloqueante en lugar de `alert`, header `Accept: text/event-stream` en API real.
7. Corregir defectos de la revisión 6: bienvenida oculta al agregar primer mensaje real y al cargar sesión con mensajes, controles TTS sincronizados con localStorage al iniciar, estado 'inactivo' garantizado cuando TTS no arranca, `aria-label` sin entidades HTML (incl. "Conversación"), texto de usuario sin markdown (literal), botón Enviar deshabilitado mientras el textarea esté vacío.
8. Corregir defectos de la revisión 7: nombre de sesión se actualiza al primer mensaje (string real sin entidad HTML), `actualizarEstadoEnviar()` se llama tras vaciar el textarea, `ultimaRespuestaRobot` se guarda en bienvenida y respuestas de ARGON (Repetir funciona siempre), CSS para `.msg.escribir` y `.cursor` (indicador de escritura visible), entidades HTML limpiadas del contenido, `<label for>` asociado a rangos velocidad/volumen, `aria-label` en botones de icono y `btnHablar` actualiza su `aria-label` al escuchar/dejar de escuchar, API real evita duplicar el último mensaje del usuario.
9. Corregir defectos de la revisión 8: `formatearRobot` con try/catch y fallback a texto plano si marked falla (sin errores de consola), hora y datos de localStorage escapados con `escaparHTML` antes de `innerHTML` (sin XSS), contraste de `.hora` subido (quitar `opacity: 0.7`), entidades HTML residuales reemplazadas por caracteres literales, `textarea` se llena con la transcripción por voz al finalizar el reconocimiento, `btnHablar` se deshabilita si el navegador no tiene SpeechRecognition.
10. Corregir defectos de la revisión 9: contraste de `.hora` >= 4.5:1 usando `var(--text)` en ambos temas, `configurarVozTTS` reintenta cargar voces con polling y avisa si no hay voces en español, `seleccionarVoz` aplica lang/velocidad/volumen incluso con voz por defecto, `sanitizarHTML` limpia scripts y atributos on* del markdown de ARGON (sin XSS), footer sin altura fija para que el textarea crezca, clave de API removida del frontend (placeholder vacío), `burbujaEscribiendo` deja el estilo "escribiendo" solo al completar la escritura progresiva, `btnEnviar` con `aria-label` y `type="button"`.
11. Corregir defectos de la revisión 10: contraste de `.hora` con regla de mayor especificidad (`.msg.usuario .hora` / `.msg.robot .hora`) para alcanzar 4,5:1 en ambos temas, contraste de `.estado` y `.transcripcion` con `var(--text)`, voces TTS sin límite de 2s (polling hasta 10s + reintento justo antes de hablar), bienvenida no se duplica al iniciar (mostrarBienvenida idempotente), `ultimaRespuestaRobot` asignada al cargar sesión vacía, `btnTema` actualiza `aria-label` al cambiar tema, `.msg.sistema` eliminado (código muerto), `.msg.robot p { margin: 0 }`, `100vh` -> `100dvh` para Safari móvil.
12. Corregir defectos de la revisión 11: `.msg.usuario .hora` en blanco (#ffffff) para alcanzar 4,5:1 en tema claro sobre fondo índigo (#4338ca), `configurarVozTTS` y `seleccionarVoz` avisan con `mostrarAviso` si no hay voces en español después de 10s polling o al hablar, clase `.msg.sistema` ahora tiene reglas CSS propias (fondo transparente, sin borde, centrado, opacidad 0.85) para que la bienvenida tenga contenedor visual, aviso visible si el navegador no tiene SpeechRecognition (Firefox), hora en burbuja de escritura escapada con `escaparHTML`, `#aviso` con solo `role="alert"` (quitó `aria-live` redundante), indentación corregida en `detenerReconocimiento`, `scrollAlFinal` solo al terminar la escritura progresiva (no por cada carácter).
13. Corregir defectos de la revisión 12 (revisor independiente): `resaltarCodigo` guarda con `if (typeof hljs === 'undefined') return;` para no lanzar ReferenceError si el CDN de highlight.js falla, `window.speechSynthesis.onvoiceschanged` encadena cualquier listener previo en lugar de sobrescribirlo, `<label for="switchAutoplay">` en lugar de `<span for>` inútil para asociación semántica correcta, `enviarMensaje` detiene `temporizadorEscritura` y remueve burbuja `.msg.escribiendo` al iniciar para no dejar respuestas a medio escribir.
14. Corregir defectos de la revisión 13 (revisor independiente): quitar `<label class="switch">` envolvente vacío del interruptor autoplay (quedó solo `<label for="switchAutoplay">` con `role="switch"`+`aria-checked` en el input), añadir `aria-live="polite"` a `#chat` para que lectores de pantalla anuncien nuevos mensajes, flag `enviando` en `enviarMensaje` para serializar envíos y evitar burbujas de escritura superpuestas, mover estilos inline de labels velocidad/volumen a clase CSS `.label-range`, añadir `integrity` y `crossorigin="anonymous"` a scripts CDN de marked.js y highlight.js, límite `MAX_SESIONES=50` en localStorage para evitar llenarlo, botón "Limpiar chat" que vacía mensajes de la sesión actual sin borrarla.
15. Subir a GitHub (repo `argon-chat-voz`, cuenta ArgonBot) con remoto configurado.
16. Publicar en Vercel (proyecto `argon-chat-voz`, URL `https://argon-chat-voz.vercel.app`).
17. Verificar que la URL cargue y responder al señor.

## Criterios de aceptación (verificables)
- `index.html` existe en `~/trabajo/argon-chat-voz` y es HTML válido.
- Botón "Hablar" activa `recognition.start()` (webkitSpeechRecognition / SpeechRecognition).
- Transcripción en tiempo real mientras habla; al detenerse, envía automáticamente al chat.
- Idioma español (es-AR/es-ES) con fallback es-ES.
- Errores manejados: sin micrófono, permiso denegado, red, sin coincidencia.
- Burbujas usuario (derecha) / ARGON (izquierda); renderizado markdown con marked.js y código con highlight.js.
- Historial lateral con sesiones en localStorage (persiste al recargar).
- Auto-scroll al último mensaje.
- Indicadores "escuchando...", "pensando...", "hablando...".
- TTS: cada respuesta de ARGON se reproduce al aparecer; voz en español natural/formal; controles auto-play, repetir último, velocidad, volumen; queue para no superponer audios.
- Personalidad ARGON: system prompt interno, "usted", "señor" máx 1/respuesta, respuestas breves (1-3 oraciones), sin listas/emojis/código/URL en voz, números escritos como se dicen.
- Demo funciona sin API; bloque comentado claro para API real (OpenAI/Anthropic) + streaming simulado y TTS al completar.
- CSS moderno: variables, grid/flex, dark mode (prefers-color-scheme + toggle, persistido).
- Accesible: ARIA labels, roles, focus visible, contraste.
- Sin errores de consola evidentes; funciona en Chrome/Edge/Firefox/Safari móvil y desktop.
- Publicado en `https://argon-chat-voz.vercel.app` y carga correctamente.
