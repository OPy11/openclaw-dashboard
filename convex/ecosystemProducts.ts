import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

/**
 * List all ecosystem products.
 */
export const list = query({
  args: {},
  handler: async (ctx) => {
    const products = await ctx.db
      .query("ecosystemProducts")
      .withIndex("by_lastUpdated")
      .order("desc")
      .collect();
    return products;
  },
});

/**
 * Get a single ecosystem product by its slug.
 */
export const getBySlug = query({
  args: {
    slug: v.string(),
  },
  handler: async (ctx, args) => {
    const product = await ctx.db
      .query("ecosystemProducts")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    return product;
  },
});

/**
 * Create a new ecosystem product.
 */
export const create = mutation({
  args: {
    name: v.string(),
    slug: v.string(),
    status: v.union(
      v.literal("active"),
      v.literal("development"),
      v.literal("concept"),
      v.literal("archived")
    ),
    description: v.string(),
    url: v.optional(v.string()),
    category: v.string(),
    metrics: v.optional(v.any()),
    health: v.optional(v.number()),
    lastUpdated: v.number(),
  },
  handler: async (ctx, args) => {
    // Ensure slug uniqueness.
    const existing = await ctx.db
      .query("ecosystemProducts")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    if (existing) {
      throw new Error(`Product with slug "${args.slug}" already exists`);
    }

    const id = await ctx.db.insert("ecosystemProducts", {
      name: args.name,
      slug: args.slug,
      status: args.status,
      description: args.description,
      url: args.url,
      category: args.category,
      metrics: args.metrics,
      health: args.health,
      lastUpdated: args.lastUpdated,
    });
    return id;
  },
});

/**
 * Update an existing ecosystem product.
 */
export const update = mutation({
  args: {
    id: v.id("ecosystemProducts"),
    name: v.optional(v.string()),
    slug: v.optional(v.string()),
    status: v.optional(
      v.union(
        v.literal("active"),
        v.literal("development"),
        v.literal("concept"),
        v.literal("archived")
      )
    ),
    description: v.optional(v.string()),
    url: v.optional(v.string()),
    category: v.optional(v.string()),
    metrics: v.optional(v.any()),
    health: v.optional(v.number()),
    lastUpdated: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    const existing = await ctx.db.get(id);
    if (!existing) {
      throw new Error(`Ecosystem product ${id} not found`);
    }

    // If slug is changing, ensure uniqueness of the new slug.
    if (fields.slug && fields.slug !== existing.slug) {
      const conflict = await ctx.db
        .query("ecosystemProducts")
        .withIndex("by_slug", (q) => q.eq("slug", fields.slug!))
        .unique();
      if (conflict) {
        throw new Error(`Product with slug "${fields.slug}" already exists`);
      }
    }

    const patch: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(fields)) {
      if (value !== undefined) {
        patch[key] = value;
      }
    }

    // Auto-update lastUpdated if not explicitly set.
    if (!patch.lastUpdated) {
      patch.lastUpdated = Date.now();
    }

    await ctx.db.patch(id, patch);
    return id;
  },
});
