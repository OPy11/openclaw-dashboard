import { NextRequest, NextResponse } from "next/server";
import { readWorkspaceFile, readWorkspaceJson, workspacePath, readdir, stat } from "@/lib/workspace";
import { join } from "path";

interface Agent {
  id: string;
  name: string;
  role: string;
  model: string;
  level: number;
  status: string;
  workspace: string;
  capabilities: string[];
}

interface AgentOutput {
  filename: string;
  content: string;
  modified: string;
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Read agent from registry
    const agents = await readWorkspaceJson<Agent[]>("agents/registry.json") ?? [];
    const agent = agents.find((a) => a.id === id);

    if (!agent) {
      return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }

    // Read SOUL and RULES files
    const soul = await readWorkspaceFile(`agents/${id}/SOUL.md`);
    const rules = await readWorkspaceFile(`agents/${id}/RULES.md`);

    // Read recent outputs
    const outputs: AgentOutput[] = [];
    try {
      const outputDir = workspacePath("shared-context", "agent-outputs", id);
      const files = await readdir(outputDir);
      const recentFiles = files.slice(-10); // Last 10 outputs

      for (const file of recentFiles) {
        try {
          const filePath = join(outputDir, file);
          const fileStat = await stat(filePath);
          const content = await readWorkspaceFile(
            `shared-context/agent-outputs/${id}/${file}`
          );
          if (content) {
            outputs.push({
              filename: file,
              content: content.slice(0, 1000),
              modified: fileStat.mtime.toISOString(),
            });
          }
        } catch {
          // Skip unreadable files
        }
      }
    } catch {
      // Output directory may not exist
    }

    return NextResponse.json({
      agent,
      soul,
      rules,
      outputs,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to load agent details" },
      { status: 500 }
    );
  }
}
