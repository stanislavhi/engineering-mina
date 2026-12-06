import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { run } from "../mina-check.mjs";

const dirs = [];
after(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

let clock = 1_700_000_000;
/** Runs git with a fixed identity and a strictly increasing commit clock, so time-based checks are deterministic. */
function git(cwd, ...args) {
  clock += 60;
  const date = `@${clock} +0000`;
  return execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    env: {
      ...process.env,
      GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@t", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@t",
      GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date, GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_SYSTEM: "/dev/null",
    },
  }).trim();
}

function write(root, rel, text) {
  mkdirSync(dirname(join(root, rel)), { recursive: true });
  writeFileSync(join(root, rel), text);
}

const MAP = "# Mina map\n- [x.md](x.md) — invoice totals — read when changing totals.\n";
const CODE = Array.from({ length: 10 }, (_, i) => `line ${i + 1}`).join("\n") + "\n";

/** Repo with src/a.ts and a Mina file pointing at it. `own`: Mina git-ignored with its own repository. */
function repo({ own = false } = {}) {
  const root = mkdtempSync(join(tmpdir(), "mina-check-"));
  dirs.push(root);
  git(root, "init", "-q", "-b", "main");
  write(root, "src/a.ts", CODE);
  write(root, "mina/mina-map.md", MAP);
  write(root, "mina/x.md", "Totals: `src/a.ts:3`.\n");
  if (own) {
    write(root, ".gitignore", "mina/\n");
    git(root, "add", "-A");
    git(root, "commit", "-q", "-m", "code");
    git(join(root, "mina"), "init", "-q", "-b", "main");
  } else {
    git(root, "add", "-A");
    git(root, "commit", "-q", "-m", "code and mina");
  }
  return root;
}

const check = (root, ...args) => {
  const r = run([...args, "--json"], root);
  return { code: r.code, ...JSON.parse(r.out) };
};
const kinds = (r) => r.findings.map((f) => f.kind);

test("CLI runs as a script", () => {
  const root = repo();
  const cli = join(dirname(fileURLToPath(import.meta.url)), "..", "mina-check.mjs");
  const out = execFileSync(process.execPath, [cli], { cwd: root, encoding: "utf8" });
  assert.match(out, /^mina-check: 0 errors, 0 warnings \(2 files, 1 pointer, history: shared\)/);
});

test("shared history: clean, then outdated after a code commit, fresh again once Mina is updated", () => {
  const root = repo();
  let r = check(root);
  assert.equal(r.code, 0);
  assert.deepEqual(kinds(r), []);
  assert.equal(r.summary.history, "shared");

  write(root, "src/a.ts", CODE.replace("line 3", "line three"));
  git(root, "commit", "-qam", "change totals");
  r = check(root);
  assert.deepEqual(kinds(r), ["outdated"]);
  assert.equal(r.findings[0].commits, 1);
  assert.equal(r.findings[0].basis, "commit");
  assert.deepEqual(r.findings[0].changed, ["src/a.ts"]);
  assert.equal(r.code, 0, "outdated is a warning");
  assert.equal(check(root, "--strict").code, 1);

  write(root, "mina/x.md", "Totals (now spelled out): `src/a.ts:3`.\n");
  assert.deepEqual(kinds(check(root)), [], "an uncommitted Mina edit counts as being updated");
  git(root, "commit", "-qam", "update mina");
  assert.deepEqual(kinds(check(root)), []);
});

test("shared history: uncommitted code changes make the file outdated", () => {
  const root = repo();
  write(root, "src/a.ts", CODE + "line 11\n");
  const r = check(root);
  assert.deepEqual(kinds(r), ["outdated"]);
  assert.equal(r.findings[0].uncommitted, 1);
});

test("shared history: squash-merging code and Mina together stays fresh", () => {
  const root = repo();
  write(root, "src/a.ts", CODE.replace("line 3", "line three"));
  write(root, "mina/x.md", "Totals, spelled out: `src/a.ts:3`.\n");
  git(root, "commit", "-qam", "squashed change with its Mina update");
  assert.deepEqual(kinds(check(root)), []);
});

test("errors: broken pointer, out-of-range pointer, map gaps; exit 1", () => {
  const root = repo();
  write(root, "mina/x.md", "`src/a.ts:30` `src/gone.ts:1`\n");
  write(root, "mina/y.md", "Not in the map.\n");
  const r = check(root, "--no-git");
  assert.equal(r.code, 1);
  assert.deepEqual(kinds(r).sort(), ["broken-pointer", "map-missing-entry", "pointer-out-of-range"]);
  assert.equal(r.summary.history, "skipped");
});

test("own history with Code-Commit trailer: outdated against that code commit", () => {
  const root = repo({ own: true });
  const mina = join(root, "mina");
  const head = git(root, "rev-parse", "HEAD");
  git(mina, "add", "-A");
  git(mina, "commit", "-q", "-m", `Document totals\n\nCode-Commit: ${head}`);
  let r = check(root);
  assert.equal(r.summary.history, "own");
  assert.deepEqual(kinds(r), []);

  write(root, "src/a.ts", CODE.replace("line 3", "line three"));
  git(root, "commit", "-qam", "change totals");
  r = check(root);
  assert.deepEqual(kinds(r), ["outdated"]);
  assert.equal(r.findings[0].basis, "trailer");
});

test("own history without trailer falls back to commit time", () => {
  const root = repo({ own: true });
  const mina = join(root, "mina");
  git(mina, "add", "-A");
  git(mina, "commit", "-q", "-m", "Document totals");
  assert.deepEqual(kinds(check(root)), [], "code committed before the Mina commit");

  write(root, "src/a.ts", CODE.replace("line 3", "line three"));
  git(root, "commit", "-qam", "change totals");
  const r = check(root);
  assert.deepEqual(kinds(r), ["outdated"]);
  assert.equal(r.findings[0].basis, "time");
});

test("untracked Mina without its own repository warns once", () => {
  const root = repo({ own: true });
  rmSync(join(root, "mina", ".git"), { recursive: true, force: true });
  const r = check(root);
  assert.deepEqual(kinds(r), ["no-history"]);
  assert.equal(r.code, 0);
});

test("missing Mina folder exits 2", () => {
  const root = repo();
  assert.equal(run(["--mina", "nope"], root).code, 2);
});
