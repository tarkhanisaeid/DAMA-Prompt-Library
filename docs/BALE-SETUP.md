# DAMA Prompt Bot — setup
The adapter targets the Telegram-style Bale Bot API at https://tapi.bale.ai/bot<TOKEN>/<method>. Verify current official Bale documentation, endpoint, payload, chat ID type and webhook behavior before activation; live compatibility has not been tested.

Required Worker secrets: BALE_TOKEN, BALE_WEBHOOK_SECRET (random URL-safe 32+ characters), ADMIN_TOKEN. Configure BALE_CHANNEL_ID and PUBLIC_BASE_URL for the intended channel and HTTPS site. Never commit tokens or paste them in chat. Register webhook only after deploying and testing with a dedicated test bot; use /api/bale/<secret> as callback. Grant the bot posting rights only in the intended test channel initially.

Commands: /start, /help, /categories, /latest, /search phrase, /c category, /p DP-001. Only published prompts are returned. Text and site links only; images are on the site. Admin publication requires confirmation and sends the saved published version, not unsaved edits. No scheduled sends.

Acceptance: invalid webhook secret rejected; unauthorized admin rejected; drafts never returned; private chat commands; Persian search; long message splitting; channel permission errors; link correctness; retries and duplicate delivery; rate limits. Implement persistent deduplication and rate limiting before production. No bot registration, webhook, messages or deployment performed by this commit.
