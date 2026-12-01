# BOTCRAFT BASE

Bot modular de WhatsApp para **BOTCRAFT ACADEMY**, construido con **Node.js + Baileys**. Pensado para funcionar en **Termux (Android)** y Linux, con conexión por QR o código de emparejamiento, sesiones persistentes, moderación de grupos, stickers, descargas, subbots y panel web.

> Enseñar, crear y compartir.

## Características

- Conexión por **código de emparejamiento de 8 dígitos** o **QR**.
- Reconexión automática y sesiones persistentes con respaldo.
- Sistema de permisos **OWNER / MOD / USER** y usuarios **PREMIUM**.
- Moderación: ban, mute, warnings, antilink, antispam, bienvenidas y despedidas.
- Administración de grupos: kick, promote, demote, open, close, link, tagall, hidetag, etc.
- Stickers: imagen/video/GIF a WebP, conversión a imagen/MP4/GIF, ATTp, brat, blur y créditos.
- Descargas: YouTube (audio/video), TikTok, Instagram, Facebook y Pinterest.
- Subbots normales y premium con sesiones independientes.
- Personalización por bot: nombre, banner, bio, menú y emoji.
- Prefijo dinámico persistente.
- Panel web oscuro con estadísticas y catálogo de comandos.
- Comandos de diversión: dado, moneda, PPT, ship, chistes, frases, verdad y reto.
- Base modular: plugins, servicios y stores JSON.

## Requisitos

- Node.js 20 o superior.
- Git.
- ffmpeg (para videos, GIF y ATTp).
- yt-dlp (para YouTube).
- Herramientas libwebp: `dwebp` y `webpmux` (para convertir stickers animados).

### Termux

```bash
pkg update && pkg upgrade -y
pkg install nodejs git ffmpeg yt-dlp libwebp -y
```

Si `pkg` tiene problemas de rutas en tu instalación, ejecuta la instalación indicando los directorios de Termux:

```bash
apt-get -o Dir::State=/data/data/com.termux/files/usr/var/lib/apt \
  -o Dir::Cache=/data/data/com.termux/cache/apt \
  update
```

### Linux (Debian/Ubuntu)

```bash
sudo apt update
sudo apt install -y nodejs npm git ffmpeg libwebp-tools python3-pip
python3 -m pip install -U yt-dlp
```

## Instalación

```bash
git clone <URL_DEL_REPOSITORIO> botcraft-base
cd botcraft-base
npm install
cp .env.example .env
```

Edita `.env` con tus datos:

```env
BOT_NAME=BOTCRAFT BASE
BOT_DEVELOPER=BOTCRAFT ACADEMY
OWNER_NUMBER=50300000000
OWNER_NAME=BOTCRAFT ACADEMY
BOT_PREFIX=.
PAIRING_NUMBER=
```

`OWNER_NUMBER` debe incluir código de país y solo dígitos.

## Vinculación

### Opción A · Código de emparejamiento

1. Deja `PAIRING_NUMBER` vacío o coloca el número que vincularás (solo dígitos, con código de país).
2. Ejecuta:

```bash
npm start
```

o, para forzar el modo pairing:

```bash
npm run pair
```

3. El bot mostrará un código de 8 dígitos en la terminal y lo guardará en `sessions/main-pairing.txt`.
4. En WhatsApp: **Ajustes → Dispositivos vinculados → Vincular dispositivo → Vincular con número de teléfono**.
5. Ingresa el código. Caduca en pocos minutos.

> Si WhatsApp limita la solicitud (`rate-overlimit`), espera 15 minutos antes de reintentar. No borres la sesión para “arreglarlo”.

### Opción B · QR

Deja `PAIRING_NUMBER` vacío y ejecuta `npm start`. Escanea el QR que aparece en la terminal desde WhatsApp.

## Comandos

El prefijo por defecto es `.` y se puede cambiar con `.setprefix`. Los comandos owner/mod solo aparecen en el menú según el nivel del usuario.

### Información

| Comando | Descripción |
| --- | --- |
| `.menu` | Menú por categorías |
| `.ping` | Latencia y uptime |
| `.botinfo` | Información del bot |
| `.owner` | Contacto del owner |
| `.repo` | Enlace del repositorio configurado |

### Owner

