import { resolve } from "path";
import { homedir } from "os";
import { readFile, readdir, stat, access } from "fs/promises";

const WORKSPACE = process.env.OPENCLAW_WORKSPACE || resolve(homedir(), ".openclaw", "workspace");

export function workspacePath(...segments: string[]): string {
  return resolve(WORKSPACE, ...segments);
}

export async function readWorkspaceFile(path: string): Promise<string | null> {
  try {
    return await readFile(workspacePath(path), "utf-8");
  } catch {
    return null;
  }
}

export async function readWorkspaceJson<T = unknown>(path: string): Promise<T | null> {
  const content = await readWorkspaceFile(path);
  if (!content) return null;
  try {
    return JSON.parse(content) as T;
  } catch {
    return null;
  }
}

export async function workspaceExists(path: string): Promise<boolean> {
  try {
    await access(workspacePath(path));
    return true;
  } catch {
    return false;
  }
}

export { WORKSPACE, readdir, stat, readFile };
