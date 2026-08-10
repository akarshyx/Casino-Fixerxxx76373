# Rollers Casino

Rollers Casino is a mobile-friendly Crash game preview built from the imported Telegram casino project, with a local demo wallet and playable round flow.

## Run & Operate

- `pnpm --filter @workspace/rollers-casino run dev` — run the browser casino preview
- `pnpm --filter @workspace/rollers-casino run typecheck` — check the casino frontend
- `pnpm --filter @workspace/rollers-casino run build` — build the casino frontend
- `python -m compileall -q casino_bot` — check the imported Python casino modules
- The browser preview uses play money only. Telegram, NowPayments, and live wallet services remain disabled until their environment configuration is supplied.

## Stack

- pnpm workspace, Node.js 24, TypeScript 5.9
- Browser app: React + Vite
- Imported bot: Python 3.13, python-telegram-bot, Flask, SQLite/JSON persistence
- Browser styling: custom CSS with responsive layouts and animated Crash states

## Where things live

- `artifacts/rollers-casino/src/App.tsx` — playable browser Crash experience and local demo wallet
- `artifacts/rollers-casino/src/index.css` — casino visual system and responsive layout
- `casino_bot/main.py` — imported Telegram bot and game handlers from the GitHub repository
- `casino_bot/crash_server.py` — imported Flask Crash server and balance integration
- `casino_bot/db.py` — imported prediction-market persistence helpers

## Architecture decisions

- The browser preview is intentionally local and demo-only so it can be used without Telegram or payment credentials.
- The original Python bot is preserved as a separate import rather than rewritten into the browser app.
- The Crash preview mirrors the imported game's core loop: betting window, multiplier climb, cashout, crash result, and recent history.

## Product

- Playable Crash round loop with countdown, live multiplier, crash states, betting, cashout, and auto-cashout.
- Demo wallet with add-funds and reset actions.
- Recent crash history, live-room player list, game history, fairness modal, and responsible-play messaging.

## User preferences

_No additional preferences recorded._

## Gotchas

- Do not enable real-money payments or Telegram polling without explicitly configured credentials and a production-safe persistence setup.
- The imported Python bot expects additional external modules/configuration in its original environment; compile checks pass, but the browser preview does not launch the bot.

## Pointers

- The web artifact workflow is `artifacts/rollers-casino: web`.