| Comando | Descripción |
| --- | --- |
| `.setmod` / `.delmod` / `.listmods` | Gestionar moderadores |
| `.addprem` / `.delprem` / `.listprem` | Gestionar usuarios premium |
| `.setprefix` | Cambiar prefijo |
| `.setownername` | Cambiar nombre del owner |
| `.resetconfig` | Restaurar configuración (no toca sesiones) |
| `.serbot` | Crear subbot |
| `.bots` | Listar subbots |
| `.delbot` | Detener/eliminar subbot |

### Moderación y personalización

| Comando | Descripción |
| --- | --- |
| `.setname` | Cambiar nombre del bot |
| `.setbanner` | Cambiar banner del menú |
| `.setbio` | Cambiar bio del perfil |
| `.setmenu` | Cambiar texto del menú |
| `.setemoji` | Cambiar emoji del bot |

### Administración de grupos

| Comando | Descripción |
| --- | --- |
| `.ban` / `.unban` | Banear/desbanear del grupo |
| `.kick` | Expulsar |
| `.promote` / `.demote` | Dar/quitar admin |
| `.mute` / `.unmute` | Silenciar/desilenciar |
| `.open` / `.close` | Abrir/cerrar grupo |
| `.tagall` / `.hidetag` | Mencionar a todos |
| `.link` / `.resetlink` | Ver/restablecer enlace |
| `.groupinfo` / `.setdesc` | Información/descripción |
| `.welcome` / `.goodbye` | Bienvenida/despedida |
| `.antilink` / `.antispam` | Protecciones automáticas |
| `.warn` / `.unwarn` / `.warnlist` | Gestionar advertencias |
| `.delete` | Borrar mensaje citado |

### Stickers

| Comando | Descripción |
| --- | --- |
| `.sticker` | Imagen/video/GIF a sticker |
| `.toimg` | Sticker a imagen |
| `.tomp4` | Sticker a MP4 |
| `.togif` | Sticker a GIF reproducible |
| `.take` | Cambiar pack/autor |
| `.attp` | Sticker animado con texto |
| `.brat` | Sticker estilo brat |
| `.blur` | Desenfocar imagen |

### Descargas

| Comando | Descripción |
| --- | --- |
| `.play` | Audio de YouTube |
| `.video` | Video de YouTube |
| `.tiktok` | Video/fotos de TikTok |
| `.instagram` | Publicación/reel público |
| `.facebook` | Video público |
| `.pinterest` | Búsqueda o Pin |

### Diversión

| Comando | Descripción |
| --- | --- |
| `.dado` | Lanzar dado |
| `.moneda` | Lanzar moneda |
| `.ppt` | Piedra, papel o tijera |
| `.ship` | Compatibilidad |
| `.chiste` / `.frase` | Contenido aleatorio |
| `.verdad` / `.reto` | Verdad o reto |

## Subbots

Los subbots tienen sesión independiente en `sessions/subbots/<número>`.

| Nivel | Límite por defecto |
| --- | --- |
| Normal | 1 |
| Premium | 3 |
| Owner | 10 |

Flujo típico:

```text
.serbot 50300000000
```

El bot principal envía el código de emparejamiento al creador. El subbot conserva su propia configuración y nivel de acceso.

## Permisos

- **OWNER**: control total del bot y de los subbots que creó.
- **MOD**: moderación y personalización autorizada. No puede cambiar owner ni ver credenciales.
- **PREMIUM**: beneficios como mayor límite de subbots.
- **USER**: comandos públicos.

Los comandos de grupo requieren que el bot sea administrador cuando la acción lo necesite.

## Panel web

```bash
npm run web
```

Abre `http://127.0.0.1:3000`.

Para exponerlo en tu red local:

```bash
WEB_HOST=0.0.0.0 WEB_PORT=3000 npm run web
```

El panel solo muestra información pública: comandos, categorías, uptime, versión, prefijo y si existe sesión principal. **Nunca expone credenciales, sesiones ni números de moderadores.**

## Variables de entorno

