/** Everything the bot says. Keeping the texts in one file makes them easy to change or translate. */

/** The first message, after pressing Start. */
export const greeting = (name) => `Hello, ${name}! I show you what Telegram tells a bot about people.\n\n`
  + 'Send me any message, and I\'ll show you what I can see about you. Forward me somebody else\'s message, and I\'ll show you '
  + 'what I can see about its writer.\n\nIf something is missing in my answer, Telegram didn\'t tell me.';

/** The first line of each answer. The names come from info.js. */
export const TITLES = {
  you: 'This is what Telegram tells me about you:',
  writer: 'This is what Telegram tells me about the writer of this message:',
  hidden: 'The writer of this message hides their account in forwarded messages. So Telegram tells me only this:',
  group: 'This message was written in the name of a group. This is what Telegram tells me about the group:',
  channel: 'This message was written in the name of a channel. This is what Telegram tells me about the channel:',
  unknown: 'Telegram doesn\'t tell me who wrote this message.',
  picked: 'This is what Telegram tells me about the person you picked:',
};

/** What stands in front of each fact, in the order in which the bot shows them. The names come from info.js. */
export const LABELS = {
  id: 'Number (ID)',
  name: 'Name',
  username: 'Username',
  language: 'Language of their app',
  bot: 'Is a bot',
  premium: 'Telegram Premium',
  signature: 'Signed by',
  post: 'Number of the post',
  date: 'Written',
};
/** What stands behind "Is a bot" and "Telegram Premium". If it isn't so, the line is left out. */
export const YES = 'yes';

/** The answer about somebody who hides their account ends with this, above the button. */
export const PICK = 'Do you have a chat with this person? Then press the button below and pick them, and I can tell you more.';
export const PICK_BUTTON = 'Pick the person';
