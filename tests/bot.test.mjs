/** Tests for the bot. Run them with: npm test */

import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { beforeEach, test } from 'node:test';
import { LABELS, PICK, PICK_BUTTON, TITLES } from '../tgcloud/lib/texts.js';
import { calls } from './fake-sdk.mjs';

// The bot imports 'sdk', which doesn't exist on this computer. This tells Node to use our stand-in instead.
registerHooks({
  resolve: (name, context, next) => next(name === 'sdk' ? new URL('./fake-sdk.mjs', import.meta.url).href : name, context),
});
// The bot has to be loaded after that, so this can't be a normal import line at the top.
const { default: onMessage } = await import('../tgcloud/handlers/message.js');

beforeEach(() => { calls.length = 0; });

// Everybody here is invented. The objects have the form that Telegram's documentation describes. The numbers are very large on
// purpose, because Telegram warns that some programming languages would damage them.
const ANN = { id: 9000000000001, is_bot: false, first_name: 'Ann', last_name: 'Example', username: 'ann_example', language_code: 'de', is_premium: true };
const BOB = { id: 9000000000002, is_bot: false, first_name: 'Bob' };
/** 28 December 2026, 18:05 UTC, in seconds since 1970. The owner's own message is a day younger than the forwarded ones. */
const THEN = Date.UTC(2026, 11, 28, 18, 5) / 1000;
const NOW = THEN + 24 * 60 * 60;
/** How a date must arrive at Telegram: with the exact second for new apps, and as a text for old ones. */
const WRITTEN = `Written: <tg-time unix="${THEN}" format="Dt">2026-12-28 18:05 UTC</tg-time>`;

