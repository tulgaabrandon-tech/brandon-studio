# Handoff: where BrandOn Studio stands (30 Nov 2026)

Read `CLAUDE.md` first. This file is what the earlier chat sessions knew that the code does not say.

## What the app is
Internal project management tool for Brand On Creative House. Single HTML app built from `src/*.js` modules by `build.py`:
- `python build.py` builds `public/index.html` (hosted: Supabase + Telegram), deployed by Vercel from the `workspace` folder (`vercel.json` serves `public`).
- `python build.py claude` builds `dist-claude/index.html` (the Claude artifact version with sample data).
- `deck/` is the crew-meeting presentation (`python build.py claude && python deck/build.py`).

Team: PMs Suvdaa and Reka, designers Tulgaa and Khongoroo, videographers Jerry and Tumku, Nomin in management (overview only). Finance access: Suvdaa, Tulgaa, Nomin.
Look: Adobe Spectrum 2 (`src/spectrum.css` on top of `src/style.css`), frame modeled on Adobe apps. Mongolian by default, English switch.

## Hosted setup (done)
- Supabase project `ievncrvmjilpcybekxoe` (Sydney). `supabase/schema.sql` and the GRANT lines are run.
- Logins: studio `downloads.brandon@gmail.com`, finance `brandoncreativehouse@gmail.com`. Sign-up is off.
- `public/config.js` holds the URL, publishable key, emails and bot username (all safe to commit).
- Vercel deploys on every push to `main`.
- Telegram bot `@BrandOn_Flow_Bot`.
- Edge functions got random names in the dashboard:
  - `rapid-api` = `supabase/functions/notify` (JWT verification on)
  - `clever-handler` = `supabase/functions/telegram` (JWT verification OFF)
- Secrets set: TELEGRAM_BOT_TOKEN, TELEGRAM_SECRET, APP_URL. setWebhook points at `clever-handler`. The bot replies.

## Not yet confirmed
1. Database webhook on table `docs` (Insert, Update) calling `rapid-api`.
2. Linking a Telegram account from the app (profile, "Telegram холбох", Start).
3. A test task producing a Telegram notification.

## Waiting
- Group bot: code is in `notify` and `telegram` (posts to `TELEGRAM_GROUP_ID`; bot answers `/id` in groups). To finish: deploy both functions, add the bot to the group, send `/id`, save the secret, test. The user paused this.
- Smart bot (run the tool from chat in Mongolian Cyrillic, Latin-script Mongolian and English, with confirm buttons): after launch, needs an AI API key and payment method.
- Google Calendar one-way push: discussed, not started.
- Repo is public; recommended making it private.

## Just built (30 Nov)
Feedback without Drive: images upload straight to the private Storage bucket `work` (`supabase/storage.sql`), videos are YouTube links that play in the viewer with timestamped notes, timeline markers and J/K/L keys. Code: `src/media.js`, plus edits in `views.js`, `actions.js`, `core.js` (`data-keep` in morph, YouTube in `parseLink`). Tested with a mocked YouTube player only: check a real Unlisted video once live.

## Rules that keep coming up
- Never use em dashes anywhere (code comments, UI copy, docs, commits). `build.py` asserts this.
- Never put secrets in chat or in the repo: bot token, studio password, finance code, database password, service_role or secret keys. The user pastes those into Supabase directly.
- The user's finance data never goes into git.
- The user is new to Supabase and Vercel: give click-by-click steps.
- Commit messages end with the Co-Authored-By line for Claude.
