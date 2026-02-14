import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

/**
 * List recent activities with optional limit and source filter.
 */
export const list = query({
  args: {
    limit: v.optional(v.number()),
    source: v.optional(
      v.union(
        v.literal("agent"),
        v.literal("user"),
        v.literal("system"),
        v.literal("cron")
      )
    ),
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 50;

    if (args.source) {
      const activities = await ctx.db
        .query("activities")
        .withIndex("by_source", (q) => q.eq("source", args.source!))
        .order("desc")
        .take(limit);
      return activities;
    }

    const activities = await ctx.db
      .query("activities")
      .withIndex("by_timestamp")
      .order("desc")
      .take(limit);
    return activities;
  },
});

/**
 * Create a new activity log entry.
 */
export const create = mutation({
  args: {
    timestamp: v.number(),
    type: v.string(),
    title: v.string(),
    description: v.string(),
    source: v.union(
      v.literal("agent"),
      v.literal("user"),
      v.literal("system"),
      v.literal("cron")
    ),
    severity: v.union(
      v.literal("info"),
      v.literal("warning"),
      v.literal("error"),
      v.literal("success")
    ),
    metadata: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    const id = await ctx.db.insert("activities", {
      timestamp: args.timestamp,
      type: args.type,
      title: args.title,
      description: args.description,
      source: args.source,
      severity: args.severity,
      metadata: args.metadata,
    });
    return id;
  },
});

/**
 * Get activities from the last 24 hours, ordered by most recent first.
 */
export const getRecent = query({
  args: {},
  handler: async (ctx) => {
    const twentyFourHoursAgo = Date.now() - 24 * 60 * 60 * 1000;

    const activities = await ctx.db
      .query("activities")
      .withIndex("by_timestamp", (q) => q.gte("timestamp", twentyFourHoursAgo))
      .order("desc")
      .collect();
    return activities;
  },
});