| Variable | Uso |
| --- | --- |
| `OWNER_NUMBER` | Número owner principal |
| `PAIRING_NUMBER` | Número para pairing |
| `BOT_PREFIX` | Prefijo inicial |
| `WARN_LIMIT` | Límite de advertencias |
| `MAX_SUBBOTS_NORMAL` | Cupo normal |
| `MAX_SUBBOTS_PREMIUM` | Cupo premium |
| `MAX_SUBBOTS_OWNER` | Cupo owner |
| `TIKTOK_API` | API de TikTok (tikwm por defecto) |
| `INSTAGRAM_API` | Endpoint opcional |
| `FACEBOOK_API` | Endpoint opcional |
| `PINTEREST_API` | Endpoint opcional |
| `PLAY_LIMIT_MB` | Tamaño máximo de audio |
| `VIDEO_LIMIT_MB` | Tamaño máximo de video |
| `REPO_URL` | Enlace mostrado por `.repo` y el panel |
| `WEB_HOST` / `WEB_PORT` | Host/puerto del panel |
| `DATA_DIR` | Directorio de datos |
| `SESSIONS_DIR` | Directorio de sesiones |
| `TEMP_DIR` | Directorio temporal |

## Estructura

```text
botcraft-base/
├── assets/              Banner por defecto
├── database/            JSON de configuración y moderadores (ignorado)
├── docs/                Notas de progreso
├── plugins/             Comandos por categoría
│   ├── admin/
│   ├── downloads/
│   ├── fun/
│   ├── info/
│   ├── mod/
│   ├── owner/
│   └── stickers/
├── sessions/            Credenciales de WhatsApp (ignorado)
├── scripts/             Verificación y utilidades
├── src/
│   ├── connection/      Baileys, sesiones y pairing
│   ├── core/            Stores, settings, utils, contexto
│   ├── handlers/        Mensajes y eventos
│   ├── middlewares/     Permisos y moderación
│   ├── services/        Grupos, stickers, descargas, diversión
│   └── subbots/         Gestor de subbots
├── tests/               Pruebas con node:test
└── web/                 Panel web
```

## Scripts

```bash
npm start       # iniciar bot
npm run pair    # forzar pairing
npm run check   # validar entorno y plugins
npm test        # pruebas
npm run web     # panel web
npm run banner  # regenerar banner
```

## Pruebas

```bash
npm run check
npm test
```

Las pruebas cubren utilidades, stores, permisos, handler, stickers y conversión de media. Las pruebas de media se omiten si faltan `ffmpeg`, `webpmux` o `dwebp`.

## Seguridad de sesión

- No se borran sesiones automáticamente.
- `.resetconfig` no elimina sesiones, moderadores ni premium.
- Los backups se guardan en `sessions/backups/`.
- No compartas la carpeta `sessions/` ni el archivo `.env`.
- Si WhatsApp cierra la sesión (`loggedOut`), vuelve a vincular; el bot no borra tus credenciales.

## Solución de problemas

### `sharp` no carga en Android ARM64

Instala el respaldo WASM:

```bash
npm install @img/sharp-wasm32
```

### `ffmpeg` no lee WebP animado

Es una limitación de algunos builds de Termux. BOTCRAFT BASE usa `webpmux` + `dwebp` para extraer frames y luego `ffmpeg` para crear el MP4. Instala:

```bash
pkg install libwebp
```

### YouTube no descarga

```bash
pkg install yt-dlp
yt-dlp --version
```

Si falla la extracción, actualiza:

```bash
python3 -m pip install -U yt-dlp
```

### Código de pairing rechazado o limitado

- Verifica el número con código de país y sin espacios.
- Espera si aparece `rate-overlimit`.
- No solicites códigos repetidamente; WhatsApp puede bloquear temporalmente.

### El panel no abre

- Confirma que ejecutaste `npm run web`.
- Revisa el puerto con `WEB_PORT=3000`.
- En Termux, `127.0.0.1` funciona dentro del dispositivo; para otros dispositivos usa `WEB_HOST=0.0.0.0` y la IP local.

## Créditos

- Inspiración de estructura y funciones: **ShadowBot-MD** (MIT) y **takeshi-bot-espanol** (GPL-3.0). No se copió código de proyectos con licencias incompatibles; se respetaron sus términos.
- Baileys para la conexión con WhatsApp.
- Sharp, node-webpmux, ffmpeg y yt-dlp para el procesamiento de media.

## Licencia

MIT © 2026 BOTCRAFT ACADEMY. Consulta [LICENSE](LICENSE).

## Aviso

Este proyecto no está afiliado a WhatsApp ni a Meta. Úsalo de forma responsable y respeta los términos de servicio de WhatsApp y las leyes de tu país.
