window.BOTCRAFT_DATA = {
  "status": {
    "name": "BOTCRAFT BASE",
    "developer": "BOTCRAFT ACADEMY",
    "prefix": ".",
    "version": "1.0.0",
    "node": "v26.3.1",
    "plugins": 67,
    "commands": 67,
    "categories": 7,
    "uptimeSeconds": 0,
    "mainSession": true,
    "apiLabel": "Demo estática",
    "repoUrl": "https://github.com/jhondzn03-bit/BASE-BOTCRAFT-ACADEMY"
  },
  "commands": [
    {
      "name": "antilink",
      "aliases": [
        "antienlaces"
      ],
      "category": "admin",
      "desc": "Activa o desactiva el bloqueo de enlaces",
      "usage": ".antilink on|off|status",
      "badges": [
        "ADMIN",
        "GRUPO"
      ]
    },
    {
      "name": "antispam",
      "aliases": [
        "antiflood"
      ],
      "category": "admin",
      "desc": "Activa o desactiva la protección anti-spam",
      "usage": ".antispam on|off|status",
      "badges": [
        "ADMIN",
        "GRUPO"
      ]
    },
    {
      "name": "ban",
      "aliases": [],
      "category": "admin",
      "desc": "Banea y expulsa a un usuario del grupo",
      "usage": ".ban @usuario",
      "badges": [
        "ADMIN",
        "GRUPO"
      ]
    },
    {
      "name": "close",
      "aliases": [
        "cerrar"
      ],
      "category": "admin",
      "desc": "Cierra el grupo (solo admins escriben)",
      "usage": ".close",
      "badges": [
        "ADMIN",
        "GRUPO"
      ]
    },
    {
      "name": "delete",
      "aliases": [
        "del",
        "borrar"
      ],
      "category": "admin",
      "desc": "Borra el mensaje al que respondes",
      "usage": ".delete (responde al mensaje)",
      "badges": [
        "ADMIN",
        "GRUPO"
      ]
    },
    {
      "name": "demote",
      "aliases": [
        "degradar"
      ],
      "category": "admin",
      "desc": "Quita el rango de administrador",
      "usage": ".demote @usuario",
      "badges": [
        "ADMIN",
        "GRUPO"
      ]
    },
    {
      "name": "goodbye",
      "aliases": [
        "despedida"
      ],
      "category": "admin",
      "desc": "Activa, desactiva o personaliza la despedida",
      "usage": ".goodbye on|off|status|set texto|reset",
      "badges": [
        "ADMIN",
        "GRUPO"
      ]
    },
    {
      "name": "groupinfo",
      "aliases": [
        "infogrupo"
      ],
      "category": "admin",
      "desc": "Muestra información completa del grupo",
      "usage": ".groupinfo",
      "badges": [
        "GRUPO"
      ]
    },
    {
      "name": "hidetag",
      "aliases": [
        "tagoculto"
      ],
      "category": "admin",
      "desc": "Menciona a todos sin mostrarlos",
      "usage": ".hidetag [mensaje]",
      "badges": [
        "ADMIN",
        "GRUPO"
      ]
    },
    {
      "name": "kick",
      "aliases": [
        "expulsar"
      ],
      "category": "admin",
      "desc": "Expulsa a un usuario del grupo",
      "usage": ".kick @usuario",
      "badges": [
        "ADMIN",
        "GRUPO"
      ]
    },
    {
      "name": "link",
      "aliases": [
        "linkgrupo",
        "invite"
      ],
      "category": "admin",
      "desc": "Obtiene el enlace de invitación del grupo",
      "usage": ".link",
      "badges": [
        "ADMIN",
        "GRUPO"
      ]
    },
    {
      "name": "mute",
      "aliases": [
        "silenciar"
      ],
      "category": "admin",
      "desc": "Silencia a un usuario (el bot borra sus mensajes)",
      "usage": ".mute @usuario",
      "badges": [
        "ADMIN",
        "GRUPO"
      ]
    },
    {
      "name": "open",
      "aliases": [
        "abrir"
      ],
      "category": "admin",
      "desc": "Abre el grupo para que todos escriban",
      "usage": ".open",
      "badges": [
        "ADMIN",
        "GRUPO"
      ]
    },
    {
      "name": "promote",
      "aliases": [
        "promover"
      ],
      "category": "admin",
      "desc": "Promueve a administrador del grupo",
      "usage": ".promote @usuario",
      "badges": [
        "ADMIN",
        "GRUPO"
      ]
    },
    {
      "name": "resetlink",
      "aliases": [
        "revoke",
        "nuevolink"
      ],
      "category": "admin",
      "desc": "Revoca el enlace y genera uno nuevo",
      "usage": ".resetlink",
      "badges": [
        "ADMIN",
        "GRUPO"
      ]
    },
    {
      "name": "setdesc",
      "aliases": [
        "setdescripcion"
      ],
      "category": "admin",
      "desc": "Cambia la descripción del grupo",
      "usage": ".setdesc Nueva descripción",
      "badges": [
        "ADMIN",
        "GRUPO"
      ]
    },
    {
      "name": "tagall",
      "aliases": [
        "todos",
        "mencionartodos"
      ],
      "category": "admin",
      "desc": "Menciona a todos los integrantes",
      "usage": ".tagall [mensaje]",
      "badges": [
        "ADMIN",
        "GRUPO"
      ]
    },
    {
      "name": "unban",
      "aliases": [],
      "category": "admin",
      "desc": "Quita el ban de un usuario",
      "usage": ".unban @usuario | número",
      "badges": [
        "ADMIN",
        "GRUPO"
      ]
    },
    {
      "name": "unmute",
      "aliases": [
        "dessilenciar"
      ],
      "category": "admin",
      "desc": "Quita el silencio a un usuario",
      "usage": ".unmute @usuario",
      "badges": [
        "ADMIN",
        "GRUPO"
      ]
    },
    {
      "name": "unwarn",
      "aliases": [
        "quitarwarn"
      ],
      "category": "admin",
      "desc": "Quita una advertencia (o todas con all)",
      "usage": ".unwarn @usuario [all]",
      "badges": [
        "ADMIN",
        "GRUPO"
      ]
    },
    {
      "name": "warn",
      "aliases": [
        "advertir"
      ],
      "category": "admin",
      "desc": "Advierte a un usuario (expulsa al llegar al límite)",
      "usage": ".warn @usuario [motivo]",
      "badges": [
        "ADMIN",
        "GRUPO"
      ]
    },
    {
      "name": "warnlist",
      "aliases": [
        "warns",
        "advertencias"
      ],
      "category": "admin",
      "desc": "Lista las advertencias del grupo",
      "usage": ".warnlist",
      "badges": [
        "ADMIN",
        "GRUPO"
      ]
    },
    {
      "name": "welcome",
      "aliases": [
        "bienvenida"
      ],
      "category": "admin",
      "desc": "Activa, desactiva o personaliza la bienvenida",
      "usage": ".welcome on|off|status|set texto|reset",
      "badges": [
        "ADMIN",
        "GRUPO"
      ]
    },
    {
      "name": "facebook",
      "aliases": [
        "fb",
        "fbdl"
      ],
      "category": "downloads",
      "desc": "Descarga videos públicos de Facebook",
      "usage": ".facebook enlace",
      "badges": []
    },
    {
      "name": "instagram",
      "aliases": [
        "ig",
        "reel"
      ],
      "category": "downloads",
      "desc": "Descarga publicaciones o reels públicos de Instagram",
      "usage": ".instagram enlace",
      "badges": []
    },
    {
      "name": "pinterest",
      "aliases": [
        "pin",
        "pinterestdl"
      ],
      "category": "downloads",
      "desc": "Busca imágenes o descarga un Pin",
      "usage": ".pinterest búsqueda | .pinterest enlace",
      "badges": []
    },
    {
      "name": "play",
      "aliases": [
        "musica",
        "audio"
      ],
      "category": "downloads",
      "desc": "Busca y descarga audio de YouTube",
      "usage": ".play nombre o enlace",
      "badges": []
    },
    {
      "name": "tiktok",
      "aliases": [
        "tt",
        "tik"
      ],
      "category": "downloads",
      "desc": "Descarga video o fotos de TikTok sin marca de agua",
      "usage": ".tiktok enlace",
      "badges": []
    },
    {
      "name": "video",
      "aliases": [
        "ytvideo",
        "mp4"
      ],
      "category": "downloads",
      "desc": "Busca y descarga video de YouTube",
      "usage": ".video nombre o enlace",
      "badges": []
    },
    {
      "name": "chiste",
      "aliases": [
        "joke",
        "chistes"
      ],
      "category": "fun",
      "desc": "Cuenta un chiste aleatorio",
      "usage": ".chiste",
      "badges": []
    },
    {
      "name": "dado",
      "aliases": [
        "dice",
        "dados"
      ],
      "category": "fun",
      "desc": "Lanza un dado; puedes apostar un número del 1 al 6",
      "usage": ".dado [1-6]",
      "badges": []
    },
    {
      "name": "frase",
      "aliases": [
        "quote",
        "frases"
      ],
      "category": "fun",
      "desc": "Comparte una frase motivadora",
      "usage": ".frase",
      "badges": []
    },
    {
      "name": "moneda",
      "aliases": [
        "coin",
        "coinflip"
      ],
      "category": "fun",
      "desc": "Lanza una moneda; puedes apostar cara o sello",
      "usage": ".moneda [cara|sello]",
      "badges": []
    },
    {
      "name": "ppt",
      "aliases": [
        "piedrapapeltijera",
        "rps"
      ],
      "category": "fun",
      "desc": "Juega piedra, papel o tijera contra el bot",
      "usage": ".ppt piedra|papel|tijera",
      "badges": []
    },
    {
      "name": "reto",
      "aliases": [
        "dare"
      ],
      "category": "fun",
      "desc": "Lanza un reto para el grupo",
      "usage": ".reto",
      "badges": []
    },
    {
      "name": "ship",
      "aliases": [
        "amor",
        "pareja"
      ],
      "category": "fun",
      "desc": "Calcula la compatibilidad entre dos personas",
      "usage": ".ship @persona1 @persona2 | .ship nombre1 nombre2",
      "badges": []
    },
    {
      "name": "verdad",
      "aliases": [
        "truth"
      ],
      "category": "fun",
      "desc": "Lanza una pregunta de verdad",
      "usage": ".verdad",
      "badges": []
    },
    {
      "name": "botinfo",
      "aliases": [
        "info",
        "infobot"
      ],
      "category": "info",
      "desc": "Información técnica de BOTCRAFT BASE",
      "usage": ".botinfo",
      "badges": []
    },
    {
      "name": "menu",
      "aliases": [
        "help",
        "comandos",
        "ayuda"
      ],
      "category": "info",
      "desc": "Muestra el menú profesional por categorías",
      "usage": ".menu",
      "badges": []
    },
    {
      "name": "owner",
      "aliases": [
        "creador",
        "contacto"
      ],
      "category": "info",
      "desc": "Muestra el contacto del owner",
      "usage": ".owner",
      "badges": []
    },
    {
      "name": "ping",
      "aliases": [
        "p"
      ],
      "category": "info",
      "desc": "Mide la latencia del bot",
      "usage": ".ping",
      "badges": []
    },
    {
      "name": "repo",
      "aliases": [
        "github",
        "repositorio"
      ],
      "category": "info",
      "desc": "Muestra el repositorio del proyecto",
      "usage": ".repo",
      "badges": []
    },
    {
      "name": "setbanner",
      "aliases": [],
      "category": "mod",
      "desc": "Cambia el banner del menú (imagen, URL o reset)",
      "usage": ".setbanner (responde a una imagen) | .setbanner URL | .setbanner reset",
      "badges": [
        "MOD"
      ]
    },
    {
      "name": "setbio",
      "aliases": [
        "setstatus"
      ],
      "category": "mod",
      "desc": "Cambia la biografía/estado del bot",
      "usage": ".setbio Nueva biografía",
      "badges": [
        "MOD"
      ]
    },
    {
      "name": "setemoji",
      "aliases": [],
      "category": "mod",
      "desc": "Cambia el emoji de reacción del bot",
      "usage": ".setemoji ⚡",
      "badges": [
        "MOD"
      ]
    },
    {
      "name": "setmenu",
      "aliases": [],
      "category": "mod",
      "desc": "Personaliza el texto de bienvenida del menú",
      "usage": ".setmenu Texto personalizado | .setmenu reset",
      "badges": [
        "MOD"
      ]
    },
    {
      "name": "setname",
      "aliases": [],
      "category": "mod",
      "desc": "Cambia el nombre visible del bot",
      "usage": ".setname BOTCRAFT BASE",
      "badges": [
        "MOD"
      ]
    },
    {
      "name": "addprem",
      "aliases": [
        "setprem",
        "addpremium"
      ],
      "category": "owner",
      "desc": "Da nivel premium para subbots",
      "usage": ".addprem @usuario | número",
      "badges": [
        "OWNER"
      ]
    },
    {
      "name": "bots",
      "aliases": [
        "subbots",
        "listbots"
      ],
      "category": "owner",
      "desc": "Lista tus subbots y su estado",
      "usage": ".bots",
      "badges": []
    },
    {
      "name": "delbot",
      "aliases": [
        "stopsubbot"
      ],
      "category": "owner",
      "desc": "Detiene un subbot (y borra su sesión solo si lo pides)",
      "usage": ".delbot 50312345678 [delete]",
      "badges": []
    },
    {
      "name": "delmod",
      "aliases": [
        "rmmod",
        "removemod"
      ],
      "category": "owner",
      "desc": "Quita un moderador",
      "usage": ".delmod @usuario | número",
      "badges": [
        "OWNER"
      ]
    },
    {
      "name": "delprem",
      "aliases": [
        "delpremium"
      ],
      "category": "owner",
      "desc": "Quita el nivel premium",
      "usage": ".delprem @usuario | número",
      "badges": [
        "OWNER"
      ]
    },
    {
      "name": "listmods",
      "aliases": [
        "mods",
        "staff"
      ],
      "category": "owner",
      "desc": "Lista los moderadores permanentes",
      "usage": ".listmods",
      "badges": [
        "MOD"
      ]
    },
    {
      "name": "listprem",
      "aliases": [
        "premiumlist"
      ],
      "category": "owner",
      "desc": "Lista los usuarios premium",
      "usage": ".listprem",
      "badges": [
        "OWNER"
      ]
    },
    {
      "name": "resetconfig",
      "aliases": [
        "reset"
      ],
      "category": "owner",
      "desc": "Restaura la personalización sin tocar sesiones ni moderadores",
      "usage": ".resetconfig",
      "badges": [
        "OWNER"
      ]
    },
    {
      "name": "serbot",
      "aliases": [
        "subbot",
        "createsubbot"
      ],
      "category": "owner",
      "desc": "Crea un subbot normal o premium por pairing code",
      "usage": ".serbot 50312345678 (solo por privado)",
      "badges": []
    },
    {
      "name": "setmod",
      "aliases": [
        "addmod"
      ],
      "category": "owner",
      "desc": "Añade un moderador permanente",
      "usage": ".setmod @usuario | número",
      "badges": [
        "OWNER"
      ]
    },
    {
      "name": "setownername",
      "aliases": [
        "setowner"
      ],
      "category": "owner",
      "desc": "Cambia el nombre visible del owner (no el número)",
      "usage": ".setownername Nuevo nombre",
      "badges": [
        "OWNER"
      ]
    },
    {
      "name": "setprefix",
      "aliases": [
        "prefix"
      ],
      "category": "owner",
      "desc": "Cambia el prefijo de comandos",
      "usage": ".setprefix #",
      "badges": [
        "OWNER"
      ]
    },
    {
      "name": "attp",
      "aliases": [
        "textsticker",
        "stickertexto"
      ],
      "category": "stickers",
      "desc": "Crea un sticker animado con tu texto",
      "usage": ".attp tu texto",
      "badges": []
    },
    {
      "name": "blur",
      "aliases": [
        "difuminar"
      ],
      "category": "stickers",
      "desc": "Aplica desenfoque a una imagen",
      "usage": ".blur [intensidad 1-30] (responde a una imagen)",
      "badges": []
    },
    {
      "name": "brat",
      "aliases": [
        "bratsticker"
      ],
      "category": "stickers",
      "desc": "Crea un sticker estilo brat",
      "usage": ".brat tu texto",
      "badges": []
    },
    {
      "name": "sticker",
      "aliases": [
        "s",
        "f",
        "fig",
        "stiker"
      ],
      "category": "stickers",
      "desc": "Convierte imagen, video o GIF en sticker",
      "usage": ".sticker (responde a una imagen/video/gif)",
      "badges": []
    },
    {
      "name": "take",
      "aliases": [
        "steal",
        "robar"
      ],
      "category": "stickers",
      "desc": "Cambia el nombre y autor de un sticker",
      "usage": ".take Pack | Autor",
      "badges": []
    },
    {
      "name": "togif",
      "aliases": [
        "togifaud",
        "togifvideo"
      ],
      "category": "stickers",
      "desc": "Convierte un sticker animado en GIF reproducible",
      "usage": ".togif (responde a un sticker)",
      "badges": []
    },
    {
      "name": "toimg",
      "aliases": [
        "toimage",
        "imagen"
      ],
      "category": "stickers",
      "desc": "Convierte un sticker en imagen PNG/JPG",
      "usage": ".toimg (responde a un sticker)",
      "badges": []
    },
    {
      "name": "tomp4",
      "aliases": [
        "tovideo"
      ],
      "category": "stickers",
      "desc": "Convierte un sticker animado o GIF en MP4",
      "usage": ".tomp4 (responde a un sticker/gif)",
      "badges": []
    }
  ],
  "categories": [
    {
      "key": "admin",
      "title": "ADMINISTRACIÓN",
      "emoji": "🛡️",
      "commands": [
        {
          "name": "antilink",
          "desc": "Activa o desactiva el bloqueo de enlaces",
          "usage": ".antilink on|off|status"
        },
        {
          "name": "antispam",
          "desc": "Activa o desactiva la protección anti-spam",
          "usage": ".antispam on|off|status"
        },
        {
          "name": "ban",
          "desc": "Banea y expulsa a un usuario del grupo",
          "usage": ".ban @usuario"
        },
        {
          "name": "close",
          "desc": "Cierra el grupo (solo admins escriben)",
          "usage": ".close"
        },
        {
          "name": "delete",
          "desc": "Borra el mensaje al que respondes",
          "usage": ".delete (responde al mensaje)"
        },
        {
          "name": "demote",
          "desc": "Quita el rango de administrador",
          "usage": ".demote @usuario"
        },
        {
          "name": "goodbye",
          "desc": "Activa, desactiva o personaliza la despedida",
          "usage": ".goodbye on|off|status|set texto|reset"
        },
        {
          "name": "groupinfo",
          "desc": "Muestra información completa del grupo",
          "usage": ".groupinfo"
        },
        {
          "name": "hidetag",
          "desc": "Menciona a todos sin mostrarlos",
          "usage": ".hidetag [mensaje]"
        },
        {
          "name": "kick",
          "desc": "Expulsa a un usuario del grupo",
          "usage": ".kick @usuario"
        },
        {
          "name": "link",
          "desc": "Obtiene el enlace de invitación del grupo",
          "usage": ".link"
        },
        {
          "name": "mute",
          "desc": "Silencia a un usuario (el bot borra sus mensajes)",
          "usage": ".mute @usuario"
        },
        {
          "name": "open",
          "desc": "Abre el grupo para que todos escriban",
          "usage": ".open"
        },
        {
          "name": "promote",
          "desc": "Promueve a administrador del grupo",
          "usage": ".promote @usuario"
        },
        {
          "name": "resetlink",
          "desc": "Revoca el enlace y genera uno nuevo",
          "usage": ".resetlink"
        },
        {
          "name": "setdesc",
          "desc": "Cambia la descripción del grupo",
          "usage": ".setdesc Nueva descripción"
        },
        {
          "name": "tagall",
          "desc": "Menciona a todos los integrantes",
          "usage": ".tagall [mensaje]"
        },
        {
          "name": "unban",
          "desc": "Quita el ban de un usuario",
          "usage": ".unban @usuario | número"
        },
        {
          "name": "unmute",
          "desc": "Quita el silencio a un usuario",
          "usage": ".unmute @usuario"
        },
        {
          "name": "unwarn",
          "desc": "Quita una advertencia (o todas con all)",
          "usage": ".unwarn @usuario [all]"
        },
        {
          "name": "warn",
          "desc": "Advierte a un usuario (expulsa al llegar al límite)",
          "usage": ".warn @usuario [motivo]"
        },
        {
          "name": "warnlist",
          "desc": "Lista las advertencias del grupo",
          "usage": ".warnlist"
        },
        {
          "name": "welcome",
          "desc": "Activa, desactiva o personaliza la bienvenida",
          "usage": ".welcome on|off|status|set texto|reset"
        }
      ]
    },
    {
      "key": "owner",
      "title": "OWNER",
      "emoji": "👑",
      "commands": [
        {
          "name": "addprem",
          "desc": "Da nivel premium para subbots",
          "usage": ".addprem @usuario | número"
        },
        {
          "name": "bots",
          "desc": "Lista tus subbots y su estado",
          "usage": ".bots"
        },
        {
          "name": "delbot",
          "desc": "Detiene un subbot (y borra su sesión solo si lo pides)",
          "usage": ".delbot 50312345678 [delete]"
        },
        {
          "name": "delmod",
          "desc": "Quita un moderador",
          "usage": ".delmod @usuario | número"
        },
        {
          "name": "delprem",
          "desc": "Quita el nivel premium",
          "usage": ".delprem @usuario | número"
        },
        {
          "name": "listmods",
          "desc": "Lista los moderadores permanentes",
          "usage": ".listmods"
        },
        {
          "name": "listprem",
          "desc": "Lista los usuarios premium",
          "usage": ".listprem"
        },
        {
          "name": "resetconfig",
          "desc": "Restaura la personalización sin tocar sesiones ni moderadores",
          "usage": ".resetconfig"
        },
        {
          "name": "serbot",
          "desc": "Crea un subbot normal o premium por pairing code",
          "usage": ".serbot 50312345678 (solo por privado)"
        },
        {
          "name": "setmod",
          "desc": "Añade un moderador permanente",
          "usage": ".setmod @usuario | número"
        },
        {
          "name": "setownername",
          "desc": "Cambia el nombre visible del owner (no el número)",
          "usage": ".setownername Nuevo nombre"
        },
        {
          "name": "setprefix",
          "desc": "Cambia el prefijo de comandos",
          "usage": ".setprefix #"
        }
      ]
    },
    {
      "key": "mod",
      "title": "MODERADORES",
      "emoji": "🔧",
      "commands": [
        {
          "name": "setbanner",
          "desc": "Cambia el banner del menú (imagen, URL o reset)",
          "usage": ".setbanner (responde a una imagen) | .setbanner URL | .setbanner reset"
        },
        {
          "name": "setbio",
          "desc": "Cambia la biografía/estado del bot",
          "usage": ".setbio Nueva biografía"
        },
        {
          "name": "setemoji",
          "desc": "Cambia el emoji de reacción del bot",
          "usage": ".setemoji ⚡"
        },
        {
          "name": "setmenu",
          "desc": "Personaliza el texto de bienvenida del menú",
          "usage": ".setmenu Texto personalizado | .setmenu reset"
        },
        {
          "name": "setname",
          "desc": "Cambia el nombre visible del bot",
          "usage": ".setname BOTCRAFT BASE"
        }
      ]
    },
    {
      "key": "info",
      "title": "INFORMACIÓN",
      "emoji": "ℹ️",
      "commands": [
        {
          "name": "botinfo",
          "desc": "Información técnica de BOTCRAFT BASE",
          "usage": ".botinfo"
        },
        {
          "name": "menu",
          "desc": "Muestra el menú profesional por categorías",
          "usage": ".menu"
        },
        {
          "name": "owner",
          "desc": "Muestra el contacto del owner",
          "usage": ".owner"
        },
        {
          "name": "ping",
          "desc": "Mide la latencia del bot",
          "usage": ".ping"
        },
        {
          "name": "repo",
          "desc": "Muestra el repositorio del proyecto",
          "usage": ".repo"
        }
      ]
    },
    {
      "key": "stickers",
      "title": "STICKERS",
      "emoji": "🎨",
      "commands": [
        {
          "name": "attp",
          "desc": "Crea un sticker animado con tu texto",
          "usage": ".attp tu texto"
        },
        {
          "name": "blur",
          "desc": "Aplica desenfoque a una imagen",
          "usage": ".blur [intensidad 1-30] (responde a una imagen)"
        },
        {
          "name": "brat",
          "desc": "Crea un sticker estilo brat",
          "usage": ".brat tu texto"
        },
        {
          "name": "sticker",
          "desc": "Convierte imagen, video o GIF en sticker",
          "usage": ".sticker (responde a una imagen/video/gif)"
        },
        {
          "name": "take",
          "desc": "Cambia el nombre y autor de un sticker",
          "usage": ".take Pack | Autor"
        },
        {
          "name": "togif",
          "desc": "Convierte un sticker animado en GIF reproducible",
          "usage": ".togif (responde a un sticker)"
        },
        {
          "name": "toimg",
          "desc": "Convierte un sticker en imagen PNG/JPG",
          "usage": ".toimg (responde a un sticker)"
        },
        {
          "name": "tomp4",
          "desc": "Convierte un sticker animado o GIF en MP4",
          "usage": ".tomp4 (responde a un sticker/gif)"
        }
      ]
    },
    {
      "key": "downloads",
      "title": "DESCARGAS",
      "emoji": "📥",
      "commands": [
        {
          "name": "facebook",
          "desc": "Descarga videos públicos de Facebook",
          "usage": ".facebook enlace"
        },
        {
          "name": "instagram",
          "desc": "Descarga publicaciones o reels públicos de Instagram",
          "usage": ".instagram enlace"
        },
        {
          "name": "pinterest",
          "desc": "Busca imágenes o descarga un Pin",
          "usage": ".pinterest búsqueda | .pinterest enlace"
        },
        {
          "name": "play",
          "desc": "Busca y descarga audio de YouTube",
          "usage": ".play nombre o enlace"
        },
        {
          "name": "tiktok",
          "desc": "Descarga video o fotos de TikTok sin marca de agua",
          "usage": ".tiktok enlace"
        },
        {
          "name": "video",
          "desc": "Busca y descarga video de YouTube",
          "usage": ".video nombre o enlace"
        }
      ]
    },
    {
      "key": "fun",
      "title": "DIVERSIÓN",
      "emoji": "🎲",
      "commands": [
        {
          "name": "chiste",
          "desc": "Cuenta un chiste aleatorio",
          "usage": ".chiste"
        },
        {
          "name": "dado",
          "desc": "Lanza un dado; puedes apostar un número del 1 al 6",
          "usage": ".dado [1-6]"
        },
        {
          "name": "frase",
          "desc": "Comparte una frase motivadora",
          "usage": ".frase"
        },
        {
          "name": "moneda",
          "desc": "Lanza una moneda; puedes apostar cara o sello",
          "usage": ".moneda [cara|sello]"
        },
        {
          "name": "ppt",
          "desc": "Juega piedra, papel o tijera contra el bot",
          "usage": ".ppt piedra|papel|tijera"
        },
        {
          "name": "reto",
          "desc": "Lanza un reto para el grupo",
          "usage": ".reto"
        },
        {
          "name": "ship",
          "desc": "Calcula la compatibilidad entre dos personas",
          "usage": ".ship @persona1 @persona2 | .ship nombre1 nombre2"
        },
        {
          "name": "verdad",
          "desc": "Lanza una pregunta de verdad",
          "usage": ".verdad"
        }
      ]
    }
  ]
};
