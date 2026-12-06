import assert from "node:assert/strict";
import { test } from "node:test";
import {
  checkFile,
  checkMap,
  codeCommitTrailer,
  inlineCode,
  isElided,
  lineTotal,
  mdLinks,
  refsFromCode,
} from "../core.mjs";

/** Fake repo: path -> line count (files) or "dir". */
const fakeFsx = (tree) => ({
  kind: (p) => (tree[p] === undefined ? null : tree[p] === "dir" ? "dir" : "file"),
  lineCount: (p) => tree[p],
});

test("inlineCode skips fenced blocks and keeps line numbers", () => {
  const text = "a `src/x.ts:3`\n```\n`src/in-fence.ts:1`\n```\nb `y`";
  assert.deepEqual(inlineCode(text), [
    { code: "src/x.ts:3", line: 1 },
    { code: "y", line: 5 },
  ]);
});

test("mdLinks ignores URLs, anchors, inline code and fences", () => {
  const text = "[a](a.md) [u](https://x.io) [h](#top) `[c](c.md)` [d](dir/d.md#sec)\n~~~\n[f](f.md)\n~~~";
  assert.deepEqual(
    mdLinks(text).map((l) => l.target),
    ["a.md", "dir/d.md"],
  );
});

test("refsFromCode splits pointers, ranges and plain paths", () => {
  assert.deepEqual(refsFromCode("src/a.ts:12-20, ./src/b.ts:3 src/c/"), [
    { path: "src/a.ts", line: 12, end: 20 },
    { path: "src/b.ts", line: 3, end: undefined },
    { path: "src/c" },
  ]);
  assert.deepEqual(refsFromCode("https://x.io:443/a"), []);
});

test("isElided flags abbreviations and placeholders", () => {
  assert.ok(isElided("src/main/.../Money.kt"));
  assert.ok(isElided("<path>"));
  assert.ok(!isElided("src/Money.kt"));
});

test("lineTotal counts a trailing newline once", () => {
  assert.equal(lineTotal(""), 0);
  assert.equal(lineTotal("a\nb"), 2);
  assert.equal(lineTotal("a\nb\n"), 2);
});

test("checkFile reports broken pointers, ranges and links; covers only checked code files", () => {
  const fsx = fakeFsx({ "src/a.ts": 10, "src/b.ts": 5, src: "dir", "mina/other.md": 3, mina: "dir", "package.json": 4 });
  const text = [
    "`src/a.ts:3` `src/a.ts:8-12` `src/gone.ts:1` `src:2`",
    "`.../Money.kt:4` `localhost:8080` `src/b.ts` `package.json` `mina/other.md:1`",
    "[other](other.md) [missing](missing.md)",
  ].join("\n");
  const r = checkFile({ fileRel: "mina/x.md", text, minaRel: "mina", fsx });
  assert.deepEqual(
    r.findings.map((f) => [f.kind, f.line]),
    [
      ["pointer-out-of-range", 1],
      ["broken-pointer", 1],
      ["broken-pointer", 1],
      ["broken-link", 3],
    ],
  );
  assert.equal(r.pointers, 6);
  assert.equal(r.unverifiable, 1);
  assert.deepEqual(r.covers, ["package.json", "src/a.ts", "src/b.ts"]);
});

test("checkFile warns on files over 250 lines", () => {
  const r = checkFile({ fileRel: "mina/big.md", text: "x\n".repeat(251), minaRel: "mina", fsx: fakeFsx({}) });
  assert.deepEqual(r.findings.map((f) => f.kind), ["too-long"]);
});

test("checkMap finds missing, dead and trigger-less entries", () => {
  const map = [
    "# Mina map",
    "## Root",
    "- [summary.md](summary.md) — snapshot — read when starting a session.",
    "- [old.md](old.md) — removed file — read when never.",
    "- [domain/a.md](domain/a.md) — no trigger here.",
    "Prose with [summary.md](summary.md) is not an entry.",
  ].join("\n");
  const f = checkMap(map, ["mina-map.md", "summary.md", "domain/a.md", "domain/b.md"], "mina/mina-map.md");
  assert.deepEqual(
    f.map((x) => [x.kind, x.line ?? null]),
    [
      ["map-dead-entry", 4],
      ["map-no-trigger", 5],
      ["map-missing-entry", null],
    ],
  );
  assert.match(f[2].message, /domain\/b\.md/);
});

test("codeCommitTrailer reads the trailer, case-insensitive", () => {
  assert.equal(codeCommitTrailer("Update invoice docs\n\ncode-commit: a1b2c3d\n"), "a1b2c3d");
  assert.equal(codeCommitTrailer("Update invoice docs"), null);
});
