import { NextResponse } from "next/server";
import { readWorkspaceJson } from "@/lib/workspace";

interface CronJob {
  name: string;
  schedule: string;
  lastRun: string;
  lastStatus: string;
  consecutiveErrors: number;
  enabled: boolean;
}

export async function GET() {
  try {
    const crons = await readWorkspaceJson<CronJob[]>("state/crons.json") ?? [];
    return NextResponse.json({ crons });
  } catch {
    return NextResponse.json({ crons: [] });
  }
}
