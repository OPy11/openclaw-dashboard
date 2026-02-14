import { NextResponse } from "next/server";
import { workspacePath, readdir, readFile } from "@/lib/workspace";
import { join } from "path";

interface Client {
  name: string;
  status: string;
  contacts: string;
  lastInteraction: string;
  nextAction: string;
  filename: string;
  body: string;
}

function parseFrontmatter(content: string): {
  data: Record<string, string>;
  body: string;
} {
  const data: Record<string, string> = {};

  if (!content.startsWith("---")) {
    return { data, body: content };
  }

  const parts = content.split("---");
  if (parts.length < 3) {
    return { data, body: content };
  }

  // parts[0] is empty (before first ---), parts[1] is frontmatter, rest is body
  const frontmatter = parts[1];
  const body = parts.slice(2).join("---").trim();

  for (const line of frontmatter.split("\n")) {
    const colonIndex = line.indexOf(":");
    if (colonIndex === -1) continue;
    const key = line.slice(0, colonIndex).trim();
    const value = line.slice(colonIndex + 1).trim();
    if (key) {
      // Remove surrounding quotes if present
      data[key] = value.replace(/^["']|["']$/g, "");
    }
  }

  return { data, body };
}

export async function GET() {
  try {
    const clientsDir = workspacePath("clients");
    let files: string[];

    try {
      files = await readdir(clientsDir);
    } catch {
      return NextResponse.json({ clients: [] });
    }

    const mdFiles = files.filter((f) => f.endsWith(".md"));
    const clients: Client[] = [];

    for (const file of mdFiles) {
      try {
        const content = await readFile(join(clientsDir, file), "utf-8");
        const { data, body } = parseFrontmatter(content);

        clients.push({
          name: data.name || file.replace(".md", ""),
          status: data.status || "unknown",
          contacts: data.contacts || "",
          lastInteraction: data.lastInteraction || "",
          nextAction: data.nextAction || "",
          filename: file,
          body,
        });
      } catch {
        // Skip unreadable files
      }
    }

    return NextResponse.json({ clients });
  } catch {
    return NextResponse.json({ clients: [] });
  }
}
