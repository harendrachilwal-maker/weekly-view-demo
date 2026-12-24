import { internalMutation } from "./_generated/server";
import { v } from "convex/values";

export const PER_PERSON = 5;
const EVERYONE = "everyone";
const today = () => new Date().toISOString().slice(0, 10);

// Counts a run before Claude is called, in one step, so many clicks at once can't slip past a limit.
export const take = internalMutation({
  args: { who: v.string(), total: v.number() },
  returns: v.object({ ok: v.boolean(), reason: v.optional(v.string()), left: v.number(), day: v.string() }),
  handler: async (ctx, { who, total }) => {
    const day = today();
    const row = (name: string) =>
      ctx.db.query("runs").withIndex("by_day_and_who", (q) => q.eq("day", day).eq("who", name)).unique();
    const mine = await row(who);
    const all = await row(EVERYONE);
    const used = mine?.count ?? 0;
    if (used >= PER_PERSON) return { ok: false, reason: "person", left: 0, day };
    if ((all?.count ?? 0) >= total) return { ok: false, reason: "everyone", left: PER_PERSON - used, day };
    if (mine) await ctx.db.patch("runs", mine._id, { count: used + 1 });
    else await ctx.db.insert("runs", { day, who, count: 1 });
    if (all) await ctx.db.patch("runs", all._id, { count: all.count + 1 });
    else await ctx.db.insert("runs", { day, who: EVERYONE, count: 1 });
    return { ok: true, left: PER_PERSON - used - 1, day };
  },
});

// Gives the visitor's try back when the run failed on our side. The daily total stays counted, as a cost guard.
export const giveBack = internalMutation({
  args: { who: v.string(), day: v.string() },
  returns: v.null(),
  handler: async (ctx, { who, day }) => {
    const mine = await ctx.db.query("runs").withIndex("by_day_and_who", (q) => q.eq("day", day).eq("who", who)).unique();
    if (mine && mine.count > 0) await ctx.db.patch("runs", mine._id, { count: mine.count - 1 });
    return null;
  },
});

// Daily: removes counts from earlier days.
export const tidy = internalMutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    const old = await ctx.db.query("runs").withIndex("by_day_and_who", (q) => q.lt("day", today())).take(1000);
    for (const r of old) await ctx.db.delete("runs", r._id);
    return null;
  },
});
