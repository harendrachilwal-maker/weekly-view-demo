import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// The only thing this app stores: how many runs were used today. Never any pasted text or result.
export default defineSchema({
  runs: defineTable({
    day: v.string(), // "YYYY-MM-DD" (UTC)
    who: v.string(), // a scrambled visitor address that changes daily, or "everyone"
    count: v.number(),
  })
    .index("by_day_and_who", ["day", "who"]),
});
