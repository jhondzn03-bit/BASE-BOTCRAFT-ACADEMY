# BOTCRAFT BASE · Progreso

Fecha de este checkpoint: 2026-12-01

## Objetivo

Desarrollar **BOTCRAFT BASE**, bot modular de WhatsApp para **BOTCRAFT ACADEMY** con Node.js + Baileys, compatible con Termux/Linux:

- Conexión por código de emparejamiento o QR.
- Reconexión automática y sesiones persistentes/protegidas.
- Sistema de permisos OWNER / MOD / USER y usuarios PREMIUM.
- Moderación de grupos, warnings, antilink y antispam.
- Personalización del bot (nombre, banner, bio, menú, emoji).
- Subbots normales y premium con sesiones independientes.
- Stickers, conversiones de media, descargas y comandos de diversión.
- Panel web inspirado en `https://waguri-web.vercel.app/`.
- README, LICENSE, pruebas y entrega final de pairing code.

## Decisiones y contexto

- Proyecto nuevo en `/data/data/com.termux/files/home/botcraft-base`.
- Se inspeccionó `xini-bot` solo como referencia funcional; no se modificó.
- Inspiración: `ShadowBot-MD` (MIT) y `takeshi-bot-espanol` (GPL-3.0). No copiar código sin respetar licencias; créditos en LICENSE/README.
- Números y pairing se guardan en `.env` local (ignorado por git). No commitear datos sensibles.
- El bot no borra sesiones automáticamente. `.resetconfig` no toca sesiones, mods ni premium.
- MOD no puede cambiar owner ni acceder a credenciales.
- Límites de subbots: normal 1, premium 3, owner 10.
- Settings, mods, premium y warnings se guardan namespaced por `botId` (`main`, `sub:<número>`).

## Entorno

- Node.js: v26.3.1
- ffmpeg: 8.1.2
- yt-dlp: 2026.11.23
- libwebp tools nativos: `dwebp`, `webpmux`, `cwebp`, `gif2webp`, `img2webp`
- Dependencias npm instaladas:
  - `@whiskeysockets/baileys@7.0.0-rc14`
  - `sharp@0.35.6` + `@img/sharp-wasm32@0.35.6`
  - `node-webpmux@3.2.1`
  - `dotenv`, `pino`, `qrcode`

Notas de Termux:

- `sharp` nativo falla en Android ARM64. Se instaló `@img/sharp-wasm32` como respaldo y funciona.
- El `ffmpeg` de Termux **no decodifica WebP animado**. Para convertir stickers animados se usan `webpmux` + `dwebp` nativos y, como respaldo, `sharp`.
- Apt tenía rutas relativas rotas; se ejecutó con:
  `apt-get -o Dir::State=/data/data/com.termux/files/usr/var/lib/apt -o Dir::Cache=/data/data/com.termux/cache/apt ...`
- Espacio libre ajustado (~181 MB). Evitar descargas grandes durante pruebas.

## Implementado

### Base

- `package.json`, `config.js`, `.env.example`, `.gitignore`
- `index.js`
- `assets/banner.svg`
- `scripts/check.js`, `scripts/build-banner.js`
- `src/core/*`: logger, store, utils, time, registry, settings, moderators, message, context, errors, loader
- `src/middlewares/*`: permissions, moderation
- `src/handlers/*`: message, events
- `src/connection/*`: session, connect
- `src/subbots/manager.js`

### Servicios

- `groups.js`: bans, mutes, warns, welcome/goodbye, antilink, antispam, admin helpers
- `warnings.js`
- `fun.js`: chistes, frases, verdad, retos, PPT, ship, dados/moneda
- `sticker.js`: imagen/video a WebP, WebP a imagen/MP4/GIF, metadata, blur, banner, ATTp, brat, dado, moneda
- `downloads.js`: YouTube (`yt-dlp`), TikTok (`tikwm`), Instagram, Facebook, Pinterest
- `admin.js`: validación de permisos y targets protegidos

### Plugins cargados (67 comandos)

- `admin` (23): antilink, antispam, ban, close, delete, demote, goodbye, groupinfo, hidetag, kick, link, mute, open, promote, resetlink, setdesc, tagall, unban, unmute, unwarn, warn, warnlist, welcome
- `owner` (12): addprem, bots, delbot, delmod, delprem, listmods, listprem, resetconfig, serbot, setmod, setownername, setprefix
- `mod` (5): setbanner, setbio, setemoji, setmenu, setname
- `info` (5): botinfo, menu, owner, ping, repo
- `stickers` (8): attp, blur, brat, sticker, take, togif, toimg, tomp4
- `downloads` (6): facebook, instagram, pinterest, play, tiktok, video
- `fun` (8): chiste, dado, frase, moneda, ppt, reto, ship, verdad

## Verificaciones realizadas

- `node scripts/check.js`: OK, 67 plugins/comandos detectados, ffmpeg y yt-dlp disponibles.
- `sharp` WASM: carga correctamente.
- Stickers estáticos (dado, moneda, brat) generados correctamente.
- Banner por defecto generado correctamente.
- Video → WebP animado: OK.
- WebP animado → MP4: OK usando `webpmux`/`dwebp` (aprox. 5-6 s).
- ATTp: aprox. 7 s, animado y convertible a MP4.
- Se corrigió `webpToMp4` porque `ffmpeg` de Termux no lee WebP animado.
- Se corrigió `createAnimatedTextSticker` para renderizar un solo frame y animar con `zoompan` (antes renderizaba 10 frames y tardaba ~25 s).
- Se limpió import duplicado en `src/handlers/message.js`.
- Se limpió bloque innecesario en `plugins/fun/ship.js`.

## Pendiente

1. Probar los plugins con un handler simulado (mock de Baileys) y luego en WhatsApp real.
2. Probar descargas reales (YouTube, TikTok, Instagram, Facebook, Pinterest) y ajustar APIs/errores.
3. Revisar y corregir posibles bugs de subbots:
   - `onStatus` no está definido en la firma de `startSubbot` en `src/subbots/manager.js`.
   - Revisar `onQR?.(qr, sock).catch?.()` en `src/connection/connect.js`.
4. Verificar `sock.updateProfileStatus` de Baileys v7 usado por `.setbio`.
5. Crear panel web: `web/index.html`, `web/styles.css`, `web/app.js`, `web/server.js`; estilo negro/azul/celeste.
6. Crear `README.md` completo en español y `LICENSE` MIT con créditos.
7. Crear tests en `tests/*.test.js`.
8. Ejecutar `npm test`, corregir fallos, `git commit`.
9. Configurar `.env` con owner y número de pairing; generar código y entregarlo rápido (caduca en minutos).
10. Inicializar/revisar repositorio remoto y documentar instalación desde GitHub.

## Comandos útiles

```bash
cd /data/data/com.termux/files/home/botcraft-base
npm run check
npm test
npm start
npm run pair
```

## Archivos sensibles / no versionados

- `.env`: configuración local con owner, pairing number y APIs.
- `sessions/`: credenciales de WhatsApp y subbots.
- `database/*`: configuración, moderadores, premium y warnings en tiempo de ejecución.
