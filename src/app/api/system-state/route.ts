import { NextResponse } from "next/server";
import { readWorkspaceJson } from "@/lib/workspace";

interface Server {
  name: string;
  host: string;
  port: number;
  status: string;
  lastCheck: string;
}

interface BranchCheck {
  repo: string;
  branch: string;
  behind: number;
  ahead: number;
  lastCheck: string;
}

export async function GET() {
  try {
    const servers = await readWorkspaceJson<Server[]>("state/servers.json") ?? [];
    const branches = await readWorkspaceJson<BranchCheck[]>("state/branch-check.json") ?? [];

    return NextResponse.json({ servers, branches });
  } catch {
    return NextResponse.json({ servers: [], branches: [] });
  }
}
