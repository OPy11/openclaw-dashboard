import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

/**
 * List content drafts with optional status and platform filters.
 */
export const list = query({
  args: {
    status: v.optional(
      v.union(
        v.literal("draft"),
        v.literal("review"),
        v.literal("approved"),
        v.literal("published"),
        v.literal("rejected")
      )
    ),
    platform: v.optional(
      v.union(
        v.literal("twitter"),
        v.literal("blog"),
        v.literal("discord"),
        v.literal("telegram"),
        v.literal("newsletter"),
        v.literal("linkedin")
      )
    ),
  },
  handler: async (ctx, args) => {
    if (args.status && args.platform) {
      const drafts = await ctx.db
        .query("contentDrafts")
        .withIndex("by_status_platform", (q) =>
          q.eq("status", args.status!).eq("platform", args.platform!)
        )
        .collect();
      return drafts;
    }

    if (args.status) {
      const drafts = await ctx.db
        .query("contentDrafts")
        .withIndex("by_status", (q) => q.eq("status", args.status!))
        .order("desc")
        .collect();
      return drafts;
    }

    if (args.platform) {
      const drafts = await ctx.db
        .query("contentDrafts")
        .withIndex("by_platform", (q) => q.eq("platform", args.platform!))
        .order("desc")
        .collect();
      return drafts;
    }

    const drafts = await ctx.db
      .query("contentDrafts")
      .order("desc")
      .collect();
    return drafts;
  },
});

/**
 * Create a new content draft.
 */
export const create = mutation({
  args: {
    title: v.string(),
    body: v.string(),
    platform: v.union(
      v.literal("twitter"),
      v.literal("blog"),
      v.literal("discord"),
      v.literal("telegram"),
      v.literal("newsletter"),
      v.literal("linkedin")
    ),
    status: v.union(
      v.literal("draft"),
      v.literal("review"),
      v.literal("approved"),
      v.literal("published"),
      v.literal("rejected")
    ),
    scheduledFor: v.optional(v.number()),
    author: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const id = await ctx.db.insert("contentDrafts", {
      title: args.title,
      body: args.body,
      platform: args.platform,
      status: args.status,
      createdAt: now,
      updatedAt: now,
      scheduledFor: args.scheduledFor,
      author: args.author,
      tags: args.tags,
    });
    return id;
  },
});

/**
 * Update an existing content draft (for status changes, edits, etc.).
 */
export const update = mutation({
  args: {
    id: v.id("contentDrafts"),
    title: v.optional(v.string()),
    body: v.optional(v.string()),
    platform: v.optional(
      v.union(
        v.literal("twitter"),
        v.literal("blog"),
        v.literal("discord"),
        v.literal("telegram"),
        v.literal("newsletter"),
        v.literal("linkedin")
      )
    ),
    status: v.optional(
      v.union(
        v.literal("draft"),
        v.literal("review"),
        v.literal("approved"),
        v.literal("published"),
        v.literal("rejected")
      )
    ),
    scheduledFor: v.optional(v.number()),
    author: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    const existing = await ctx.db.get(id);
    if (!existing) {
      throw new Error(`Content draft ${id} not found`);
    }

    const patch: Record<string, unknown> = { updatedAt: Date.now() };
    for (const [key, value] of Object.entries(fields)) {
      if (value !== undefined) {
        patch[key] = value;
      }
    }

    await ctx.db.patch(id, patch);
    return id;
  },
});

/**
 * Get content draft counts grouped by status.
 */
export const getByStatus = query({
  args: {},
  handler: async (ctx) => {
    const allDrafts = await ctx.db.query("contentDrafts").collect();

    const counts: Record<string, number> = {
      draft: 0,
      review: 0,
      approved: 0,
      published: 0,
      rejected: 0,
      total: allDrafts.length,
    };

    for (const draft of allDrafts) {
      counts[draft.status]++;
    }

    return counts;
  },
});
