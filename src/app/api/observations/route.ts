import { NextResponse } from "next/server";
import { readWorkspaceFile } from "@/lib/workspace";

interface Observation {
  timestamp: string;
  content: string;
}

export async function GET() {
  try {
    const raw = await readWorkspaceFile("state/observations.md");

    if (!raw) {
      return NextResponse.json({ observations: [] });
    }

    const observations: Observation[] = [];
    const sections = raw.split(/^### /m).filter((s) => s.trim());

    for (const section of sections) {
      const newlineIndex = section.indexOf("\n");
      if (newlineIndex === -1) continue;

      const timestamp = section.slice(0, newlineIndex).trim();
      const content = section.slice(newlineIndex + 1).trim();

      if (timestamp && content) {
        observations.push({ timestamp, content });
      }
    }

    return NextResponse.json({ observations });
  } catch {
    return NextResponse.json({ observations: [] });
  }
}
