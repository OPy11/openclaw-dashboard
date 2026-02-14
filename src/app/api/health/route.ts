import { NextResponse } from "next/server";
import { WORKSPACE } from "@/lib/workspace";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    uptime: process.uptime(),
    timestamp: Date.now(),
    memoryUsage: process.memoryUsage(),
    workspace: WORKSPACE,
  });
}
