import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  activities: defineTable({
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
  })
    .index("by_timestamp", ["timestamp"])
    .index("by_source", ["source", "timestamp"])
    .index("by_severity", ["severity", "timestamp"])
    .index("by_type", ["type", "timestamp"]),

  calendarEvents: defineTable({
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
  })
    .index("by_start", ["start"])
    .index("by_type", ["type", "start"])
    .index("by_end", ["end"]),

  tasks: defineTable({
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
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_status", ["status", "updatedAt"])
    .index("by_priority", ["priority", "updatedAt"])
    .index("by_category", ["category", "updatedAt"])
    .index("by_status_category", ["status", "category"])
    .index("by_dueDate", ["dueDate"]),

  contacts: defineTable({
    name: v.string(),
    email: v.optional(v.string()),
    company: v.optional(v.string()),
    role: v.optional(v.string()),
    telegram: v.optional(v.string()),
    discord: v.optional(v.string()),
    notes: v.optional(v.string()),
    lastInteraction: v.optional(v.number()),
    tags: v.optional(v.array(v.string())),
  })
    .index("by_name", ["name"])
    .index("by_company", ["company"])
    .index("by_lastInteraction", ["lastInteraction"]),

  contentDrafts: defineTable({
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
    createdAt: v.number(),
    updatedAt: v.number(),
    scheduledFor: v.optional(v.number()),
    author: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
  })
    .index("by_status", ["status", "updatedAt"])
    .index("by_platform", ["platform", "updatedAt"])
    .index("by_status_platform", ["status", "platform"])
    .index("by_scheduledFor", ["scheduledFor"]),

  ecosystemProducts: defineTable({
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
  })
    .index("by_slug", ["slug"])
    .index("by_status", ["status"])
    .index("by_category", ["category"])
    .index("by_lastUpdated", ["lastUpdated"]),
});
