import { NextRequest, NextResponse } from "next/server";
import { workspacePath, readdir, stat, readFile } from "@/lib/workspace";
import { join, relative } from "path";

interface MatchLine {
  line: number;
  content: string;
}

interface SearchResult {
  file: string;
  matches: MatchLine[];
  score: number;
}

async function walkDir(dir: string): Promise<string[]> {
  const results: string[] = [];

  try {
    const entries = await readdir(dir);

    for (const entry of entries) {
      // Skip hidden directories and common non-content directories
      if (entry.startsWith(".") || entry === "node_modules") continue;

      const fullPath = join(dir, entry);
      try {
        const fileStat = await stat(fullPath);

        if (fileStat.isDirectory()) {
          const subResults = await walkDir(fullPath);
          results.push(...subResults);
        } else if (
          entry.endsWith(".md") ||
          entry.endsWith(".json") ||
          entry.endsWith(".txt")
        ) {
          results.push(fullPath);
        }
      } catch {
        // Skip inaccessible entries
      }
    }
  } catch {
    // Skip inaccessible directories
  }

  return results;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");

    if (!query || query.trim().length === 0) {
      return NextResponse.json({
        results: [],
        query: "",
        total: 0,
      });
    }

    const queryLower = query.toLowerCase();
    const queryTerms = queryLower.split(/\s+/).filter((t) => t.length > 0);
    const wsRoot = workspacePath();

    const files = await walkDir(wsRoot);
    const results: SearchResult[] = [];

    for (const filePath of files) {
      try {
        const content = await readFile(filePath, "utf-8");
        const lines = content.split("\n");
        const matches: MatchLine[] = [];

        for (let i = 0; i < lines.length; i++) {
          const lineLower = lines[i].toLowerCase();
          if (queryTerms.some((term) => lineLower.includes(term))) {
            matches.push({
              line: i + 1,
              content: lines[i].slice(0, 500), // Truncate long lines
            });
          }
        }

        if (matches.length > 0) {
          // Score: more matches = higher score, bonus for filename match
          const relativePath = relative(wsRoot, filePath);
          const filenameLower = relativePath.toLowerCase();
          let score = matches.length;

          // Bonus for filename matching query terms
          for (const term of queryTerms) {
            if (filenameLower.includes(term)) {
              score += 5;
            }
          }

          // Bonus for exact phrase match in content
          if (content.toLowerCase().includes(queryLower)) {
            score += 3;
          }

          results.push({
            file: relativePath,
            matches: matches.slice(0, 20), // Limit matches per file
            score,
          });
        }
      } catch {
        // Skip unreadable files
      }
    }

    // Sort by score descending
    results.sort((a, b) => b.score - a.score);

    // Limit to 50 results
    const limited = results.slice(0, 50);

    return NextResponse.json({
      results: limited,
      query,
      total: limited.length,
    });
  } catch {
    return NextResponse.json({
      results: [],
      query: "",
      total: 0,
    });
  }
}
