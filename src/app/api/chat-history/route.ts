import { NextRequest, NextResponse } from "next/server";
import { workspacePath, readdir, readFile } from "@/lib/workspace";
import { join } from "path";

interface ChatMessage {
  role: string;
  content: string;
  timestamp: string;
  channel: string;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const channel = searchParams.get("channel") || null;
    const limit = Math.min(parseInt(searchParams.get("limit") || "50", 10), 500);
    const offset = parseInt(searchParams.get("offset") || "0", 10);
    const search = searchParams.get("search") || null;

    const transcriptDir = workspacePath("chat", "transcripts");
    let files: string[];
    try {
      files = await readdir(transcriptDir);
    } catch {
      return NextResponse.json({
        messages: [],
        total: 0,
        limit,
        offset,
        hasMore: false,
      });
    }

    const jsonlFiles = files.filter((f) => f.endsWith(".jsonl")).sort();

    const allMessages: ChatMessage[] = [];

    for (const file of jsonlFiles) {
      try {
        const content = await readFile(join(transcriptDir, file), "utf-8");
        const lines = content.split("\n").filter((l) => l.trim());

        for (const line of lines) {
          try {
            const msg = JSON.parse(line) as ChatMessage;
            allMessages.push(msg);
          } catch {
            // Skip malformed lines
          }
        }
      } catch {
        // Skip unreadable files
      }
    }

    // Filter by channel
    let filtered = channel
      ? allMessages.filter((m) => m.channel === channel)
      : allMessages;

    // Filter by search term
    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(
        (m) =>
          m.content.toLowerCase().includes(searchLower) ||
          m.role.toLowerCase().includes(searchLower)
      );
    }

    // Sort by timestamp descending (most recent first)
    filtered.sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    const total = filtered.length;
    const paginated = filtered.slice(offset, offset + limit);

    return NextResponse.json({
      messages: paginated,
      total,
      limit,
      offset,
      hasMore: offset + limit < total,
    });
  } catch {
    return NextResponse.json({
      messages: [],
      total: 0,
      limit: 50,
      offset: 0,
      hasMore: false,
    });
  }
}
