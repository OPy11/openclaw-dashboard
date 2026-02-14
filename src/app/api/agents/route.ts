import { NextResponse } from "next/server";
import { readWorkspaceJson, readWorkspaceFile } from "@/lib/workspace";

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

interface AgentWithSoul extends Agent {
  soulPreview: string | null;
}

export async function GET() {
  try {
    const agents = await readWorkspaceJson<Agent[]>("agents/registry.json") ?? [];

    const agentsWithSoul: AgentWithSoul[] = await Promise.all(
      agents.map(async (agent) => {
        const soul = await readWorkspaceFile(`agents/${agent.id}/SOUL.md`);
        const soulPreview = soul
          ? soul.slice(0, 300) + (soul.length > 300 ? "..." : "")
          : null;
        return { ...agent, soulPreview };
      })
    );

    return NextResponse.json({ agents: agentsWithSoul });
  } catch {
    return NextResponse.json({ agents: [] });
  }
}
