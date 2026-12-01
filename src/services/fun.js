import { hashString, pick } from '../core/utils.js';

export const CHISTES = [
  '¿Qué le dice una iguana a otra iguana? Somos iguanitas.',
  '¿Cómo se llama el campeón de buceo más profundo? Buceador el más profundo.',
  '¿Qué hace una abeja en el gimnasio? ¡Zum-ba!',
  '¿Por qué los programadores prefieren el modo oscuro? Porque la luz atrae bugs.',
  '¿Cuántos programadores hacen falta para cambiar una bombilla? Ninguno, es un problema de hardware.',
  '—Doctor, me duele aquí. —Pues no te toques ahí.',
  '¿Qué le dice un terminal a otro? Te veo en la shell.',
  '¿Cuál es el colmo de un electricista? Que su hijo sea un caso perdido.',
  '¿Qué le dijo el cero al ocho? ¡Bonito cinturón!',
  '¿Por qué el libro de matemáticas está triste? Porque tiene muchos problemas.',
  'Un byte entra a un bar y pide una cerveza. El barman le dice: no puedo, estás en bits.',
  '¿Cómo se despiden los programadores? ¡Hasta la vista, byte!',
  '¿Qué le dice un wifi a otro? Nos vemos en la nube.',
  '¿Por qué JavaScript fue al psicólogo? Porque tenía muchos callbacks sin resolver.',
  '¿Qué hace un pingüino en una fiesta? Pingüinea.',
  '—¿Tienes hora? —Sí, pero no la vendo.',
  '¿Qué es un oso polar? Un oso que se derrite lentamente.',
  'Mi código no tiene errores, tiene características sorpresa.',
  '¿Cómo se llama un boomerang que no vuelve? Un palo.',
  '¿Qué le dijo el café al azúcar? Nos vemos en la taza.',
];

export const FRASES = [
  'El código que escribes hoy es el legado que depuras mañana.',
  'No temas empezar de cero; los mejores proyectos nacen de un archivo vacío.',
  'La constancia vence al talento cuando el talento descansa.',
  'Aprender a programar es aprender a pensar con claridad.',
  'Un error no es un fracaso, es una pista.',
  'Hazlo simple, hazlo funcionar, luego hazlo bonito.',
  'La mejor manera de predecir el futuro es construirlo.',
  'Cada línea de código es una oportunidad para mejorar.',
  'La curiosidad es el primer lenguaje de todo programador.',
  'No se trata de saberlo todo, sino de saber investigar.',
  'La disciplina pesa más que la motivación.',
  'Compartir conocimiento multiplica tu propio aprendizaje.',
  'Los grandes proyectos se construyen con pequeños commits.',
  'La práctica constante supera a los atajos.',
  'Tu único límite es lo que aún no te has atrevido a intentar.',
  'Piensa como usuario, construye como ingeniero.',
  'El éxito es la suma de pequeños esfuerzos repetidos.',
  'Nunca es tarde para aprender algo nuevo.',
  'La claridad también es una forma de elegancia.',
  'Si puedes imaginarlo, puedes programarlo.',
];

export const VERDADES = [
  '¿Cuál fue la última mentira que dijiste?',
  '¿A quién de este grupo le contarías un secreto?',
  '¿Qué red social miras más veces al día?',
  '¿Cuál ha sido tu mayor vergüenza en público?',
  '¿Qué harías si tuvieras 24 horas sin internet?',
  '¿Cuál es tu talento más inútil?',
  '¿A quién del grupo le pedirías ayuda a las 3 de la mañana?',
  '¿Qué canción te da vergüenza que te guste?',
  '¿Cuál fue el último mensaje que borraste?',
  '¿De quién te acordaste hoy sin motivo?',
  '¿Qué compra arrepentida hiciste recientemente?',
  '¿Cuál es tu hábito más raro?',
  '¿Qué harías con tu primer millón?',
  '¿A quién le copiaste la tarea alguna vez?',
  '¿Cuál es tu sueño más absurdo?',
  '¿Qué es lo primero que haces al despertar?',
  '¿Cuál fue la última vez que lloraste y por qué?',
  '¿Qué te da más miedo perder?',
  '¿Cuál es la mentira más común que dices?',
  '¿A quién de aquí elegirías para sobrevivir a un apocalipsis?',
];

export const RETOS = [
  'Escribe un mensaje usando solo emojis.',
  'Manda un audio de 5 segundos cantando.',
  'Cambia tu estado por una frase de BOTCRAFT ACADEMY.',
  'Imita a un personaje durante los próximos 10 minutos.',
  'Escribe un trabalenguas sin equivocarte.',
  'Manda una foto de tu taza favorita.',
  'Cuenta un chiste y no rías.',
  'Escribe una línea de código que imprima tu nombre.',
  'Usa la palabra "algoritmo" en tres mensajes seguidos.',
  'Escribe un piropo sin usar la letra E.',
  'Describe tu día en menos de 10 palabras.',
  'Manda un sticker que te represente.',
  'Escribe el abecedario al revés en 30 segundos.',
  'Dedica una canción a alguien del grupo.',
  'Habla como robot durante tres mensajes.',
  'Escribe un mini haiku sobre programación.',
  'Manda un saludo a alguien que no conozcas del grupo.',
  'Cuenta un secreto inofensivo.',
  'Haz una rata bailarina con el teclado.',
  'Inventa un nombre para un nuevo comando del bot.',
];

export const SHIP_LINES = [
  [0, 15, '💔 Fuerza, ni el algoritmo los ve juntos.'],
  [16, 35, '🧊 Hay cero química... por ahora.'],
  [36, 55, '🤔 Podría funcionar con mucha paciencia.'],
  [56, 75, '💙 Hay algo especial en el aire.'],
  [76, 90, '💞 Se nota la conexión, no lo nieguen.'],
  [91, 100, '💍 ¡Boda ya! BOTCRAFT ACADEMY aprueba esta unión.'],
];

export function randomChiste() {
  return pick(CHISTES);
}
export function randomFrase() {
  return pick(FRASES);
}
export function randomVerdad() {
  return pick(VERDADES);
}
export function randomReto() {
  return pick(RETOS);
}

export function shipPercent(a = '', b = '') {
  const normalized = [String(a).toLowerCase().trim(), String(b).toLowerCase().trim()].sort();
  return hashString(normalized.join('❤')) % 101;
}

export function shipLine(percent) {
  return SHIP_LINES.find(([min, max]) => percent >= min && percent <= max)?.[2] || SHIP_LINES[0][2];
}

export function pptResult(user, bot) {
  if (user === bot) return 'draw';
  const wins = { piedra: 'tijera', papel: 'piedra', tijera: 'papel' };
  return wins[user] === bot ? 'win' : 'lose';
}

export const PPT_EMOJI = { piedra: '🗿', papel: '📄', tijera: '✂️' };
export const DICE_FACES = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
