import { NextResponse } from "next/server";
import { readWorkspaceFile } from "@/lib/workspace";

interface ContentItem {
  title: string;
  url: string | null;
  platform: string;
  description: string;
}

interface Stages {
  draft: ContentItem[];
  review: ContentItem[];
  approved: ContentItem[];
  published: ContentItem[];
}

function parseContentItem(line: string): ContentItem | null {
  const trimmed = line.replace(/^[-*]\s+/, "").trim();
  if (!trimmed) return null;

  // Try parsing `[title](url) - platform - description`
  const linkMatch = trimmed.match(
    /^\[([^\]]+)\]\(([^)]+)\)\s*[-–]\s*([^-–]+)\s*[-–]\s*(.+)$/
  );
  if (linkMatch) {
    return {
      title: linkMatch[1].trim(),
      url: linkMatch[2].trim(),
      platform: linkMatch[3].trim(),
      description: linkMatch[4].trim(),
    };
  }

  // Try parsing `[title](url) - platform` (no description)
  const linkShortMatch = trimmed.match(
    /^\[([^\]]+)\]\(([^)]+)\)\s*[-–]\s*(.+)$/
  );
  if (linkShortMatch) {
    return {
      title: linkShortMatch[1].trim(),
      url: linkShortMatch[2].trim(),
      platform: linkShortMatch[3].trim(),
      description: "",
    };
  }

  // Try parsing `title | platform | description`
  const pipeMatch = trimmed.split("|").map((s) => s.trim());
  if (pipeMatch.length >= 2) {
    return {
      title: pipeMatch[0],
      url: null,
      platform: pipeMatch[1],
      description: pipeMatch[2] || "",
    };
  }

  // Fallback: treat whole line as title
  return {
    title: trimmed,
    url: null,
    platform: "unknown",
    description: "",
  };
}

function parseSectionItems(content: string, sectionName: string): ContentItem[] {
  const regex = new RegExp(
    `## ${sectionName}\\b[^\\n]*\\n([\\s\\S]*?)(?=\\n## |$)`,
    "i"
  );
  const match = content.match(regex);
  if (!match) return [];

  const sectionBody = match[1];
  const items: ContentItem[] = [];

  for (const line of sectionBody.split("\n")) {
    const trimmed = line.trim();
    if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
      const item = parseContentItem(trimmed);
      if (item) items.push(item);
    }
  }

  return items;
}

export async function GET() {
  try {
    const content = await readWorkspaceFile("content/queue.md");

    if (!content) {
      const emptyStages: Stages = {
        draft: [],
        review: [],
        approved: [],
        published: [],
      };
      return NextResponse.json({
        stages: emptyStages,
        counts: { draft: 0, review: 0, approved: 0, published: 0 },
      });
    }

    const stages: Stages = {
      draft: parseSectionItems(content, "Draft"),
      review: parseSectionItems(content, "Review"),
      approved: parseSectionItems(content, "Approved"),
      published: parseSectionItems(content, "Published"),
    };

    const counts = {
      draft: stages.draft.length,
      review: stages.review.length,
      approved: stages.approved.length,
      published: stages.published.length,
    };

    return NextResponse.json({ stages, counts });
  } catch {
    return NextResponse.json({
      stages: { draft: [], review: [], approved: [], published: [] },
      counts: { draft: 0, review: 0, approved: 0, published: 0 },
    });
  }
}
