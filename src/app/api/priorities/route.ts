import { NextResponse } from "next/server";
import { readWorkspaceFile } from "@/lib/workspace";

export async function GET() {
  try {
    const content = await readWorkspaceFile("shared-context/priorities.md");

    if (!content) {
      return NextResponse.json({ content: "", priorities: [] });
    }

    // Parse list items (lines starting with - or * or numbered)
    const priorities: string[] = [];
    for (const line of content.split("\n")) {
      const trimmed = line.trim();
      if (
        trimmed.startsWith("- ") ||
        trimmed.startsWith("* ") ||
        /^\d+\.\s/.test(trimmed)
      ) {
        const item = trimmed.replace(/^[-*]\s+/, "").replace(/^\d+\.\s+/, "");
        if (item) priorities.push(item);
      }
    }

    return NextResponse.json({ content, priorities });
  } catch {
    return NextResponse.json({ content: "", priorities: [] });
  }
}
