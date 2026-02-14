import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

/**
 * List calendar events, optionally filtered by a date range.
 */
export const list = query({
  args: {
    start: v.optional(v.number()),
    end: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    if (args.start !== undefined && args.end !== undefined) {
      // Fetch events that overlap with the requested range.
      // An event overlaps [rangeStart, rangeEnd] when event.start < rangeEnd AND event.end > rangeStart.
      // We use the by_start index to narrow the scan, then filter in memory.
      const events = await ctx.db
        .query("calendarEvents")
        .withIndex("by_start", (q) => q.lt("start", args.end!))
        .order("asc")
        .collect();

      return events.filter((e) => e.end > args.start!);
    }

    if (args.start !== undefined) {
      const events = await ctx.db
        .query("calendarEvents")
        .withIndex("by_start", (q) => q.gte("start", args.start!))
        .order("asc")
        .collect();
      return events;
    }

    const events = await ctx.db
      .query("calendarEvents")
      .withIndex("by_start")
      .order("asc")
      .collect();
    return events;
  },
});

/**
 * Create a new calendar event.
 */
export const create = mutation({
  args: {
    title: v.string(),
    start: v.number(),
    end: v.number(),
    type: v.union(
      v.literal("meeting"),
      v.literal("deadline"),
      v.literal("reminder"),
      v.literal("review"),
      v.literal("deployment")
    ),
    description: v.optional(v.string()),
    color: v.optional(v.string()),
    allDay: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const id = await ctx.db.insert("calendarEvents", {
      title: args.title,
      start: args.start,
      end: args.end,
      type: args.type,
      description: args.description,
      color: args.color,
      allDay: args.allDay,
    });
    return id;
  },
});

/**
 * Update an existing calendar event.
 */
export const update = mutation({
  args: {
    id: v.id("calendarEvents"),
    title: v.optional(v.string()),
    start: v.optional(v.number()),
    end: v.optional(v.number()),
    type: v.optional(
      v.union(
        v.literal("meeting"),
        v.literal("deadline"),
        v.literal("reminder"),
        v.literal("review"),
        v.literal("deployment")
      )
    ),
    description: v.optional(v.string()),
    color: v.optional(v.string()),
    allDay: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    const existing = await ctx.db.get(id);
    if (!existing) {
      throw new Error(`Calendar event ${id} not found`);
    }

    // Build the patch from only the provided fields.
    const patch: Record<string, unknown> = {};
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
 * Delete a calendar event.
 */
export const remove = mutation({
  args: {
    id: v.id("calendarEvents"),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db.get(args.id);
    if (!existing) {
      throw new Error(`Calendar event ${args.id} not found`);
    }
    await ctx.db.delete(args.id);
    return args.id;
  },
});
