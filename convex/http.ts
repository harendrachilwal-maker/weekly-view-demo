import Anthropic from "@anthropic-ai/sdk";
import { httpRouter } from "convex/server";
import { env, httpAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { makeView } from "./lib/claude";
import { FILES } from "./lib/files";

// The public demo: one page, its style and script, and POST /api/week, which runs Claude on pasted text.
// Pasted text lives only in memory while a request runs. Never store it, log it or put it in an error.
const MAX_CHARS = 12_000;

const SAFE = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "x-frame-options": "DENY",
  "content-security-policy":
    "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
};

const http = httpRouter();

for (const [path, file] of Object.entries(FILES)) {
  http.route({
    path,
    method: "GET",
    handler: httpAction(async () =>
      new Response(file.body, { headers: { "content-type": file.type, "cache-control": "public, max-age=300", ...SAFE } })),
  });
}

const answer = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store", ...SAFE } });
const problem = (status: number, code: string, message: string, extra = {}) => answer(status, { error: code, message, ...extra });

// A one-way scramble of the visitor's address. It changes daily and can't be turned back without the server's secret.
async function scramble(secret: string, address: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const day = new Date().toISOString().slice(0, 10);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(`${day}|${address}`)));
  return Array.from(sig.slice(0, 16), (b) => b.toString(16).padStart(2, "0")).join("");
}

// Phones and homes get a whole block of IPv6 addresses, so count the block (first four groups) as one visitor.
function visitor(ip: string | null | undefined): string {
  if (!ip) return "unknown";
  if (!ip.includes(":") || ip.includes(".")) return ip;
  const [head, tail] = ip.split("::");
  const a = head ? head.split(":") : [], b = tail ? tail.split(":") : [];
  const full = tail === undefined ? a : [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill("0"), ...b];
  return full.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "")).join(":");
}

http.route({
  path: "/api/week",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    // Only this page may call it from a browser.
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return problem(415, "bad-request", "Please use the page to send messages.");
    const site = request.headers.get("sec-fetch-site");
    if (site && site !== "same-origin") return problem(403, "bad-request", "Please use the page to send messages.");
    if (Number(request.headers.get("content-length") ?? 0) > 100_000) return problem(413, "too-long", "That's too long. Please keep it under 12,000 characters.");

    let messages = "";
    try {
      const body = await request.json();
      if (typeof body?.messages === "string") messages = body.messages.trim();
    } catch {
      return problem(400, "bad-request", "That didn't arrive properly. Please try again.");
    }
    // Checked before anything is counted, so these never use up a try.
    if (!messages) return problem(400, "empty", "Paste a few team messages first.");
    if (messages.length > MAX_CHARS) return problem(413, "too-long", "That's too long. Please keep it under 12,000 characters.");
    if (messages.length < 40) return problem(400, "too-short", "That's a bit short. Paste at least a few messages.");

    const key = env.ANTHROPIC_API_KEY, salt = env.VISITOR_SALT;
    if (!key || !salt) return problem(503, "not-ready", "This part isn't switched on yet. The example still works.");

    const setting = Number(env.DAILY_RUNS || "50");
    const total = Number.isFinite(setting) ? setting : 50;
    const { ip } = await ctx.meta.getRequestMetadata();
    const who = await scramble(salt, visitor(ip));
    const turn = await ctx.runMutation(internal.limits.take, { who, total });
    if (!turn.ok) {
      return turn.reason === "person"
        ? problem(429, "person-limit", "You've used your 5 tries for today. Please come back tomorrow.", { left: 0 })
        : problem(429, "daily-limit", "The demo has reached its limit for today. Please come back tomorrow. The example still works.");
    }

    try {
      const result = await makeView(key, messages);
      if (result.kind === "view") return answer(200, { view: result.view, left: turn.left });
      if (result.kind === "not-updates") return problem(422, "not-updates", "I couldn't find any team updates in that text. Try messages about who did what this week.", { left: turn.left });
      if (result.kind === "declined") return problem(422, "declined", "Claude declined to read that text. Please try different messages.", { left: turn.left });
      return problem(422, "too-much", "There was too much in there for one page. Try a shorter set of messages.", { left: turn.left });
    } catch (e) {
      // Log only what kind of failure it was, never the error itself: it could carry pasted text.
      const kind = e instanceof Anthropic.APIConnectionTimeoutError ? "timeout"
        : e instanceof Anthropic.APIError ? `claude ${e.status ?? "connection"}` : "unexpected";
      console.error(`Run failed: ${kind}`);
      await ctx.runMutation(internal.limits.giveBack, { who, day: turn.day });
      // 503, not 502: the network in front of Convex replaces a 502 with its own bare error page.
      return problem(503, "failed", "Claude couldn't finish that one. This try wasn't counted. Please try again in a minute.", { left: turn.left + 1 });
    }
  }),
});

export default http;
