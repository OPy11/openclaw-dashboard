import { NextRequest, NextResponse } from "next/server";
import { workspacePath } from "@/lib/workspace";
import { appendFile, mkdir } from "fs/promises";
import { dirname } from "path";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { message, channel } = body as { message: string; channel: string };

    if (!message || !channel) {
      return NextResponse.json(
        { error: "Both message and channel are required." },
        { status: 400 }
      );
    }

    const queuePath = workspacePath("chat", "queue.jsonl");

    // Ensure directory exists
    await mkdir(dirname(queuePath), { recursive: true });

    const entry = JSON.stringify({
      message,
      channel,
      timestamp: new Date().toISOString(),
      queued: true,
    });

    await appendFile(queuePath, entry + "\n", "utf-8");

    return NextResponse.json({ success: true, queued: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to queue message" },
      { status: 500 }
    );
  }
}
