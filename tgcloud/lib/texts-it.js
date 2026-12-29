/** Everything the bot says, in Italian. The names are the same as in texts.js, and language.js picks the right file. */

/** The first message, after pressing Start. */
export const greeting = (name) => `Ciao, ${name}! Ti mostro che cosa dice Telegram a un bot sulle persone.\n\n`
  + 'Mandami un messaggio qualsiasi e ti mostro che cosa vedo di te. Inoltrami il messaggio di qualcun altro e ti mostro '
  + 'che cosa vedo di chi l\'ha scritto.\n\nSe nella mia risposta manca qualcosa, è perché Telegram non me l\'ha detto.';

/** The first line of each answer. The names come from info.js. */
export const TITLES = {
  you: 'Ecco che cosa mi dice Telegram di te:',
  writer: 'Ecco che cosa mi dice Telegram di chi ha scritto questo messaggio:',
  hidden: 'Chi ha scritto questo messaggio nasconde il proprio account nei messaggi inoltrati. Per questo Telegram mi dice solo:',
  group: 'Questo messaggio è stato scritto a nome di un gruppo. Ecco che cosa mi dice Telegram del gruppo:',
  channel: 'Questo messaggio è stato scritto a nome di un canale. Ecco che cosa mi dice Telegram del canale:',
  unknown: 'Telegram non mi dice chi ha scritto questo messaggio.',
  picked: 'Ecco che cosa mi dice Telegram della persona che hai scelto:',
};

/** What stands in front of each fact, in the order in which the bot shows them. The names come from info.js. */
export const LABELS = {
  id: 'Numero (ID)',
  name: 'Nome',
  username: 'Nome utente',
  language: 'Lingua dell\'app',
  bot: 'È un bot',
  premium: 'Telegram Premium',
  signature: 'Firmato da',
  post: 'Numero del post',
  date: 'Scritto',
};
/** What stands behind "È un bot" and "Telegram Premium". If it isn't so, the line is left out. */
export const YES = 'sì';

/** The answer about somebody who hides their account ends with this, above the button. */
export const PICK = 'Hai una chat con questa persona? Allora premi il pulsante qui sotto e scegli la persona: così posso dirti di più.';
export const PICK_BUTTON = 'Scegli la persona';
