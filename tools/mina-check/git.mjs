// Git boundary for the outdated check. Every function returns plain data; failures return null.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { codeCommitTrailer } from "./core.mjs";

/** Runs git with literal pathspecs; returns trimmed stdout, or null when git fails. */
export function git(cwd, args) {
  try {
    return execFileSync("git", ["--literal-pathspecs", ...args], {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
      maxBuffer: 64 * 1024 * 1024,
    }).trimEnd();
  } catch {
    return null;
  }
}

const lines = (out) => (out ? out.split("\n").filter(Boolean) : []);

export function topLevel(dir) {
  return git(dir, ["rev-parse", "--show-toplevel"]);
}

/**
 * How Mina's history is kept:
 * - "own": `mina/` has its own repository (MINA.md: when the code repo does not track `mina/`)
 * - "shared": the code repository tracks `mina/`
 * - "none": no history; the outdated check cannot run
 */
export function historyMode(root, minaAbs, minaRel) {
  if (existsSync(join(minaAbs, ".git"))) return "own";
  if (lines(git(root, ["ls-files", "--", minaRel])).length) return "shared";
  return "none";
}

/** Code paths among `covers` that have uncommitted changes. */
function dirtyCode(root, covers) {
  return lines(git(root, ["status", "--porcelain", "--", ...covers])).map((l) => l.slice(3));
}

/** Changes to `covers` since code commit `base`, plus uncommitted ones. */
function since(root, base, covers) {
  const changed = new Set(lines(git(root, ["diff", "--name-only", base, "HEAD", "--", ...covers])));
  const commits = Number(git(root, ["rev-list", "--count", `${base}..HEAD`, "--", ...covers]) || 0);
  const dirty = dirtyCode(root, covers);
  for (const d of dirty) changed.add(d);
  return { changed: [...changed].sort(), commits, uncommitted: dirty.length };
}

/** Changes to `covers` committed after unix time `ct`, plus uncommitted ones. */
function sinceTime(root, ct, covers) {
  const changed = new Set(lines(git(root, ["log", `--since=@${ct}`, "--name-only", "--format=", "--", ...covers])));
  const commits = lines(git(root, ["log", `--since=@${ct}`, "--format=%H", "--", ...covers])).length;
  const dirty = dirtyCode(root, covers);
  for (const d of dirty) changed.add(d);
  return { changed: [...changed].sort(), commits, uncommitted: dirty.length };
}

/**
 * Whether the code a Mina file points to changed after the file was last updated.
 * Returns null when the file is fresh, uncommitted (being edited now) or never committed.
 * @returns {{ basis: "commit" | "trailer" | "time", changed: string[], commits: number, uncommitted: number } | null}
 */
export function outdated({ mode, root, minaAbs, minaRel, fileRel, covers }) {
  if (!covers.length || mode === "none") return null;
  let result;
  let basis;
  if (mode === "shared") {
    if (git(root, ["status", "--porcelain", "--", fileRel])) return null;
    const base = git(root, ["log", "-1", "--format=%H", "--", fileRel]);
    if (!base) return null;
    result = since(root, base, covers);
    basis = "commit";
  } else {
    const inMina = fileRel.slice(minaRel.length + 1);
    if (git(minaAbs, ["status", "--porcelain", "--", inMina])) return null;
    const log = git(minaAbs, ["log", "-1", "--format=%ct%x00%B", "--", inMina]);
    if (!log) return null;
    const [ct, body = ""] = log.split("\0");
    const sha = codeCommitTrailer(body);
    if (sha && git(root, ["cat-file", "-e", `${sha}^{commit}`]) !== null) {
      result = since(root, sha, covers);
      basis = "trailer";
    } else {
      result = sinceTime(root, ct, covers);
      basis = "time";
    }
  }
  return result.changed.length ? { basis, ...result } : null;
}
