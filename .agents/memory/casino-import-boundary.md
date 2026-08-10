---
name: Casino import boundary
description: Boundary between the imported Telegram casino bot and the browser Crash preview.
---

The imported casino repository contains a large Telegram bot plus payment and wallet integrations. The browser preview should remain a local play-money experience unless live credentials, webhook configuration, and production-safe persistence are intentionally added.

**Why:** The original bot cannot safely be made live by guessing secrets or exposing payment behavior in a preview. Keeping the browser surface demo-only provides a usable repair without creating accidental financial functionality.

**How to apply:** Preserve `casino_bot/` as the imported source. Treat `artifacts/rollers-casino/` as the user-facing browser app, and add real service connections only as an explicit follow-up with the required integrations and environment configuration.