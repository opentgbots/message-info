/**
 * Runs for every message the owner sends to the bot.
 *
 * The app has already checked who is writing, so only the owner's messages arrive here. When someone becomes the owner, the
 * first message is "/start".
 */

// `sdk` is provided by the place where the bot runs. `api` talks to Telegram.
import { api } from 'sdk';
import { answer } from '../lib/answer.js';

/**
 * @param {object} message what Telegram sent: https://core.telegram.org/bots/api#message
 */
export default async function (message) {
  await api.sendMessage({ chat_id: message.chat.id, ...answer(message) });
}
