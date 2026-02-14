import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

/**
 * List contacts with optional search term (searches name, email, company, role).
 */
export const list = query({
  args: {
    search: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const contacts = await ctx.db
      .query("contacts")
      .withIndex("by_name")
      .order("asc")
      .collect();

    if (!args.search) {
      return contacts;
    }

    const term = args.search.toLowerCase();
    return contacts.filter((contact) => {
      const searchable = [
        contact.name,
        contact.email,
        contact.company,
        contact.role,
        contact.telegram,
        contact.discord,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return searchable.includes(term);
    });
  },
});

/**
 * Create a new contact.
 */
export const create = mutation({
  args: {
    name: v.string(),
    email: v.optional(v.string()),
    company: v.optional(v.string()),
    role: v.optional(v.string()),
    telegram: v.optional(v.string()),
    discord: v.optional(v.string()),
    notes: v.optional(v.string()),
    lastInteraction: v.optional(v.number()),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const id = await ctx.db.insert("contacts", {
      name: args.name,
      email: args.email,
      company: args.company,
      role: args.role,
      telegram: args.telegram,
      discord: args.discord,
      notes: args.notes,
      lastInteraction: args.lastInteraction,
      tags: args.tags,
    });
    return id;
  },
});

/**
 * Update an existing contact (partial update).
 */
export const update = mutation({
  args: {
    id: v.id("contacts"),
    name: v.optional(v.string()),
    email: v.optional(v.string()),
    company: v.optional(v.string()),
    role: v.optional(v.string()),
    telegram: v.optional(v.string()),
    discord: v.optional(v.string()),
    notes: v.optional(v.string()),
    lastInteraction: v.optional(v.number()),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    const existing = await ctx.db.get(id);
    if (!existing) {
      throw new Error(`Contact ${id} not found`);
    }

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
