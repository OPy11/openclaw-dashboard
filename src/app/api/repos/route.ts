import { NextResponse } from "next/server";
import { homedir } from "os";
import { resolve } from "path";
import { readdir, stat } from "fs/promises";
import { execSync } from "child_process";
import { join } from "path";

interface Repo {
  name: string;
  path: string;
  branch: string;
  lastCommit: string;
  dirtyFiles: number;
  languages: string[];
}

function execGit(cmd: string, cwd: string): string {
  try {
    return execSync(cmd, { cwd, encoding: "utf-8", timeout: 5000 }).trim();
  } catch {
    return "";
  }
}

function detectLanguages(dir: string): string[] {
  try {
    const output = execSync(
      `ls "${dir}" 2>/dev/null`,
      { encoding: "utf-8", timeout: 3000 }
    ).trim();
    const files = output.split("\n");
    const langs = new Set<string>();

    const extMap: Record<string, string> = {
      "package.json": "JavaScript/TypeScript",
      "tsconfig.json": "TypeScript",
      "Cargo.toml": "Rust",
      "go.mod": "Go",
      "requirements.txt": "Python",
      "pyproject.toml": "Python",
      "Gemfile": "Ruby",
      "pom.xml": "Java",
      "build.gradle": "Java/Kotlin",
      "composer.json": "PHP",
      "mix.exs": "Elixir",
      "Makefile": "Make",
      "Dockerfile": "Docker",
      "flake.nix": "Nix",
      "shell.nix": "Nix",
    };

    for (const file of files) {
      const lang = extMap[file.trim()];
      if (lang) langs.add(lang);
    }

    return Array.from(langs);
  } catch {
    return [];
  }
}

export async function GET() {
  try {
    const projectsDir = resolve(homedir(), "Desktop", "Projects");
    let entries: string[];

    try {
      entries = await readdir(projectsDir);
    } catch {
      return NextResponse.json({ repos: [] });
    }

    const repos: Repo[] = [];

    for (const entry of entries) {
      const dirPath = join(projectsDir, entry);

      try {
        const dirStat = await stat(dirPath);
        if (!dirStat.isDirectory()) continue;

        // Check if .git exists
        const gitPath = join(dirPath, ".git");
        try {
          await stat(gitPath);
        } catch {
          continue; // No .git directory
        }

        // Get branch
        const branch = execGit("git rev-parse --abbrev-ref HEAD", dirPath) || "unknown";

        // Get last commit info
        const lastCommit =
          execGit('git log -1 --format="%H %s" 2>/dev/null', dirPath) || "no commits";

        // Count dirty files
        const statusOutput = execGit("git status --porcelain 2>/dev/null", dirPath);
        const dirtyFiles = statusOutput
          ? statusOutput.split("\n").filter((l) => l.trim()).length
          : 0;

        // Detect languages
        const languages = detectLanguages(dirPath);

        repos.push({
          name: entry,
          path: dirPath,
          branch,
          lastCommit,
          dirtyFiles,
          languages,
        });
      } catch {
        // Skip problematic directories
      }
    }

    // Sort alphabetically
    repos.sort((a, b) => a.name.localeCompare(b.name));

    return NextResponse.json({ repos });
  } catch {
    return NextResponse.json({ repos: [] });
  }
}
