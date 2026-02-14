import { NextRequest, NextResponse } from "next/server";
import { readWorkspaceFile, readWorkspaceJson, workspacePath, readdir } from "@/lib/workspace";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    // Check if ecosystem directory exists
    const ecosystemDir = workspacePath("ecosystem", slug);
    let files: string[];
    try {
      files = await readdir(ecosystemDir);
    } catch {
      return NextResponse.json(
        { error: "Ecosystem project not found" },
        { status: 404 }
      );
    }

    const basePath = `ecosystem/${slug}`;

    // Read known files
    const overview = await readWorkspaceFile(`${basePath}/overview.md`);
    const brand = await readWorkspaceFile(`${basePath}/brand.md`);
    const metrics = await readWorkspaceJson<Record<string, unknown>>(`${basePath}/metrics.json`);

    // Read any additional files in the directory
    const additionalFiles: Record<string, string | null> = {};
    for (const file of files) {
      if (
        file !== "overview.md" &&
        file !== "brand.md" &&
        file !== "metrics.json"
      ) {
        if (file.endsWith(".md") || file.endsWith(".txt")) {
          additionalFiles[file] = await readWorkspaceFile(`${basePath}/${file}`);
        } else if (file.endsWith(".json")) {
          additionalFiles[file] = await readWorkspaceJson(`${basePath}/${file}`) as string | null;
        }
      }
    }

    return NextResponse.json({
      slug,
      overview,
      brand,
      metrics,
      files: files,
      additionalFiles,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to load ecosystem data" },
      { status: 500 }
    );
  }
}
