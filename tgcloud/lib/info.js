/**
 * Finds out whom a message is about, and collects what Telegram tells about them.
 *
 * Telegram leaves out what it doesn't know or doesn't want to tell. Such a fact is `undefined` here, and the answer leaves it out
 * as well.
 */

/**
 * What we know about somebody or something.
 * @typedef {{ id?: number, name?: string, username?: string, language?: string, premium?: boolean, bot?: boolean,
 *   signature?: string, post?: number, date?: number }} Facts `date` is in seconds since 1970, as Telegram counts time
 */

/**
 * The facts about a person or a bot. Telegram describes people in two forms: https://core.telegram.org/bots/api#user for the writer
 * of a message, and https://core.telegram.org/bots/api#shareduser for somebody who was picked with the button. They differ in the
 * name of the number, and the second one has fewer fields.
 */
const person = (user) => ({
  id: user.id ?? user.user_id,
  name: [user.first_name, user.last_name].filter(Boolean).join(' '), // many people have no last name
  username: user.username,
  language: user.language_code, // the language that the person's Telegram app is set to, for example "de"
  premium: user.is_premium,
  bot: user.is_bot,
});

/** The facts about a group or a channel: https://core.telegram.org/bots/api#chat */
const place = (chat) => ({ id: chat.id, name: chat.title, username: chat.username });

/**
 * The facts about a forwarded message. Telegram tells where it came from in one of four forms:
 * https://core.telegram.org/bots/api#messageorigin
 */
function readOrigin(origin) {
  const { type, date, author_signature: signature } = origin;
  switch (type) {
    case 'user':
      return { about: 'writer', facts: { ...person(origin.sender_user), date } };
    // This person has chosen that forwarded messages don't lead to their account.
    case 'hidden_user':
      return { about: 'hidden', facts: { name: origin.sender_user_name, date } };
    // In groups, some people can write in the name of the group itself or of a channel. Telegram then doesn't say who it was.
    case 'chat':
      return { about: origin.sender_chat.type === 'channel' ? 'channel' : 'group', facts: { ...place(origin.sender_chat), signature, date } };
    // A post in a channel. Channels can add the name of the person who wrote it, the "signature".
    case 'channel':
      return { about: 'channel', facts: { ...place(origin.chat), signature, post: origin.message_id, date } };
    // Telegram may invent a fifth form one day.
    default:
      return { about: 'unknown', facts: { date } };
  }
}

/**
 * Read a message.
 *
 * @param {object} message what Telegram sent: https://core.telegram.org/bots/api#message
 * @returns {{ about: 'you' | 'writer' | 'hidden' | 'group' | 'channel' | 'unknown' | 'picked', facts: Facts }}
 */
export function readMessage(message) {
  // The owner has picked somebody with our button. The button allows only one person at a time.
  if (message.users_shared) return { about: 'picked', facts: person(message.users_shared.users[0]) };
  // The date of a forwarded message is the one when it was first written, and not when it was forwarded.
  if (message.forward_origin) return readOrigin(message.forward_origin);
  return { about: 'you', facts: { ...person(message.from), date: message.date } };
}
