import { defineApp } from "convex/server";
import { v } from "convex/values";

// Settings, kept on the server only. Enter them with `npx convex env set NAME`, never in a file here.
//   ANTHROPIC_API_KEY  the Claude key. Without it, "Show my week" says it isn't ready; the example still works.
//   VISITOR_SALT       a random secret used to scramble visitor addresses for the tries-per-person limit
//   DAILY_RUNS         optional: total runs a day for everyone (default 50). 0 pauses "Show my week".
const app = defineApp({
  env: {
    ANTHROPIC_API_KEY: v.optional(v.string()),
    ANTHROPIC_BASE_URL: v.optional(v.string()), // tests only: points at a stand-in for Claude on this Mac
    VISITOR_SALT: v.optional(v.string()),
    DAILY_RUNS: v.optional(v.string()),
  },
});

export default app;
