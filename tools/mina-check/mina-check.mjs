#!/usr/bin/env node
// mina-check: mechanical checks for a Mina folder. See README.md.
import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { MAP_FILE, checkFile, checkMap, formatReport, lineTotal } from "./core.mjs";
import { historyMode, outdated, topLevel } from "./git.mjs";

const USAGE = `Usage: mina-check [--root <dir>] [--mina <dir>] [--no-git] [--strict] [--json]

  --root <dir>   repository root that pointers are relative to (default: git top level of the current directory)
  --mina <dir>   Mina folder, relative to the root (default: mina)
  --no-git       skip the outdated check
  --strict       exit 1 on warnings too
  --json         machine-readable output

Exit codes: 0 clean, 1 findings (errors, or any finding with --strict), 2 usage error or no Mina folder.`;

const toPosix = (p) => p.split(sep).join("/");

function minaFiles(minaAbs) {
  const out = [];
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (e.name === ".git" || e.name === "node_modules") continue;
      const abs = join(dir, e.name);
      const rel = toPosix(relative(minaAbs, abs));
      if (e.isDirectory()) {
        if (rel !== "tmp") walk(abs);
      } else if (e.name.endsWith(".md")) out.push(rel);
    }
  };
  walk(minaAbs);
  return out.sort();
}

function makeFsx(root) {
  const lineCache = new Map();
  return {
    kind(p) {
      try {
        const s = statSync(join(root, p));
        return s.isDirectory() ? "dir" : s.isFile() ? "file" : null;
      } catch {
        return null;
      }
    },
    lineCount(p) {
      if (!lineCache.has(p)) lineCache.set(p, lineTotal(readFileSync(join(root, p), "utf8")));
      return lineCache.get(p);
    },
  };
}

export function run(argv, cwd = process.cwd()) {
  let opts;
  try {
    opts = parseArgs({
      args: argv,
      options: {
        root: { type: "string" },
        mina: { type: "string", default: "mina" },
        "no-git": { type: "boolean", default: false },
        strict: { type: "boolean", default: false },
        json: { type: "boolean", default: false },
        help: { type: "boolean", short: "h", default: false },
      },
    }).values;
  } catch (e) {
    return { code: 2, out: `${e.message}\n\n${USAGE}` };
  }
  if (opts.help) return { code: 0, out: USAGE };

  const start = resolve(cwd, opts.root ?? ".");
  const top = topLevel(start);
  const root = opts.root ? start : (top ?? start);
  const minaAbs = resolve(root, opts.mina);
  const minaRel = toPosix(relative(root, minaAbs));
  if (!existsSync(minaAbs) || !statSync(minaAbs).isDirectory()) {
    return { code: 2, out: `mina-check: no Mina folder at ${minaRel || "."}` };
  }

  const fsx = makeFsx(root);
  const files = minaFiles(minaAbs);
  const findings = [];
  let pointers = 0;
  let unverifiable = 0;

  const mode = opts["no-git"] ? "skipped" : top ? historyMode(root, minaAbs, minaRel) : "none";
  if (mode === "none") {
    findings.push({
      severity: "warning",
      kind: "no-history",
      file: minaRel,
      message: top
        ? "Mina has no git history, so the outdated check cannot run; commit it, or run git init inside it"
        : "not a git repository, so the outdated check cannot run",
    });
  }

  if (files.includes(MAP_FILE)) {
    findings.push(...checkMap(readFileSync(join(minaAbs, MAP_FILE), "utf8"), files, `${minaRel}/${MAP_FILE}`));
  } else {
    findings.push({ severity: "error", kind: "map-missing", file: minaRel, message: `${MAP_FILE} does not exist` });
  }

  for (const f of files) {
    const fileRel = `${minaRel}/${f}`;
    const res = checkFile({ fileRel, text: readFileSync(join(minaAbs, f), "utf8"), minaRel, fsx });
    findings.push(...res.findings);
    pointers += res.pointers;
    unverifiable += res.unverifiable;
    if (mode === "shared" || mode === "own") {
      const o = outdated({ mode, root, minaAbs, minaRel, fileRel, covers: res.covers });
      if (o) {
        const shown = o.changed.slice(0, 3).join(", ") + (o.changed.length > 3 ? `, +${o.changed.length - 3} more` : "");
        const what = [o.commits && `${o.commits} commit${o.commits === 1 ? "" : "s"}`, o.uncommitted && "uncommitted changes"]
          .filter(Boolean)
          .join(" and ");
        findings.push({
          severity: "warning",
          kind: "outdated",
          file: fileRel,
          message: `code it points to changed since its last update (${what}${o.basis === "time" ? ", by commit time" : ""}): ${shown}`,
          ...o,
        });
      }
    }
  }

  const summary = { files: files.length, pointers, unverifiable, history: mode };
  const hasErrors = findings.some((f) => f.severity === "error");
  const code = hasErrors || (opts.strict && findings.length) ? 1 : 0;
  const out = opts.json ? JSON.stringify({ summary, findings }, null, 2) : formatReport(findings, summary);
  return { code, out };
}

const isMain = (() => {
  try {
    return realpathSync(process.argv[1] ?? "") === fileURLToPath(import.meta.url);
  } catch {
    return false;
  }
})();

if (isMain) {
  const { code, out } = run(process.argv.slice(2));
  (code === 2 ? process.stderr : process.stdout).write(out + "\n");
  process.exitCode = code;
}
