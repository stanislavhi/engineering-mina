// Run: node --experimental-strip-types --test test/core.test.ts
import test from "node:test";
import assert from "node:assert/strict";
import { COMMIT_MARKER, isConfirmation, parseCommitFiles, nudgeFiles, nudgeText, staleFiles, statusText } from "../core/core.ts";

const f = (path: string, mtime: number, status = " M") => ({ path, mtime, status });

test("stale when newer than mina", () => {
  assert.equal(staleFiles(100, [f("a.ts", 101), f("b.ts", 100), f("c.ts", 50)]).length, 1);
});
test("not stale when all older", () => {
  assert.equal(staleFiles(100, [f("a.ts", 99)]).length, 0);
});
test("mina/ paths excluded", () => {
  assert.equal(staleFiles(100, [f("mina/x.md", 500), f("mina/tmp/y", 500), f("minafoo.ts", 500, "??")]).length, 1);
});
test("deleted excluded", () => {
  assert.equal(staleFiles(100, [f("a.ts", 500, " D"), f("b.ts", 500, "D ")]).length, 0);
});
test("status text", () => {
  assert.equal(statusText(0), undefined);
  assert.equal(statusText(1), "mina: not updated (1 changed file since)");
  assert.equal(statusText(3), "mina: not updated (3 changed files since)");
});

test("isConfirmation: positives", () => {
  for (const s of ["good", "Good!", "looks good.", "it's good", "its good xd", "LGTM", "ship it", "this is final", "perfect!!", "it works", "approved", "good job", "very good", "great", "  good  ", "done", "its done", "it's done!", "commit", "commit message", "pushed", "i just pushed", "implementer is done", "merged", "approved, the 1877 is from the same guy so he knows", "it works, beautiful"])
    assert.equal(isConfirmation(s), true, s);
});
test("isConfirmation: casual words and non-prefixes do not match", () => {
  for (const s of ["ok", "okay", "nice", "go", "yes", "ok", "nice", "go", "continue", "", "goodbye", "finally done", "not good", "can you check this"])
    assert.equal(isConfirmation(s), false, s);
});
test("isConfirmation: starts-with matches at any length", () => {
  assert.equal(isConfirmation("good, now add X"), true);
  assert.equal(isConfirmation("its done, and is it good, i hope it doesnt do the same thing as yesterday with the old rows"), true);
  assert.equal(isConfirmation("good " + "x".repeat(500)), true);
});

const base = { enabled: true, tui: true, subagent: false, hasMina: true, prompt: "good", stale: [f("a.ts", 1), f("b.ts", 1)] };
test("trigger: fires on confirmation with stale files", () => {
  assert.deepEqual(nudgeFiles(base)!.map((c) => c.path), ["a.ts", "b.ts"]);
});
test("trigger: fires on confirmation with no changed files, for decisions settled in talk", () => {
  assert.deepEqual(nudgeFiles({ ...base, stale: [] }), []);
});
test("trigger: suppressors", () => {
  assert.equal(nudgeFiles({ ...base, enabled: false }), undefined);
  assert.equal(nudgeFiles({ ...base, tui: false }), undefined);
  assert.equal(nudgeFiles({ ...base, subagent: true }), undefined);
  assert.equal(nudgeFiles({ ...base, hasMina: false }), undefined);
  assert.equal(nudgeFiles({ ...base, prompt: "ok" }), undefined);
});
test("nudge text: 1 file", () => {
  const t = nudgeText([f("a.ts", 1)]);
  assert.match(t, /^Mina check: you confirmed the work\. 1 file changed since mina\/ was last updated\./);
  assert.match(t, /- a\.ts/);
  assert.doesNotMatch(t, /more/);
});
test("nudge text: asks for the session's decisions, patterns and rejections, not only code", () => {
  for (const t of [nudgeText([f("a.ts", 1)]), nudgeText([])]) {
    assert.match(t, /decision/i);
    assert.match(t, /pattern/i);
    assert.match(t, /rejected/i);
    assert.match(t, /why/i);
  }
});
test("nudge text: no changed files still asks for what was settled in the conversation", () => {
  const t = nudgeText([]);
  assert.match(t, /^Mina check: you confirmed the work\. No files changed since mina\/ was last updated/);
  assert.doesNotMatch(t, /^- /m);
});
test("nudge text: 7 files lists 5", () => {
  const t = nudgeText(Array.from({ length: 7 }, (_, i) => f(`f${i}.ts`, 1)));
  assert.match(t, /7 files changed/);
  assert.match(t, /f4\.ts/);
  assert.doesNotMatch(t, /f5\.ts/);
  assert.match(t, /and 2 more/);
});

const M = COMMIT_MARKER;
test("parseCommitFiles: empty", () => {
  assert.deepEqual(parseCommitFiles(""), []);
  assert.deepEqual(parseCommitFiles("\n\n"), []);
});
test("parseCommitFiles: multiple commits, markers skipped", () => {
  const r = parseCommitFiles(`${M}200\n\na.ts\nb/c.ts\n${M}100\n\nd.ts\n`);
  assert.deepEqual(r.map((c) => c.path), ["a.ts", "b/c.ts", "d.ts"]);
  assert.equal(r[0].mtime, 200000);
  assert.equal(r[2].mtime, 100000);
  assert.equal(r[0].status, "LC");
});
test("parseCommitFiles: mina/ excluded, minafoo kept", () => {
  assert.deepEqual(parseCommitFiles(`${M}1\nmina/x.md\nmina/tmp/y\nminafoo.ts\n`).map((c) => c.path), ["minafoo.ts"]);
});
test("parseCommitFiles: duplicates deduped, newest kept", () => {
  const r = parseCommitFiles(`${M}200\na.ts\n${M}100\na.ts\nb.ts\n`);
  assert.deepEqual(r.map((c) => c.path), ["a.ts", "b.ts"]);
  assert.equal(r[0].mtime, 200000);
});
