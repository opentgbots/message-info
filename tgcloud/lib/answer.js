/** Puts the answer to a message together: the text, and the button for picking a person if it is needed. */

import { readMessage } from './info.js';
import { textsFor } from './language.js';

/**
 * We send texts with a few marks from HTML, the language of web pages: https://core.telegram.org/bots/api#html-style
 * In it, these three characters have a meaning. Somebody may have them in their name, so we write them in the way that shows
 * them as they are.
 */
const plain = (text) => String(text).replace(/[&<>]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[character]);

/** Text in this form is copied when somebody taps it. */
const copyable = (text) => `<code>${plain(text)}</code>`;

/**
 * A date that Telegram shows in the language and the time zone of whoever reads it. We couldn't do that ourselves, because no bot
 * is told where its owner lives. "Dt" means: the date in long form, and hours and minutes. Older Telegram apps show the text
 * inside instead, so that one names its time zone.
 * https://core.telegram.org/bots/api#date-time-entity-formatting
 */
function date(seconds) {
  // JavaScript counts in thousandths of a second. toISOString gives "2026-12-28T18:05:00.000Z", in the time zone UTC.
  const [day, time] = new Date(seconds * 1000).toISOString().split('T');
  return `<tg-time unix="${seconds}" format="Dt">${day} ${time.slice(0, 5)} UTC</tg-time>`;
}

/** How each kind of fact is written. Whatever isn't listed here is shown as it is. The second value is the word for "yes". */
const WRITE = {
  id: copyable,
  username: (name) => `@${plain(name)}`, // Telegram turns this into a link to the person, group or channel
  bot: (_, yes) => yes,
  premium: (_, yes) => yes,
  date,
};

/**
 * The button that lets the owner pick somebody from their chats. It stands where the keyboard is normally. The answer comes back as
 * a message with `users_shared`. Without the last two lines of the request, Telegram would tell only the number.
 * https://core.telegram.org/bots/api#keyboardbuttonrequestusers
 */
const pickKeyboard = (text) => ({
  keyboard: [[{
    text,
    request_users: {
      request_id: 1, // Telegram wants a number for every such button. We have only one
      user_is_bot: false, // show only people
      request_name: true,
      request_username: true,
    },
  }]],
  resize_keyboard: true, // as small as one button needs
  one_time_keyboard: true, // makes room for the normal keyboard after it was pressed
});

/**
 * Answer a message.
 *
 * @param {object} message what Telegram sent: https://core.telegram.org/bots/api#message
 * @returns {object} what to send back, apart from the chat: https://core.telegram.org/bots/api#sendmessage
 */
export function answer(message) {
  const { about, facts } = readMessage(message);
  // The language of the owner, who reads the answer, and not of whoever wrote a forwarded message.
  const { LABELS, PICK, PICK_BUTTON, TITLES, YES, greeting } = textsFor(message.from);
  const settings = {
    parse_mode: 'HTML',
    // Somebody may have a web address as their name. Telegram shouldn't show a preview of that website.
    link_preview_options: { is_disabled: true },
    // Our button stays until it is taken away. So every answer that doesn't need it takes it away.
    reply_markup: about === 'hidden' ? pickKeyboard(PICK_BUTTON) : { remove_keyboard: true },
  };

  // Telegram sends "/start" when someone presses the Start button. Any other command, such as "/help", gets the same answer. If
  // the owner forwards a message that begins with "/", they want to know who wrote it.
  if (about === 'you' && message.text?.startsWith('/')) return { ...settings, text: greeting(plain(message.from.first_name)) };

  // Go through the labels, because they have the right order. What Telegram didn't send is empty and gets no line. Neither does
  // "Is a bot" for people, where Telegram sends `false`.
  const lines = Object.keys(LABELS).filter((fact) => facts[fact])
    .map((fact) => `${LABELS[fact]}: ${(WRITE[fact] ?? plain)(facts[fact], YES)}`);
  const parts = [TITLES[about], lines.join('\n'), about === 'hidden' ? PICK : ''];
  return { ...settings, text: parts.filter(Boolean).join('\n\n') };
}
