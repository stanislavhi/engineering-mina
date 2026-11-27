export interface Changed {
  path: string; // repo-relative, forward slashes
  mtime: number; // ms
  status: string; // porcelain XY, e.g. " M", "??", " D"
}

const isDeleted = (s: string) => s.includes("D");
const inMina = (p: string) => p === "mina" || p.startsWith("mina/");

export function staleFiles(minaTime: number, changed: Changed[]): Changed[] {
  return changed.filter((c) => !inMina(c.path) && !isDeleted(c.status) && c.mtime > minaTime);
}

export const COMMIT_MARKER = "@@mina-commit@@";

/** Parses `git log --name-only --format=<COMMIT_MARKER>%ct` output into unique non-mina paths (status "LC"). */
export function parseCommitFiles(out: string): Changed[] {
  const seen = new Map<string, Changed>();
  let mtime = 0;
  for (const raw of out.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith(COMMIT_MARKER)) {
      mtime = Number(line.slice(COMMIT_MARKER.length)) * 1000 || 0;
      continue;
    }
    if (inMina(line) || seen.has(line)) continue; // log is newest first, so first sighting has the newest time
    seen.set(line, { path: line, status: "LC", mtime });
  }
  return [...seen.values()];
}

export function statusText(n: number): string | undefined {
  return n > 0 ? `mina: not updated (${n} changed file${n > 1 ? "s" : ""} since)` : undefined;
}

/** Phrases that count as the user confirming the work. Tune here. Plain ok/okay/nice/go/yes are casual, so excluded. */
export const CONFIRMATIONS = [
  "good", "looks good", "its good", "it's good", "lgtm", "ship it", "this is final", "final",
  "perfect", "works", "it works", "approved", "confirmed", "good job", "very good", "great",
  "done", "its done", "it's done", "commit", "commit message", "pushed", "i just pushed", "implementer is done", "merged",
];
/**
 * Prompt that equals or starts with a confirmation phrase (at a word boundary), at any length.
 * A false nudge only costs the agent naming the Mina section that already holds the fact; a missed one leaves Mina stale.
 * "good, now add X" matches on purpose: the user confirms and continues in one message.
 */
export function isConfirmation(prompt: string): boolean {
  const p = prompt.trim().toLowerCase();
  if (!p) return false;
  const n = p.replace(/(?:[\s!.?,;:~)*-]|xd+)+$/g, "");
  return CONFIRMATIONS.some((c) => n === c || (n.startsWith(c) && !/[a-z0-9']/.test(n[c.length])));
}

export interface TriggerInput {
  enabled: boolean; // PI_MINA_NUDGE !== "0"
  tui: boolean; // ctx.mode === "tui"
  subagent: boolean; // PI_SUBAGENT_DEPTH > 0
  hasMina: boolean; // repo has mina/
  prompt: string;
  stale: Changed[];
}

/** Stale files to nudge about ([] still nudges: a decision settled in talk changes no file), or undefined when the nudge must not fire. */
export function nudgeFiles(i: TriggerInput): Changed[] | undefined {
  if (!i.enabled || !i.tui || i.subagent || !i.hasMina || !isConfirmation(i.prompt)) return undefined;
  return i.stale;
}

export function nudgeText(files: Changed[]): string {
  const n = files.length;
  const list = files.slice(0, 5).map((c) => `- ${c.path}`).join("\n");
  const more = n > 5 ? `\n- ... and ${n - 5} more` : "";
  const changed = n ? `${n} file${n > 1 ? "s" : ""} changed since mina/ was last updated.` : "No files changed since mina/ was last updated.";
  return `Mina check: you confirmed the work. ${changed} ` +
    `Update the relevant Mina file(s) now, current state only, alongside answering. ` +
    `Record what this session settled, not only what the code shows: decisions and why, patterns and conventions agreed, ` +
    `options rejected and why, constraints and gotchas found. ` +
    `If every fact is already in Mina, say which file and section holds it.${n ? `\n${list}${more}` : ""}`;
}
