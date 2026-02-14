import { NextRequest, NextResponse } from "next/server";
import { readWorkspaceJson, workspacePath } from "@/lib/workspace";
import { writeFile } from "fs/promises";

interface SuggestedTask {
  id: string;
  title: string;
  reasoning: string;
  nextAction: string;
  priority: string;
  effort: string;
  category: string;
  status: string;
  createdAt: string;
}

export async function GET() {
  try {
    const tasks =
      (await readWorkspaceJson<SuggestedTask[]>("state/suggested-tasks.json")) ?? [];
    return NextResponse.json({ tasks });
  } catch {
    return NextResponse.json({ tasks: [] });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, action } = body as { id: string; action: "approve" | "reject" };

    if (!id || !action || !["approve", "reject"].includes(action)) {
      return NextResponse.json(
        { error: "Invalid request. Requires id and action (approve|reject)." },
        { status: 400 }
      );
    }

    const tasks =
      (await readWorkspaceJson<SuggestedTask[]>("state/suggested-tasks.json")) ?? [];

    const taskIndex = tasks.findIndex((t) => t.id === id);
    if (taskIndex === -1) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    tasks[taskIndex].status = action === "approve" ? "approved" : "rejected";

    const filePath = workspacePath("state", "suggested-tasks.json");
    await writeFile(filePath, JSON.stringify(tasks, null, 2), "utf-8");

    return NextResponse.json({ tasks });
  } catch {
    return NextResponse.json(
      { error: "Failed to update task" },
      { status: 500 }
    );
  }
}
