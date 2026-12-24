# Weekly View, public demo

Paste a week of team messages, get one clear page: what shipped, what needs you, and what each person finished. All example content is made up.

- `web/`: the page. After a change, run `npm run build`.
- `convex/http.ts`: serves the page and runs `POST /api/week`.
- `convex/lib/claude.ts`: the one Claude call.
- `convex/limits.ts`: 5 tries a person and 50 runs in total a day. Only counts are stored.
- `tests/`: `node tests/fake-claude.mjs` stands in for Claude; `node tests/browser.mjs <folder>` clicks through the page.

Rules: pasted text is never saved or logged. The Claude key lives only in Convex settings (`npx convex env set ANTHROPIC_API_KEY`, which asks for it).

Publish: `CONVEX_DEPLOYMENT=prod:chatty-spider-335 npx convex deploy`. Add `--deployment admin-4ce14:weekly-view-demo:production` to other commands for the live site.

To pause "Show my week": `npx convex env set DAILY_RUNS 0 --deployment admin-4ce14:weekly-view-demo:production`.
