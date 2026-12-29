# Message Info

[![Tests](https://github.com/opentgbots/message-info/actions/workflows/tests.yml/badge.svg)](https://github.com/opentgbots/message-info/actions/workflows/tests.yml)

A Telegram bot that shows what Telegram tells a bot about people. Send it a message, and it shows your number (ID), your name, your
username, the language of your app and the date. Forward it somebody else's message, and it shows what Telegram tells about the
writer.

- **Your own copy.** The bot runs in your own free Cloudflare account and answers only you.
- **English and Italian.** The bot answers in Italian if your Telegram app is set to Italian, and otherwise in English.
- **It stores nothing that you send.** The only thing kept is what every [OpenTgBots](https://github.com/opentgbots) bot needs: the
  Telegram number of its owner, and for two days the numbers of the messages it has handled, but not their text.
- **It asks nobody else.** It shows only what Telegram sends along with your message, and looks nothing up.

## Install it

Open-Source Bots, the Telegram bot that installs this one, is in development. Until it is public, a command installs the bot from
a computer: see [the steps](https://github.com/opentgbots/app/blob/main/docs/INSTALL.md), and use the folder of this repo.

## What is in here

| File | What it does |
| --- | --- |
| `bot.json` | Describes the bot: what it stores, which websites it contacts, who can use it |
| `tgcloud/handlers/message.js` | Runs for every message |
| `tgcloud/lib/info.js` | Finds out whom a message is about, and what Telegram tells about them |
| `tgcloud/lib/answer.js` | Puts the answer together, with the button for picking a person |
| `tgcloud/lib/texts.js` | Everything the bot says |
| `tgcloud/lib/texts-it.js` | The same in Italian |
| `tgcloud/lib/language.js` | Picks the language of the person's Telegram app. Here you add another one |
| `tests/` | Tests that run without Telegram |

## Limits

- **People can hide their account in forwarded messages.** Telegram then passes on only their name, and the bot says so. If you have
  a chat with the person, you can pick them with a button, and the bot shows their number, name and username.
- If something is missing in an answer, Telegram didn't send it. Not everybody has a username, for example.
- An album counts as several messages, so it gets several answers.

## Change it

You need [Node.js](https://nodejs.org) 22.15 or newer, and nothing else.

    npm test
    node ../app/shared/contract/check.mjs .      # with the app repo next to this one

The rules for bots are in [the bot contract](https://github.com/opentgbots/app/blob/main/shared/contract/CONTRACT.md).

## Licence

AGPL-3.0-or-later. If you change the bot and let other people use it, you must offer them your changed code.
