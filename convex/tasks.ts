import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

/**
 * List tasks with optional status and category filters.
 */
export const list = query({
  args: {
    status: v.optional(
      v.union(
        v.literal("pending"),
        v.literal("in_progress"),
        v.literal("completed"),
        v.literal("cancelled")
      )
    ),
    category: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (args.status && args.category) {
      const tasks = await ctx.db
        .query("tasks")
        .withIndex("by_status_category", (q) =>
          q.eq("status", args.status!).eq("category", args.category!)
        )
        .collect();
      return tasks;
    }

    if (args.status) {
      const tasks = await ctx.db
        .query("tasks")
        .withIndex("by_status", (q) => q.eq("status", args.status!))
        .order("desc")
        .collect();
      return tasks;
    }

    if (args.category) {
      const tasks = await ctx.db
        .query("tasks")
        .withIndex("by_category", (q) => q.eq("category", args.category!))
        .order("desc")
        .collect();
      return tasks;
    }

    const tasks = await ctx.db
      .query("tasks")
      .order("desc")
      .collect();
    return tasks;
  },
});

/**
 * Create a new task.
 */
export const create = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    status: v.union(
      v.literal("pending"),
      v.literal("in_progress"),
      v.literal("completed"),
      v.literal("cancelled")
    ),
    priority: v.union(
      v.literal("low"),
      v.literal("medium"),
      v.literal("high"),
      v.literal("critical")
    ),
    assignee: v.optional(v.string()),
    dueDate: v.optional(v.number()),
    category: v.string(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const id = await ctx.db.insert("tasks", {
      title: args.title,
      description: args.description,
      status: args.status,
      priority: args.priority,
      assignee: args.assignee,
      dueDate: args.dueDate,
      category: args.category,
      createdAt: now,
      updatedAt: now,
    });
    return id;
  },
});

/**
 * Update an existing task (partial update).
 */
export const update = mutation({
  args: {
    id: v.id("tasks"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    status: v.optional(
      v.union(
        v.literal("pending"),
        v.literal("in_progress"),
        v.literal("completed"),
        v.literal("cancelled")
      )
    ),
    priority: v.optional(
      v.union(
        v.literal("low"),
        v.literal("medium"),
        v.literal("high"),
        v.literal("critical")
      )
    ),
    assignee: v.optional(v.string()),
    dueDate: v.optional(v.number()),
    category: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    const existing = await ctx.db.get(id);
    if (!existing) {
      throw new Error(`Task ${id} not found`);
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
 * Get task counts grouped by status.
 */
export const getStats = query({
  args: {},
  handler: async (ctx) => {
    const allTasks = await ctx.db.query("tasks").collect();

    const stats = {
      pending: 0,
      in_progress: 0,
      completed: 0,
      cancelled: 0,
      total: allTasks.length,
    };

    for (const task of allTasks) {
      stats[task.status]++;
    }

    return stats;
  },
});
