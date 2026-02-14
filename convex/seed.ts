import { internalMutation } from "./_generated/server";

// Helper: get a timestamp relative to now.
function hoursAgo(hours: number): number {
  return Date.now() - hours * 60 * 60 * 1000;
}

function daysAgo(days: number): number {
  return Date.now() - days * 24 * 60 * 60 * 1000;
}

function daysFromNow(days: number): number {
  return Date.now() + days * 24 * 60 * 60 * 1000;
}

function hoursFromNow(hours: number): number {
  return Date.now() + hours * 60 * 60 * 1000;
}

// Returns a timestamp for a specific hour today (0-23).
function todayAt(hour: number): number {
  const d = new Date();
  d.setHours(hour, 0, 0, 0);
  return d.getTime();
}

// Returns a timestamp for a specific hour on a day offset from today.
function dayAt(dayOffset: number, hour: number): number {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, 0, 0, 0);
  return d.getTime();
}

/**
 * Internal mutation to populate the database with realistic sample data.
 * Run via the Convex dashboard or `npx convex run --no-push seed:default`.
 */
export default internalMutation({
  args: {},
  handler: async (ctx) => {
    // ---------------------------------------------------------------
    // Activities (18 entries)
    // ---------------------------------------------------------------
    const activities: Array<{
      timestamp: number;
      type: string;
      title: string;
      description: string;
      source: "agent" | "user" | "system" | "cron";
      severity: "info" | "warning" | "error" | "success";
      metadata?: Record<string, unknown>;
    }> = [
      {
        timestamp: hoursAgo(0.5),
        type: "deployment",
        title: "Dashboard v0.4.2 deployed",
        description:
          "Successfully deployed the latest dashboard build to production with zero downtime.",
        source: "system",
        severity: "success",
        metadata: { version: "0.4.2", environment: "production" },
      },
      {
        timestamp: hoursAgo(1),
        type: "agent_action",
        title: "Knowledge base indexed",
        description:
          "Agent completed indexing of 342 new documents from the research repository.",
        source: "agent",
        severity: "info",
        metadata: { documentsIndexed: 342, durationMs: 18400 },
      },
      {
        timestamp: hoursAgo(1.5),
        type: "alert",
        title: "High memory usage on worker-03",
        description:
          "Worker node 03 exceeded 90% memory threshold. Auto-scaling triggered.",
        source: "system",
        severity: "warning",
        metadata: { node: "worker-03", memoryPercent: 92 },
      },
      {
        timestamp: hoursAgo(2),
        type: "command",
        title: "Manual content review triggered",
        description:
          "User initiated bulk review of 8 pending content drafts.",
        source: "user",
        severity: "info",
      },
      {
        timestamp: hoursAgo(3),
        type: "cron_job",
        title: "Daily metrics aggregation complete",
        description:
          "Cron job aggregated metrics across all ecosystem products. All health scores updated.",
        source: "cron",
        severity: "success",
        metadata: { productsUpdated: 5, duration: "4.2s" },
      },
      {
        timestamp: hoursAgo(4),
        type: "agent_action",
        title: "Telegram messages processed",
        description:
          "Agent processed 27 incoming Telegram messages, responded to 14, flagged 3 for review.",
        source: "agent",
        severity: "info",
        metadata: { received: 27, responded: 14, flagged: 3 },
      },
      {
        timestamp: hoursAgo(5),
        type: "agent_action",
        title: "Discord community summary generated",
        description:
          "Weekly community summary for Discord compiled. Key topics: governance proposal, new integrations.",
        source: "agent",
        severity: "success",
      },
      {
        timestamp: hoursAgo(6),
        type: "error",
        title: "API rate limit exceeded",
        description:
          "Twitter API rate limit hit during scheduled posting. Retry queued for next window.",
        source: "system",
        severity: "error",
        metadata: { api: "twitter", retryAt: hoursAgo(5) },
      },
      {
        timestamp: hoursAgo(8),
        type: "command",
        title: "Contact list imported",
        description:
          "User imported 12 new contacts from CSV file. Duplicates were merged automatically.",
        source: "user",
        severity: "success",
        metadata: { imported: 12, merged: 2 },
      },
      {
        timestamp: hoursAgo(10),
        type: "agent_action",
        title: "Blog draft auto-generated",
        description:
          "Agent drafted a blog post on 'Decentralized AI Governance' based on recent research notes.",
        source: "agent",
        severity: "info",
        metadata: { wordCount: 1840, topic: "governance" },
      },
      {
        timestamp: hoursAgo(12),
        type: "cron_job",
        title: "Backup completed",
        description:
          "Scheduled backup of all Convex data completed successfully. Snapshot stored in cold storage.",
        source: "cron",
        severity: "success",
        metadata: { sizeBytes: 48200000, tables: 6 },
      },
      {
        timestamp: hoursAgo(14),
        type: "agent_action",
        title: "Newsletter subscribers synced",
        description:
          "Synced newsletter subscriber list with mailing provider. 2,340 active subscribers confirmed.",
        source: "agent",
        severity: "info",
        metadata: { subscribers: 2340, bounced: 12 },
      },
      {
        timestamp: hoursAgo(16),
        type: "alert",
        title: "Unusual login attempt detected",
        description:
          "Multiple failed login attempts from unrecognized IP. Account locked per security policy.",
        source: "system",
        severity: "warning",
        metadata: { ip: "198.51.100.42", attempts: 5 },
      },
      {
        timestamp: hoursAgo(18),
        type: "cron_job",
        title: "Stale task cleanup",
        description:
          "Cron job marked 3 tasks older than 30 days as cancelled. Notifications sent to assignees.",
        source: "cron",
        severity: "info",
        metadata: { tasksCancelled: 3 },
      },
      {
        timestamp: hoursAgo(20),
        type: "command",
        title: "Ecosystem product updated",
        description:
          "User updated the Knowledge Engine product entry with new repository URL and metrics.",
        source: "user",
        severity: "info",
      },
      {
        timestamp: daysAgo(1),
        type: "deployment",
        title: "Telegram Bot v1.8.0 released",
        description:
          "New version of the Telegram bot deployed with improved NLP pipeline and command parsing.",
        source: "system",
        severity: "success",
        metadata: { version: "1.8.0", changelog: "Improved NLP, added /summarize" },
      },
      {
        timestamp: daysAgo(1.5),
        type: "agent_action",
        title: "Sentiment analysis report",
        description:
          "Agent completed weekly sentiment analysis of community channels. Overall sentiment: positive (0.72).",
        source: "agent",
        severity: "success",
        metadata: { sentimentScore: 0.72, channels: ["discord", "telegram"] },
      },
      {
        timestamp: daysAgo(2),
        type: "error",
        title: "Knowledge Engine indexing failure",
        description:
          "Partial indexing failure due to malformed PDF in research corpus. 4 documents skipped.",
        source: "system",
        severity: "error",
        metadata: { skipped: 4, reason: "malformed_pdf" },
      },
    ];

    for (const activity of activities) {
      await ctx.db.insert("activities", activity);
    }

    // ---------------------------------------------------------------
    // Calendar Events (10 entries spanning the current week)
    // ---------------------------------------------------------------
    const calendarEvents: Array<{
      title: string;
      start: number;
      end: number;
      type: "meeting" | "deadline" | "reminder" | "review" | "deployment";
      description?: string;
      color?: string;
      allDay?: boolean;
    }> = [
      {
        title: "Team Standup",
        start: todayAt(9),
        end: todayAt(9) + 30 * 60 * 1000,
        type: "meeting",
        description: "Daily sync with the core team. Review blockers and priorities.",
        color: "#3b82f6",
      },
      {
        title: "Content Review Session",
        start: todayAt(14),
        end: todayAt(15),
        type: "review",
        description: "Review pending blog posts and social media drafts for the week.",
        color: "#8b5cf6",
      },
      {
        title: "Dashboard v0.5 Feature Freeze",
        start: dayAt(1, 0),
        end: dayAt(1, 23),
        type: "deadline",
        description: "All features for v0.5 must be merged by end of day.",
        color: "#ef4444",
        allDay: true,
      },
      {
        title: "Community AMA",
        start: dayAt(2, 18),
        end: dayAt(2, 19),
        type: "meeting",
        description: "Open AMA session on Discord with the community. Topic: 2026 roadmap.",
        color: "#3b82f6",
      },
      {
        title: "Knowledge Engine v2 Demo",
        start: dayAt(2, 11),
        end: dayAt(2, 12),
        type: "review",
        description: "Internal demo of the new Knowledge Engine search and retrieval capabilities.",
        color: "#8b5cf6",
      },
      {
        title: "Newsletter Send",
        start: dayAt(3, 10),
        end: dayAt(3, 10) + 30 * 60 * 1000,
        type: "reminder",
        description: "Weekly newsletter goes out. Confirm final copy before 9am.",
        color: "#f59e0b",
      },
      {
        title: "Staging Deployment - Discord Bot",
        start: dayAt(3, 15),
        end: dayAt(3, 16),
        type: "deployment",
        description: "Deploy Discord bot v2.3.0 to staging for integration testing.",
        color: "#10b981",
      },
      {
        title: "Partner Sync - Arweave Team",
        start: dayAt(4, 16),
        end: dayAt(4, 17),
        type: "meeting",
        description: "Bi-weekly sync with Arweave integration partners.",
        color: "#3b82f6",
      },
      {
        title: "Production Deploy - Dashboard v0.5",
        start: dayAt(5, 10),
        end: dayAt(5, 11),
        type: "deployment",
        description: "Production deployment of Dashboard v0.5 with new ecosystem view.",
        color: "#10b981",
      },
      {
        title: "Sprint Retrospective",
        start: dayAt(5, 14),
        end: dayAt(5, 15),
        type: "review",
        description: "End-of-sprint retro. Review velocity, blockers, and process improvements.",
        color: "#8b5cf6",
      },
    ];

    for (const event of calendarEvents) {
      await ctx.db.insert("calendarEvents", event);
    }

    // ---------------------------------------------------------------
    // Tasks (14 entries)
    // ---------------------------------------------------------------
    const now = Date.now();
    const tasks: Array<{
      title: string;
      description: string;
      status: "pending" | "in_progress" | "completed" | "cancelled";
      priority: "low" | "medium" | "high" | "critical";
      assignee?: string;
      dueDate?: number;
      category: string;
      createdAt: number;
      updatedAt: number;
    }> = [
      {
        title: "Implement real-time activity feed WebSocket",
        description:
          "Replace polling with Convex real-time subscriptions for the activity feed panel.",
        status: "in_progress",
        priority: "high",
        assignee: "OpenClaw Agent",
        dueDate: daysFromNow(2),
        category: "engineering",
        createdAt: daysAgo(3),
        updatedAt: hoursAgo(2),
      },
      {
        title: "Write governance proposal draft",
        description:
          "Draft the initial governance framework proposal for community review.",
        status: "in_progress",
        priority: "critical",
        assignee: "OpenClaw Agent",
        dueDate: daysFromNow(1),
        category: "governance",
        createdAt: daysAgo(5),
        updatedAt: hoursAgo(6),
      },
      {
        title: "Design ecosystem health dashboard",
        description:
          "Create mockups for the ecosystem product health visualization panel.",
        status: "pending",
        priority: "medium",
        assignee: "Design Team",
        dueDate: daysFromNow(5),
        category: "design",
        createdAt: daysAgo(2),
        updatedAt: daysAgo(2),
      },
      {
        title: "Fix Twitter API rate limiting",
        description:
          "Implement exponential backoff and queue system for Twitter API calls to avoid rate limits.",
        status: "pending",
        priority: "high",
        assignee: "OpenClaw Agent",
        dueDate: daysFromNow(1),
        category: "engineering",
        createdAt: daysAgo(1),
        updatedAt: daysAgo(1),
      },
      {
        title: "Update Knowledge Engine embeddings model",
        description:
          "Migrate from text-embedding-ada-002 to text-embedding-3-large for improved retrieval quality.",
        status: "pending",
        priority: "medium",
        dueDate: daysFromNow(7),
        category: "engineering",
        createdAt: daysAgo(4),
        updatedAt: daysAgo(4),
      },
      {
        title: "Prepare community AMA questions",
        description:
          "Compile and organize submitted community questions for the upcoming Discord AMA.",
        status: "pending",
        priority: "medium",
        assignee: "Community Lead",
        dueDate: daysFromNow(2),
        category: "community",
        createdAt: daysAgo(1),
        updatedAt: daysAgo(1),
      },
      {
        title: "Audit contact database for duplicates",
        description:
          "Run deduplication pass on the contacts table. Merge entries with matching emails.",
        status: "completed",
        priority: "low",
        assignee: "OpenClaw Agent",
        category: "operations",
        createdAt: daysAgo(7),
        updatedAt: daysAgo(1),
      },
      {
        title: "Set up monitoring alerts for Telegram bot",
        description:
          "Configure uptime monitoring and error rate alerts for the Telegram bot service.",
        status: "completed",
        priority: "high",
        assignee: "OpenClaw Agent",
        category: "operations",
        createdAt: daysAgo(10),
        updatedAt: daysAgo(3),
      },
      {
        title: "Create onboarding guide for new contributors",
        description:
          "Write a step-by-step onboarding guide covering repo setup, conventions, and workflow.",
        status: "in_progress",
        priority: "medium",
        assignee: "Documentation Team",
        dueDate: daysFromNow(4),
        category: "documentation",
        createdAt: daysAgo(6),
        updatedAt: daysAgo(1),
      },
      {
        title: "Review and merge Discord bot v2.3 PRs",
        description:
          "Review 4 pending pull requests for the Discord bot feature branch.",
        status: "pending",
        priority: "high",
        assignee: "OpenClaw Agent",
        dueDate: daysFromNow(1),
        category: "engineering",
        createdAt: daysAgo(2),
        updatedAt: daysAgo(1),
      },
      {
        title: "Archive inactive ecosystem products",
        description:
          "Move products with no updates in 90+ days to archived status.",
        status: "completed",
        priority: "low",
        assignee: "OpenClaw Agent",
        category: "operations",
        createdAt: daysAgo(14),
        updatedAt: daysAgo(5),
      },
      {
        title: "Integrate LinkedIn posting capability",
        description:
          "Add LinkedIn as a publishing target in the content pipeline. OAuth setup required.",
        status: "pending",
        priority: "low",
        dueDate: daysFromNow(14),
        category: "engineering",
        createdAt: daysAgo(3),
        updatedAt: daysAgo(3),
      },
      {
        title: "Run security audit on Convex functions",
        description:
          "Review all public mutations and queries for auth gaps, input validation, and data leaks.",
        status: "pending",
        priority: "critical",
        assignee: "Security Team",
        dueDate: daysFromNow(3),
        category: "security",
        createdAt: daysAgo(1),
        updatedAt: daysAgo(1),
      },
      {
        title: "Update branding assets for ecosystem page",
        description:
          "Refresh product logos and screenshots used on the public ecosystem directory.",
        status: "cancelled",
        priority: "low",
        category: "design",
        createdAt: daysAgo(20),
        updatedAt: daysAgo(8),
      },
    ];

    for (const task of tasks) {
      await ctx.db.insert("tasks", task);
    }

    // ---------------------------------------------------------------
    // Contacts (8 entries)
    // ---------------------------------------------------------------
    const contacts: Array<{
      name: string;
      email?: string;
      company?: string;
      role?: string;
      telegram?: string;
      discord?: string;
      notes?: string;
      lastInteraction?: number;
      tags?: string[];
    }> = [
      {
        name: "Alex Rivera",
        email: "alex@openclaw.org",
        company: "OpenClaw Foundation",
        role: "Core Contributor",
        telegram: "@alexrivera",
        discord: "alex.rivera",
        notes: "Lead architect for the Knowledge Engine. Available for weekly syncs.",
        lastInteraction: hoursAgo(4),
        tags: ["core-team", "engineering", "knowledge-engine"],
      },
      {
        name: "Priya Sharma",
        email: "priya@arweave.org",
        company: "Arweave",
        role: "Integration Lead",
        telegram: "@priyasharma",
        notes: "Main contact for the Arweave storage integration partnership.",
        lastInteraction: daysAgo(3),
        tags: ["partner", "arweave", "storage"],
      },
      {
        name: "Marcus Chen",
        email: "marcus@openclaw.org",
        company: "OpenClaw Foundation",
        role: "Community Manager",
        discord: "marcus.chen",
        telegram: "@marcusc",
        notes: "Manages Discord and Telegram communities. Runs weekly AMAs.",
        lastInteraction: hoursAgo(8),
        tags: ["core-team", "community"],
      },
      {
        name: "Yuki Tanaka",
        email: "yuki@example.com",
        company: "Independent",
        role: "Security Researcher",
        telegram: "@yukitanaka",
        notes: "Conducts periodic security audits. Freelance engagement, quarterly retainer.",
        lastInteraction: daysAgo(12),
        tags: ["security", "auditor", "contractor"],
      },
      {
        name: "Elena Volkov",
        email: "elena@substack.com",
        company: "Substack",
        role: "Partnership Manager",
        notes: "Exploring newsletter distribution partnership. Follow up after Q1.",
        lastInteraction: daysAgo(20),
        tags: ["partner", "content", "newsletter"],
      },
      {
        name: "Jordan Blake",
        email: "jordan@openclaw.org",
        company: "OpenClaw Foundation",
        role: "Design Lead",
        discord: "jordan.blake",
        notes: "Leads all UI/UX work for the dashboard and public-facing sites.",
        lastInteraction: daysAgo(1),
        tags: ["core-team", "design"],
      },
      {
        name: "Sam Okonkwo",
        telegram: "@samokonkwo",
        discord: "sam.ok",
        role: "Community Contributor",
        notes: "Active contributor in governance discussions. Authored 3 proposals.",
        lastInteraction: daysAgo(5),
        tags: ["community", "governance"],
      },
      {
        name: "Lena Park",
        email: "lena@chainlink.io",
        company: "Chainlink Labs",
        role: "Developer Relations",
        telegram: "@lenapark",
        notes: "Interested in oracle integration for on-chain data feeds.",
        lastInteraction: daysAgo(15),
        tags: ["partner", "oracle", "integration"],
      },
    ];

    for (const contact of contacts) {
      await ctx.db.insert("contacts", contact);
    }

    // ---------------------------------------------------------------
    // Content Drafts (10 entries)
    // ---------------------------------------------------------------
    const contentDrafts: Array<{
      title: string;
      body: string;
      platform:
        | "twitter"
        | "blog"
        | "discord"
        | "telegram"
        | "newsletter"
        | "linkedin";
      status: "draft" | "review" | "approved" | "published" | "rejected";
      createdAt: number;
      updatedAt: number;
      scheduledFor?: number;
      author?: string;
      tags?: string[];
    }> = [
      {
        title: "Decentralized AI Governance: A Framework",
        body: "In this post, we explore the principles behind decentralized governance for AI agent systems. As autonomous agents take on more responsibilities in DAOs and digital organizations, the need for transparent, community-driven oversight becomes paramount...\n\n## Key Principles\n\n1. **Transparency** - All agent actions should be logged and auditable.\n2. **Community Veto** - Critical decisions require community approval.\n3. **Gradual Autonomy** - Agents earn expanded permissions through track record.\n\n(Full article: ~1,800 words)",
        platform: "blog",
        status: "review",
        createdAt: daysAgo(3),
        updatedAt: hoursAgo(6),
        author: "OpenClaw Agent",
        tags: ["governance", "ai", "decentralization"],
      },
      {
        title: "Weekly Update Thread",
        body: "This week at OpenClaw:\n\n- Dashboard v0.4.2 shipped with real-time activity feeds\n- Knowledge Engine indexing 40% faster after embedding model upgrade\n- Community AMA scheduled for Thursday\n- 3 new governance proposals under discussion\n\nWhat are you most excited about? Reply below!",
        platform: "twitter",
        status: "approved",
        createdAt: daysAgo(1),
        updatedAt: hoursAgo(3),
        scheduledFor: hoursFromNow(2),
        author: "OpenClaw Agent",
        tags: ["weekly-update", "community"],
      },
      {
        title: "Discord Announcement: AMA Details",
        body: "Hey everyone! Our bi-weekly AMA is happening this Thursday at 6pm UTC in #community-voice.\n\nTopics:\n- 2026 product roadmap\n- Governance framework proposal\n- Q&A with the core team\n\nDrop your questions below and we'll make sure they get answered!",
        platform: "discord",
        status: "approved",
        createdAt: daysAgo(2),
        updatedAt: daysAgo(1),
        author: "Marcus Chen",
        tags: ["ama", "community", "announcement"],
      },
      {
        title: "Newsletter #14: The Autonomous Agent Stack",
        body: "Welcome to issue #14 of the OpenClaw Newsletter.\n\nThis week we dive deep into what we call the 'Autonomous Agent Stack' - the layered architecture that enables OpenClaw agents to operate reliably across multiple platforms...\n\n## In This Issue\n- The Agent Stack explained\n- Dashboard v0.5 preview\n- Community spotlight: Sam Okonkwo's governance proposals\n- Upcoming events\n\n(Full newsletter: ~2,400 words)",
        platform: "newsletter",
        status: "draft",
        createdAt: daysAgo(1),
        updatedAt: hoursAgo(10),
        author: "OpenClaw Agent",
        tags: ["newsletter", "architecture", "community-spotlight"],
      },
      {
        title: "Telegram Bot Update Notification",
        body: "OpenClaw Telegram Bot has been updated to v1.8.0!\n\nNew features:\n- /summarize - Get summaries of recent discussions\n- Improved natural language understanding\n- Faster response times\n\nTry it out and let us know what you think!",
        platform: "telegram",
        status: "published",
        createdAt: daysAgo(1),
        updatedAt: daysAgo(1),
        author: "OpenClaw Agent",
        tags: ["product-update", "telegram-bot"],
      },
      {
        title: "Knowledge Engine v2 Announcement",
        body: "We're excited to announce Knowledge Engine v2, featuring:\n\n- 3x faster document retrieval\n- Multi-modal search (text + images)\n- Improved relevance ranking\n- API for third-party integrations\n\nBeta access rolling out next week. Sign up at openclaw.org/knowledge-beta",
        platform: "twitter",
        status: "draft",
        createdAt: hoursAgo(5),
        updatedAt: hoursAgo(5),
        author: "OpenClaw Agent",
        tags: ["product-launch", "knowledge-engine"],
      },
      {
        title: "LinkedIn: OpenClaw is Hiring",
        body: "OpenClaw is growing! We're looking for:\n\n- Senior TypeScript Engineer (full-time, remote)\n- Community Manager (part-time, remote)\n- Security Auditor (contract)\n\nWe're building the future of autonomous AI agent infrastructure. If you're passionate about decentralized systems and AI, we'd love to hear from you.\n\nApply at openclaw.org/careers",
        platform: "linkedin",
        status: "review",
        createdAt: daysAgo(2),
        updatedAt: hoursAgo(12),
        author: "Jordan Blake",
        tags: ["hiring", "careers"],
      },
      {
        title: "Blog: Building with Convex and Next.js",
        body: "A technical deep-dive into how we built the OpenClaw Dashboard using Convex as our backend and Next.js for the frontend...\n\n## Why Convex?\n- Real-time subscriptions out of the box\n- TypeScript-first schema and functions\n- Zero-config deployment\n\n## Architecture Overview\n(Full article: ~2,200 words with code examples)",
        platform: "blog",
        status: "draft",
        createdAt: daysAgo(4),
        updatedAt: daysAgo(2),
        author: "Alex Rivera",
        tags: ["technical", "convex", "nextjs", "architecture"],
      },
      {
        title: "Community Governance Vote Reminder",
        body: "Reminder: Voting on Proposal #7 (Agent Autonomy Tiers) closes in 48 hours.\n\nCurrent results:\n- For: 67%\n- Against: 21%\n- Abstain: 12%\n\nMake your voice heard! Vote at openclaw.org/governance/proposal-7",
        platform: "discord",
        status: "published",
        createdAt: daysAgo(3),
        updatedAt: daysAgo(2),
        author: "OpenClaw Agent",
        tags: ["governance", "voting", "community"],
      },
      {
        title: "Twitter Space: Future of AI Agents",
        body: "Join us for a Twitter Space this Friday at 4pm UTC!\n\nTopic: The Future of Autonomous AI Agents\n\nSpeakers:\n- OpenClaw core team\n- Guest: Dr. Sarah Mitchell (AI Ethics, Stanford)\n\nSet your reminder: [link]",
        platform: "twitter",
        status: "rejected",
        createdAt: daysAgo(6),
        updatedAt: daysAgo(4),
        author: "Marcus Chen",
        tags: ["event", "twitter-space", "ai-ethics"],
      },
    ];

    for (const draft of contentDrafts) {
      await ctx.db.insert("contentDrafts", draft);
    }

    // ---------------------------------------------------------------
    // Ecosystem Products (6 entries)
    // ---------------------------------------------------------------
    const ecosystemProducts: Array<{
      name: string;
      slug: string;
      status: "active" | "development" | "concept" | "archived";
      description: string;
      url?: string;
      category: string;
      metrics?: Record<string, unknown>;
      health?: number;
      lastUpdated: number;
    }> = [
      {
        name: "OpenClaw Core",
        slug: "openclaw-core",
        status: "active",
        description:
          "The central agent runtime and orchestration engine. Manages agent lifecycles, task scheduling, and inter-agent communication across all OpenClaw services.",
        url: "https://github.com/openclaw/core",
        category: "infrastructure",
        metrics: {
          uptime: 99.97,
          tasksProcessed: 14280,
          avgLatencyMs: 42,
          activeAgents: 3,
        },
        health: 98,
        lastUpdated: hoursAgo(1),
      },
      {
        name: "OpenClaw Dashboard",
        slug: "dashboard",
        status: "active",
        description:
          "Mission control interface for monitoring and managing the OpenClaw agent ecosystem. Built with Next.js and Convex for real-time updates.",
        url: "https://github.com/openclaw/dashboard",
        category: "frontend",
        metrics: {
          dailyActiveUsers: 24,
          pageViews: 1840,
          version: "0.4.2",
          lighthouseScore: 94,
        },
        health: 92,
        lastUpdated: hoursAgo(0.5),
      },
      {
        name: "Telegram Bot",
        slug: "telegram-bot",
        status: "active",
        description:
          "Autonomous Telegram bot for community interaction, notifications, and command execution. Supports natural language queries and scheduled broadcasts.",
        url: "https://github.com/openclaw/telegram-bot",
        category: "communication",
        metrics: {
          messagesProcessed: 8420,
          activeChats: 156,
          commandsExecuted: 2340,
          version: "1.8.0",
        },
        health: 88,
        lastUpdated: daysAgo(1),
      },
      {
        name: "Discord Bot",
        slug: "discord-bot",
        status: "development",
        description:
          "Multi-functional Discord bot for community management, moderation, and agent-powered Q&A. Version 2.3 adds role-based permissions and thread summaries.",
        url: "https://github.com/openclaw/discord-bot",
        category: "communication",
        metrics: {
          guilds: 3,
          members: 1240,
          commandsExecuted: 5600,
          version: "2.2.1",
        },
        health: 76,
        lastUpdated: daysAgo(2),
      },
      {
        name: "Knowledge Engine",
        slug: "knowledge-engine",
        status: "development",
        description:
          "AI-powered knowledge base with semantic search, document indexing, and retrieval-augmented generation. Supports PDF, markdown, and web content.",
        url: "https://github.com/openclaw/knowledge-engine",
        category: "intelligence",
        metrics: {
          documentsIndexed: 4820,
          queriesPerDay: 340,
          avgRetrievalMs: 120,
          version: "1.9.0",
        },
        health: 82,
        lastUpdated: hoursAgo(3),
      },
      {
        name: "Governance Module",
        slug: "governance-module",
        status: "concept",
        description:
          "On-chain governance framework for community-driven decision making on agent policies, resource allocation, and system upgrades. Integrates with Snapshot and custom voting mechanisms.",
        category: "governance",
        metrics: {
          proposals: 7,
          totalVotes: 342,
        },
        health: 45,
        lastUpdated: daysAgo(5),
      },
    ];

    for (const product of ecosystemProducts) {
      await ctx.db.insert("ecosystemProducts", product);
    }

    return {
      seeded: {
        activities: activities.length,
        calendarEvents: calendarEvents.length,
        tasks: tasks.length,
        contacts: contacts.length,
        contentDrafts: contentDrafts.length,
        ecosystemProducts: ecosystemProducts.length,
      },
    };
  },
});
