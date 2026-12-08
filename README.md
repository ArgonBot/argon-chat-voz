# Chat de ARGON

Página para que el señor hable con ARGON por texto: la misma conversación que el Echo. Publicada en
https://argon-chat-voz.vercel.app. Es de ARGON: la cambia y la publica él mismo.

## Archivos

- `index.html` — toda la página (HTML + CSS + JS, sin compilar). Librerías por CDN: marked, DOMPurify,
  highlight.js, KaTeX; a pedido Chart.js, mermaid y qrcode-generator.
- `chat/icono.svg`, `chat/manifest.webmanifest` — ícono y manifest (se instala como app en el celular).
- `.conservar` — que la limpieza diaria de `~/trabajo` no borre esta carpeta. No sacarlo.

## Publicar

Con las herramientas de siempre: `argon_subir_a_github` (carpeta `~/trabajo/argon-chat-voz`, repo
`argon-chat-voz`) y después `argon_publicar_en_vercel` (proyecto `argon-chat-voz`). Antes, probarla.

## API (servicio `argon`, `~/argon/app/chatweb.py`)

Base: `https://general-arm.tail86b65b.ts.net/chat/api/` (el Funnel). La página detecta si está fuera del
Funnel y usa esa base; el servicio permite CORS para `https://argon-chat-voz.vercel.app`
(`ARGON_CHAT_ORIGENES`). Todo pide `Authorization: Bearer <clave>` (`ARGON_CHAT_KEY` del `.env`; la
página la guarda en `localStorage` como `argon.clave` y acepta `#clave=…` en la URL). Tras varios
intentos con la clave equivocada desde una IP, responde 429 por unos minutos.

| Método y ruta | Qué hace |
|---|---|
| `GET ping` | 204 si la clave es buena |
| `GET historial?limite=120` | `{sesion, actualizada, ocupada, turnos}`; cada turno es `{id, rol: "senor", canal: "web"/"voz"/"evento", hora, texto, notas}` o `{id, rol: "argon", hora, partes}` con partes `{tipo: "texto", texto}`, `{tipo: "tool", nombre, estado, titulo, salida}` o `{tipo: "error", texto}` |
| `POST enviar` `{texto, adjuntos: [ruta]}` | respuesta en vivo por SSE: `inicio {sesion, hilo, notas}`, `pensando`, `texto {id, texto}`, `delta {id, texto}`, `tool {…}`, `fin {texto}` o `error {texto}` |
| `POST detener` `{sesion}` | corta la respuesta en curso |
| `POST subir?nombre=x` (cuerpo = el archivo) | lo guarda en `~/trabajo/subidas/` y devuelve `{ruta}` |
| `GET novedades?visible=1` | `{avisos, actualizada, ocupada}`; con `visible=1` se lleva los avisos pendientes (y ARGON no reabre el Echo) |
| `GET panel` | trabajos, eventos, recuerdos, avisos recientes, estado del servidor, modelo de charla |
| `POST trabajos/{n}/cancelar`, `eventos/{n}/cancelar`, `recuerdos/{n}/olvidar` | acciones del panel |

## Widgets

Bloques de código con estos lenguajes (las instrucciones para usarlos están en el prompt web de
`~/argon/app/opencode.py`): `grafico`, `opciones`, `tareas`, `progreso`, `tarjeta`, `mapa`, `mermaid` y
`widget` (mini-app en un iframe `sandbox` sin `allow-same-origin`, así no puede leer la clave). Se
dibujan en `HIDRATAR` dentro de `index.html`. Para agregar uno: sumarlo ahí y en el prompt web.
