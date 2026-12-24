# Weekly View, public demo

Paste a week of team messages and get one clear page: what shipped, what needs you, and what each person finished.

Try it: https://chatty-spider-335.convex.site (no login). All example content is made up. Please change real names before pasting.

## How it works

- `web/`: the page. After a change, run `npm run build`.
- `convex/http.ts`: serves the page and runs `POST /api/week`.
- `convex/lib/claude.ts`: the one call to Claude, by Anthropic.
- `convex/limits.ts`: 12,000 characters a paste, 5 tries a person and 50 runs in total a day.
- `tests/`: `node tests/fake-claude.mjs` stands in for Claude; `node tests/browser.mjs <folder>` clicks through the page.

## Privacy

Pasted text is never saved or logged here. Only run counts are stored, with a scrambled visitor address that changes daily. Anthropic reads the text to make the view and may keep it for up to 30 days, or longer in some cases.

## Run your own

You need a Convex account and a Claude API key. Neither belongs in this repo.

1. `npm install`, then `npx convex dev`
2. `npx convex env set ANTHROPIC_API_KEY` (it asks for the key)
3. `openssl rand -hex 32 | npx convex env set VISITOR_SALT`
4. `npx convex deploy`, then set the same two values with `--prod`

To pause "Show my week", set `DAILY_RUNS` to `0`.
