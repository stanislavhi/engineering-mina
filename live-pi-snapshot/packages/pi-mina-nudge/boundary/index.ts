// pi-mina-nudge: status line plus a model nudge when the user's prompt confirms the work ("good", "lgtm", ...)
// and mina/ is older than changed files. Fires from before_agent_start, once per prompt. Never reads Mina content (only mtimes).
import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";
import { execFile } from "node:child_process";
import { promises as fs } from "node:fs";
import { join } from "node:path";
import { COMMIT_MARKER, type Changed, isConfirmation, parseCommitFiles, nudgeFiles, nudgeText, staleFiles, statusText } from "../core/core.ts";

const git = (cwd: string, args: string[]) =>
  new Promise<string>((resolve, reject) =>
    execFile("git", args, { cwd, timeout: 5000, maxBuffer: 64 * 1024 * 1024 }, (e, out) => (e ? reject(e) : resolve(out))));

async function newestMtime(dir: string, top = true): Promise<number> {
  let max = 0;
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    if (top && e.name === "tmp") continue; // staging, not the record
    const p = join(dir, e.name);
    if (e.isDirectory()) max = Math.max(max, await newestMtime(p, false));
    else if (e.isFile()) max = Math.max(max, (await fs.stat(p)).mtimeMs);
  }
  return max;
}

/** Files in the user's own commits on any ref (covers other branches and Orca worktrees) since sinceMs. Empty on any failure. */
async function committedFiles(root: string, sinceMs: number): Promise<Changed[]> {
  try {
    const email = (await git(root, ["config", "user.email"])).trim();
    if (!email) return [];
    const out = await git(root, [
      "log", "--all", "-n", "200", `--author=${email}`, `--since=${new Date(sinceMs).toISOString()}`,
      "--name-only", `--format=${COMMIT_MARKER}%ct`,
    ]);
    return parseCommitFiles(out);
  } catch {
    return [];
  }
}

/** Stale files in the repo, or undefined when there is no mina/. Throws on error. */
export async function staleSnapshot(cwd: string): Promise<Changed[] | undefined> {
  const root = (await git(cwd, ["rev-parse", "--show-toplevel"])).trim();
  const mina = join(root, "mina");
  // fs.stat follows a symlinked mina/
  if (!(await fs.stat(mina)).isDirectory()) return undefined;
  const minaTime = await newestMtime(mina);
  const out = await git(root, ["status", "--porcelain=v1", "-z", "--untracked-files=normal"]);
  const parts = out.split("\0");
  const changed: Changed[] = [];
  for (let i = 0; i < parts.length; i++) {
    const ent = parts[i];
    if (ent.length < 4) continue;
    const status = ent.slice(0, 2);
    if (status[0] === "R" || status[0] === "C") i++; // next field is the original path
    const path = ent.slice(3);
    try {
      changed.push({ path, status, mtime: (await fs.stat(join(root, path))).mtimeMs });
    } catch {} // vanished file
  }
  const stale = staleFiles(minaTime, changed);
  const seen = new Set(stale.map((c) => c.path));
  // --since already limits commits to after mina/ changed, so no mtime filter here
  for (const c of await committedFiles(root, minaTime)) if (!seen.has(c.path)) { seen.add(c.path); stale.push(c); }
  return stale;
}

/** Returns the status text, or undefined when nothing to show. Throws on error. */
export async function minaStatus(cwd: string): Promise<string | undefined> {
  const stale = await staleSnapshot(cwd);
  return stale && statusText(stale.length);
}

async function update(ctx: ExtensionContext) {
  if (!ctx.hasUI) return;
  try {
    ctx.ui.setStatus("mina", await minaStatus(ctx.cwd));
  } catch {
    try { ctx.ui.setStatus("mina", undefined); } catch {}
  }
}

export default function (pi: ExtensionAPI) {
  pi.on("session_start", (_e, ctx) => { void update(ctx); });
  pi.on("before_agent_start", async (e, ctx) => {
    if (e.messageType !== "user") return;
    try {
      // cheap checks first: skip git when the prompt is not a confirmation
      if (process.env.PI_MINA_NUDGE === "0" || ctx.mode !== "tui" || !isConfirmation(e.prompt)) return;
      const stale = await staleSnapshot(ctx.cwd);
      const files = nudgeFiles({
        enabled: true, tui: true,
        subagent: Number(process.env.PI_SUBAGENT_DEPTH) > 0,
        hasMina: stale !== undefined,
        prompt: e.prompt,
        stale: stale ?? [],
      });
      if (!files) return;
      return { message: { customType: "mina-nudge", content: nudgeText(files), display: true } };
    } catch {}
  });
  pi.on("agent_end", (_e, ctx) => { void update(ctx); });
}