/** Send the bot a message from Ann, and return its only answer. */
async function write(message) {
  calls.length = 0;
  await onMessage({ message_id: 7, date: NOW, from: ANN, chat: { id: ANN.id, type: 'private', first_name: 'Ann' }, ...message });
  assert.equal(calls.length, 1);
  const [{ method, parameters }] = calls;
  assert.equal(method, 'sendMessage');
  assert.equal(parameters.chat_id, ANN.id);
  assert.equal(parameters.parse_mode, 'HTML');
  assert.equal(parameters.link_preview_options.is_disabled, true);
  // Whatever happens: no answer shows a fact that Telegram didn't send.
  assert.doesNotMatch(parameters.text, /undefined|null|NaN|\[object/);
  return parameters;
}
/** Forward a message from `origin`, and return the lines of the answer. */
const forward = async (origin, message = { text: 'hi' }) => (await write({ ...message, forward_origin: { date: THEN, ...origin } })).text.split('\n');

test('greets the owner, and answers other commands in the same way', async () => {
  for (const text of ['/start', '/start abc', '/help']) assert.match((await write({ text })).text, /^Hello, Ann!.*\n\nSend me/);
});

test('shows the owner everything that Telegram tells about them', async () => {
  const { text } = await write({ text: 'hi' });
  assert.deepEqual(text.split('\n'), [
    TITLES.you, '',
    'Number (ID): <code>9000000000001</code>', 'Name: Ann Example', 'Username: @ann_example', 'Language of their app: de', 'Telegram Premium: yes',
    `Written: <tg-time unix="${NOW}" format="Dt">2026-12-29 18:05 UTC</tg-time>`,
  ]);
});

test('any kind of message will do, not only text', async () => {
  for (const message of [{ sticker: {} }, { photo: [], caption: '/start' }, { voice: {} }]) {
    assert.ok((await write(message)).text.startsWith(TITLES.you));
  }
});

test('a forwarded message shows its writer, and when it was written', async () => {
  assert.deepEqual(await forward({ type: 'user', sender_user: { ...ANN, id: 9000000000003, username: 'other', is_premium: undefined, language_code: undefined } }), [
    TITLES.writer, '', 'Number (ID): <code>9000000000003</code>', 'Name: Ann Example', 'Username: @other', WRITTEN,
  ]);
});

test('what Telegram didn\'t send is left out', async () => {
  assert.deepEqual(await forward({ type: 'user', sender_user: BOB }), [TITLES.writer, '', 'Number (ID): <code>9000000000002</code>', 'Name: Bob', WRITTEN]);
});

test('a forwarded message from a bot says so', async () => {
  const lines = await forward({ type: 'user', sender_user: { id: 9000000000004, is_bot: true, first_name: 'Helper', username: 'invented_bot' } });
  assert.deepEqual(lines.slice(3), ['Name: Helper', 'Username: @invented_bot', 'Is a bot: yes', WRITTEN]);
});

test('a forwarded command is about its writer, and no command for us', async () => {
  assert.equal((await forward({ type: 'user', sender_user: BOB }, { text: '/start' }))[0], TITLES.writer);
});

test('says plainly that somebody hides their account, and offers a button to pick them', async () => {
  const { text, reply_markup: { keyboard, one_time_keyboard: once } } = await write({ text: 'hi', forward_origin: { type: 'hidden_user', sender_user_name: 'Cleo', date: THEN } });
  assert.deepEqual(text.split('\n'), [TITLES.hidden, '', 'Name: Cleo', WRITTEN, '', PICK]);
  assert.match(TITLES.hidden, /hides their account/);
  assert.equal(once, true);
  assert.deepEqual(keyboard, [[{ text: PICK_BUTTON, request_users: { request_id: 1, user_is_bot: false, request_name: true, request_username: true } }]]);
});

test('shows the person who was picked with the button', async () => {
  const pick = (user) => write({ users_shared: { request_id: 1, users: [user] } });
  assert.deepEqual((await pick({ user_id: 9000000000005, first_name: 'Cleo', last_name: 'Example', username: 'cleo' })).text.split('\n'),
    [TITLES.picked, '', 'Number (ID): <code>9000000000005</code>', 'Name: Cleo Example', 'Username: @cleo']);
  // The documentation promises only the number.
  assert.deepEqual((await pick({ user_id: 9000000000005 })).text.split('\n'), [TITLES.picked, '', 'Number (ID): <code>9000000000005</code>']);
});

test('every other answer takes the button away again', async () => {
  const others = [
    { text: '/start' }, { text: 'hi' }, { users_shared: { request_id: 1, users: [{ user_id: 5 }] } },
    { forward_origin: { type: 'user', sender_user: BOB, date: THEN } },
  ];
  for (const message of others) assert.deepEqual((await write(message)).reply_markup, { remove_keyboard: true });
});

test('a message in the name of a group or channel shows the group or channel', async () => {
  const group = { id: -1001000000001, type: 'supergroup', title: 'Garden club', username: 'garden' };
  assert.deepEqual(await forward({ type: 'chat', sender_chat: group, author_signature: 'Boss' }), [
    TITLES.group, '', 'Number (ID): <code>-1001000000001</code>', 'Name: Garden club', 'Username: @garden', 'Signed by: Boss', WRITTEN,
  ]);
  assert.equal((await forward({ type: 'chat', sender_chat: { ...group, type: 'channel' } }))[0], TITLES.channel);
});

test('a post from a channel shows the channel and the number of the post', async () => {
  const chat = { id: -1001000000002, type: 'channel', title: 'News' };
  assert.deepEqual(await forward({ type: 'channel', chat, message_id: 42 }), [
    TITLES.channel, '', 'Number (ID): <code>-1001000000002</code>', 'Name: News', 'Number of the post: 42', WRITTEN,
  ]);
});

test('a new kind of origin, which this bot doesn\'t know, is no accident', async () => {
  assert.deepEqual(await forward({ type: 'something_new' }), [TITLES.unknown, '', WRITTEN]);
});

test('names can contain anything', async () => {
  const name = '<b>&amp; "Bob"</code>';
  const shown = '&lt;b&gt;&amp;amp; "Bob"&lt;/code&gt;';
  assert.ok((await forward({ type: 'user', sender_user: { ...BOB, first_name: name } })).includes(`Name: ${shown}`));
  assert.ok((await forward({ type: 'hidden_user', sender_user_name: name })).includes(`Name: ${shown}`));
  assert.ok((await write({ text: '/start', from: { ...ANN, first_name: name } })).text.startsWith(`Hello, ${shown}!`));
});

test('every fact has a label, and every kind of answer a title', () => {
  // info.js and texts.js share these names. A typing mistake would silently leave a line out.
  assert.deepEqual(Object.keys(LABELS), ['id', 'name', 'username', 'language', 'bot', 'premium', 'signature', 'post', 'date']);
  assert.deepEqual(Object.keys(TITLES).sort(), ['channel', 'group', 'hidden', 'picked', 'unknown', 'writer', 'you']);
});
