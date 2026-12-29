/** Tests for the languages: every language has the same texts, and the bot picks the right one. */

import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import { textsFor } from '../tgcloud/lib/language.js';
import * as english from '../tgcloud/lib/texts.js';
import * as italian from '../tgcloud/lib/texts-it.js';
import { calls } from './fake-sdk.mjs';

// The bot imports 'sdk', which doesn't exist on this computer. This tells Node to use our stand-in instead.
registerHooks({
  resolve: (name, context, next) => next(name === 'sdk' ? new URL('./fake-sdk.mjs', import.meta.url).href : name, context),
});
const { default: onMessage } = await import('../tgcloud/handlers/message.js');

/**
 * The names and kinds of everything in a file with texts, in their order. A forgotten text would otherwise appear as "undefined", and only to
 * people who use this language.
 */
const shapeOf = (texts) => Object.entries(texts).flatMap(([name, value]) => (
  typeof value === 'object' ? Object.entries(value).map(([key, one]) => `${name}.${key}: ${typeof one}`) : [`${name}: ${typeof value}`]));

test('no text is missing in Italian', () => {
  assert.deepEqual(shapeOf(italian), shapeOf(english));
});

test('the language of the Telegram app decides, and English is for all others', () => {
  for (const code of ['it', 'it-CH']) assert.equal(textsFor({ language_code: code }), italian, code);
  for (const code of ['en', 'de', 'pt-br', 'constructor', '', undefined]) assert.equal(textsFor({ language_code: code }), english, String(code));
});

/** Write to the bot with an Italian app, and return its answer. */
async function write(content) {
  calls.length = 0;
  await onMessage({ message_id: 1, date: 1000, from: { id: 1, first_name: 'Anna', language_code: 'it' }, chat: { id: 1, type: 'private' }, ...content });
  return calls.at(-1).parameters;
}

test('the bot answers in Italian, in the language of the owner and not of the writer', async () => {
  assert.match((await write({ text: '/start' })).text, /^Ciao, Anna! Ti mostro/);
  const bob = { id: 2, is_bot: true, first_name: 'Bob', language_code: 'en' };
  assert.equal((await write({ text: 'hi', forward_origin: { type: 'user', date: 0, sender_user: bob } })).text,
    `${italian.TITLES.writer}\n\nNumero (ID): <code>2</code>\nNome: Bob\nLingua dell'app: en\nÈ un bot: sì`);
  const hidden = await write({ text: 'hi', forward_origin: { type: 'hidden_user', date: 1000, sender_user_name: 'Bob' } });
  assert.equal(hidden.reply_markup.keyboard[0][0].text, italian.PICK_BUTTON);
});
